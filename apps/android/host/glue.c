// The Android half of `vampi_mobile.Host`: it moves bytes between Blood and Host.java, gives jobs a thread,
// wakes the UI thread when one has news, and hands what Blood draws to ui.android's Vulkan renderer.
// No Vampi behaviour lives here. UI thread only, but where it says so.
#include <android/asset_manager_jni.h>
#include <android/bitmap.h>
#include <android/log.h>
#include <android/looper.h>
#include <android/native_window_jni.h>
#include <jni.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/eventfd.h>
#include <sys/syscall.h>
#include <sys/utsname.h>
#include <time.h>
#include <unistd.h>

#include "photos.h"
#include "ui/android/host/android_renderer.h"
#include "ui/android/host/font_assets.h"
#include "ui/android/host/vulkan_android.h"

#define TAG "Vampi"
#define JOB_STACK (4u << 20)
// Match shell.blood.
enum { TELL_SURFACE = 12, TELL_AGAIN = 14 };

// Exported by the Blood library, in app.blood.
uint64_t vampi_open(const uint8_t *about, size_t len, double now);
void vampi_close(uint64_t handle);
void vampi_size(uint64_t handle, float w, float h, float scale, float top, float right, float bottom, float left, float under, bool still, double now);
bool vampi_touch(uint64_t handle, uint32_t what, uint32_t finger, float x, float y, double now);
bool vampi_hover(uint64_t handle, float x, float y, bool inside, double now);
bool vampi_wheel(uint64_t handle, float x, float y, float dx, float dy, double now);
bool vampi_zoom(uint64_t handle, float x, float y, float by, double now);
bool vampi_key(uint64_t handle, const uint8_t *name, size_t len, uint32_t mods, double now);
void vampi_edited(uint64_t handle, const uint8_t *text, size_t len, uint32_t from, uint32_t to, double now);
uint32_t vampi_tell(uint64_t handle, uint32_t what, const uint8_t *text, size_t len, double now);
void vampi_photo(uint64_t handle, uint32_t number, uint32_t w, uint32_t h);
double vampi_frame(uint64_t handle, double now, bool shown);
void vampi_took(uint64_t handle, double *out, size_t len);
void vampi_run(uint64_t job);
void blood_thread_enter(void);
void blood_thread_leave(void);
int32_t blood_last_trap_code(void);
const char *blood_last_trap_msg(void);

static JavaVM *vm;
static jclass host; // Host.java
static struct {
    jmethodID soon, secretSave, secretLoad, browse, copy, paste, notify, edit, editEnd, menu, pick, tint, names, photo, photoDrop, knock, scan;
} say;
static int wake_fd = -1;
static AAssetManager *assets;
static BloodAndroidFonts fonts; // of pages, by the number of their face
static uint64_t shell;

static BloodAndroidRendererOps draws;
static BloodAndroidRenderer *renderer;
static ANativeWindow *window;
static uint32_t window_w, window_h;
static float window_scale;
static bool again, lost; // the last picture did not reach the screen; the GPU went away
static uint64_t drawn_us;

static void check_trap(const char *where) {
    if (blood_last_trap_code() != 0) __android_log_print(ANDROID_LOG_ERROR, TAG, "%s trapped: %s", where, blood_last_trap_msg());
}

// The JNI of this thread. Threads of jobs are attached the first time, and let go in job_thread.
static JNIEnv *jni(void) {
    JNIEnv *env = NULL;
    if ((*vm)->GetEnv(vm, (void **)&env, JNI_VERSION_1_6) != JNI_OK) (*vm)->AttachCurrentThread(vm, &env, NULL);
    return env;
}

static void clear(JNIEnv *env) {
    if (!(*env)->ExceptionCheck(env)) return;
    (*env)->ExceptionDescribe(env);
    (*env)->ExceptionClear(env);
}

static jbyteArray to_java(JNIEnv *env, const uint8_t *text, size_t len) {
    jbyteArray out = (*env)->NewByteArray(env, (jsize)len);
    if (out != NULL && len > 0) (*env)->SetByteArrayRegion(env, out, 0, (jsize)len, (const jbyte *)text);
    clear(env);
    return out;
}

// --- Called by Blood ---

// Blood asks uname which system call numbers to use. An emulator that translates arm64 code
// answers with its own processor, and Blood's waits then end the app, so answer for this code.
int uname(struct utsname *out) {
    int failed = (int)syscall(SYS_uname, out);
    if (failed == 0) strcpy(out->machine, "aarch64");
    return failed;
}

static void *job_thread(void *arg) {
    blood_thread_enter();
    vampi_run((uint64_t)(uintptr_t)arg);
    check_trap("a job");
    blood_thread_leave();
    (*vm)->DetachCurrentThread(vm);
    return NULL;
}

void vampi_host_spawn(uint64_t job) {
    pthread_attr_t attr;
    pthread_t thread;
    pthread_attr_init(&attr);
    pthread_attr_setdetachstate(&attr, PTHREAD_CREATE_DETACHED);
    pthread_attr_setstacksize(&attr, JOB_STACK);
    int failed = pthread_create(&thread, &attr, job_thread, (void *)(uintptr_t)job);
    pthread_attr_destroy(&attr);
    if (failed != 0) __android_log_print(ANDROID_LOG_ERROR, TAG, "no thread for a job: %s", strerror(failed));
}

void vampi_host_wake(void) {
    uint64_t one = 1;
    ssize_t n = write(wake_fd, &one, sizeof one);
    (void)n; // A full counter already means "awake".
}

static int on_wake(int fd, int events, void *data) {
    (void)events;
    (void)data;
    uint64_t count;
    ssize_t n = read(fd, &count, sizeof count);
    (void)n;
    JNIEnv *env = jni();
    (*env)->CallStaticVoidMethod(env, host, say.soon);
    clear(env);
    return 1;
}

void vampi_host_log(const uint8_t *text, size_t len) { __android_log_print(ANDROID_LOG_WARN, TAG, "%.*s", (int)len, (const char *)text); }

int32_t vampi_host_ahead(int64_t ms) {
    time_t at = (time_t)(ms / 1000);
    struct tm local;
    return localtime_r(&at, &local) != NULL ? (int32_t)(local.tm_gmtoff / 60) : 0;
}

double vampi_host_wall(void) {
    struct timespec t;
    clock_gettime(CLOCK_REALTIME, &t);
    return (double)t.tv_sec * 1000.0 + (double)t.tv_nsec / 1e6;
}

static void send(jmethodID method, const uint8_t *text, size_t len) {
    JNIEnv *env = jni();
    jbyteArray bytes = to_java(env, text, len);
    if (bytes == NULL) return;
    (*env)->CallStaticVoidMethod(env, host, method, bytes);
    clear(env);
    (*env)->DeleteLocalRef(env, bytes);
}

static void send_two(jmethodID method, const uint8_t *a, size_t a_len, const uint8_t *b, size_t b_len) {
    JNIEnv *env = jni();
    jbyteArray one = to_java(env, a, a_len), two = to_java(env, b, b_len);
    if (one != NULL && two != NULL) (*env)->CallStaticVoidMethod(env, host, method, one, two);
    clear(env);
    (*env)->DeleteLocalRef(env, one);
    (*env)->DeleteLocalRef(env, two);
}

static void call(jmethodID method) {
    JNIEnv *env = jni();
    (*env)->CallStaticVoidMethod(env, host, method);
    clear(env);
}

void vampi_host_secret_save(const uint8_t *name, size_t n, const uint8_t *text, size_t len) { send_two(say.secretSave, name, n, text, len); }

// Any thread, one at a time. An empty `out` asks for the length, and the next call copies what was read then.
uint64_t vampi_host_secret_load(const uint8_t *name, size_t n, uint8_t *out, size_t cap) {
    static uint8_t *kept;
    static size_t kept_len;
    if (cap == 0) {
        free(kept);
        kept = NULL;
        kept_len = 0;
        JNIEnv *env = jni();
        jbyteArray asked = to_java(env, name, n);
        jbyteArray bytes = asked != NULL ? (*env)->CallStaticObjectMethod(env, host, say.secretLoad, asked) : NULL;
        clear(env);
        (*env)->DeleteLocalRef(env, asked);
        if (bytes == NULL) return 0;
        jsize len = (*env)->GetArrayLength(env, bytes);
        kept = len > 0 ? malloc((size_t)len) : NULL;
        if (kept != NULL) {
            (*env)->GetByteArrayRegion(env, bytes, 0, len, (jbyte *)kept);
            kept_len = (size_t)len;
        }
        (*env)->DeleteLocalRef(env, bytes);
        return kept_len;
    }
    size_t len = kept_len;
    if (len > 0 && len <= cap) memcpy(out, kept, len);
    if (kept != NULL) memset(kept, 0, kept_len);
    free(kept);
    kept = NULL;
    kept_len = 0;
    return len;
}

void vampi_host_browse(const uint8_t *url, size_t len) { send(say.browse, url, len); }
void vampi_host_copy(const uint8_t *text, size_t len) { send(say.copy, text, len); }
void vampi_host_paste(void) { call(say.paste); }
void vampi_host_notify(const uint8_t *title, size_t n, const uint8_t *text, size_t len) { send_two(say.notify, title, n, text, len); }
void vampi_host_edit_end(void) { call(say.editEnd); }
void vampi_host_pick(const uint8_t *sort, size_t n, const uint8_t *value, size_t len) { send_two(say.pick, sort, n, value, len); }
void vampi_host_names(const uint8_t *marks, size_t len) { send(say.names, marks, len); }
void vampi_host_knock(void) { call(say.knock); }
void vampi_host_scan(const uint8_t *mode, size_t len) { send(say.scan, mode, len); }

void vampi_host_edit(const uint8_t *text, size_t len, uint32_t from, uint32_t to, uint32_t kind) {
    JNIEnv *env = jni();
    jbyteArray bytes = to_java(env, text, len);
    if (bytes == NULL) return;
    (*env)->CallStaticVoidMethod(env, host, say.edit, bytes, (jint)from, (jint)to, (jint)kind);
    clear(env);
    (*env)->DeleteLocalRef(env, bytes);
}

void vampi_host_menu(float x, float y) {
    JNIEnv *env = jni();
    (*env)->CallStaticVoidMethod(env, host, say.menu, (jdouble)x, (jdouble)y);
    clear(env);
}

void vampi_host_tint(uint32_t rgb) {
    JNIEnv *env = jni();
    (*env)->CallStaticVoidMethod(env, host, say.tint, (jint)rgb);
    clear(env);
}

void vampi_host_photo(uint32_t number, uint32_t most, const uint8_t *url, size_t len) {
    JNIEnv *env = jni();
    jbyteArray bytes = to_java(env, url, len);
    if (bytes == NULL) return;
    (*env)->CallStaticVoidMethod(env, host, say.photo, (jint)number, (jint)most, bytes);
    clear(env);
    (*env)->DeleteLocalRef(env, bytes);
}

void vampi_host_photo_drop(uint32_t number) {
    vampi_photos_drop(number);
    JNIEnv *env = jni();
    (*env)->CallStaticVoidMethod(env, host, say.photoDrop, (jint)number);
    clear(env);
}

// An empty `out` asks for the length.
uint64_t vampi_host_font(uint32_t face, uint8_t *out, size_t cap) {
    char path[32];
    snprintf(path, sizeof path, "fonts/%u.ttf", face);
    AAsset *file = assets != NULL ? AAssetManager_open(assets, path, AASSET_MODE_BUFFER) : NULL;
    if (file == NULL) return 0;
    size_t len = (size_t)AAsset_getLength64(file);
    if (cap >= len && len > 0 && AAsset_read(file, out, len) != (int)len) len = 0;
    AAsset_close(file);
    return len;
}

// The renderer opens one when text is first drawn in it.
static void find_fonts(jobject context) {
    AAssetDir *dir = AAssetManager_openDir(assets, "fonts");
    if (dir == NULL) return;
    for (const char *name; (name = AAssetDir_getNextFileName(dir)) != NULL;) {
        char *end, path[32];
        unsigned long face = strtoul(name, &end, 10);
        if (end == name || strcmp(end, ".ttf") != 0 || face > 255) continue;
        int len = snprintf(path, sizeof path, "fonts/%lu.ttf", face);
        blood_android_font_asset(&fonts, context, face, (const uint8_t *)path, (uint64_t)len, 0);
    }
    AAssetDir_close(dir);
}

// --- What Blood's `ui` asks of a window ---

float blood_ui_measure_text(uint64_t handle, const uint8_t *text, uint64_t len, float size, uint64_t face, const uint8_t *family, uint64_t family_len) {
    (void)handle;
    return renderer != NULL ? draws.measure_text(renderer, text, len, size, (uint32_t)face, family, family_len) : 0.0f;
}

// 0 has Blood work out the places in a text from its measures.
uint64_t blood_ui_field_offsets(uint64_t handle, const uint8_t *text, uint64_t len, float size, uint64_t face, const uint64_t *at, uint64_t at_n, float *out, uint64_t cap) {
    (void)handle; (void)text; (void)len; (void)size; (void)face; (void)at; (void)at_n; (void)out; (void)cap;
    return 0;
}

uint64_t blood_ui_font_metrics(uint64_t handle, float size, uint64_t face, float *out, uint64_t cap) {
    (void)handle;
    return renderer != NULL && cap >= 4 && draws.font_metrics(renderer, size, (uint32_t)face, out) ? 4 : 0;
}

uint64_t blood_ui_present_frame(uint64_t handle, const QuadInst *quads, uint64_t quads_n, const TriInst *tris, uint64_t tris_n,
    const IconRun *icons, uint64_t icons_n, const TextRun *runs, uint64_t runs_n, const uint8_t *text, uint64_t text_n,
    const StrokeInst *lines, uint64_t lines_n, const ImageInst *images, uint64_t images_n, const ClipRect *clips, uint64_t clips_n,
    uint64_t flags, uint64_t sidebar) {
    (void)handle;
    (void)sidebar;
    if (renderer == NULL) return 0;
    uint64_t before = draws.dropped_frames(renderer);
    uint64_t us = draws.present(renderer, quads, (uint32_t)quads_n, tris, (uint32_t)tris_n, icons, (uint32_t)icons_n, runs, (uint32_t)runs_n,
        text, text_n, lines, (uint32_t)lines_n, images, (uint32_t)images_n, clips, (uint32_t)clips_n, (flags & UI_PRESENT_OFFSCREEN) != 0);
    if (draws.dropped_frames(renderer) != before) again = true;
    else if (us == 0) lost = true;
    drawn_us += us;
    return us;
}

uint64_t blood_ui_a11y_update(uint64_t handle, const A11yNode *nodes, uint64_t n, const uint64_t *removed, uint64_t removed_n,
    const uint8_t *text, uint64_t text_n, uint64_t focus, uint64_t changed) {
    (void)handle; (void)nodes; (void)n; (void)removed; (void)removed_n; (void)text; (void)text_n; (void)focus; (void)changed;
    return 1; // Reader.java gets what is on the screen from `vampi_host_names`.
}
uint64_t blood_ui_toggle_fullscreen(uint64_t handle) {
    (void)handle;
    return 0;
}

// --- Called by Host.java ---

typedef struct { jbyteArray from; jbyte *at; size_t len; } Bytes;

static Bytes borrow(JNIEnv *env, jbyteArray from) {
    jsize len = from != NULL ? (*env)->GetArrayLength(env, from) : 0;
    jbyte *at = len > 0 ? (*env)->GetByteArrayElements(env, from, NULL) : NULL;
    return (Bytes){from, at, at != NULL ? (size_t)len : 0};
}
static void give_back(JNIEnv *env, Bytes b) { if (b.at != NULL) (*env)->ReleaseByteArrayElements(env, b.from, b.at, JNI_ABORT); }

static jboolean j_open(JNIEnv *env, jclass c, jobject context, jbyteArray about, jdouble now) {
    (void)c;
    if (wake_fd < 0) {
        wake_fd = eventfd(0, EFD_CLOEXEC | EFD_NONBLOCK);
        ALooper_addFd(ALooper_forThread(), wake_fd, ALOOPER_POLL_CALLBACK, ALOOPER_EVENT_INPUT, on_wake, NULL);
        // Both live as long as the process.
        jmethodID get = (*env)->GetMethodID(env, (*env)->GetObjectClass(env, context), "getAssets", "()Landroid/content/res/AssetManager;");
        assets = AAssetManager_fromJava(env, (*env)->NewGlobalRef(env, (*env)->CallObjectMethod(env, context, get)));
        find_fonts((*env)->NewGlobalRef(env, context));
    }
    if (shell != 0) vampi_close(shell);
    Bytes b = borrow(env, about);
    shell = vampi_open((const uint8_t *)b.at, b.len, now);
    check_trap("open");
    give_back(env, b);
    return shell != 0;
}

static void j_close(JNIEnv *env, jclass c) {
    (void)env;
    (void)c;
    if (shell != 0) vampi_close(shell);
    shell = 0;
}

static void renderer_down(void) {
    if (renderer != NULL) draws.destroy(renderer);
    renderer = NULL;
}
static bool renderer_up(double now) {
    renderer_down();
    lost = false;
    renderer = draws.create(window, window_w, window_h, window_scale);
    if (renderer == NULL) __android_log_print(ANDROID_LOG_ERROR, TAG, "the GPU cannot draw here");
    else draws.set_fonts(renderer, &fonts);
    vampi_tell(shell, TELL_SURFACE, NULL, 0, now);
    check_trap("surface");
    return renderer != NULL;
}

// The surface is there or has another size, or with none it is gone. False when nothing can be drawn on it.
static jboolean j_surface(JNIEnv *env, jclass c, jobject surface, jint w, jint h, jdouble scale, jdouble now) {
    (void)c;
    ANativeWindow *next = surface != NULL ? ANativeWindow_fromSurface(env, surface) : NULL;
    if (next != NULL && next == window && renderer != NULL) {
        ANativeWindow_release(next);
        window_w = (uint32_t)w;
        window_h = (uint32_t)h;
        window_scale = (float)scale;
        draws.resize(renderer, window_w, window_h, window_scale);
        vampi_tell(shell, TELL_AGAIN, NULL, 0, now);
        return true;
    }
    renderer_down();
    if (window != NULL) ANativeWindow_release(window);
    window = next;
    if (window == NULL) return false;
    window_w = (uint32_t)w;
    window_h = (uint32_t)h;
    window_scale = (float)scale;
    return renderer_up(now);
}

static void j_size(JNIEnv *env, jclass c, jfloatArray of, jboolean still, jdouble now) {
    (void)c;
    float v[8];
    (*env)->GetFloatArrayRegion(env, of, 0, 8, v);
    vampi_size(shell, v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7], still, now);
    check_trap("size");
}
static jboolean j_touch(JNIEnv *env, jclass c, jint what, jint finger, jfloat x, jfloat y, jdouble now) {
    (void)env;
    (void)c;
    bool is = vampi_touch(shell, (uint32_t)what, (uint32_t)finger, x, y, now);
    check_trap("touch");
    return is;
}
static jboolean j_hover(JNIEnv *env, jclass c, jfloat x, jfloat y, jboolean inside, jdouble now) {
    (void)env;
    (void)c;
    return vampi_hover(shell, x, y, inside, now);
}
static jboolean j_wheel(JNIEnv *env, jclass c, jfloat x, jfloat y, jfloat dx, jfloat dy, jdouble now) {
    (void)env;
    (void)c;
    return vampi_wheel(shell, x, y, dx, dy, now);
}
static jboolean j_zoom(JNIEnv *env, jclass c, jfloat x, jfloat y, jfloat by, jdouble now) {
    (void)env;
    (void)c;
    return vampi_zoom(shell, x, y, by, now);
}
static jboolean j_key(JNIEnv *env, jclass c, jbyteArray name, jint mods, jdouble now) {
    (void)c;
    Bytes b = borrow(env, name);
    bool is = vampi_key(shell, (const uint8_t *)b.at, b.len, (uint32_t)mods, now);
    check_trap("key");
    give_back(env, b);
    return is;
}
static void j_edited(JNIEnv *env, jclass c, jbyteArray text, jint from, jint to, jdouble now) {
    (void)c;
    Bytes b = borrow(env, text);
    vampi_edited(shell, (const uint8_t *)b.at, b.len, (uint32_t)from, (uint32_t)to, now);
    check_trap("edited");
    give_back(env, b);
}
static jint j_tell(JNIEnv *env, jclass c, jint what, jbyteArray text, jdouble now) {
    (void)c;
    Bytes b = borrow(env, text);
    uint32_t answer = vampi_tell(shell, (uint32_t)what, (const uint8_t *)b.at, b.len, now);
    check_trap("tell");
    give_back(env, b);
    return (jint)answer;
}

// Copies a decoded picture to the GPU. Any thread.
static jboolean j_put(JNIEnv *env, jclass c, jint number, jobject bitmap) {
    (void)c;
    AndroidBitmapInfo info;
    void *px = NULL;
    if (AndroidBitmap_getInfo(env, bitmap, &info) != 0 || info.format != ANDROID_BITMAP_FORMAT_RGBA_8888) return false;
    if (AndroidBitmap_lockPixels(env, bitmap, &px) != 0) return false;
    bool done = vampi_photos_put((uint32_t)number, info.width, info.height, info.stride, px);
    AndroidBitmap_unlockPixels(env, bitmap);
    return done;
}
static void j_came(JNIEnv *env, jclass c, jint number, jint w, jint h) {
    (void)env;
    (void)c;
    vampi_photo(shell, (uint32_t)number, (uint32_t)w, (uint32_t)h);
    check_trap("photo");
}

static jdouble j_frame(JNIEnv *env, jclass c, jdouble now, jboolean shown) {
    (void)env;
    (void)c;
    again = false;
    double wait = vampi_frame(shell, now, shown && renderer != NULL);
    check_trap("frame");
    if (lost && window != NULL) {
        // A phone may take the GPU away, for example while it sleeps. Not more than once a second, or it is really gone.
        static double tried = -1e9;
        lost = false;
        if (now - tried < 1000.0) return wait;
        tried = now;
        renderer_up(now);
        return 0.0;
    }
    if (again) {
        vampi_tell(shell, TELL_AGAIN, NULL, 0, now);
        return 0.0;
    }
    return wait;
}

// How long things took, for a measurement: as `vampi_took`, and what the renderer took in all.
static void j_took(JNIEnv *env, jclass c, jdoubleArray out) {
    (void)c;
    double v[5] = {0};
    vampi_took(shell, v, 4);
    v[4] = (double)drawn_us / 1000.0;
    drawn_us = 0;
    (*env)->SetDoubleArrayRegion(env, out, 0, 5, v);
}

// The library was read. app.blood exports JNI_OnLoad, which calls this.
jint vampi_host_loaded(JavaVM *from) {
    vm = from;
    JNIEnv *env = jni();
    static const JNINativeMethod natives[] = {
        {"open", "(Landroid/content/Context;[BD)Z", (void *)j_open},
        {"close", "()V", (void *)j_close},
        {"surface", "(Landroid/view/Surface;IIDD)Z", (void *)j_surface},
        {"size", "([FZD)V", (void *)j_size},
        {"touch", "(IIFFD)Z", (void *)j_touch},
        {"hover", "(FFZD)Z", (void *)j_hover},
        {"wheel", "(FFFFD)Z", (void *)j_wheel},
        {"zoom", "(FFFD)Z", (void *)j_zoom},
        {"key", "([BID)Z", (void *)j_key},
        {"edited", "([BIID)V", (void *)j_edited},
        {"tell", "(I[BD)I", (void *)j_tell},
        {"put", "(ILandroid/graphics/Bitmap;)Z", (void *)j_put},
        {"came", "(III)V", (void *)j_came},
        {"frame", "(DZ)D", (void *)j_frame},
        {"took", "([D)V", (void *)j_took},
    };
    jclass found = (*env)->FindClass(env, "dev/vampi/app/Host");
    if (found == NULL || (*env)->RegisterNatives(env, found, natives, sizeof natives / sizeof *natives) != JNI_OK) return JNI_ERR;
    host = (*env)->NewGlobalRef(env, found);
    const struct { jmethodID *to; const char *name, *type; } methods[] = {
        {&say.soon, "soon", "()V"}, {&say.secretSave, "secretSave", "([B[B)V"}, {&say.secretLoad, "secretLoad", "([B)[B"},
        {&say.browse, "browse", "([B)V"}, {&say.copy, "copy", "([B)V"}, {&say.paste, "paste", "()V"}, {&say.notify, "notify", "([B[B)V"},
        {&say.edit, "edit", "([BIII)V"}, {&say.editEnd, "editEnd", "()V"}, {&say.menu, "menu", "(DD)V"}, {&say.pick, "pick", "([B[B)V"},
        {&say.tint, "tint", "(I)V"}, {&say.names, "names", "([B)V"}, {&say.photo, "photo", "(II[B)V"}, {&say.photoDrop, "photoDrop", "(I)V"},
        {&say.knock, "knock", "()V"}, {&say.scan, "scan", "([B)V"},
    };
    for (size_t i = 0; i < sizeof methods / sizeof *methods; i++) {
        *methods[i].to = (*env)->GetStaticMethodID(env, host, methods[i].name, methods[i].type);
        if (*methods[i].to == NULL) return JNI_ERR;
    }
    draws = *blood_android_vulkan_renderer_ops();
    blood_android_vulkan_set_jvm(vm);
    return JNI_VERSION_1_6;
}
