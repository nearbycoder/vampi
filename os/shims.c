// Everything Blood's runtime and the kernel ask of a libc and of the CPU, for one core and no OS.
// Blood 0.0.28 has no inline assembly and no volatile access, so those live here. No product logic.
typedef unsigned char u8; typedef unsigned short u16; typedef unsigned u32; typedef unsigned long u64;
#define asm __asm__ volatile

// ---- CPU & volatile MMIO --------------------------------------------------------------------
void vampi_port_out(u16 p, u8 v) { asm("outb %0, %1" :: "a"(v), "Nd"(p)); }
u8 vampi_port_in(u16 p) { u8 v; asm("inb %1, %0" : "=a"(v) : "Nd"(p)); return v; }
u64 vampi_page_root(void) { u64 v; asm("mov %%cr3, %0" : "=r"(v)); return v; }
void vampi_flush_page(u64 at) { asm("invlpg (%0)" :: "r"(at) : "memory"); }
u8 vampi_mmio_read8(u64 at) { return *(volatile u8 *)at; }
void vampi_mmio_write8(u64 at, u8 v) { *(volatile u8 *)at = v; }
u16 vampi_mmio_read16(u64 at) { return *(volatile u16 *)at; }
void vampi_mmio_write16(u64 at, u16 v) { *(volatile u16 *)at = v; }
u32 vampi_mmio_read32(u64 at) { return *(volatile u32 *)at; }
void vampi_mmio_write32(u64 at, u32 v) { *(volatile u32 *)at = v; }
u64 vampi_mmio_read64(u64 at) { return *(volatile u64 *)at; }
void vampi_mmio_write64(u64 at, u64 v) { *(volatile u64 *)at = v; }
void vampi_mmio_write(u64 at, u32 v) { *(volatile u32 *)at = v; }
void vampi_mb(void) { asm("mfence" ::: "memory"); }
void vampi_rmb(void) { asm("lfence" ::: "memory"); }
void vampi_wmb(void) { asm("sfence" ::: "memory"); }
void vampi_cpu_pause(void) { asm("pause" ::: "memory"); }
static void wrmsr(u32 msr, u64 v) { asm("wrmsr" :: "c"(msr), "a"((u32)v), "d"((u32)(v >> 32))); }
static u64 rdtsc(void) { u32 a, d; asm("lfence; rdtsc" : "=a"(a), "=d"(d)); return (u64)d << 32 | a; }

// Hardware RDRAND fallback for entropy when VirtIO-RNG is absent.
static u64 last_rdrand_val;
u8 vampi_has_rdrand(void) {
    u32 a = 1, b = 0, c = 0, d = 0;
    asm("cpuid" : "+a"(a), "=b"(b), "+c"(c), "=d"(d));
    return (c >> 30) & 1;
}
u8 vampi_rdrand_pull(void) {
    if (!vampi_has_rdrand()) return 0;
    for (int i = 0; i < 16; i++) {
        u64 val = 0;
        u8 ok = 0;
        asm("rdrand %0; setc %1" : "=r"(val), "=qm"(ok) :: "cc");
        if (ok) { last_rdrand_val = val; return 1; }
        asm("pause");
    }
    return 0;
}
u64 vampi_rdrand_val(void) { return last_rdrand_val; }

// Shared opaque box handle passed across `@export` kernel steps.
static u64 kernel_state_box;
u64 vampi_state_get(void) { return kernel_state_box; }
void vampi_state_set(u64 v) { kernel_state_box = v; }

// PVH hvm_start_info: magic == 0x336ec578 ("xEn3"), cmdline_paddr at offset 24.
extern u64 pvh_start_info;
u64 vampi_cmdline_ptr(void) {
    if (!pvh_start_info) return 0;
    u32 magic = *(volatile u32 *)pvh_start_info;
    if (magic != 0x336ec578u) return 0;
    return *(volatile u64 *)(pvh_start_info + 24);
}
u64 vampi_cmdline_len(void) {
    u64 p = vampi_cmdline_ptr();
    if (!p) return 0;
    const char *s = (const char *)p;
    u64 n = 0;
    while (n < 4096 && s[n]) n++;
    return n;
}

// KVM's clock. Without KVM, time is raw TSC ticks and the wall clock reads 1970.
static volatile struct { u32 ver, pad; u64 tsc, ns; u32 mul; signed char shift; u8 flags[3]; } sys __attribute__((aligned(64)));
static volatile struct { u32 ver, sec, nsec; } wall __attribute__((aligned(64)));
u64 vampi_mono_ns(void) {
    u64 d = rdtsc() - sys.tsc;
    if (!sys.mul) return d;
    d = sys.shift < 0 ? d >> -sys.shift : d << sys.shift;
    return sys.ns + (u64)(((unsigned __int128)d * sys.mul) >> 32);
}
long vampi_wall_ns(void) { return wall.sec * 1000000000L + wall.nsec + (sys.mul ? vampi_mono_ns() : 0); }

// ---- text -----------------------------------------------------------------------------------
u64 strlen(const char *s) { u64 n = 0; while (s[n]) n++; return n; }
void *memcpy(void *d, const void *s, u64 n) { void *r = d; asm("rep movsb" : "+D"(d), "+S"(s), "+c"(n) :: "memory"); return r; }
void *memset(void *d, int v, u64 n) { void *r = d; asm("rep stosb" : "+D"(d), "+c"(n) : "a"(v) : "memory"); return r; }
void *memmove(void *d, const void *s, u64 n) {
    if ((u64)d - (u64)s >= n) return memcpy(d, s, n);
    u8 *a = d; const u8 *b = s;
    while (n--) { a[n] = b[n]; asm("" ::: "memory"); }
    return d;
}
void *memchr(const void *s, int c, u64 n) { for (const u8 *p = s; n--; p++) if (*p == (u8)c) return (void *)p; return 0; }
int bcmp(const void *a, const void *b, u64 n) { const u8 *x = a, *y = b; while (n--) if (*x++ != *y++) return 1; return 0; }
static void put(const char *s, u64 n) { while (n--) vampi_port_out(0x3F8, *s++); }
// Enough of printf for the runtime's trap reports: %s %.*s %c and integers.
static int format(char *out, u64 cap, const char *f, __builtin_va_list a) {
    u64 n = 0;
#define EMIT(c) do { char ch = (c); if (n + 1 < cap) out[n] = ch; n++; } while (0)
    for (; *f; f++) {
        if (*f != '%') { EMIT(*f); continue; }
        int prec = -1, wide = 0; f++;
        for (;; f++) {
            if (*f == '.') { if (f[1] == '*') { prec = __builtin_va_arg(a, int); f++; } }
            else if (*f == 'l' || *f == 'z') wide = 1;
            else if (*f < '0' || *f > '9') break;
        }
        if (*f == 's') { const char *s = __builtin_va_arg(a, char *); for (int i = 0; s && i != prec && s[i]; i++) EMIT(s[i]); }
        else if (*f == 'c') EMIT(__builtin_va_arg(a, int));
        else if (*f == '%') EMIT('%');
        else {
            char b[24]; int i = 0; u32 base = *f == 'x' || *f == 'p' ? 16 : 10;
            u64 v = wide || *f == 'p' ? __builtin_va_arg(a, u64) : *f == 'd' ? (u64)(long)__builtin_va_arg(a, int) : __builtin_va_arg(a, u32);
            if ((*f == 'd' || *f == 'i') && (long)v < 0) { EMIT('-'); v = -v; }
            do b[i++] = "0123456789abcdef"[v % base]; while (v /= base);
            while (i) EMIT(b[--i]);
        }
    }
    if (cap) out[n < cap ? n : cap - 1] = 0;
    return n;
}
int snprintf(char *o, u64 c, const char *f, ...) { __builtin_va_list a; __builtin_va_start(a, f); int n = format(o, c, f, a); __builtin_va_end(a); return n; }
int dprintf(int fd, const char *f, ...) { char b[1024]; __builtin_va_list a; __builtin_va_start(a, f); format(b, sizeof b, f, a); __builtin_va_end(a); put(b, strlen(b)); return 0; }
double fmod(double x, double y) { long double r = x, d = y; asm("1: fprem; fnstsw %%ax; testb $4, %%ah; jnz 1b" : "+t"(r) : "u"(d) : "ax", "cc"); return r; }

// ---- memory: power-of-two free lists over one bump region. Mappings are never given back. ------
extern char __kernel_end[];
#define HEAP_END 0xF000000ul            // run.sh gives the machine 256 MiB
static u64 brk_at; static struct free { struct free *next; } *bins[40];
struct head { u64 bin, base; };
static u64 grab(u64 n, u64 align) {
    if (!brk_at) brk_at = (u64)__kernel_end;
    u64 p = (brk_at + align - 1) & -align;
    if (p + n > HEAP_END) return 0;
    brk_at = p + n;
    return p;
}
u64 vampi_dma_alloc(u64 n, u64 align) {
    if (align < 16) align = 16;
    u64 p = grab(n, align);
    if (p) memset((void *)p, 0, n);
    return p;
}
int posix_memalign(void **out, u64 align, u64 n) {
    u64 want = n + sizeof(struct head) + (align > 16 ? align : 0), bin = 5;
    while ((1ul << bin) < want) bin++;
    u64 base = (u64)bins[bin];
    if (base) bins[bin] = bins[bin]->next; else base = grab(1ul << bin, 16);
    if (!base) return 12;
    u64 p = (base + sizeof(struct head) + align - 1) & -align;
    ((struct head *)p)[-1] = (struct head){bin, base};
    *out = (void *)p;
    return 0;
}
void *malloc(u64 n) { void *p; return posix_memalign(&p, 16, n) ? 0 : p; }
void *calloc(u64 a, u64 b) { void *p = malloc(a * b); return p ? memset(p, 0, a * b) : 0; }
void free(void *p) { if (!p) return; struct head h = ((struct head *)p)[-1]; struct free *f = (void *)h.base; f->next = bins[h.bin]; bins[h.bin] = f; }
void *realloc(void *p, u64 n) {
    if (!p) return malloc(n);
    struct head h = ((struct head *)p)[-1];
    u64 room = h.base + (1ul << h.bin) - (u64)p;
    if (n <= room) return p;
    void *q = malloc(n);
    if (q) { memcpy(q, p, room); free(p); }
    return q;
}
void *mmap(void *at, u64 n, int prot, int flags, int fd, long off) { u64 p = fd < 0 ? grab(n, 4096) : 0; return p ? (void *)p : (void *)-1; }
int munmap(void *p, u64 n) { return 0; }
int mprotect(void *p, u64 n, int prot) { return 0; }
int madvise(void *p, u64 n, int how) { return 0; }

// ---- one thread, no files, no processes -------------------------------------------------------
char **environ; static int err;
int *__errno_location(void) { return &err; }
static int no(int code) { err = code; return -1; }
long syscall(long nr, ...) { return no(38); }
int open(const char *p, int f, ...) { return no(2); }
int openat(int d, const char *p, int f, ...) { return no(2); }
int getrlimit(int k, void *r) { return no(38); }
int close(int fd) { return no(9); }
long read(int fd, void *b, u64 n) { return no(9); }
long write(int fd, const void *b, u64 n) { if (fd != 1 && fd != 2) return no(9); put(b, n); return n; }
int fcntl(int fd, int c, ...) { return no(9); }
int fstat(int fd, void *s) { return no(9); }
int uname(void *u) { return no(38); }
void *dlsym(void *h, const char *n) { return 0; }
char *dlerror(void) { return "no libraries here"; }
int eventfd(u32 n, int f) { return no(38); }
int epoll_ctl(int ep, int op, int fd, void *e) { return no(9); }
u64 getauxval(u64 k) { return 0; }
int getpagesize(void) { return 4096; }
long sysconf(int k) { return k == 30 ? 4096 : k == 83 || k == 84 ? 1 : -1; }
int sched_getaffinity(int pid, u64 n, u8 *mask) { memset(mask, 0, n); mask[0] = 1; return 0; }
int sched_yield(void) { return 0; }
int getpid(void) { return 1; }
int getppid(void) { return 0; }
int atexit(void (*f)(void)) { return 0; }
int clock_gettime(int id, long *ts) { u64 t = id ? vampi_mono_ns() : (u64)vampi_wall_ns(); ts[0] = t / 1000000000; ts[1] = t % 1000000000; return 0; }
int nanosleep(long *want, long *left) { u64 end = vampi_mono_ns() + want[0] * 1000000000 + want[1]; while (vampi_mono_ns() < end) asm("pause"); return 0; }
int pthread_create(void *t, void *a, void *f, void *x) { return 11; }
int pthread_join(u64 t, void **r) { return 3; }
int pthread_detach(u64 t) { return 3; }
int pthread_attr_init(void *a) { return 0; }
int pthread_attr_destroy(void *a) { return 0; }
int pthread_attr_setguardsize(void *a, u64 n) { return 0; }
int pthread_attr_setstacksize(void *a, u64 n) { return 0; }
int pthread_atfork(void *a, void *b, void *c) { return 0; }
int pthread_key_create(u32 *k, void *d) { static u32 n; *k = n++; return 0; }
int pthread_setspecific(u32 k, const void *v) { return 0; }
u64 pthread_self(void) { return 1; }
int pthread_getcpuclockid(u64 t, int *id) { return 38; }
void power_off(void) { vampi_port_out(0x64, 0xFE); for (;;) asm("cli; hlt"); }   // reset ends the VM
void _exit(int code) { power_off(); __builtin_unreachable(); }

// ---- interrupts ---------------------------------------------------------------------------------
extern u64 gdt[]; extern u8 fault_stubs[], tick_stub[];
u64 tick_count, (*tick_handler)(u64);
static struct { u16 lo, sel, flags, mid; u32 hi, zero; } idt[256];
static u8 tick_stack[16384] __attribute__((aligned(16)));
static struct __attribute__((packed)) { u32 r0; u64 rsp[3], r1, ist[7], r2; u16 r3, iomap; } tss;
static void gate(int n, u64 at, int ist) { idt[n].lo = at; idt[n].sel = 8; idt[n].flags = 0x8E00 | ist; idt[n].mid = at >> 16; idt[n].hi = at >> 32; }
void fault(u32 n, u64 *frame) {
    u64 at; asm("mov %%cr2, %0" : "=r"(at));
    dprintf(2, "cpu exception %u, address %lx, stack %lx %lx\n", n, at, frame[0], frame[1]);
    power_off();
}
void vampi_on_timer(u64 (*handler)(u64)) { tick_handler = handler; }
void vampi_interrupts(u8 on) { if (on) asm("sti"); else asm("cli"); }
u64 vampi_ticks(void) { return *(volatile u64 *)&tick_count; }

// ---- boot -------------------------------------------------------------------------------------
void machine_init(void) {
    u32 a = 0x40000001, b, c = 0, d;
    asm("cpuid" : "+a"(a), "=b"(b), "+c"(c), "=d"(d));
    if (a & 8) { wrmsr(0x4b564d00, (u64)&wall); wrmsr(0x4b564d01, (u64)&sys | 1); }
    for (int i = 0; i < 32; i++) gate(i, (u64)fault_stubs + i * 16, 0);
    gate(32, (u64)tick_stub, 1);
    tss.ist[0] = (u64)(tick_stack + sizeof tick_stack); tss.iomap = sizeof tss;
    u64 t = (u64)&tss;
    gdt[3] = (sizeof tss - 1) | (t & 0xFFFFFF) << 16 | 0x89ul << 40 | (t >> 24 & 0xFF) << 56; gdt[4] = t >> 32;
    struct __attribute__((packed)) { u16 n; u64 at; } r = {sizeof idt - 1, (u64)idt};
    asm("lidt %0; ltr %w1" :: "m"(r), "r"(24));
    vampi_port_out(0x21, 0xFF); vampi_port_out(0xA1, 0xFF);      // the old interrupt controller stays quiet
}
