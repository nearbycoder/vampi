// Linux: how the desktop looks and notifications, by D-Bus. libdbus is asked for when it runs, so the app starts without it too.
#define _GNU_SOURCE
#include "os.h"
#include <dlfcn.h>
#include <pthread.h>
#include <stdatomic.h>
#include <stdbool.h>
#include <stdlib.h>
#include <time.h>

typedef struct { void *p[16]; } Iter; // DBusMessageIter, and room to spare
typedef struct { const char *name, *message; unsigned bits; void *more; } Error;
static struct {
    void *(*bus_get_private)(int, Error *);
    void (*bus_add_match)(void *, const char *, Error *);
    void (*set_exit)(void *, unsigned);
    unsigned (*read_write)(void *, int);
    void *(*pop)(void *);
    void *(*call)(const char *, const char *, const char *, const char *);
    void *(*send_reply)(void *, void *, int, Error *);
    unsigned (*send)(void *, void *, uint32_t *);
    void (*flush)(void *);
    void (*unref)(void *);
    unsigned (*is_signal)(void *, const char *, const char *);
    unsigned (*init)(void *, Iter *);
    unsigned (*next)(Iter *);
    int (*type)(Iter *);
    void (*recurse)(Iter *, Iter *);
    void (*basic)(Iter *, void *);
    void (*init_append)(void *, Iter *);
    unsigned (*append)(Iter *, int, const void *);
    unsigned (*open)(Iter *, int, const char *, Iter *);
    unsigned (*close)(Iter *, Iter *);
    unsigned (*threads)(void);
    unsigned (*connected)(void *);
    void (*shut)(void *);
    void (*let_go)(void *);
} d;

static void *bus;
static uint64_t window;
static atomic_uint look;
static pthread_mutex_t note_mu = PTHREAD_MUTEX_INITIALIZER;
static char last_note_action[256];

static bool load(void) {
    void *lib = dlopen("libdbus-1.so.3", RTLD_NOW | RTLD_LOCAL);
    if (!lib) return false;
    const struct { void *to; const char *name; } all[] = {
        { &d.bus_get_private, "dbus_bus_get_private" }, { &d.bus_add_match, "dbus_bus_add_match" },
        { &d.set_exit, "dbus_connection_set_exit_on_disconnect" }, { &d.read_write, "dbus_connection_read_write" },
        { &d.pop, "dbus_connection_pop_message" }, { &d.call, "dbus_message_new_method_call" },
        { &d.send_reply, "dbus_connection_send_with_reply_and_block" }, { &d.send, "dbus_connection_send" },
        { &d.flush, "dbus_connection_flush" }, { &d.unref, "dbus_message_unref" }, { &d.is_signal, "dbus_message_is_signal" },
        { &d.init, "dbus_message_iter_init" }, { &d.next, "dbus_message_iter_next" }, { &d.type, "dbus_message_iter_get_arg_type" },
        { &d.recurse, "dbus_message_iter_recurse" }, { &d.basic, "dbus_message_iter_get_basic" },
        { &d.init_append, "dbus_message_iter_init_append" }, { &d.append, "dbus_message_iter_append_basic" },
        { &d.open, "dbus_message_iter_open_container" }, { &d.close, "dbus_message_iter_close_container" },
        { &d.threads, "dbus_threads_init_default" }, { &d.connected, "dbus_connection_get_is_connected" },
        { &d.shut, "dbus_connection_close" }, { &d.let_go, "dbus_connection_unref" },
    };
    for (size_t i = 0; i < sizeof all / sizeof *all; i++) {
        void *f = dlsym(lib, all[i].name);
        if (!f) return false;
        memcpy(all[i].to, &f, sizeof f);
    }
    return true;
}

// A setting may be in a value in a value.
static void heard(const char *space, const char *key, Iter *at) {
    Iter in = *at;
    while (d.type(&in) == 'v') { Iter deeper; d.recurse(&in, &deeper); in = deeper; }
    unsigned was = atomic_load(&look), now = was;
    int type = d.type(&in);
    if (!strcmp(space, "org.freedesktop.appearance") && !strcmp(key, "color-scheme") && type == 'u') {
        uint32_t v = 0;
        d.basic(&in, &v);
        now = (now & LOOK_STILL) | (v == 1 ? LOOK_DARK : v == 2 ? LOOK_LIGHT : 0u);
    } else if (!strcmp(space, "org.freedesktop.appearance") && !strcmp(key, "reduced-motion") && type == 'u') {
        uint32_t v = 0;
        d.basic(&in, &v);
        now = v == 1 ? now | LOOK_STILL : now & ~(unsigned)LOOK_STILL;
    } else if (!strcmp(space, "org.gnome.desktop.interface") && !strcmp(key, "enable-animations") && type == 'b') {
        unsigned v = 1;
        d.basic(&in, &v);
        now = v ? now & ~(unsigned)LOOK_STILL : now | LOOK_STILL;
    } else if (!strcmp(space, "org.kde.kdeglobals.KDE") && !strcmp(key, "AnimationDurationFactor") && type == 's') {
        const char *v = "1";
        d.basic(&in, &v);
        now = v[0] && atof(v) == 0.0 ? now | LOOK_STILL : now & ~(unsigned)LOOK_STILL;
    }
    if (now == was) return;
    atomic_store(&look, now);
    (void)blood_ui_post_event(window, EVENT_LOOK, 0, 0, 0);
}
static void ask(const char *space, const char *key) {
    void *m = d.call("org.freedesktop.portal.Desktop", "/org/freedesktop/portal/desktop", "org.freedesktop.portal.Settings", "Read");
    if (!m) return;
    Iter in;
    d.init_append(m, &in);
    d.append(&in, 's', &space);
    d.append(&in, 's', &key);
    void *r = d.send_reply(bus, m, 2000, NULL);
    d.unref(m);
    if (!r) return;
    if (d.init(r, &in)) heard(space, key, &in);
    d.unref(r);
}
static void *watch(void *none) {
    (void)none;
    d.bus_add_match(bus, "type='signal',interface='org.freedesktop.portal.Settings',member='SettingChanged'", NULL);
    d.bus_add_match(bus, "type='signal',interface='org.freedesktop.Notifications',member='ActionInvoked'", NULL);
    ask("org.freedesktop.appearance", "color-scheme");
    ask("org.gnome.desktop.interface", "enable-animations");
    ask("org.kde.kdeglobals.KDE", "AnimationDurationFactor");
    ask("org.freedesktop.appearance", "reduced-motion");
    while (d.connected(bus)) {
        if (!d.read_write(bus, -1)) break;
        for (void *m; (m = d.pop(bus));) {
            Iter in;
            if (d.is_signal(m, "org.freedesktop.portal.Settings", "SettingChanged") && d.init(m, &in) && d.type(&in) == 's') {
                const char *space = "", *key = "";
                d.basic(&in, &space);
                if (d.next(&in) && d.type(&in) == 's') { d.basic(&in, &key); if (d.next(&in)) heard(space, key, &in); }
            } else if (d.is_signal(m, "org.freedesktop.Notifications", "ActionInvoked") && d.init(m, &in) && d.type(&in) == 'u') {
                uint32_t nid = 0;
                d.basic(&in, &nid);
                if (d.next(&in) && d.type(&in) == 's') {
                    const char *act = "";
                    d.basic(&in, &act);
                    if (act && act[0]) {
                        pthread_mutex_lock(&note_mu);
                        size_t n = strlen(act);
                        if (n >= sizeof last_note_action) n = sizeof last_note_action - 1;
                        memcpy(last_note_action, act, n);
                        last_note_action[n] = 0;
                        pthread_mutex_unlock(&note_mu);
                        (void)blood_ui_post_event(window, EVENT_NOTE, 0, (int64_t)nid, 0);
                    }
                }
            }
            d.unref(m);
        }
    }
    return NULL;
}

uint64_t vampi_os_start(uint64_t host) {
    window = host;
    // Without a session the library would start a bus of its own.
    if ((!getenv("DBUS_SESSION_BUS_ADDRESS") && !getenv("XDG_RUNTIME_DIR")) || !load()) return 0;
    d.threads();
    void *b = d.bus_get_private(0, NULL);
    if (!b) return 0;
    d.set_exit(b, 0);
    bus = b;
    pthread_t t;
    if (pthread_create(&t, NULL, watch, NULL) == 0) pthread_detach(t);
    return 1;
}

int64_t vampi_os_ahead(int64_t ms) {
    time_t t = (time_t)(ms >= 0 ? ms / 1000 : (ms - 999) / 1000);
    struct tm at;
    return localtime_r(&t, &at) ? at.tm_gmtoff / 60 : 0;
}

uint64_t vampi_os_place(uint8_t *out, uint64_t cap) {
    const char *names[] = { "LC_ALL", "LC_TIME", "LANG" };
    for (int i = 0; i < 3; i++) {
        const char *v = getenv(names[i]);
        if (!v || !v[0]) continue;
        char tag[32];
        size_t n = 0;
        while (v[n] && v[n] != '.' && v[n] != '@' && n < sizeof tag - 1) { tag[n] = v[n] == '_' ? '-' : v[n]; n++; }
        tag[n] = 0;
        return !strcmp(tag, "C") || !strcmp(tag, "POSIX") ? give(out, cap, "en-US") : give(out, cap, tag);
    }
    return give(out, cap, "en-US");
}
uint64_t vampi_os_look(void) { return atomic_load(&look); }

static char *text_of(const uint8_t *s, uint64_t n) {
    char *t = malloc(n + 1);
    if (t) { memcpy(t, s, n); t[n] = 0; }
    return t;
}
// The other connection waits for settings all the time, and nothing else gets through it: a notice has one of its own, and a thread, so
// that a slow desktop does not hold up the window.
static void *tell(void *m) {
    void *b = d.bus_get_private(0, NULL);
    if (b) {
        d.set_exit(b, 0);
        d.send(b, m, NULL);
        d.flush(b);
        d.shut(b);
        d.let_go(b);
    }
    d.unref(m);
    return NULL;
}
uint64_t vampi_os_notify_action(const uint8_t *title, uint64_t title_len, const uint8_t *text, uint64_t text_len, const uint8_t *actions, uint64_t actions_len) {
    if (!bus) return 0;
    void *m = d.call("org.freedesktop.Notifications", "/org/freedesktop/Notifications", "org.freedesktop.Notifications", "Notify");
    char *head = text_of(title, title_len), *body = text_of(text, text_len), *acts = text_of(actions, actions_len);
    if (m && head && body) {
        const char *app = "Vampi", *icon = "vampi", *hint = "desktop-entry", *entry = "vampi";
        uint32_t old = 0;
        int32_t stay = -1;
        Iter in, list, pair, value;
        d.init_append(m, &in);
        d.append(&in, 's', &app);
        d.append(&in, 'u', &old);
        d.append(&in, 's', &icon);
        d.append(&in, 's', &head);
        d.append(&in, 's', &body);
        d.open(&in, 'a', "s", &list);
        if (acts && acts[0]) {
            char *p = acts;
            while (*p) {
                char *nl = strchr(p, '\n');
                if (nl) *nl = 0;
                char *tab = strchr(p, '\t');
                if (tab && tab > p && tab[1]) {
                    *tab = 0;
                    const char *id = p, *label = tab + 1;
                    d.append(&list, 's', &id);
                    d.append(&list, 's', &label);
                }
                if (!nl) break;
                p = nl + 1;
            }
        }
        d.close(&in, &list);
        d.open(&in, 'a', "{sv}", &list);
        d.open(&list, 'e', NULL, &pair);
        d.append(&pair, 's', &hint);
        d.open(&pair, 'v', "s", &value);
        d.append(&value, 's', &entry);
        d.close(&pair, &value);
        d.close(&list, &pair);
        d.close(&in, &list);
        d.append(&in, 'i', &stay);
        pthread_t t;
        if (pthread_create(&t, NULL, tell, m) == 0) { pthread_detach(t); m = NULL; }
    }
    if (m) d.unref(m);
    free(head);
    free(body);
    free(acts);
    return 1;
}
uint64_t vampi_os_notify(const uint8_t *title, uint64_t title_len, const uint8_t *text, uint64_t text_len) {
    return vampi_os_notify_action(title, title_len, text, text_len, (const uint8_t *)"", 0);
}
uint64_t vampi_os_note_action(uint8_t *out, uint64_t cap) {
    char buf[256];
    pthread_mutex_lock(&note_mu);
    size_t n = strlen(last_note_action);
    if (n >= sizeof buf) n = sizeof buf - 1;
    memcpy(buf, last_note_action, n);
    buf[n] = 0;
    last_note_action[0] = 0;
    pthread_mutex_unlock(&note_mu);
    return n ? give(out, cap, buf) : 0;
}
// A link comes with the start here, or from a second one by way of the first.
uint64_t vampi_os_given(uint8_t *out, uint64_t cap) { (void)out; (void)cap; return 0; }
// The window has a bar of its own. Tests can ask for the room that a Mac needs: see lab/ref/native/use.mjs.
uint64_t vampi_os_buttons(uint64_t led) { return getenv("VAMPI_LAB_BUTTONS") ? (led ? 84ull : 62ull) << 32 | 44u << 16 | 28u : 0; }
uint64_t vampi_os_grab(uint64_t clicks) { (void)clicks; return 0; }
