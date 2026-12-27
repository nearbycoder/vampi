// What the toolkit's window on Linux lacks. scripts/desktop-cc.sh puts it into its code, before the part for Wayland: more shapes of the
// pointer, scrolling sideways, with two fingers, and the end of that, and to come to the front. The rest of the platform is in os_linux.c.
#pragma once
#include "xdg-activation-v1-client-protocol.h"
#include "xdg-activation-v1-protocol.c"

static struct wl_pointer_listener vampi_theirs, vampi_ours;
static struct xdg_activation_v1 *vampi_front;
static uint32_t vampi_kind; // of the pointer, where the toolkit does not know it, or 0

// The kinds of apps/desktop/shell.blood after those of ui.PointerCursor.
static const uint32_t vampi_shapes[] = { 16u, 17u, 8u, 13u, 15u, 33u };
static bool vampi_put_cursor(LinuxShell *s) {
    if (!vampi_kind || !s->cur_dev || !s->ptr_inside) return true;
    wp_cursor_shape_device_v1_set_shape(s->cur_dev, s->ptr_serial, vampi_shapes[vampi_kind - UI_CURSOR_RESIZE_NS - 1u]);
    return wl_display_flush(s->wl_dpy) >= 0 || errno == EAGAIN;
}
static void vampi_global(void *d, struct wl_registry *r, uint32_t name, const char *iface, uint32_t version) {
    (void)d; (void)version;
    if (!vampi_front && strcmp(iface, xdg_activation_v1_interface.name) == 0) vampi_front = wl_registry_bind(r, name, &xdg_activation_v1_interface, 1);
}
static void vampi_global_gone(void *d, struct wl_registry *r, uint32_t name) { (void)d; (void)r; (void)name; }
static const struct wl_registry_listener vampi_globals = { vampi_global, vampi_global_gone };

static void vampi_enter(void *d, struct wl_pointer *p, uint32_t ser, struct wl_surface *sf, wl_fixed_t x, wl_fixed_t y) {
    vampi_theirs.enter(d, p, ser, sf, x, y);
    (void)vampi_put_cursor(d);
}
static void vampi_axis(void *d, struct wl_pointer *p, uint32_t t, uint32_t axis, wl_fixed_t v) {
    LinuxShell *s = d;
    (void)p; (void)t;
    // A notch, which is 15 here, is 24 on every other system. Shift turns it to the side.
    int32_t by = clamp_fp16(-wl_fixed_to_double(v) * (s->axis_fine ? 1.0 : 1.6));
    uint32_t mods = s->axis_fine ? UI_WHEEL_PRECISE | UI_WHEEL_PHASE_CHANGED << UI_WHEEL_PHASE_SHIFT : s->xkb_st ? xkb_mods(s->xkb_st) : 0u;
    bool down = axis == WL_POINTER_AXIS_VERTICAL_SCROLL;
    ui_linux_push(s, (HostEvent){ .kind = EV_SCROLL, .mods = mods, .a = down ? 0 : by, .b = down ? by : 0, .t_ns = mono_ns() });
}
// Two fingers left the pad: the shell lets the page run on.
static void vampi_stop(void *d, struct wl_pointer *p, uint32_t t, uint32_t axis) {
    vampi_theirs.axis_stop(d, p, t, axis);
    ui_linux_push(d, (HostEvent){ .kind = EV_SCROLL, .mods = UI_WHEEL_PRECISE | UI_WHEEL_PHASE_ENDED << UI_WHEEL_PHASE_SHIFT, .t_ns = mono_ns() });
}
static int vampi_listen(struct wl_pointer *p, const struct wl_pointer_listener *l, void *d) {
    static bool asked;
    LinuxShell *s = d;
    vampi_theirs = vampi_ours = *l;
    vampi_ours.enter = vampi_enter;
    vampi_ours.axis = vampi_axis;
    vampi_ours.axis_stop = vampi_stop;
    if (!asked && s->wl_dpy) {
        asked = true;
        struct wl_registry *r = wl_display_get_registry(s->wl_dpy);
        if (r) (void)wl_registry_add_listener(r, &vampi_globals, s);
    }
    return (wl_pointer_add_listener)(p, &vampi_ours, d);
}
#define wl_pointer_add_listener(p, l, d) vampi_listen(p, l, d)

// On X11 the shapes are letters of a font.
static uint64_t vampi_x11_cursor(LinuxShell *s, uint32_t kind) {
    static const uint8_t letters[] = { 60u, 52u, 34u, 52u, 0u, 60u };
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
uint64_t blood_ui_set_cursor_plain(uint64_t host, uint32_t kind);
uint64_t blood_ui_set_cursor(uint64_t host, uint32_t kind) {
    const uint32_t more = UI_CURSOR_RESIZE_NS + 1u;
    if (kind >= more + sizeof vampi_shapes / sizeof *vampi_shapes) return 0u;
    vampi_kind = kind < more ? 0u : kind;
    if (kind < more) return blood_ui_set_cursor_plain(host, kind);
    BORROW_SHELL(s, host);
    if (!s || s->dead) return 0u;
    if (s->kind == UI_SURFACE_XCB) return s->xcb ? vampi_x11_cursor(s, kind - more) : 0u;
    return s->kind != UI_SURFACE_WAYLAND || (s->cur_mgr && vampi_put_cursor(s));
}

// To the front, for a second start of the app: `token` is what the desktop gave that one.
uint64_t vampi_os_raise(uint64_t host, const uint8_t *token, uint64_t n) {
    BORROW_SHELL(s, host);
    if (!s || s->dead) return 0u;
    if (s->kind == UI_SURFACE_WAYLAND) {
        char word[256];
        if (!vampi_front || n == 0u || n >= sizeof word) return 0u;
        memcpy(word, token, n);
        word[n] = 0;
        xdg_activation_v1_activate(vampi_front, word, s->wl_surf);
        (void)wl_display_flush(s->wl_dpy);
        return 1u;
    }
    if (s->kind != UI_SURFACE_XCB) return 0u;
    xcb_intern_atom_reply_t *a = xcb_intern_atom_reply(s->xcb, xcb_intern_atom(s->xcb, 0, 18, "_NET_ACTIVE_WINDOW"), NULL);
    if (!a) return 0u;
    xcb_client_message_event_t e = { .response_type = XCB_CLIENT_MESSAGE, .format = 32, .window = s->xwin, .type = a->atom, .data.data32 = { 1u } };
    free(a);
    xcb_window_t root = xcb_setup_roots_iterator(xcb_get_setup(s->xcb)).data->root;
    (void)xcb_send_event(s->xcb, 0, root, XCB_EVENT_MASK_SUBSTRUCTURE_REDIRECT | XCB_EVENT_MASK_SUBSTRUCTURE_NOTIFY, (const char *)&e);
    (void)xcb_flush(s->xcb);
    return 1u;
}

// Waits until the last picture is on the screen, so that the next one is made of what is known then.
uint64_t vampi_os_turn(uint64_t host) {
    BORROW_SHELL(s, host);
    if (!s || s->dead || s->kind != UI_SURFACE_WAYLAND || !s->frame_cb || s->frame_skipped) return 0u;
    (void)wayland_frame_ready(s);
    return 1u;
}

// The toolkit tells how many pixels it paints only of a window that is not on a screen.
uint64_t vampi_os_dense(uint64_t host) {
    BORROW_SHELL(s, host);
    return s && !s->dead ? (uint64_t)(effective_scale(s) * 1000.0f + 0.5f) : 0u;
}
