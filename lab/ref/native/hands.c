// A pointer and a keyboard for a KWin of a test, which has KWIN_WAYLAND_NO_PERMISSION_CHECKS=1. It does what the lines on its input
// say and answers each with "ok":
//   move X Y   down   up   button CODE 1|0   wheel DX DY   key CODE 1|0 (the numbers of linux/input-event-codes.h)   wait MS
// Built by live.mjs: cc hands.c -lwayland-client
#include <stdio.h>
#include <string.h>
#include <time.h>
#include <wayland-client.h>

static const struct wl_message requests[] = {
    {"authenticate", "ss", (const struct wl_interface *[]){0, 0}}, {"pointer_motion", "ff", (const struct wl_interface *[]){0, 0}},
    {"button", "uu", (const struct wl_interface *[]){0, 0}}, {"axis", "uf", (const struct wl_interface *[]){0, 0}},
    {"touch_down", "2uff", (const struct wl_interface *[]){0, 0, 0}}, {"touch_motion", "2uff", (const struct wl_interface *[]){0, 0, 0}},
    {"touch_up", "2u", (const struct wl_interface *[]){0}}, {"touch_cancel", "2", 0}, {"touch_frame", "2", 0},
    {"pointer_motion_absolute", "3ff", (const struct wl_interface *[]){0, 0}}, {"keyboard_key", "4uu", (const struct wl_interface *[]){0, 0}},
};
static const struct wl_interface fake = {"org_kde_kwin_fake_input", 4, 11, requests, 0, 0};
static struct wl_proxy *hand;
static void found(void *data, struct wl_registry *reg, uint32_t name, const char *what, uint32_t version) {
    (void)data; (void)version;
    if (!strcmp(what, fake.name)) hand = wl_registry_bind(reg, name, &fake, 4);
}
static void lost(void *data, struct wl_registry *reg, uint32_t name) { (void)data; (void)reg; (void)name; }
static const struct wl_registry_listener listener = {found, lost};

int main(void) {
    struct wl_display *d = wl_display_connect(NULL);
    if (!d) { fprintf(stderr, "hands: no display\n"); return 1; }
    struct wl_registry *reg = wl_display_get_registry(d);
    wl_registry_add_listener(reg, &listener, NULL);
    wl_display_roundtrip(d);
    if (!hand) { fprintf(stderr, "hands: this display takes no input from programs\n"); return 1; }
    wl_proxy_marshal(hand, 0, "vampi", "test");
    char line[256];
    double a, b;
    unsigned c, on;
    while (fgets(line, sizeof line, stdin)) {
        if (sscanf(line, "move %lf %lf", &a, &b) == 2) wl_proxy_marshal(hand, 9, wl_fixed_from_double(a), wl_fixed_from_double(b));
        else if (sscanf(line, "button %u %u", &c, &on) == 2) wl_proxy_marshal(hand, 2, c, on);
        else if (!strncmp(line, "down", 4)) wl_proxy_marshal(hand, 2, 0x110, 1);
        else if (!strncmp(line, "up", 2)) wl_proxy_marshal(hand, 2, 0x110, 0);
        else if (sscanf(line, "wheel %lf %lf", &a, &b) == 2) {
            if (b != 0) wl_proxy_marshal(hand, 3, 0, wl_fixed_from_double(b));
            if (a != 0) wl_proxy_marshal(hand, 3, 1, wl_fixed_from_double(a));
        }
        else if (sscanf(line, "key %u %u", &c, &on) == 2) wl_proxy_marshal(hand, 10, c, on);
        else if (sscanf(line, "wait %lf", &a) == 1) { struct timespec t = {(time_t)(a / 1000), (long)(a * 1e6) % 1000000000}; wl_display_flush(d); nanosleep(&t, NULL); }
        if (wl_display_roundtrip(d) < 0) { fprintf(stderr, "hands: the display is gone\n"); return 1; }
        puts("ok");
        fflush(stdout);
    }
    return 0;
}
