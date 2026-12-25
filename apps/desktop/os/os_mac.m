// macOS. A link comes as an event of its own, also when the app was started by it.
#import <AppKit/AppKit.h>
#include "os.h"
#include <time.h>

static uint64_t window;
static NSString *given;
static void place(void);

@interface VampiHears : NSObject
@end
@implementation VampiHears
- (void)link:(NSAppleEventDescriptor *)event reply:(NSAppleEventDescriptor *)reply {
    (void)reply;
    @synchronized(self) { given = [[event paramDescriptorForKeyword:keyDirectObject] stringValue]; }
    [NSApp activateIgnoringOtherApps:YES];
    (void)blood_ui_post_event(window, EVENT_GIVEN, 0, 0, 0);
}
- (void)look:(NSNotification *)note {
    (void)note;
    (void)blood_ui_post_event(window, EVENT_LOOK, 0, 0, 0);
}
// AppKit lays the three out one after another, so this looks once more when it is done.
- (void)moved:(NSNotification *)note {
    static bool later;
    (void)note; place();
    if (later) return;
    later = true;
    dispatch_async(dispatch_get_main_queue(), ^{ later = false; place(); });
}
- (void)help:(id)from {
    (void)from;
    (void)blood_ui_post_event(window, EVENT_GIVEN, 1, 0, 0);
}
@end
static VampiHears *hears;

// The page goes on under the title bar, which has nothing but the three buttons. AppKit lays them out anew whenever it likes.
static const CGFloat BAR = 44, STRIP = 28;
static bool led = true, placing;
static CGFloat apart = 20; // from one button to the next, as AppKit has them

static NSWindow *own(void) {
    for (NSWindow *w in NSApp.windows) if ((w.styleMask & NSWindowStyleMaskTitled) && (w.styleMask & NSWindowStyleMaskFullSizeContentView)) return w;
    return nil;
}
// Hears of it when AppKit moves any of the three, or the bar they are in. The window is there only after the first events, and full
// screen makes another bar, so this looks each time.
static void watch(NSWindow *w) {
    static __weak NSView *seen;
    NSButton *close = [w standardWindowButton:NSWindowCloseButton];
    NSView *bar = close.superview.superview;
    if (!bar || bar == seen) return;
    seen = bar;
    apart = [w standardWindowButton:NSWindowMiniaturizeButton].frame.origin.x - close.frame.origin.x;
    NSNotificationCenter *here = [NSNotificationCenter defaultCenter];
    [here removeObserver:hears name:NSViewFrameDidChangeNotification object:nil];
    for (NSView *v in @[bar, close, [w standardWindowButton:NSWindowMiniaturizeButton], [w standardWindowButton:NSWindowZoomButton]]) {
        v.postsFrameChangedNotifications = YES;
        [here addObserver:hears selector:@selector(moved:) name:NSViewFrameDidChangeNotification object:v];
    }
}
static void place(void) {
    NSWindow *w = own();
    NSButton *close = [w standardWindowButton:NSWindowCloseButton];
    NSView *bar = close.superview.superview;
    if (!bar || placing || (w.styleMask & NSWindowStyleMaskFullScreen)) return;
    placing = true;
    watch(w);
    CGFloat high = led ? BAR : STRIP, x = led ? 18 : 10;
    NSRect to = NSMakeRect(0, w.frame.size.height - high, w.frame.size.width, high);
    if (!NSEqualRects(bar.frame, to)) bar.frame = to;
    for (NSWindowButton b = NSWindowCloseButton; b <= NSWindowZoomButton; b++) {
        NSButton *one = [w standardWindowButton:b];
        NSPoint at = NSMakePoint(x + (CGFloat)b * apart, round((high - one.frame.size.height) / 2));
        if (!NSEqualPoints(one.frame.origin, at)) [one setFrameOrigin:at];
    }
    placing = false;
}

uint64_t vampi_os_start(uint64_t host) {
    window = host;
    hears = [VampiHears new];
    [[NSAppleEventManager sharedAppleEventManager] setEventHandler:hears andSelector:@selector(link:reply:)
        forEventClass:kInternetEventClass andEventID:kAEGetURL];
    [[NSDistributedNotificationCenter defaultCenter] addObserver:hears selector:@selector(look:) name:@"AppleInterfaceThemeChangedNotification" object:nil];
    [[[NSWorkspace sharedWorkspace] notificationCenter] addObserver:hears selector:@selector(look:)
        name:NSWorkspaceAccessibilityDisplayOptionsDidChangeNotification object:nil];
    NSNotificationCenter *here = [NSNotificationCenter defaultCenter];
    NSWindow *w = own();
    for (NSNotificationName n in @[NSWindowDidResizeNotification, NSWindowDidBecomeKeyNotification, NSWindowDidResignKeyNotification])
        [here addObserver:hears selector:@selector(moved:) name:n object:w];
    // Without the buttons the page has the room.
    for (NSNotificationName n in @[NSWindowDidEnterFullScreenNotification, NSWindowDidExitFullScreenNotification])
        [here addObserver:hears selector:@selector(look:) name:n object:w];
    NSMenu *bar = [NSApp mainMenu];
    if (bar) {
        NSMenuItem *top = [[NSMenuItem alloc] initWithTitle:@"Help" action:nil keyEquivalent:@""];
        NSMenu *menu = [[NSMenu alloc] initWithTitle:@"Help"];
        NSMenuItem *safe = [[NSMenuItem alloc] initWithTitle:@"Safe Mode…" action:@selector(help:) keyEquivalent:@""];
        safe.target = hears;
        [menu addItem:safe];
        top.submenu = menu;
        [bar addItem:top];
    }
    return 1;
}
int64_t vampi_os_ahead(int64_t ms) {
    time_t t = (time_t)(ms >= 0 ? ms / 1000 : (ms - 999) / 1000);
    struct tm at;
    return localtime_r(&t, &at) ? at.tm_gmtoff / 60 : 0;
}
uint64_t vampi_os_place(uint8_t *out, uint64_t cap) {
    NSLocale *here = [NSLocale currentLocale];
    NSString *tag = here.countryCode ? [NSString stringWithFormat:@"%@-%@", here.languageCode, here.countryCode] : here.languageCode;
    return give(out, cap, tag.UTF8String ?: "en-US");
}
uint64_t vampi_os_look(void) {
    NSString *style = [[NSUserDefaults standardUserDefaults] stringForKey:@"AppleInterfaceStyle"];
    return ([style isEqualToString:@"Dark"] ? LOOK_DARK : LOOK_LIGHT)
        | ([[NSWorkspace sharedWorkspace] accessibilityDisplayShouldReduceMotion] ? LOOK_STILL : 0);
}
// ui.desktop / notify.blood osascript bridge handles notifications here.
uint64_t vampi_os_notify(const uint8_t *title, uint64_t title_len, const uint8_t *text, uint64_t text_len) {
    (void)title; (void)title_len; (void)text; (void)text_len;
    return 0;
}
uint64_t vampi_os_notify_action(const uint8_t *title, uint64_t title_len, const uint8_t *text, uint64_t text_len, const uint8_t *actions, uint64_t actions_len) {
    (void)title; (void)title_len; (void)text; (void)text_len; (void)actions; (void)actions_len;
    return 0;
}
uint64_t vampi_os_note_action(uint8_t *out, uint64_t cap) { (void)out; (void)cap; return 0; }
uint64_t vampi_os_raise(uint64_t host, const uint8_t *token, uint64_t n) {
    (void)host; (void)token; (void)n;
    [NSApp activateIgnoringOtherApps:YES];
    return 1;
}
// The display says when to paint.
uint64_t vampi_os_turn(uint64_t host) { (void)host; return 0; }
uint64_t vampi_os_dense(uint64_t host) { (void)host; return 0; }
uint64_t vampi_os_given(uint8_t *out, uint64_t cap) {
    NSString *link;
    @synchronized(hears) { link = given; given = nil; }
    return link ? give(out, cap, link.UTF8String) : 0;
}
uint64_t vampi_os_buttons(uint64_t to) {
    NSWindow *w = own();
    if (!w || (w.styleMask & NSWindowStyleMaskFullScreen)) return 0;
    led = to != 0;
    place();
    uint64_t across = (uint64_t)ceil(NSMaxX([w standardWindowButton:NSWindowZoomButton].frame)) + (led ? 12 : 0);
    return across << 32 | (uint64_t)BAR << 16 | (uint64_t)STRIP;
}
uint64_t vampi_os_grab(uint64_t clicks) {
    NSWindow *w = own();
    if (!w) return 0;
    if (clicks == 2) {
        NSString *does = [[NSUserDefaults standardUserDefaults] stringForKey:@"AppleActionOnDoubleClick"];
        if ([does isEqualToString:@"Minimize"]) [w performMiniaturize:nil];
        else if (![does isEqualToString:@"None"]) [w performZoom:nil];
        return 1;
    }
    if (!([NSEvent pressedMouseButtons] & 1)) return 0;
    NSEvent *e = [NSApp currentEvent];
    if (e.window != w || (e.type != NSEventTypeLeftMouseDown && e.type != NSEventTypeLeftMouseDragged))
        e = [NSEvent mouseEventWithType:NSEventTypeLeftMouseDown location:w.mouseLocationOutsideOfEventStream modifierFlags:0
            timestamp:[NSProcessInfo processInfo].systemUptime windowNumber:w.windowNumber context:nil eventNumber:0 clickCount:1 pressure:1];
    [w performWindowDragWithEvent:e];
    return 1;
}
