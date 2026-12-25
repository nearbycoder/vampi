// What the app needs of a system beyond a window: apps/desktop/os.blood says what each is. One file for each system.
#pragma once
#include <stdint.h>
#include <string.h>

uint64_t blood_ui_post_event(uint64_t host, uint64_t kind, uint64_t mods, int64_t a, int64_t b);
uint64_t vampi_os_start(uint64_t host);
int64_t vampi_os_ahead(int64_t ms);
uint64_t vampi_os_place(uint8_t *out, uint64_t cap);
uint64_t vampi_os_look(void);
uint64_t vampi_os_notify(const uint8_t *title, uint64_t title_len, const uint8_t *text, uint64_t text_len);
uint64_t vampi_os_notify_action(const uint8_t *title, uint64_t title_len, const uint8_t *text, uint64_t text_len, const uint8_t *actions, uint64_t actions_len);
uint64_t vampi_os_note_action(uint8_t *out, uint64_t cap);
uint64_t vampi_os_raise(uint64_t host, const uint8_t *token, uint64_t n);
uint64_t vampi_os_given(uint8_t *out, uint64_t cap);
uint64_t vampi_os_turn(uint64_t host);
uint64_t vampi_os_dense(uint64_t host);
uint64_t vampi_os_buttons(uint64_t led);
uint64_t vampi_os_grab(uint64_t clicks);

enum { LOOK_DARK = 1, LOOK_LIGHT = 2, LOOK_STILL = 4 };
#define EVENT_LOOK 0x5644u
#define EVENT_GIVEN 0x5645u
#define EVENT_NOTE 0x5646u

static inline uint64_t give(uint8_t *out, uint64_t cap, const char *text) {
    uint64_t n = strlen(text);
    if (n > cap) return 0;
    memcpy(out, text, n);
    return n;
}
