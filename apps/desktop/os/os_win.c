// Windows. A link comes with the start; the installer or a person names the app for `vampi:` in the registry.
#include "os.h"
#include <windows.h>
#include <shellapi.h>

static uint64_t window;
static HWND hidden;

static uint64_t looks(void) {
    DWORD light = 1, size = sizeof light;
    BOOL moves = TRUE;
    (void)RegGetValueW(HKEY_CURRENT_USER, L"Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize", L"AppsUseLightTheme", RRF_RT_REG_DWORD, NULL, &light, &size);
    (void)SystemParametersInfoW(SPI_GETCLIENTAREAANIMATION, 0, &moves, 0);
    return (light ? LOOK_LIGHT : LOOK_DARK) | (moves ? 0 : LOOK_STILL);
}
// Hears of changed settings, and stands behind notifications.
static LRESULT CALLBACK hear(HWND w, UINT m, WPARAM a, LPARAM b) {
    if (m == WM_SETTINGCHANGE) (void)blood_ui_post_event(window, EVENT_LOOK, 0, 0, 0);
    return DefWindowProcW(w, m, a, b);
}
uint64_t vampi_os_start(uint64_t host) {
    window = host;
    WNDCLASSW c = { .lpfnWndProc = hear, .hInstance = GetModuleHandleW(NULL), .lpszClassName = L"VampiHears" };
    (void)RegisterClassW(&c);
    hidden = CreateWindowExW(0, c.lpszClassName, L"Vampi", WS_POPUP, 0, 0, 0, 0, NULL, NULL, c.hInstance, NULL);
    return hidden != NULL;
}
int64_t vampi_os_ahead(int64_t ms) {
    ULARGE_INTEGER t = { .QuadPart = (ULONGLONG)(ms + 11644473600000LL) * 10000ULL }, u;
    FILETIME f = { t.LowPart, t.HighPart }, g;
    SYSTEMTIME utc, here;
    if (!FileTimeToSystemTime(&f, &utc) || !SystemTimeToTzSpecificLocalTime(NULL, &utc, &here) || !SystemTimeToFileTime(&here, &g)) return 0;
    u.LowPart = g.dwLowDateTime;
    u.HighPart = g.dwHighDateTime;
    int64_t by = (int64_t)(u.QuadPart / 10000ULL) - (int64_t)(t.QuadPart / 10000ULL);
    return (by + (by >= 0 ? 30000 : -30000)) / 60000;
}
uint64_t vampi_os_place(uint8_t *out, uint64_t cap) {
    wchar_t wide[LOCALE_NAME_MAX_LENGTH];
    char tag[LOCALE_NAME_MAX_LENGTH * 3];
    if (!GetUserDefaultLocaleName(wide, LOCALE_NAME_MAX_LENGTH) || !WideCharToMultiByte(CP_UTF8, 0, wide, -1, tag, sizeof tag, NULL, NULL)) return give(out, cap, "en-US");
    return give(out, cap, tag);
}
uint64_t vampi_os_look(void) { return looks(); }

static void put(wchar_t *to, int room, const uint8_t *s, uint64_t n) {
    int k = MultiByteToWideChar(CP_UTF8, 0, (const char *)s, (int)(n > 200 ? 200 : n), to, room - 1);
    to[k > 0 ? k : 0] = 0;
}
uint64_t vampi_os_notify(const uint8_t *title, uint64_t title_len, const uint8_t *text, uint64_t text_len) {
    if (!hidden) return 0;
    NOTIFYICONDATAW n = { .cbSize = sizeof n, .hWnd = hidden, .uID = 1, .uFlags = NIF_INFO | NIF_ICON | NIF_TIP, .dwInfoFlags = NIIF_NONE };
    n.hIcon = LoadIconW(NULL, IDI_APPLICATION);
    put(n.szTip, 128, (const uint8_t *)"Vampi", 5);
    put(n.szInfoTitle, 64, title, title_len > 60 ? 60 : title_len);
    put(n.szInfo, 256, text, text_len);
    (void)Shell_NotifyIconW(NIM_DELETE, &n);
    return Shell_NotifyIconW(NIM_ADD, &n) ? 1 : 0;
}
uint64_t vampi_os_notify_action(const uint8_t *title, uint64_t title_len, const uint8_t *text, uint64_t text_len, const uint8_t *actions, uint64_t actions_len) {
    (void)title; (void)title_len; (void)text; (void)text_len; (void)actions; (void)actions_len;
    return 0;
}
uint64_t vampi_os_note_action(uint8_t *out, uint64_t cap) { (void)out; (void)cap; return 0; }
static BOOL CALLBACK front(HWND w, LPARAM none) {
    (void)none;
    if (w == hidden || !IsWindowVisible(w)) return TRUE;
    if (IsIconic(w)) ShowWindow(w, SW_RESTORE);
    (void)SetForegroundWindow(w);
    return FALSE;
}
uint64_t vampi_os_raise(uint64_t host, const uint8_t *token, uint64_t n) {
    (void)host; (void)token; (void)n;
    (void)EnumThreadWindows(GetCurrentThreadId(), front, 0);
    return 1;
}
uint64_t vampi_os_turn(uint64_t host) { (void)host; return 0; }
uint64_t vampi_os_dense(uint64_t host) { (void)host; return 0; }
uint64_t vampi_os_given(uint8_t *out, uint64_t cap) { (void)out; (void)cap; return 0; }
// The window has a bar of its own.
uint64_t vampi_os_buttons(uint64_t led) { (void)led; return 0; }
uint64_t vampi_os_grab(uint64_t clicks) { (void)clicks; return 0; }
