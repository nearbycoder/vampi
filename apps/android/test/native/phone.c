// A phone that is not there: what glue.c and ui.android are on Android, for this computer, with a person who presses by name.
// scripts/speed-phone.mjs builds it with the shell both phones share and measures how long our own work takes. Nothing is drawn: what
// Blood gives the renderer is counted. Words are as wide as they are long, so the times leave out the platform's text.
#include <math.h>
#include <poll.h>
#include <pthread.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/eventfd.h>
#include <sys/resource.h>
#include <time.h>
#include <unistd.h>

// Exported by the Blood library, in app.blood.
uint64_t vampi_open(const uint8_t *about, size_t len, double now);
void vampi_size(uint64_t, float w, float h, float scale, float top, float right, float bottom, float left, float under, bool still, double now);
bool vampi_touch(uint64_t, uint32_t what, uint32_t finger, float x, float y, double now);
void vampi_edited(uint64_t, const uint8_t *text, size_t len, uint32_t from, uint32_t to, double now);
uint32_t vampi_tell(uint64_t, uint32_t what, const uint8_t *text, size_t len, double now);
double vampi_frame(uint64_t, double now, bool shown);
void vampi_took(uint64_t, double *out, size_t len);
void vampi_run(uint64_t job);
void blood_thread_enter(void);
void blood_thread_leave(void);

enum { TELL_AWAKE = 1, TELL_LINK = 3, TELL_BACK = 4, TELL_READER = 10 };
enum { MOVE = 0, DOWN = 1, UP = 2 };

static double now(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }

// --- What Blood asks of the phone ---

static int wake_fd = -1;
static char *names;
static uint64_t things, shell;
static bool typing;

static void *job_thread(void *job) { blood_thread_enter(); vampi_run((uint64_t)(uintptr_t)job); blood_thread_leave(); return NULL; }
void vampi_host_spawn(uint64_t job) {
    pthread_t t; pthread_attr_t a;
    pthread_attr_init(&a); pthread_attr_setdetachstate(&a, PTHREAD_CREATE_DETACHED); pthread_attr_setstacksize(&a, 4u << 20);
    if (pthread_create(&t, &a, job_thread, (void *)(uintptr_t)job) != 0) abort();
}
void vampi_host_wake(void) { uint64_t one = 1; if (write(wake_fd, &one, sizeof one) < 0) { } }
void vampi_host_log(const uint8_t *t, size_t n) { fprintf(stderr, "%.*s\n", (int)n, (const char *)t); }
int32_t vampi_host_ahead(int64_t ms) { time_t at = ms / 1000; struct tm l; localtime_r(&at, &l); return (int32_t)(l.tm_gmtoff / 60); }
double vampi_host_wall(void) { struct timespec t; clock_gettime(CLOCK_REALTIME, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }
void vampi_host_secret_save(const uint8_t *a, size_t n, const uint8_t *b, size_t m) { (void)a; (void)n; (void)b; (void)m; }
uint64_t vampi_host_secret_load(const uint8_t *a, size_t n, uint8_t *out, size_t cap) { (void)a; (void)n; (void)out; (void)cap; return 0; }
void vampi_host_browse(const uint8_t *t, size_t n) { (void)t; (void)n; }
void vampi_host_copy(const uint8_t *t, size_t n) { (void)t; (void)n; }
void vampi_host_paste(void) {}
void vampi_host_notify(const uint8_t *a, size_t n, const uint8_t *b, size_t m) { (void)a; (void)n; (void)b; (void)m; }
void vampi_host_edit(const uint8_t *t, size_t n, uint32_t a, uint32_t b, uint32_t k) { (void)t; (void)n; (void)a; (void)b; (void)k; typing = true; }
void vampi_host_edit_end(void) { typing = false; }
void vampi_host_menu(float x, float y) { (void)x; (void)y; }
void vampi_host_pick(const uint8_t *a, size_t n, const uint8_t *b, size_t m) { (void)a; (void)n; (void)b; (void)m; }
void vampi_host_tint(uint32_t rgb) { (void)rgb; }
void vampi_host_names(const uint8_t *t, size_t n) { free(names); names = malloc(n + 1); memcpy(names, t, n); names[n] = 0; }
void vampi_host_photo(uint32_t n, uint32_t most, const uint8_t *u, size_t len) { (void)n; (void)most; (void)u; (void)len; }
void vampi_host_photo_drop(uint32_t n) { (void)n; }
uint64_t vampi_host_font(uint32_t face, uint8_t *out, size_t cap) { (void)face; (void)out; (void)cap; return 0; }
void vampi_host_knock(void) {}
void vampi_host_scan(const uint8_t *t, size_t n) { (void)t; (void)n; }
int32_t vampi_host_loaded(uint64_t vm) { (void)vm; return 0; }

float phone_measure_text(uint64_t h, const uint8_t *t, uint64_t n, float size, uint64_t face, const uint8_t *f, uint64_t fn) {
    (void)h; (void)face; (void)f; (void)fn;
    float w = 0;
    for (uint64_t i = 0; i < n; i++) if ((t[i] & 0xC0) != 0x80) w += strchr(" il.,:;'|!", t[i]) != NULL ? 0.28f : 0.55f;
    return w * size;
}
uint64_t phone_font_metrics(uint64_t h, float size, uint64_t face, float *out, uint64_t cap) {
    (void)h; (void)face;
    if (cap < 4) return 0;
    out[0] = size * 0.93f; out[1] = size * 0.24f; out[2] = 0; out[3] = size * 0.72f;
    return 4;
}
uint64_t phone_present_frame(uint64_t h, const void *q, uint64_t qn, const void *t, uint64_t tn, const void *i, uint64_t in, const void *r, uint64_t rn,
    const uint8_t *x, uint64_t xn, const void *s, uint64_t sn, const void *m, uint64_t mn, const void *c, uint64_t cn, uint64_t flags, uint64_t side) {
    (void)h; (void)q; (void)t; (void)i; (void)r; (void)x; (void)xn; (void)s; (void)m; (void)c; (void)cn; (void)flags; (void)side;
    things = qn + tn + in + rn + sn + mn;
    return 1;
}

// --- The screen: a picture every sixtieth of a second when one is wanted ---

#define BEAT (1000.0 / 60.0)
static double turns[200000], begun, wants = 0, press_work;
static int turns_n;
static bool pressed;
static double presses[4000];
// The same by the clock of this thread's processor time, which other programs on the computer hold up far less.
static double turns_cpu[200000], presses_cpu[4000], press_cpu;
static double busy(void) { struct timespec t; clock_gettime(CLOCK_THREAD_CPUTIME_ID, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }
static int presses_n;

// `vampi_took` forgets what it said.
static double core_ms, view_ms;
static double cores[200000], views[200000];
static double pictures(void) { double t[4]; static double all; vampi_took(shell, t, 4); all += t[0]; core_ms = t[1]; view_ms = t[2]; return all; }

// One turn. How long it took is kept when a picture came of it.
static void turn(void) {
    double b = busy(), from = now(), was = pictures(), wait = vampi_frame(shell, from, true), took = now() - from, work = busy() - b;
    if (pictures() > was && turns_n < 200000) { cores[turns_n] = core_ms; views[turns_n] = view_ms; turns_cpu[turns_n] = work; turns[turns_n++] = took; }
    if (pressed) { presses_cpu[presses_n % 4000] = work + press_cpu; presses[presses_n++ % 4000] = took + press_work; pressed = false; }
    wants = wait < 0 ? INFINITY : from + wait;
}
// Lets time go on until then, as Screen.java does.
static void live(double until) {
    for (;;) {
        double t = now();
        if (t >= until) return;
        double next = wants <= t ? begun + ceil((t - begun) / BEAT) * BEAT : wants, stop = fmin(next, until);
        struct pollfd p = {wake_fd, POLLIN, 0};
        struct timespec left = {0, (long)(fmin(fmax(stop - t, 0), 900) * 1e6)};
        if (ppoll(&p, 1, &left, NULL) > 0) { uint64_t n; if (read(wake_fd, &n, sizeof n) > 0) wants = 0; if (now() < begun + ceil((now() - begun) / BEAT) * BEAT) { double b = begun + ceil((now() - begun) / BEAT) * BEAT - now(); usleep((useconds_t)(b * 1000)); } turn(); continue; }
        if (next <= until && now() >= next) turn();
    }
}
static void wait_ms(double ms) { live(now() + ms); }

static void reader(bool on) { vampi_tell(shell, TELL_READER, (const uint8_t *)"on", on ? 2 : 0, now()); wants = 0; if (on) wait_ms(40); }

// Where something is by how its name begins, the last of them with `last`.
static bool find(const char *name, bool last, float *x, float *y) {
    char want[300];
    snprintf(want, sizeof want, "\"name\":\"%s", name);
    char *at = NULL;
    for (char *p = names; p != NULL && (p = strstr(p, want)) != NULL; p++) { at = p; if (!last) break; }
    float b[4];
    char *box = at != NULL ? strstr(at, "\"at\":[") : NULL;
    if (box == NULL || sscanf(box + 6, "%f,%f,%f,%f", b, b + 1, b + 2, b + 3) != 4) return false;
    *x = b[0] + b[2] / 2; *y = b[1] + b[3] / 2;
    return true;
}
static void need(const char *name, bool last, float *x, float *y) {
    for (double until = now() + 15000; !find(name, last, x, y); wait_ms(20)) if (now() > until) { fprintf(stderr, "waited for “%s”. There is:\n%.6000s\n", name, names); exit(1); }
}
// As Screen.java: a still page answers a press right away, a moving one with its next picture.
static void touch(uint32_t what, float x, float y) {
    double t = now(), b = busy();
    bool still = wants > t, draw = vampi_touch(shell, what, 0, x, y, t);
    press_work = now() - t;
    press_cpu = busy() - b;
    if (what == UP) pressed = true;
    if (draw) { wants = 0; if (still && what != MOVE) turn(); }
}
static void tap(float x, float y) { touch(DOWN, x, y); wait_ms(30); touch(UP, x, y); }
static void press(const char *name) { float x, y; need(name, false, &x, &y); wait_ms(60); need(name, false, &x, &y); tap(x, y); wait_ms(120); }
static void write_in(const char *name, const char *text) {
    press(name);
    for (double until = now() + 3000; !typing && now() < until;) wait_ms(20);
    vampi_edited(shell, (const uint8_t *)text, strlen(text), (uint32_t)strlen(text), (uint32_t)strlen(text), now());
    wants = 0;
    wait_ms(60);
}
static void drag(float x, float y, float dy, double ms) {
    double from = now();
    touch(DOWN, x, y);
    for (double t; (t = now() - from) < ms;) { touch(MOVE, x, y + dy * (float)(t / ms)); wait_ms(4); }
    touch(UP, x, y + dy);
}

// --- What is said ---

static int by_size(const void *a, const void *b) { double d = *(const double *)a - *(const double *)b; return d < 0 ? -1 : d > 0; }
static void tell(const char *what, double *l, int n) {
    if (n == 0) { printf("%-46s nothing\n", what); return; }
    qsort(l, (size_t)n, sizeof *l, by_size);
    printf("%-46s half %6.2f  95th %6.2f  most %6.2f ms  of %d\n", what, l[n / 2], l[(int)(n * 0.95)], l[n - 1], n);
    fflush(stdout);
}
static void parts(void) { tell("  of a picture: pages and layout", cores, turns_n); tell("  of a picture: what the renderer gets", views, turns_n); }
static void again(void) { turns_n = 0; presses_n = 0; }
static double cpu(void) { struct rusage r; getrusage(RUSAGE_SELF, &r); return (r.ru_utime.tv_sec + r.ru_stime.tv_sec) * 1e3 + (r.ru_utime.tv_usec + r.ru_stime.tv_usec) / 1e3; }
static long memory(void) { long kb = 0; char line[200]; FILE *f = fopen("/proc/self/status", "r"); while (f != NULL && fgets(line, sizeof line, f)) if (sscanf(line, "VmRSS: %ld", &kb) == 1) break; if (f != NULL) fclose(f); return kb / 1024; }

// phone LINK FOLDER PAGE NOTES: PAGE is what makes the agent write a page of 100 nodes, and NOTES one with all records.
int phone(int argc, char **argv) {
    if (argc < 5) return 2;
    char about[2000];
    wake_fd = eventfd(0, EFD_NONBLOCK);
    begun = now();
    int n = snprintf(about, sizeof about, "{\"seed\":\"%016llx\",\"name\":\"Phone\",\"dir\":\"%s\",\"place\":\"Europe/Berlin\\nen-US\",\"width\":411,\"height\":891,\"scale\":2.625,\"insets\":[24,0,24,0],\"still\":false,\"link\":\"\"}", (unsigned long long)(now() * 1e6), argv[2]);
    double from = now();
    shell = vampi_open((const uint8_t *)about, (size_t)n, from);
    if (shell == 0) { fprintf(stderr, "it does not open\n"); return 1; }
    vampi_size(shell, 411, 891, 2.625f, 24, 0, 24, 0, 0, false, now());
    wants = 0;
    turn();
    printf("%-46s %.0f ms\n", "Start to the first picture", now() - from);
    vampi_tell(shell, TELL_AWAKE, NULL, 0, now());
    vampi_tell(shell, TELL_READER, (const uint8_t *)"on", 2, now());
    vampi_tell(shell, TELL_LINK, (const uint8_t *)argv[1], strlen(argv[1]), now());
    wants = 0;
    float x, y;
    need("Connect\"", true, &x, &y); wait_ms(400); tap(x, y); // The whole name: the question begins with it too.
    from = now();
    need("Ask for anything", false, &x, &y);
    printf("%-46s %.0f ms\n", "Paired, and home is there", now() - from);
    wait_ms(1500);

    // The page of 100 nodes, made by the agent.
    press("Chat"); write_in("Message", argv[3]); press("Send"); need("Open Hundred", false, &x, &y); wait_ms(600); press("Open Hundred"); need("Next", false, &x, &y);
    wait_ms(400); reader(false); wait_ms(1200); again();
    for (int i = 0; i < 60; i++) { tap(x, y); wait_ms(50); }
    tell("Press that writes 100 nodes anew, all our work", presses, presses_n); tell("  of the processor", presses_cpu, presses_n); parts();
    printf("%-46s %llu\n", "  things drawn", (unsigned long long)things);

    // Between the tabs.
    float at[4][2];
    reader(true);
    const char *tabs[4] = {"Home", "Pages", "Change", "Chat"};
    for (int i = 0; i < 4; i++) need(tabs[i], true, &at[i][0], &at[i][1]);
    reader(false);
    for (int k = 0; k < 9; k++) { if (k == 1) again(); for (int i = 0; i < 4; i++) if (i != 2) { tap(at[i][0], at[i][1]); wait_ms(140); } }
    tell("Press on a tab to a picture, our work", presses, presses_n); tell("  of the processor", presses_cpu, presses_n); parts();

    // Nothing happens.
    tap(at[0][0], at[0][1]); wait_ms(3000); again();
    double was = cpu(), of = now();
    wait_ms(5000);
    printf("%-46s %d pictures, %.1f ms of the processor in %.0f ms\n", "Idle at home", turns_n, cpu() - was, now() - of);

    // A page with 50,000 records, thrown through. The agent makes it.
    reader(true); press("Chat"); press("New chat"); write_in("Message", argv[4]); press("Send"); need("Open Notes", false, &x, &y); wait_ms(600); press("Open Notes"); need("50000 notes", false, &x, &y);
    wait_ms(1200); reader(false); again();
    for (int i = 0; i < 14; i++) { drag(200, 700, -520, 70); wait_ms(420); }
    tell("Thrown through 50,000 records, a picture", turns, turns_n); tell("  of the processor", turns_cpu, turns_n); parts();
    wait_ms(1500);

    // A page of the library, opened again and again.
    reader(true);
    static double opens[100];
    int opened = 0;
    for (int i = 0; i < 9; i++) {
        need("Pages", true, &x, &y); tap(x, y); wait_ms(500); need("Afterimage", false, &x, &y); wait_ms(200);
        touch(DOWN, x, y); wait_ms(30);
        double t = now();
        touch(UP, x, y); // Often the page is there when this returns.
        for (wants = 0; !find("Afterimage: page menu", false, &x, &y) || !find("Grid of", false, &x, &y);) { wait_ms(2); if (now() - t > 10000) { fprintf(stderr, "Afterimage does not open. There is:\n%.3000s\n", names); return 1; } }
        if (i > 0) opens[opened++] = now() - t;
        wait_ms(400);
    }
    tell("A library page opens, warm, press to picture", opens, opened);

    // An answer that streams.
    press("Chat"); press("New chat"); write_in("Message", "RUN:long"); press("Send"); reader(false); again();
    wait_ms(4500);
    tell("An answer of 20 kB streams, a picture", turns, turns_n); tell("  of the processor", turns_cpu, turns_n); parts();
    printf("%-46s %ld MB\n", "Memory of the whole process", memory());
    return 0;
}
