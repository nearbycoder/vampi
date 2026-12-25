// The life of the app, and what of `vampi_mobile.Host` is only a call or two of the system.
#import <Network/Network.h>
#import <Security/Security.h>
#import <UserNotifications/UserNotifications.h>
#include <pthread.h>

#import "Vampi.h"

uint64_t shell;
__weak VampiScreen *screen;
static BOOL missed;
static UIBackgroundTaskIdentifier lingers;

@interface VampiFront : UIViewController
@property(nonatomic) UIColor *ground;
@end

double vampiNow(void) { return CACurrentMediaTime() * 1000; } // UITouch.timestamp is of the same clock.

void vampiCheck(const char *where) {
    if (blood_last_trap_code()) NSLog(@"Vampi: %s trapped: %s", where, blood_last_trap_msg());
}

NSString *vampiText(const uint8_t *bytes, size_t len) {
    return [[NSString alloc] initWithBytes:bytes length:len encoding:NSUTF8StringEncoding] ?: @"";
}

uint32_t vampiTell(uint32_t what, NSString *words) {
    NSData *bytes = [words ?: @"" dataUsingEncoding:NSUTF8StringEncoding];
    uint32_t answer = vampi_tell(shell, what, bytes.bytes, bytes.length, vampiNow());
    vampiCheck("tell");
    [screen soon];
    return answer;
}

static VampiFront *front(void) { return (VampiFront *)screen.window.rootViewController; }

static void show(UIViewController *what) {
    UIViewController *over = front();
    while (over.presentedViewController && !over.presentedViewController.isBeingDismissed) over = over.presentedViewController;
    [over presentViewController:what animated:YES completion:nil];
}

// --- Jobs. `spawn`, `wake`, `log` and the secrets are called on any thread ---

static void *job(void *arg) {
    @autoreleasepool {
        blood_thread_enter();
        vampi_run((uint64_t)(uintptr_t)arg);
        vampiCheck("a job");
        blood_thread_leave();
    }
    return NULL;
}
void vampi_host_spawn(uint64_t work) {
    pthread_attr_t attr;
    pthread_t thread;
    pthread_attr_init(&attr);
    pthread_attr_setdetachstate(&attr, PTHREAD_CREATE_DETACHED);
    pthread_attr_setstacksize(&attr, 4u << 20);
    pthread_attr_set_qos_class_np(&attr, QOS_CLASS_USER_INITIATED, 0);
    if (pthread_create(&thread, &attr, job, (void *)(uintptr_t)work) != 0) NSLog(@"Vampi: no thread for a job");
    pthread_attr_destroy(&attr);
}
void vampi_host_wake(void) { after(^{ [screen soon]; }); }
void vampi_host_log(const uint8_t *bytes, size_t len) { NSLog(@"Vampi: %@", vampiText(bytes, len)); }

// --- Time ---

double vampi_host_wall(void) { return NSDate.date.timeIntervalSince1970 * 1000; }
int32_t vampi_host_ahead(int64_t ms) {
    return (int32_t)([NSTimeZone.localTimeZone secondsFromGMTForDate:[NSDate dateWithTimeIntervalSince1970:ms / 1000.0]] / 60);
}
static NSString *place(void) {
    NSLocale *now = NSLocale.autoupdatingCurrentLocale;
    return [NSString stringWithFormat:@"%@\n%@%@", NSTimeZone.localTimeZone.name, now.languageCode, now.countryCode ? [@"-" stringByAppendingString:now.countryCode] : @""];
}

// --- What is secret, in the Keychain of this device ---

static NSMutableDictionary *item(NSString *name) {
    return [@{(id)kSecClass: (id)kSecClassGenericPassword, (id)kSecAttrService: @"dev.vampi.app", (id)kSecAttrAccount: name} mutableCopy];
}
void vampi_host_secret_save(const uint8_t *name, size_t n, const uint8_t *text, size_t len) {
    NSMutableDictionary *of = item(vampiText(name, n));
    if (len == 0) { SecItemDelete((__bridge CFDictionaryRef)of); return; }
    NSDictionary *value = @{
        (id)kSecValueData: [NSData dataWithBytes:text length:len],
        (id)kSecAttrAccessible: (id)kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
    };
    OSStatus status = SecItemUpdate((__bridge CFDictionaryRef)of, (__bridge CFDictionaryRef)value);
    if (status == errSecItemNotFound) {
        [of addEntriesFromDictionary:value];
        status = SecItemAdd((__bridge CFDictionaryRef)of, NULL);
    }
    if (status != errSecSuccess) NSLog(@"Vampi: a secret could not be kept (%d)", (int)status);
}
// An empty `out` asks for the length, and the next call copies what was read then. One thread asks at a time.
uint64_t vampi_host_secret_load(const uint8_t *name, size_t n, uint8_t *out, size_t cap) {
    static NSData *read;
    if (cap > 0) {
        NSData *data = read;
        read = nil;
        if (data.length <= cap) [data getBytes:out length:data.length];
        return data.length;
    }
    NSMutableDictionary *of = item(vampiText(name, n));
    of[(id)kSecReturnData] = @YES;
    CFTypeRef found = NULL;
    OSStatus status = SecItemCopyMatching((__bridge CFDictionaryRef)of, &found);
    if (status != errSecSuccess && status != errSecItemNotFound) NSLog(@"Vampi: a secret could not be read (%d)", (int)status);
    read = status == errSecSuccess ? CFBridgingRelease(found) : nil;
    return read.length;
}

// --- Links, the clipboard, notices, what is around the page ---

void vampi_host_browse(const uint8_t *bytes, size_t len) {
    NSURL *url = [NSURL URLWithString:vampiText(bytes, len)];
    if (url) after(^{ [UIApplication.sharedApplication openURL:url options:@{} completionHandler:nil]; });
}
void vampi_host_copy(const uint8_t *bytes, size_t len) {
    NSString *words = vampiText(bytes, len);
    after(^{ UIPasteboard.generalPasteboard.string = words; });
}
void vampi_host_paste(void) {
    after(^{
        // Whether there is something is told without asking the person; what it is may need their yes.
        BOOL some = UIPasteboard.generalPasteboard.hasStrings;
        NSString *words = some ? UIPasteboard.generalPasteboard.string : @"";
        vampiTell(words ? TELL_PASTED : TELL_UNREAD, words);
    });
}
void vampi_host_notify(const uint8_t *title, size_t n, const uint8_t *text, size_t len) {
    UNMutableNotificationContent *what = [UNMutableNotificationContent new];
    what.title = n ? vampiText(title, n) : @"Vampi";
    what.body = vampiText(text, len);
    what.sound = UNNotificationSound.defaultSound;
    UNUserNotificationCenter *all = UNUserNotificationCenter.currentNotificationCenter;
    [all getNotificationSettingsWithCompletionHandler:^(UNNotificationSettings *now) {
        if (now.authorizationStatus == UNAuthorizationStatusNotDetermined) { after(^{ missed = YES; }); return; }
        [all addNotificationRequest:[UNNotificationRequest requestWithIdentifier:NSUUID.UUID.UUIDString content:what trigger:nil] withCompletionHandler:nil];
    }];
}
// The app is in front: nothing there is news any more. Asks for the permission once something was missed for want of it.
static void seen(void) {
    UNUserNotificationCenter *all = UNUserNotificationCenter.currentNotificationCenter;
    [all removeAllDeliveredNotifications];
    if (!missed) return;
    missed = NO;
    [all requestAuthorizationWithOptions:UNAuthorizationOptionAlert | UNAuthorizationOptionSound completionHandler:^(BOOL yes, NSError *error) { (void)yes; (void)error; }];
}
void vampi_host_tint(uint32_t rgb) {
    UIColor *ground = [UIColor colorWithRed:(rgb >> 16 & 255) / 255.0 green:(rgb >> 8 & 255) / 255.0 blue:(rgb & 255) / 255.0 alpha:1];
    after(^{ front().ground = ground; });
}
void vampi_host_knock(void) {
    after(^{
        static UIImpactFeedbackGenerator *knock;
        if (!knock) knock = [[UIImpactFeedbackGenerator alloc] initWithStyle:UIImpactFeedbackStyleMedium];
        [knock prepare];
        [knock impactOccurred];
    });
}
void vampi_host_scan(const uint8_t *mode, size_t len) {
    NSString *what = vampiText(mode, len);
    after(^{
        UIViewController *scanner = vampiScanner(what);
        if (scanner) show(scanner);
    });
}

void vampi_host_edit(const uint8_t *bytes, size_t len, uint32_t from, uint32_t to, uint32_t kind) {
    NSString *all = vampiText(bytes, len);
    NSUInteger a = vampiText(bytes, MIN(MIN(from, to), len)).length, b = vampiText(bytes, MIN(MAX(from, to), len)).length;
    after(^{ [screen.field hold:all chosen:NSMakeRange(a, b - a) kind:kind]; });
}
void vampi_host_edit_end(void) { after(^{ [screen.field end]; }); }
void vampi_host_menu(float x, float y) { after(^{ [screen.field menuAt:CGPointMake(x, y)]; }); }
void vampi_host_pick(const uint8_t *sort, size_t n, const uint8_t *value, size_t len) {
    NSString *what = vampiText(sort, n), *now = vampiText(value, len);
    after(^{
        UIViewController *picker = vampiPicker(what, now);
        if (picker) show(picker);
    });
}
void vampi_host_names(const uint8_t *marks, size_t len) {
    NSData *all = [NSData dataWithBytes:marks length:len];
    after(^{ [screen names:all]; });
}
void vampi_host_photo(uint32_t number, uint32_t most, const uint8_t *url, size_t len) { vampiPicture(number, most, vampiText(url, len)); }
void vampi_host_photo_drop(uint32_t number) {
    vampiPictureDrop(number);
    if (screen.renderer) ui_metal_release_image(screen.renderer, number);
}
// An empty `out` asks for the length.
uint64_t vampi_host_font(uint32_t face, uint8_t *out, size_t cap) {
    NSString *path = [NSBundle.mainBundle pathForResource:[NSString stringWithFormat:@"%u", face] ofType:@"ttf" inDirectory:@"fonts"];
    NSData *file = path ? [NSData dataWithContentsOfFile:path options:NSDataReadingMappedIfSafe error:nil] : nil;
    if (file.length <= cap) [file getBytes:out length:file.length];
    return file.length;
}

// --- The window ---

@implementation VampiFront
- (void)loadView { self.view = [VampiScreen new]; }
- (void)setGround:(UIColor *)ground {
    _ground = ground;
    self.view.backgroundColor = ground;
    CGFloat white = 0;
    [ground getWhite:&white alpha:NULL];
    // The system's own dialogs, menus and keyboard follow the page.
    self.view.window.overrideUserInterfaceStyle = white > 0.6 ? UIUserInterfaceStyleLight : UIUserInterfaceStyleDark;
    [self setNeedsStatusBarAppearanceUpdate];
}
- (UIStatusBarStyle)preferredStatusBarStyle {
    return self.view.window.overrideUserInterfaceStyle == UIUserInterfaceStyleLight ? UIStatusBarStyleDarkContent : UIStatusBarStyleLightContent;
}
- (void)viewWillTransitionToSize:(CGSize)size withTransitionCoordinator:(id<UIViewControllerTransitionCoordinator>)coordinator {
    [super viewWillTransitionToSize:size withTransitionCoordinator:coordinator];
    [coordinator animateAlongsideTransition:^(id<UIViewControllerTransitionCoordinatorContext> ctx) {
        (void)ctx;
        [screen fit];
    } completion:^(id<UIViewControllerTransitionCoordinatorContext> ctx) {
        (void)ctx;
        [screen fit];
    }];
}
@end

@interface VampiScene : UIResponder <UIWindowSceneDelegate>
@property(nonatomic) UIWindow *window;
@end

@implementation VampiScene {
    nw_path_monitor_t _network;
}

- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options {
    (void)session;
    self.window = [[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
    lingers = UIBackgroundTaskInvalid;
    // A new scene after the system took the old one away goes on with a client of its own.
    [screen close];
    if (shell) vampi_close(shell);
    SecItemDelete((__bridge CFDictionaryRef)item(@"environments")); // What Vampi kept before the pages is of no use to this one.
    NSString *kept = [NSSearchPathForDirectoriesInDomains(NSApplicationSupportDirectory, NSUserDomainMask, YES).firstObject stringByAppendingPathComponent:@"vampi"];
    [NSFileManager.defaultManager createDirectoryAtPath:kept withIntermediateDirectories:YES attributes:nil error:nil];
    [[NSURL fileURLWithPath:kept] setResourceValue:@YES forKey:NSURLIsExcludedFromBackupKey error:nil]; // The server has it.
    uint64_t seed;
    arc4random_buf(&seed, sizeof seed);
    CGSize room = self.window.bounds.size;
    NSData *about = [NSJSONSerialization dataWithJSONObject:@{
        @"seed": [NSString stringWithFormat:@"%016llx", seed], @"name": UIDevice.currentDevice.name, @"dir": kept, @"place": place(),
        @"scale": @(self.window.screen.scale), @"width": @(room.width), @"height": @(room.height),
        @"still": UIAccessibilityIsReduceMotionEnabled() ? @"true" : @"",
    } options:0 error:nil];
    shell = vampi_open(about.bytes, about.length, vampiNow());
    vampiCheck("open");
    if (!shell) NSLog(@"Vampi: it does not start");

    VampiFront *root = [VampiFront new];
    self.window.rootViewController = root;
    screen = (VampiScreen *)root.view;
    root.ground = UIColor.blackColor;
    [self.window makeKeyAndVisible];

    NSNotificationCenter *news = NSNotificationCenter.defaultCenter;
    for (NSNotificationName name in @[NSSystemTimeZoneDidChangeNotification, NSCurrentLocaleDidChangeNotification])
        [news addObserver:self selector:@selector(moved) name:name object:nil];
    __block BOOL first = YES;
    _network = nw_path_monitor_create();
    nw_path_monitor_set_queue(_network, dispatch_get_main_queue());
    nw_path_monitor_set_update_handler(_network, ^(nw_path_t path) {
        BOOL was = first;
        first = NO;
        if (!was) vampiTell(TELL_ONLINE, nw_path_get_status(path) == nw_path_status_satisfied ? nil : @"lost");
    });
    nw_path_monitor_start(_network);
    [self scene:scene openURLContexts:options.URLContexts];
}
- (void)sceneDidDisconnect:(UIScene *)scene {
    (void)scene;
    [NSNotificationCenter.defaultCenter removeObserver:self];
    if (_network) nw_path_monitor_cancel(_network);
    if (screen.window == self.window) [screen close];
}

- (void)moved {
    [NSTimeZone resetSystemTimeZone];
    vampiTell(TELL_PLACE, place());
}

- (void)sceneWillEnterForeground:(UIScene *)scene {
    (void)scene;
    vampiTell(TELL_AWAKE, nil);
    screen.shown = YES;
}
- (void)sceneDidBecomeActive:(UIScene *)scene {
    (void)scene;
    vampiTell(TELL_AWAY, @"");
    [screen fit]; // Motion may have been turned off in the settings meanwhile.
    seen();
    vampiConsumeSharedInbox();
    [self rest];
}
- (void)sceneWillResignActive:(UIScene *)scene {
    (void)scene;
    [screen releaseKeys];
    vampiTell(TELL_AWAY, @"yes");
    vampiTell(TELL_KEEP, nil);
}
- (void)windowScene:(UIWindowScene *)windowScene didUpdateCoordinateSpace:(id<UICoordinateSpace>)previousCoordinateSpace
    interfaceOrientation:(UIInterfaceOrientation)previousInterfaceOrientation traitCollection:(UITraitCollection *)previousTraitCollection {
    (void)windowScene; (void)previousCoordinateSpace; (void)previousInterfaceOrientation; (void)previousTraitCollection;
    // Handles iPad Split View, Slide Over, Stage Manager, and external display resizes dynamically.
    [screen fit];
}
- (void)sceneDidEnterBackground:(UIScene *)scene {
    (void)scene;
    screen.shown = NO;
    vampiTell(TELL_ASLEEP, nil);
    // The system leaves the app half a minute, in which an answer or a question may still come.
    [self rest];
    lingers = [UIApplication.sharedApplication beginBackgroundTaskWithExpirationHandler:^{ [self rest]; }];
}
- (void)rest {
    UIBackgroundTaskIdentifier was = lingers;
    lingers = UIBackgroundTaskInvalid;
    if (was != UIBackgroundTaskInvalid) [UIApplication.sharedApplication endBackgroundTask:was];
}

// --- Links and Share Extension handoff ---

void vampiConsumeSharedInbox(void) {
    NSURL *groupDir = [NSFileManager.defaultManager containerURLForSecurityApplicationGroupIdentifier:@"group.dev.vampi.app"];
    if (!groupDir) return;
    NSURL *inbox = [groupDir URLByAppendingPathComponent:@"shared-inbox.json"];
    NSData *data = [NSData dataWithContentsOfURL:inbox];
    if (!data.length) return;
    [NSFileManager.defaultManager removeItemAtURL:inbox error:nil];
    NSString *json = [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding];
    if (json.length) after(^{ vampiTell(TELL_SHARE, json); });
}

static NSString *sharePayloadFromURL(NSURL *url) {
    if (![url.scheme isEqualToString:@"vampi"] || ![url.host isEqualToString:@"share"]) return nil;
    NSURLComponents *parts = [NSURLComponents componentsWithURL:url resolvingAgainstBaseURL:NO];
    NSMutableDictionary *out = [NSMutableDictionary dictionary];
    BOOL inbox = NO;
    for (NSURLQueryItem *q in parts.queryItems) {
        if ([q.name isEqualToString:@"inbox"] && [q.value isEqualToString:@"1"]) inbox = YES;
        else if (q.value.length && [@[@"type", @"url", @"text", @"mime", @"name"] containsObject:q.name]) out[q.name] = q.value;
    }
    if (inbox) { vampiConsumeSharedInbox(); return @""; }
    if (!out.count) return nil;
    if (!out[@"type"]) out[@"type"] = out[@"url"] ? @"url" : @"text";
    NSData *json = [NSJSONSerialization dataWithJSONObject:out options:0 error:nil];
    return json ? [[NSString alloc] initWithData:json encoding:NSUTF8StringEncoding] : nil;
}

- (void)scene:(UIScene *)scene openURLContexts:(NSSet<UIOpenURLContext *> *)contexts {
    (void)scene;
    if (!contexts.count) return;
    NSURL *url = contexts.anyObject.URL;
    NSString *shared = sharePayloadFromURL(url);
    if (shared != nil) {
        if (shared.length) after(^{ vampiTell(TELL_SHARE, shared); });
        return;
    }
    NSString *link = url.absoluteString;
    after(^{ vampiTell(TELL_LINK, link); });
}
@end

@interface VampiDelegate : UIResponder <UIApplicationDelegate>
@end
@implementation VampiDelegate
@end

int main(int argc, char *argv[]) {
    @autoreleasepool { return UIApplicationMain(argc, argv, nil, NSStringFromClass(VampiDelegate.class)); }
}
