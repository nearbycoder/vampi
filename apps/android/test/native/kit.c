// Three functions of the toolkit that do nothing on a computer without a desktop, handed to the stand-in in phone.c.
#include <stdint.h>
float phone_measure_text(uint64_t, const uint8_t *, uint64_t, float, uint64_t, const uint8_t *, uint64_t);
uint64_t phone_font_metrics(uint64_t, float, uint64_t, float *, uint64_t);
uint64_t phone_present_frame(uint64_t, const void *, uint64_t, const void *, uint64_t, const void *, uint64_t, const void *, uint64_t, const uint8_t *, uint64_t,
    const void *, uint64_t, const void *, uint64_t, const void *, uint64_t, uint64_t, uint64_t);

float blood_ui_measure_text(uint64_t h, const uint8_t *t, uint64_t n, float size, uint64_t face, const uint8_t *f, uint64_t fn) { return phone_measure_text(h, t, n, size, face, f, fn); }
uint64_t blood_ui_font_metrics(uint64_t h, float size, uint64_t face, float *out, uint64_t cap) { return phone_font_metrics(h, size, face, out, cap); }
uint64_t blood_ui_present_frame(uint64_t h, const void *q, uint64_t qn, const void *t, uint64_t tn, const void *i, uint64_t in, const void *r, uint64_t rn,
    const uint8_t *x, uint64_t xn, const void *s, uint64_t sn, const void *m, uint64_t mn, const void *c, uint64_t cn, uint64_t flags, uint64_t side) {
    return phone_present_frame(h, q, qn, t, tn, i, in, r, rn, x, xn, s, sn, m, mn, c, cn, flags, side);
}
