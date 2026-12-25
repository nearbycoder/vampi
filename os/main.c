// Runs each Blood step, and reports a trap instead of stopping at it.
typedef unsigned long u64;
void vampi_step_hello(void); void vampi_step_heap(void); void vampi_step_glamour(void); void vampi_step_crypt(void);
void vampi_step_file(void); void vampi_step_tasks(void); void vampi_step_timer(void);
void vampi_step_paging(u64 *tables, u64 *frame); u64 vampi_step_trap(u64 n);
void vampi_step_virtio(void); void vampi_step_rng(void); void vampi_step_disk(void); void vampi_step_net(void);
int blood_last_trap_code(void); const char *blood_last_trap_msg(void);
void machine_init(void); void power_off(void); int dprintf(int, const char *, ...);
static u64 tables[1024] __attribute__((aligned(4096))), frame[262144] __attribute__((aligned(0x200000)));

static void done(const char *step) {
    if (blood_last_trap_code()) dprintf(2, "%s: trapped, kernel still up: %s\n", step, blood_last_trap_msg());
}
void boot_main(void) {
    machine_init();
    vampi_step_hello(); done("hello");
    vampi_step_heap(); done("heap");
    vampi_step_glamour(); done("glamour");
    vampi_step_crypt(); done("crypt");
    vampi_step_file(); done("file");
    vampi_step_tasks(); done("tasks");
    vampi_step_timer(); done("timer");
    vampi_step_paging(tables, frame); done("paging");
    vampi_step_trap(9); done("trap");
    vampi_step_virtio(); done("virtio");
    vampi_step_rng(); done("rng");
    vampi_step_disk(); done("disk");
    vampi_step_net(); done("net");
    dprintf(1, "done\n");
    power_off();
}
