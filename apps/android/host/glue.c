// The Android half of `vampi_mobile.Host`: it moves bytes between Blood and VampiActivity, gives
// jobs a thread, and wakes the UI thread when one has news. No Vampi behaviour lives here.
// The ui.android dependency owns the window, input and drawing.
#include <android/configuration.h>
#include <android/log.h>
#include <android/looper.h>
#include <android/native_activity.h>
#include <pthread.h>
#include <stdlib.h>
#include <string.h>
#include <sys/eventfd.h>
#include <sys/syscall.h>
#include <sys/utsname.h>
#include <unistd.h>

#include "AndroidApp.h"

#define TAG "Vampi"
#define JOB_STACK (4u << 20)
enum { TELL_AWAKE = 1, TELL_ASLEEP = 2 };

// Exported by the Blood library.
void vampi_run(uint64_t job);
uint32_t vampi_tell(uint64_t handle, uint32_t what, const uint8_t *text, size_t len);
void vampi_edited(uint64_t handle, const uint8_t *text, size_t len, uint32_t from, uint32_t to);
void blood_thread_enter(void);
void blood_thread_leave(void);

// UI thread only, except `wake_fd`, which is set once and lives as long as the process.
static struct {
    ANativeActivity *activity;
    ANativeActivityCallbacks host; // ui.android's own callbacks, called through ours
    uint64_t handle;
    bool focused;
    int32_t left, top; // 1/16 dp
    float density; // pixels per dp
    uint8_t *saved;
    size_t saved_len;
    jmethodID ready, load, save, open, edit, edit_end, menu, copy, paste, tint, typeface;
} g;
static int wake_fd = -1;

static void check_trap(const char *where) {
    if (blood_last_trap_code() != 0) {
        __android_log_print(ANDROID_LOG_ERROR, TAG, "%s trapped: %s", where, blood_last_trap_msg());
    }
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
    check_trap("job");
    blood_thread_leave();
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

void vampi_host_log(const uint8_t *text, size_t len) {
    __android_log_print(ANDROID_LOG_WARN, TAG, "%.*s", (int)len, (const char *)text);
}

float vampi_density(void) { return g.density; }
int32_t vampi_host_left(void) { return g.left; }
int32_t vampi_host_top(void) { return g.top; }

static void clear_exception(JNIEnv *env) {
    if ((*env)->ExceptionCheck(env)) {
        (*env)->ExceptionDescribe(env);
        (*env)->ExceptionClear(env);
    }
}

// The fonts of pages. fonts.patch asks for one when text is first drawn in it.
jobject vampi_typeface(JNIEnv *env, uint32_t face) {
    static jobject kept[256];
    static bool tried[256];
    if (face >= 256u || g.activity == NULL) return NULL;
    if (tried[face]) return kept[face];
    tried[face] = true;
    jobject found = (*env)->CallObjectMethod(env, g.activity->clazz, g.typeface, (jint)face);
    clear_exception(env);
    if (found != NULL) {
        kept[face] = (*env)->NewGlobalRef(env, found);
        (*env)->DeleteLocalRef(env, found);
    }
    return kept[face];
}

static jbyteArray to_java(JNIEnv *env, const uint8_t *text, size_t len) {
    jbyteArray out = (*env)->NewByteArray(env, (jsize)len);
    if (out != NULL && len > 0) (*env)->SetByteArrayRegion(env, out, 0, (jsize)len, (const jbyte *)text);
    clear_exception(env);
    return out;
}

static void send_bytes(jmethodID method, const uint8_t *text, size_t len) {
    if (g.activity == NULL) return;
    JNIEnv *env = g.activity->env;
    jbyteArray bytes = to_java(env, text, len);
    if (bytes == NULL) return;
    (*env)->CallVoidMethod(env, g.activity->clazz, method, bytes);
    clear_exception(env);
    (*env)->DeleteLocalRef(env, bytes);
}

static void call(jmethodID method) {
    if (g.activity == NULL) return;
    (*g.activity->env)->CallVoidMethod(g.activity->env, g.activity->clazz, method);
    clear_exception(g.activity->env);
}

void vampi_host_attach(uint64_t handle) {
    g.handle = handle;
    call(g.ready);
}

// An empty `out` asks for the length and reads the file; the next call copies it.
uint64_t vampi_host_load(uint8_t *out, size_t cap) {
    if (cap > 0) {
        size_t n = g.saved_len;
        if (n <= cap && n > 0) memcpy(out, g.saved, n);
        free(g.saved);
        g.saved = NULL;
        g.saved_len = 0;
        return n;
    }
    if (g.activity == NULL) return 0;
    JNIEnv *env = g.activity->env;
    jbyteArray bytes = (*env)->CallObjectMethod(env, g.activity->clazz, g.load);
    clear_exception(env);
    if (bytes == NULL) return 0;
    jsize len = (*env)->GetArrayLength(env, bytes);
    free(g.saved);
    g.saved_len = 0;
    g.saved = len > 0 ? malloc((size_t)len) : NULL;
    if (g.saved != NULL) {
        (*env)->GetByteArrayRegion(env, bytes, 0, len, (jbyte *)g.saved);
        g.saved_len = (size_t)len;
    }
    (*env)->DeleteLocalRef(env, bytes);
    return g.saved_len;
}

void vampi_host_save(const uint8_t *text, size_t len) { send_bytes(g.save, text, len); }
void vampi_host_open(const uint8_t *url, size_t len) { send_bytes(g.open, url, len); }

void vampi_host_copy(const uint8_t *text, size_t len) { send_bytes(g.copy, text, len); }

void vampi_host_paste(void) { call(g.paste); }
void vampi_host_edit_end(void) { call(g.edit_end); }

void vampi_host_menu(int32_t x, int32_t y) {
    if (g.activity == NULL) return;
    (*g.activity->env)->CallVoidMethod(g.activity->env, g.activity->clazz, g.menu, (jint)x, (jint)y);
    clear_exception(g.activity->env);
}

void vampi_host_edit(const uint8_t *text, size_t len, uint32_t from, uint32_t to, uint32_t kind) {
    if (g.activity == NULL) return;
    JNIEnv *env = g.activity->env;
    jbyteArray bytes = to_java(env, text, len);
    if (bytes == NULL) return;
    (*env)->CallVoidMethod(env, g.activity->clazz, g.edit, bytes, (jint)from, (jint)to, (jint)kind);
    clear_exception(env);
    (*env)->DeleteLocalRef(env, bytes);
}

void vampi_host_tint(uint32_t rgb) {
    if (g.activity == NULL) return;
    (*g.activity->env)->CallVoidMethod(g.activity->env, g.activity->clazz, g.tint, (jint)rgb);
    clear_exception(g.activity->env);
}

// --- Called by VampiActivity ---

static jint tell(JNIEnv *env, jobject self, jint what, jbyteArray text) {
    (void)self;
    jsize len = text != NULL ? (*env)->GetArrayLength(env, text) : 0;
    jbyte *bytes = len > 0 ? (*env)->GetByteArrayElements(env, text, NULL) : NULL;
    uint32_t answer = vampi_tell(g.handle, (uint32_t)what, (const uint8_t *)bytes, bytes != NULL ? (size_t)len : 0);
    check_trap("tell");
    if (bytes != NULL) (*env)->ReleaseByteArrayElements(env, text, bytes, JNI_ABORT);
    vampi_host_wake();
    return (jint)answer;
}

static void edited(JNIEnv *env, jobject self, jbyteArray text, jint from, jint to) {
    (void)self;
    jsize len = (*env)->GetArrayLength(env, text);
    jbyte *bytes = len > 0 ? (*env)->GetByteArrayElements(env, text, NULL) : NULL;
    vampi_edited(g.handle, (const uint8_t *)bytes, bytes != NULL ? (size_t)len : 0, (uint32_t)from, (uint32_t)to);
    check_trap("edited");
    if (bytes != NULL) (*env)->ReleaseByteArrayElements(env, text, bytes, JNI_ABORT);
    vampi_host_wake();
}

static void placed(JNIEnv *env, jobject self, jint left, jint top) {
    (void)env;
    (void)self;
    g.left = left;
    g.top = top;
}

// --- Activity callbacks ---

// ui.android has no "look again" call. Repeating the focus state it already has makes it
// deliver one event, which reads the mail and draws.
static int on_wake(int fd, int events, void *data) {
    (void)events;
    (void)data;
    uint64_t count;
    ssize_t n = read(fd, &count, sizeof count);
    (void)n;
    if (g.activity != NULL && g.handle != 0) g.host.onWindowFocusChanged(g.activity, g.focused ? 1 : 0);
    return 1;
}

static void read_density(ANativeActivity *activity) {
    AConfiguration *config = AConfiguration_new();
    AConfiguration_fromAssetManager(config, activity->assetManager);
    int32_t dpi = AConfiguration_getDensity(config);
    AConfiguration_delete(config);
    // The special values are 0 and those from ACONFIGURATION_DENSITY_ANY up.
    g.density = dpi > 0 && dpi < ACONFIGURATION_DENSITY_ANY ? (float)dpi / 160.0f : 1.0f;
}

static void on_configuration(ANativeActivity *activity) {
    read_density(activity);
    g.host.onConfigurationChanged(activity);
}

static void on_focus(ANativeActivity *activity, int focused) {
    g.focused = focused != 0;
    g.host.onWindowFocusChanged(activity, focused);
}

static void on_start(ANativeActivity *activity) {
    g.host.onStart(activity);
    vampi_tell(g.handle, TELL_AWAKE, NULL, 0);
    check_trap("start");
}

static void on_stop(ANativeActivity *activity) {
    vampi_tell(g.handle, TELL_ASLEEP, NULL, 0);
    check_trap("stop");
    g.host.onStop(activity);
}

static void on_destroy(ANativeActivity *activity) {
    g.host.onDestroy(activity);
    // A new activity may already have taken over.
    if (g.activity != activity) return;
    if (g.handle != 0) blood_android_close(g.handle);
    g.handle = 0;
    g.activity = NULL;
    ALooper *looper = ALooper_forThread();
    if (looper != NULL) ALooper_removeFd(looper, wake_fd);
}

void vampi_host_create(uint64_t activity_at, uint64_t saved, uint64_t saved_len) {
    ANativeActivity *activity = (ANativeActivity *)(uintptr_t)activity_at;
    JNIEnv *env = activity->env;
    jclass class = (*env)->GetObjectClass(env, activity->clazz);
    static const JNINativeMethod natives[] = {
        {"tell", "(I[B)I", (void *)tell},
        {"edited", "([BII)V", (void *)edited},
        {"placed", "(II)V", (void *)placed},
    };
    if ((*env)->RegisterNatives(env, class, natives, sizeof natives / sizeof *natives) != JNI_OK) {
        clear_exception(env);
        __android_log_print(ANDROID_LOG_FATAL, TAG, "VampiActivity does not match the native library");
        abort();
    }
    if (wake_fd < 0) wake_fd = eventfd(0, EFD_CLOEXEC | EFD_NONBLOCK);
    g.activity = activity;
    g.handle = 0;
    g.focused = false;
    read_density(activity);
    g.ready = (*env)->GetMethodID(env, class, "ready", "()V");
    g.load = (*env)->GetMethodID(env, class, "load", "()[B");
    g.save = (*env)->GetMethodID(env, class, "save", "([B)V");
    g.open = (*env)->GetMethodID(env, class, "open", "([B)V");
    g.edit = (*env)->GetMethodID(env, class, "edit", "([BIII)V");
    g.edit_end = (*env)->GetMethodID(env, class, "editEnd", "()V");
    g.menu = (*env)->GetMethodID(env, class, "menu", "(II)V");
    g.copy = (*env)->GetMethodID(env, class, "copy", "([B)V");
    g.paste = (*env)->GetMethodID(env, class, "paste", "()V");
    g.tint = (*env)->GetMethodID(env, class, "tint", "(I)V");
    g.typeface = (*env)->GetMethodID(env, class, "typeface", "(I)Landroid/graphics/Typeface;");
    (*env)->DeleteLocalRef(env, class);

    ANativeActivity_onCreate(activity, (void *)(uintptr_t)saved, (size_t)saved_len);
    g.host = *activity->callbacks;
    activity->callbacks->onStart = on_start;
    activity->callbacks->onStop = on_stop;
    activity->callbacks->onDestroy = on_destroy;
    activity->callbacks->onWindowFocusChanged = on_focus;
    activity->callbacks->onConfigurationChanged = on_configuration;
    ALooper_addFd(ALooper_forThread(), wake_fd, ALOOPER_POLL_CALLBACK, ALOOPER_EVENT_INPUT, on_wake, NULL);
}
