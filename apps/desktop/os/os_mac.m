// macOS. A link comes as an event of its own, also when the app was started by it.
#import <AppKit/AppKit.h>
#include "os.h"
#include <time.h>

static uint64_t window;
static NSString *given;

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
- (void)help:(id)from {
    (void)from;
    (void)blood_ui_post_event(window, EVENT_GIVEN, 1, 0, 0);
}
@end
static VampiHears *hears;

uint64_t vampi_os_start(uint64_t host) {
    window = host;
    hears = [VampiHears new];
    [[NSAppleEventManager sharedAppleEventManager] setEventHandler:hears andSelector:@selector(link:reply:)
        forEventClass:kInternetEventClass andEventID:kAEGetURL];
    [[NSDistributedNotificationCenter defaultCenter] addObserver:hears selector:@selector(look:) name:@"AppleInterfaceThemeChangedNotification" object:nil];
    [[[NSWorkspace sharedWorkspace] notificationCenter] addObserver:hears selector:@selector(look:)
        name:NSWorkspaceAccessibilityDisplayOptionsDidChangeNotification object:nil];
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
// ui.desktop does it here.
uint64_t vampi_os_notify(const uint8_t *title, uint64_t title_len, const uint8_t *text, uint64_t text_len) {
    (void)title; (void)title_len; (void)text; (void)text_len;
    return 0;
}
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
