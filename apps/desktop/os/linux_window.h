// What the toolkit's window on Linux lacks. scripts/desktop-cc.sh puts it into its code, before the part for Wayland: the shape of the
// pointer, that it left the window, and scrolling sideways, with two fingers, and the end of that. The rest of the platform is in os_linux.c.
#pragma once
#include "cursor-shape-v1-client-protocol.h"
// The protocol names a pen, which is not used here.
static const struct wl_interface vampi_pen = { "zwp_tablet_tool_v2", 1, 0, NULL, 0, NULL };
#define zwp_tablet_tool_v2_interface vampi_pen
#include "cursor-shape-v1-protocol.c"
#undef zwp_tablet_tool_v2_interface

#define VAMPI_LEFT 0x5642u // LEFT_EVENT in apps/desktop/shell.blood

static struct wl_pointer_listener vampi_theirs, vampi_ours;
static struct {
    struct wp_cursor_shape_manager_v1 *mgr;
    struct wp_cursor_shape_device_v1 *dev;
    uint32_t serial, kind, fine;
    bool inside, asked;
} vampi_ptr;

// The kinds of ui.PointerCursor and, after them, those of apps/desktop/shell.blood.
static const uint32_t vampi_shapes[] = { 1u, 4u, 9u, 26u, 27u, 16u, 17u, 8u, 13u, 15u, 33u };
static void vampi_put_cursor(LinuxShell *s) {
    if (!vampi_ptr.dev || !vampi_ptr.inside) return;
    wp_cursor_shape_device_v1_set_shape(vampi_ptr.dev, vampi_ptr.serial, vampi_shapes[vampi_ptr.kind]);
    if (s->wl_dpy) (void)wl_display_flush(s->wl_dpy);
}
static void vampi_global(void *d, struct wl_registry *r, uint32_t name, const char *iface, uint32_t version) {
    (void)version;
    LinuxShell *s = d;
    if (vampi_ptr.mgr || strcmp(iface, wp_cursor_shape_manager_v1_interface.name) != 0) return;
    vampi_ptr.mgr = wl_registry_bind(r, name, &wp_cursor_shape_manager_v1_interface, 1);
    if (vampi_ptr.mgr && s->wl_ptr) vampi_ptr.dev = wp_cursor_shape_manager_v1_get_pointer(vampi_ptr.mgr, s->wl_ptr);
    vampi_put_cursor(s);
}
static void vampi_global_gone(void *d, struct wl_registry *r, uint32_t name) { (void)d; (void)r; (void)name; }
static const struct wl_registry_listener vampi_globals = { vampi_global, vampi_global_gone };

static void vampi_enter(void *d, struct wl_pointer *p, uint32_t ser, struct wl_surface *sf, wl_fixed_t x, wl_fixed_t y) {
    vampi_theirs.enter(d, p, ser, sf, x, y);
    vampi_ptr.serial = ser;
    vampi_ptr.inside = true;
    vampi_put_cursor(d);
    vampi_theirs.motion(d, p, 0u, x, y);
}
static void vampi_leave(void *d, struct wl_pointer *p, uint32_t ser, struct wl_surface *sf) {
    vampi_theirs.leave(d, p, ser, sf);
    vampi_ptr.inside = false;
    ui_linux_push(d, (HostEvent){ .kind = VAMPI_LEFT, .t_ns = mono_ns() });
}
static void vampi_axis(void *d, struct wl_pointer *p, uint32_t t, uint32_t axis, wl_fixed_t v) {
    LinuxShell *s = d;
    if (axis == WL_POINTER_AXIS_VERTICAL_SCROLL && !s->axis_fine) { vampi_theirs.axis(d, p, t, axis, v); return; }
    int32_t by = clamp_fp16(-wl_fixed_to_double(v) * (s->axis_fine ? 1.0 : 2.4));
    uint32_t mods = s->axis_fine ? UI_WHEEL_PRECISE | UI_WHEEL_PHASE_CHANGED << UI_WHEEL_PHASE_SHIFT : 0u;
    bool down = axis == WL_POINTER_AXIS_VERTICAL_SCROLL;
    ui_linux_push(s, (HostEvent){ .kind = EV_SCROLL, .mods = mods, .a = down ? 0 : by, .b = down ? by : 0, .t_ns = mono_ns() });
}
// Two fingers left the pad: the shell lets the page run on.
static void vampi_stop(void *d, struct wl_pointer *p, uint32_t t, uint32_t axis) {
    vampi_theirs.axis_stop(d, p, t, axis);
    ui_linux_push(d, (HostEvent){ .kind = EV_SCROLL, .mods = UI_WHEEL_PRECISE | UI_WHEEL_PHASE_ENDED << UI_WHEEL_PHASE_SHIFT, .t_ns = mono_ns() });
}
static int vampi_listen(struct wl_pointer *p, const struct wl_pointer_listener *l, void *d) {
    LinuxShell *s = d;
    vampi_theirs = vampi_ours = *l;
    vampi_ours.enter = vampi_enter;
    vampi_ours.leave = vampi_leave;
    vampi_ours.axis = vampi_axis;
    vampi_ours.axis_stop = vampi_stop;
    if (vampi_ptr.dev) { wp_cursor_shape_device_v1_destroy(vampi_ptr.dev); vampi_ptr.dev = NULL; }
    if (vampi_ptr.mgr) vampi_ptr.dev = wp_cursor_shape_manager_v1_get_pointer(vampi_ptr.mgr, p);
    else if (!vampi_ptr.asked && s->wl_dpy) {
        vampi_ptr.asked = true;
        struct wl_registry *r = wl_display_get_registry(s->wl_dpy);
        if (r) (void)wl_registry_add_listener(r, &vampi_globals, s);
    }
    return (wl_pointer_add_listener)(p, &vampi_ours, d);
}
#define wl_pointer_add_listener(p, l, d) vampi_listen(p, l, d)

// On X11 the shapes are letters of a font.
static uint64_t vampi_x11_cursor(LinuxShell *s, uint32_t kind) {
    static const uint8_t letters[] = { 68u, 60u, 152u, 108u, 116u, 60u, 52u, 34u, 52u, 0u, 60u };
    xcb_font_t font = xcb_generate_id(s->xcb);
    xcb_cursor_t cursor = xcb_generate_id(s->xcb);
    (void)xcb_open_font(s->xcb, font, 6, "cursor");
    (void)xcb_create_glyph_cursor(s->xcb, cursor, font, font, letters[kind], (uint16_t)(letters[kind] + 1u), 0, 0, 0, 0xffffu, 0xffffu, 0xffffu);
    (void)xcb_change_window_attributes(s->xcb, s->xwin, XCB_CW_CURSOR, &cursor);
    (void)xcb_free_cursor(s->xcb, cursor);
    (void)xcb_close_font(s->xcb, font);
    (void)xcb_flush(s->xcb);
    return 1u;
}
uint64_t blood_ui_set_cursor(uint64_t host, uint32_t kind) {
    if (kind >= sizeof vampi_shapes / sizeof *vampi_shapes) return 0u;
    BORROW_SHELL(s, host);
    if (!s || s->dead) return 0u;
    if (s->kind == UI_SURFACE_XCB) return s->xcb ? vampi_x11_cursor(s, kind) : 0u;
    vampi_ptr.kind = kind;
    if (s->kind == UI_SURFACE_WAYLAND) vampi_put_cursor(s);
    return 1u;
}
