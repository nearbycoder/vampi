// Text for ui.android 0.0.19, which draws every run on one line and measures it narrower than it
// draws it. build-android.sh renames the host's two functions, and these stand in front of them:
//
// `blood_ui_measure_text` measures at the size in pixels. At the size in points Android rounds each
// letter's width differently than it does when it draws, and text outgrows its box.
// `blood_ui_present_frame` gives the host one run per line, broken where Blood's layout
// (pkg/ui/host/text.blood) breaks them, and ends a single line that is too wide in an ellipsis.
//
// Delete this file once ui.android does all this. UI thread only.
#include <math.h>
#include <stdlib.h>
#include <string.h>

#include "ui_host_abi.h"
#include "ui_clips.h"

uint64_t vampi_present_lines(uint64_t, const QuadInst *, uint64_t, const TriInst *, uint64_t, const IconRun *,
    uint64_t, const TextRun *, uint64_t, const uint8_t *, uint64_t, const StrokeInst *, uint64_t,
    const ImageInst *, uint64_t, const ClipRect *, uint64_t, uint64_t, uint64_t);

float vampi_measure_points(uint64_t, const uint8_t *, uint64_t, float, uint64_t, const uint8_t *, uint64_t);
float vampi_density(void); // glue.c

float blood_ui_measure_text(uint64_t host, const uint8_t *text, uint64_t len, float size, uint64_t face,
    const uint8_t *family, uint64_t family_len) {
    float px = size * vampi_density();
    // The host measures in sixteenths of a point.
    float used = roundf(px * 16.0f) / 16.0f;
    if (!(used > 0.0f)) return 0.0f;
    return vampi_measure_points(host, text, len, used, face, family, family_len) * size / used;
}

typedef struct { uint32_t off, len; } Line;

// How one text fits one box. Measuring calls into Java, so answers are kept.
typedef struct {
    uint64_t key;
    float pitch;
    bool cut; // draw lines[0], then an ellipsis
    uint32_t count, cap;
    Line *lines;
} Fit;

#define FITS 1024u
static Fit fits[FITS];
static TextRun *runs_out;
static uint8_t *text_out;
static size_t runs_cap, text_cap;
static const uint8_t DOTS[] = {0xE2, 0x80, 0xA6};

typedef struct { uint64_t host; const uint8_t *text; float pt; uint8_t face; } Type;

static float measure(const Type *t, uint32_t from, uint32_t to) {
    return to > from ? blood_ui_measure_text(t->host, t->text + from, to - from, t->pt, t->face, NULL, 0) : 0.0f;
}

static void add_line(Fit *fit, uint32_t from, uint32_t to) {
    if (fit->count == fit->cap) {
        uint32_t cap = fit->cap ? fit->cap * 2u : 4u;
        Line *grown = realloc(fit->lines, cap * sizeof *grown);
        if (grown == NULL) return;
        fit->lines = grown;
        fit->cap = cap;
    }
    fit->lines[fit->count++] = (Line){from, to - from};
}

// The longest [from, end) no wider than `room` that ends between characters: at least one of them.
static uint32_t longest(const Type *t, uint32_t from, uint32_t to, float room) {
    uint32_t first = from + 1u;
    while (first < to && (t->text[first] & 0xC0u) == 0x80u) first++;
    uint32_t fits_to = first, over = to;
    while (fits_to < over) {
        uint32_t mid = fits_to + (over - fits_to + 1u) / 2u;
        while (mid > fits_to && mid < to && (t->text[mid] & 0xC0u) == 0x80u) mid--;
        if (mid == fits_to) { // Only the tail of one character was left below: try the next one.
            mid++;
            while (mid < to && (t->text[mid] & 0xC0u) == 0x80u) mid++;
            if (mid > over) break;
        }
        if (measure(t, from, mid) <= room) {
            fits_to = mid;
        } else {
            over = mid - 1u;
            while (over > fits_to && (t->text[over] & 0xC0u) == 0x80u) over--;
        }
    }
    return fits_to;
}

// Greedy, like the layout: words go on a line while they fit, and a word wider than a line is split.
static void wrap(Fit *fit, const Type *t, uint32_t len, float room) {
    float space = blood_ui_measure_text(t->host, (const uint8_t *)" ", 1, t->pt, t->face, NULL, 0);
    uint32_t start = 0, end = 0; // the line so far
    float used = 0.0f;
    for (uint32_t i = 0; i <= len;) {
        uint32_t word = i;
        while (i < len && t->text[i] != ' ' && t->text[i] != '\n') i++;
        float width = measure(t, word, i);
        float gap = (float)(word - end) * space;
        if (i > word) {
            if (word > start && used + gap + width > room) {
                add_line(fit, start, end);
                start = word;
                used = gap = 0.0f;
            }
            while (used + gap + width > room && start == word) {
                uint32_t part = longest(t, word, i, room);
                if (part >= i) break;
                add_line(fit, word, part);
                start = word = part;
                width = measure(t, word, i);
            }
            used += gap + width;
            end = i;
        }
        if (i == len) break;
        if (t->text[i] == '\n') {
            add_line(fit, start, end);
            start = end = i + 1u;
            used = 0.0f;
        }
        i++;
    }
    add_line(fit, start, end);
}

static uint64_t hash(uint64_t h, const void *bytes, size_t len) {
    const uint8_t *b = bytes;
    for (size_t i = 0; i < len; i++) h = (h ^ b[i]) * 1099511628211uLL;
    return h;
}

static bool tall(const TextRun *r) {
    return (r->align & UI_RUN_TRIM_CAP) == 0u && r->rect[3] > (float)r->size_milli / 16.0f * 2.2f;
}

static const Fit *fit_run(uint64_t host, const TextRun *r, const uint8_t *text) {
    float width = r->rect[2];
    struct { float width, density; uint32_t len; uint16_t size; uint8_t face, tall; } shape = {
        width, vampi_density(), r->byte_len, r->size_milli, r->face, tall(r)};
    _Static_assert(sizeof shape == 16, "no padding to hash");
    uint64_t key = hash(hash(14695981039346656037uLL, &shape, sizeof shape), text + r->byte_off, r->byte_len);
    Fit *fit = &fits[(key ^ (key >> 32)) % FITS];
    if (fit->key == key && fit->count > 0) return fit;

    Type t = {host, text + r->byte_off, (float)r->size_milli / 16.0f, r->face};
    // Before the renderer is ready everything measures 0. Such an answer is used once, not kept.
    fit->key = blood_ui_measure_text(host, DOTS, sizeof DOTS, t.pt, t.face, NULL, 0) > 0.0f ? key : 0;
    fit->count = 0;
    fit->cut = false;
    if (shape.tall) {
        float m[4] = {0};
        fit->pitch = blood_ui_font_metrics(host, t.pt, t.face, m, 4) == 4 ? m[0] + m[1] + m[2] : t.pt * 1.2f;
        wrap(fit, &t, r->byte_len, width + 0.5f); // The box may have been rounded to pixels.
    } else {
        uint32_t end = r->byte_len;
        if (width > 20.0f && measure(&t, 0, end) > width + 1.0f) {
            float dots = blood_ui_measure_text(host, DOTS, sizeof DOTS, t.pt, t.face, NULL, 0);
            end = longest(&t, 0, end, width - dots);
            fit->cut = true;
        }
        add_line(fit, 0, end);
    }
    return fit;
}

static bool reserve(void **at, size_t *cap, size_t need, size_t size) {
    if (need <= *cap) return true;
    size_t next = need + need / 2u + 64u;
    void *grown = realloc(*at, next * size);
    if (grown == NULL) return false;
    *at = grown;
    *cap = next;
    return true;
}

// The heights a run's clip lets through, so lines scrolled out of view are not drawn.
static void clip_span(const TextRun *r, const ClipRect *clips, uint64_t clip_count, float *top, float *bottom) {
    blood_f32x4 box = r->clip;
    if ((r->align & UI_RUN_CLIP_INDEX) != 0u) {
        uint32_t at;
        memcpy(&at, &r->clip, sizeof at);
        if (at >= clip_count) return;
        box = clips[at].rect;
    }
    if (!(box[3] > 0.0f)) return;
    *top = box[1];
    *bottom = box[1] + box[3];
}

uint64_t blood_ui_present_frame(
    uint64_t host, const QuadInst *quads, uint64_t quad_count, const TriInst *tris, uint64_t tri_count,
    const IconRun *icons, uint64_t icon_count, const TextRun *runs, uint64_t run_count, const uint8_t *text,
    uint64_t text_len, const StrokeInst *strokes, uint64_t stroke_count, const ImageInst *images,
    uint64_t image_count, const ClipRect *clips, uint64_t clip_count, uint64_t flags, uint64_t sidebar) {
    size_t n = 0, bytes = (size_t)text_len;
    bool ok = runs != NULL && text != NULL && reserve((void **)&text_out, &text_cap, bytes, 1);
    if (ok) memcpy(text_out, text, bytes);
    for (uint64_t i = 0; ok && i < run_count; i++) {
        const TextRun *r = &runs[i];
        // What the host will skip or scroll sideways (a field's text) goes through as it is.
        bool plain = r->size_milli == 0u || r->byte_len == 0u || r->rgba[3] == 0u || r->shift[0] < 0.0f ||
            (uint64_t)r->byte_off + r->byte_len > text_len || !isfinite(r->rect[2]) || !isfinite(r->rect[3]);
        const Fit *fit = plain ? NULL : fit_run(host, r, text);
        if (fit == NULL || fit->count == 0) {
            ok = reserve((void **)&runs_out, &runs_cap, n + 1u, sizeof *runs_out);
            if (ok) runs_out[n++] = *r;
            continue;
        }
        ok = reserve((void **)&runs_out, &runs_cap, n + fit->count, sizeof *runs_out);
        float top = -INFINITY, bottom = INFINITY;
        clip_span(r, clips, clip_count, &top, &bottom);
        for (uint32_t l = 0; ok && l < fit->count; l++) {
            TextRun line = *r;
            line.byte_off = r->byte_off + fit->lines[l].off;
            line.byte_len = fit->lines[l].len;
            // One line stays centred in a tall box, where a field's full-height caret expects it.
            if (fit->count > 1) {
                float y = (float)l * fit->pitch;
                if (y + fit->pitch > r->rect[3] + 0.5f && l > 0) break;
                line.rect[1] = r->rect[1] + y;
                line.rect[3] = fit->pitch;
                float drawn = line.rect[1] + r->shift[1];
                if (line.byte_len == 0u || drawn + fit->pitch < top || drawn > bottom) continue;
            }
            if (fit->cut) {
                ok = reserve((void **)&text_out, &text_cap, bytes + line.byte_len + sizeof DOTS, 1);
                if (!ok) break;
                memcpy(text_out + bytes, text + line.byte_off, line.byte_len);
                memcpy(text_out + bytes + line.byte_len, DOTS, sizeof DOTS);
                line.byte_off = (uint32_t)bytes;
                line.byte_len += (uint32_t)sizeof DOTS;
                bytes += line.byte_len;
            }
            runs_out[n++] = line;
        }
    }
    if (!ok) { // No text to change, or no memory: the frame as it came.
        return vampi_present_lines(host, quads, quad_count, tris, tri_count, icons, icon_count, runs, run_count,
            text, text_len, strokes, stroke_count, images, image_count, clips, clip_count, flags, sidebar);
    }
    return vampi_present_lines(host, quads, quad_count, tris, tri_count, icons, icon_count, runs_out, n, text_out,
        bytes, strokes, stroke_count, images, image_count, clips, clip_count, flags, sidebar);
}
