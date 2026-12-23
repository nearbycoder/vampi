// The iOS half of `vampi_mobile.Host`: Keychain, links, and news from the network threads. No
// Vampi behaviour lives here. The ui dependency's BloodViewController owns drawing and touch.
#import <Security/Security.h>
#import <UIKit/UIKit.h>
#include <pthread.h>

#import "BloodApp.h"
#import "BloodViewController.h"

enum { TELL_AWAKE = 1, TELL_ASLEEP = 2, TELL_LINK = 3 };
enum { EV_FOCUS = 13 };
static const size_t kJobStack = 4u << 20;

// What BloodViewController.m declares privately and this file uses.
@protocol VampiSurface <NSObject>
@property(nonatomic) UITextField *input;
- (BOOL)send:(uint32_t)kind mods:(uint32_t)mods a:(int32_t)a b:(int32_t)b text:(NSData *)text;
@end

// Main thread only.
static uint64_t handle;
static NSData *saved;
static NSURL *waitingLink;
static __weak UIView<VampiSurface> *surface;

static void offerLink(void);
void vampi_host_wake(void);

static void checkTrap(const char *where) {
    if (blood_last_trap_code()) NSLog(@"Vampi: %s trapped: %s", where, blood_last_trap_msg());
}

static uint32_t tell(uint32_t what, NSString *text) {
    NSData *bytes = [text ?: @"" dataUsingEncoding:NSUTF8StringEncoding];
    uint32_t answer = vampi_tell(handle, what, bytes.bytes, bytes.length);
    checkTrap("tell");
    vampi_host_wake();
    return answer;
}

// --- Called by Blood ---

static void *jobThread(void *arg) {
    blood_thread_enter();
    vampi_run((uint64_t)(uintptr_t)arg);
    checkTrap("job");
    blood_thread_leave();
    return NULL;
}

void vampi_host_spawn(uint64_t job) {
    pthread_attr_t attr;
    pthread_t thread;
    pthread_attr_init(&attr);
    pthread_attr_setdetachstate(&attr, PTHREAD_CREATE_DETACHED);
    pthread_attr_setstacksize(&attr, kJobStack);
    if (pthread_create(&thread, &attr, jobThread, (void *)(uintptr_t)job) != 0) NSLog(@"Vampi: no thread for a job");
    pthread_attr_destroy(&attr);
}

// Any event makes Blood read its mail and draw. While the app is inactive the controller refuses
// events, and its own resize event does this on return.
void vampi_host_wake(void) {
    dispatch_async(dispatch_get_main_queue(), ^{ [surface send:EV_FOCUS mods:0 a:0 b:0 text:nil]; });
}

void vampi_host_attach(uint64_t opened) {
    handle = opened;
    dispatch_async(dispatch_get_main_queue(), ^{ offerLink(); });
}

static NSMutableDictionary *keychainItem(void) {
    return [@{
        (id)kSecClass: (id)kSecClassGenericPassword,
        (id)kSecAttrService: @"dev.vampi.app",
        (id)kSecAttrAccount: @"environments",
    } mutableCopy];
}

// An empty `out` asks for the length and reads the Keychain; the next call copies it.
uint64_t vampi_host_load(uint8_t *out, uint64_t cap) {
    if (cap > 0) {
        NSData *data = saved;
        saved = nil;
        if (data.length && data.length <= cap) memcpy(out, data.bytes, data.length);
        return data.length;
    }
    NSMutableDictionary *query = keychainItem();
    query[(id)kSecReturnData] = @YES;
    CFTypeRef found = NULL;
    OSStatus status = SecItemCopyMatching((__bridge CFDictionaryRef)query, &found);
    if (status != errSecSuccess) {
        if (status != errSecItemNotFound) NSLog(@"Vampi: saved environments could not be read (%d)", (int)status);
        return 0;
    }
    saved = CFBridgingRelease(found);
    return saved.length;
}

void vampi_host_save(const uint8_t *text, uint64_t len) {
    NSDictionary *value = @{
        (id)kSecValueData: [NSData dataWithBytes:text length:len],
        (id)kSecAttrAccessible: (id)kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
    };
    NSMutableDictionary *item = keychainItem();
    OSStatus status = SecItemUpdate((__bridge CFDictionaryRef)item, (__bridge CFDictionaryRef)value);
    if (status == errSecItemNotFound) {
        [item addEntriesFromDictionary:value];
        status = SecItemAdd((__bridge CFDictionaryRef)item, NULL);
    }
    if (status != errSecSuccess) NSLog(@"Vampi: environments could not be saved (%d)", (int)status);
}

void vampi_host_open(const uint8_t *text, uint64_t len) {
    NSString *address = [[NSString alloc] initWithBytes:text length:len encoding:NSUTF8StringEncoding];
    NSURL *url = address ? [NSURL URLWithString:address] : nil;
    if (url) [UIApplication.sharedApplication openURL:url options:@{} completionHandler:nil];
}

static UITextPosition *position(UITextField *field, const uint8_t *text, uint64_t len, uint32_t at) {
    NSString *before = [[NSString alloc] initWithBytes:text length:MIN((uint64_t)at, len) encoding:NSUTF8StringEncoding];
    return [field positionFromPosition:field.beginningOfDocument offset:(NSInteger)before.length];
}

// The controller opens and closes the keyboard itself. This keeps its text field in step.
void vampi_host_edit(const uint8_t *text, uint64_t len, uint32_t from, uint32_t to) {
    UITextField *field = surface.input;
    NSString *value = [[NSString alloc] initWithBytes:text length:len encoding:NSUTF8StringEncoding];
    if (!field || !value) return;
    if (![field.text isEqualToString:value]) field.text = value;
    UITextPosition *start = position(field, text, len, MIN(from, to)), *end = position(field, text, len, MAX(from, to));
    if (start && end) field.selectedTextRange = [field textRangeFromPosition:start toPosition:end];
}

void vampi_host_edit_end(void) {}
void vampi_host_tint(uint32_t rgb) { (void)rgb; } // The controller colours the safe area.

void vampi_host_log(const uint8_t *text, uint64_t len) {
    NSLog(@"Vampi: %@", [[NSString alloc] initWithBytes:text length:len encoding:NSUTF8StringEncoding]);
}

// --- The app ---

@interface VampiScene : UIResponder <UIWindowSceneDelegate>
@property(nonatomic) UIWindow *window;
@end

static UIViewController *front(void) {
    return surface.window.rootViewController;
}

// Any page can open a link, so ask before pairing with the address it names.
static void offerLink(void) {
    if (!handle || !waitingLink || !front()) return;
    NSURL *link = waitingLink;
    waitingLink = nil;
    NSString *address = nil;
    for (NSURLQueryItem *item in [NSURLComponents componentsWithURL:link resolvingAgainstBaseURL:NO].queryItems) {
        if ([item.name isEqualToString:@"url"]) address = item.value;
    }
    if (!address) return;
    UIAlertController *ask = [UIAlertController
        alertControllerWithTitle:@"Pair with this Vampi?"
                         message:[NSString stringWithFormat:@"A link asks to connect this device to %@. Continue only if this is your machine.", address]
                  preferredStyle:UIAlertControllerStyleAlert];
    [ask addAction:[UIAlertAction actionWithTitle:@"Cancel" style:UIAlertActionStyleCancel handler:nil]];
    [ask addAction:[UIAlertAction actionWithTitle:@"Pair" style:UIAlertActionStyleDefault handler:^(UIAlertAction *action) {
        (void)action;
        tell(TELL_LINK, link.absoluteString);
    }]];
    [front() presentViewController:ask animated:YES completion:nil];
}

@implementation VampiScene
- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options {
    (void)session;
    // Blood asks for a file to restore from. Vampi has none, so this one never exists.
    NSURL *none = [NSURL fileURLWithPath:[NSTemporaryDirectory() stringByAppendingPathComponent:@"no-snapshot"]];
    BloodViewController *root = [[BloodViewController alloc] initWithSnapshotURL:none];
    root.view.backgroundColor = UIColor.blackColor;
    surface = (UIView<VampiSurface> *)root.view.subviews.firstObject;
    surface.input.autocapitalizationType = UITextAutocapitalizationTypeNone;
    self.window = [[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
    self.window.rootViewController = root;
    [self.window makeKeyAndVisible];
    [self scene:scene openURLContexts:options.URLContexts];
}

- (void)scene:(UIScene *)scene openURLContexts:(NSSet<UIOpenURLContext *> *)contexts {
    (void)scene;
    if (!contexts.count) return;
    waitingLink = contexts.anyObject.URL;
    offerLink();
}

- (void)sceneWillEnterForeground:(UIScene *)scene {
    (void)scene;
    tell(TELL_AWAKE, nil);
}

- (void)sceneDidEnterBackground:(UIScene *)scene {
    (void)scene;
    tell(TELL_ASLEEP, nil);
}
@end

@interface VampiDelegate : UIResponder <UIApplicationDelegate>
@end
@implementation VampiDelegate
@end

int main(int argc, char *argv[]) {
    @autoreleasepool { return UIApplicationMain(argc, argv, nil, NSStringFromClass(VampiDelegate.class)); }
}
