// What the toolkit's window on Linux lacks. scripts/desktop-cc.sh puts it into its code, before the part for Wayland: the shape of the
// pointer, that it left the window, scrolling sideways, with two fingers, and the end of that, accents typed before their letter, and to
// come to the front. The rest of the platform is in os_linux.c.
#pragma once
#include <xkbcommon/xkbcommon-compose.h>
#include "cursor-shape-v1-client-protocol.h"
#include "xdg-activation-v1-client-protocol.h"
#include "xdg-activation-v1-protocol.c"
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
static struct xdg_activation_v1 *vampi_front;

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
    if (!vampi_front && strcmp(iface, xdg_activation_v1_interface.name) == 0) { vampi_front = wl_registry_bind(r, name, &xdg_activation_v1_interface, 1); return; }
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

// An accent waits for its letter, as the system's own table for this language has it.
static void vampi_key_down(LinuxShell *s, uint32_t key) {
    static struct xkb_compose_state *letters;
    static bool asked;
    if (!s->xkb_st) return;
    if (!asked) {
        asked = true;
        const char *names[] = { getenv("LC_ALL"), getenv("LC_CTYPE"), getenv("LANG"), "C" };
        int i = 0;
        while (!names[i] || !names[i][0]) i++;
        struct xkb_compose_table *t = xkb_compose_table_new_from_locale(s->xkb_ctx, names[i], XKB_COMPOSE_COMPILE_NO_FLAGS);
        if (t) letters = xkb_compose_state_new(t, XKB_COMPOSE_STATE_NO_FLAGS);
    }
    xkb_keysym_t sym = xkb_state_key_get_one_sym(s->xkb_st, key);
    if (letters && (xkb_mods(s->xkb_st) & (MOD_PRIMARY | MOD_SUPER)) == 0u && xkb_compose_state_feed(letters, sym) == XKB_COMPOSE_FEED_ACCEPTED) {
        enum xkb_compose_status is = xkb_compose_state_get_status(letters);
        if (is == XKB_COMPOSE_COMPOSING) return;
        if (is == XKB_COMPOSE_COMPOSED) {
            xkb_keysym_t made = xkb_compose_state_get_one_sym(letters);
            key_down_sym_repeat(s, made, xkb_keysym_to_utf32(made), false);
        }
        if (is != XKB_COMPOSE_NOTHING) { xkb_compose_state_reset(letters); return; }
    }
    (key_down)(s, key);
}
#define key_down(s, key) vampi_key_down(s, key)
