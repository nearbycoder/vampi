// The iOS half of `vampi_mobile.Host`: Keychain, links, the clipboard, the keyboard's text field, and
// news from the network threads. No Vampi behaviour lives here. The ui dependency's
// BloodViewController owns drawing.
#import <Security/Security.h>
#import <UIKit/UIKit.h>
#include <objc/runtime.h>
#include <pthread.h>

#import "BloodApp.h"
#import "BloodViewController.h"
#import "../mac/ui_abi.h"

enum { TELL_AWAKE = 1, TELL_ASLEEP = 2, TELL_LINK = 3, TELL_BACK = 4, TELL_ENTER = 5, TELL_PASTED = 6 };
enum { EV_MOVE = 3, EV_DOWN = 4, EV_UP = 5, EV_BLUR = 12, EV_FOCUS = 13 };
enum { MANY = 1, SECRET = 2 };
// Stands for a new line in a field of several lines, both ways, and starts the spoken name of one.
static NSString *const kBreak = @"\uE00A";
// Starts the spoken name of a field that hides its text.
static NSString *const kHide = @"\uE00B";
static const size_t kJobStack = 4u << 20;

// What BloodViewController.m declares privately and this file uses.
@interface BloodSurface : UIView
@property(nonatomic) UiMetal *renderer;
@property(nonatomic) UITextField *input;
@property(nonatomic) NSUInteger editorBytes;
- (BOOL)send:(uint32_t)kind mods:(uint32_t)mods a:(int32_t)a b:(int32_t)b text:(NSData *)text;
@end

// Hands Blood every touch as it is, which tells taps, scrolls and long presses apart by itself. The
// controller's surface becomes one of these, so it can have no fields of its own.
@interface VampiSurface : BloodSurface <UIEditMenuInteractionDelegate>
@end

// Gives the keyboard something to edit. It mirrors the field Blood has focused, and reports its whole
// text and selection after every change.
@interface VampiField : UITextField <UITextFieldDelegate>
- (void)hold:(NSString *)text from:(NSUInteger)from to:(NSUInteger)to kind:(uint32_t)kind;
- (void)unselect;
@property(nonatomic) BOOL open;
@end

// Main thread only.
static uint64_t handle;
static NSData *saved;
static NSURL *waitingLink;
static __weak BloodSurface *surface;
static __weak UITouch *finger;
static UIEditMenuInteraction *menu;
static CGPoint menuPoint;
// `menuWanted` is whether Blood thinks it is up, and `menuShown` whether it is.
static BOOL menuWanted, menuShown;

static void offerLink(void);
void vampi_host_wake(void);

static void checkTrap(const char *where) {
    if (blood_last_trap_code()) NSLog(@"Vampi: %s trapped: %s", where, blood_last_trap_msg());
}

static NSString *text(const uint8_t *bytes, uint64_t len) {
    return [[NSString alloc] initWithBytes:bytes length:len encoding:NSUTF8StringEncoding];
}

static uint32_t tell(uint32_t what, NSString *words) {
    NSData *bytes = [words ?: @"" dataUsingEncoding:NSUTF8StringEncoding];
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

void vampi_host_open(const uint8_t *bytes, uint64_t len) {
    NSString *address = text(bytes, len);
    NSURL *url = address ? [NSURL URLWithString:address] : nil;
    if (url) [UIApplication.sharedApplication openURL:url options:@{} completionHandler:nil];
}

// The controller opens and closes the keyboard itself. This keeps its text field in step.
void vampi_host_edit(const uint8_t *bytes, uint64_t len, uint32_t from, uint32_t to, uint32_t kind) {
    NSString *value = text(bytes, len), *low = text(bytes, MIN((uint64_t)MIN(from, to), len)), *high = text(bytes, MIN((uint64_t)MAX(from, to), len));
    if (value) [(VampiField *)surface.input hold:value from:low.length to:high.length kind:kind];
}

void vampi_host_edit_end(void) { ((VampiField *)surface.input).open = NO; }

// Blood asks in the middle of an event, and UIKit may answer at once, so these three wait for its end.
void vampi_host_menu(int32_t x, int32_t y) {
    dispatch_async(dispatch_get_main_queue(), ^{
        BOOL moved = menuWanted;
        menuWanted = x >= 0;
        menuPoint = CGPointMake(x / 16.0, y / 16.0);
        if (!menuWanted) [menu dismissMenu];
        else if (!moved) [menu presentEditMenuWithConfiguration:[UIEditMenuConfiguration configurationWithIdentifier:nil sourcePoint:menuPoint]];
        else if (menuShown) [menu updateVisibleMenuPositionAnimated:NO];
    });
}

void vampi_host_copy(const uint8_t *bytes, uint64_t len) {
    NSString *words = text(bytes, len);
    dispatch_async(dispatch_get_main_queue(), ^{ if (words) UIPasteboard.generalPasteboard.string = words; });
}

void vampi_host_paste(void) {
    dispatch_async(dispatch_get_main_queue(), ^{
        NSString *words = UIPasteboard.generalPasteboard.string;
        if (words) tell(TELL_PASTED, words);
    });
}

void vampi_host_tint(uint32_t rgb) { (void)rgb; } // The controller colours the safe area.

void vampi_host_log(const uint8_t *bytes, uint64_t len) {
    NSLog(@"Vampi: %@", text(bytes, len));
}

// --- Touch ---

// Tells the renderer which file each face of a page's font is: scripts/build-ios.sh puts them in the app by number.
static void loadFonts(UiMetal *renderer) {
    static UiMetal *told;
    if (!renderer || renderer == told) return;
    told = renderer;
    for (NSString *path in [NSBundle.mainBundle pathsForResourcesOfType:@"ttf" inDirectory:@"fonts"]) {
        NSData *name = [path dataUsingEncoding:NSUTF8StringEncoding];
        uint32_t face = (uint32_t)path.lastPathComponent.stringByDeletingPathExtension.intValue;
        if (!ui_metal_register_face(renderer, face, name.bytes, name.length, 0)) NSLog(@"Vampi: no font in %@", path);
    }
}

@implementation VampiSurface
- (BOOL)send:(uint32_t)kind mods:(uint32_t)mods a:(int32_t)a b:(int32_t)b text:(NSData *)text {
    loadFonts(self.renderer);
    return [super send:kind mods:mods a:a b:b text:text];
}
- (void)tell:(uint32_t)kind of:(UITouch *)touch {
    CGPoint p = [touch locationInView:self];
    [self send:kind mods:0 a:(int32_t)lrint(p.x * 16) b:(int32_t)lrint(p.y * 16) text:nil];
}
- (void)touchesBegan:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event {
    (void)event;
    finger = touches.anyObject;
    [self tell:EV_DOWN of:finger];
}
- (void)touchesMoved:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event {
    (void)event;
    if (finger && [touches containsObject:finger]) [self tell:EV_MOVE of:finger];
}
- (void)touchesEnded:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event {
    (void)event;
    if (!finger || ![touches containsObject:finger]) return;
    [self tell:EV_UP of:finger];
    finger = nil;
}
- (void)touchesCancelled:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event {
    (void)touches; (void)event;
    finger = nil;
    [self send:EV_BLUR mods:0 a:0 b:0 text:nil];
}

- (void)swipedBack:(UIScreenEdgePanGestureRecognizer *)swipe {
    if (swipe.state == UIGestureRecognizerStateBegan) tell(TELL_BACK, nil);
}

// A Return key that the text field takes must not also reach Blood as a key.
- (void)pressesBegan:(NSSet<UIPress *> *)presses withEvent:(UIPressesEvent *)event {
    if (self.input.isFirstResponder && presses.anyObject.key.keyCode == UIKeyboardHIDUsageKeyboardReturnOrEnter)
        [self.nextResponder pressesBegan:presses withEvent:event];
    else [super pressesBegan:presses withEvent:event];
}

// VoiceOver reads these. Blood marks what kind a field is in its name, and never hides a secret itself.
- (void)setAccessibilityElements:(NSArray *)elements {
    for (UIAccessibilityElement *e in elements) {
        NSString *name = e.accessibilityLabel, *value = e.accessibilityValue;
        BOOL many = [name hasPrefix:kBreak], secret = [name hasPrefix:kHide];
        if (!many && !secret) continue;
        e.accessibilityLabel = [name substringFromIndex:1];
        if (many) e.accessibilityValue = [value stringByReplacingOccurrencesOfString:kBreak withString:@"\n"];
        else if (value.length) e.accessibilityValue = [@"" stringByPaddingToLength:value.length withString:@"\u2022" startingAtIndex:0];
    }
    [super setAccessibilityElements:elements];
}

// --- The menu for selected text ---

- (UIMenu *)editMenuInteraction:(UIEditMenuInteraction *)interaction menuForConfiguration:(UIEditMenuConfiguration *)configuration suggestedActions:(NSArray<UIMenuElement *> *)suggested {
    (void)interaction; (void)configuration; (void)suggested;
    VampiField *field = (VampiField *)self.input;
    NSMutableArray<UIMenuElement *> *items = [NSMutableArray array];
    void (^add)(NSString *, SEL) = ^(NSString *title, SEL action) {
        if (![field canPerformAction:action withSender:nil]) return;
        BOOL all = action == @selector(selectAll:);
        UIAction *item = [UIAction actionWithTitle:title image:nil identifier:nil handler:^(UIAction *chosen) {
            (void)chosen;
            [UIApplication.sharedApplication sendAction:action to:field from:nil forEvent:nil];
            if (all) [menu reloadVisibleMenu]; else [field unselect];
        }];
        if (all) item.attributes = UIMenuElementAttributesKeepsMenuPresented;
        [items addObject:item];
    };
    add(@"Cut", @selector(cut:));
    add(@"Copy", @selector(copy:));
    add(@"Paste", @selector(paste:));
    add(@"Select All", @selector(selectAll:));
    return [UIMenu menuWithChildren:items];
}
- (CGRect)editMenuInteraction:(UIEditMenuInteraction *)interaction targetRectForConfiguration:(UIEditMenuConfiguration *)configuration {
    (void)interaction; (void)configuration;
    return CGRectMake(menuPoint.x - 10, menuPoint.y - 20, 20, 40);
}
- (void)editMenuInteraction:(UIEditMenuInteraction *)interaction willPresentMenuForConfiguration:(UIEditMenuConfiguration *)configuration animator:(id<UIEditMenuInteractionAnimating>)animator {
    (void)interaction; (void)configuration; (void)animator;
    menuShown = YES;
}
- (void)editMenuInteraction:(UIEditMenuInteraction *)interaction willDismissMenuForConfiguration:(UIEditMenuConfiguration *)configuration animator:(id<UIEditMenuInteractionAnimating>)animator {
    (void)interaction; (void)configuration; (void)animator;
    menuShown = NO;
}
@end

// --- The keyboard's text field ---

@implementation VampiField {
    BOOL _mirroring;
    uint32_t _kind;
    // What Blood has, or is told.
    NSString *_said;
    NSRange _place;
}

- (instancetype)initWithFrame:(CGRect)frame {
    if (!(self = [super initWithFrame:frame])) return nil;
    self.delegate = self;
    self.isAccessibilityElement = NO;
    // People write code and addresses here.
    self.smartQuotesType = UITextSmartQuotesTypeNo;
    self.smartDashesType = UITextSmartDashesTypeNo;
    [self become:0];
    [self addTarget:self action:@selector(report) forControlEvents:UIControlEventEditingChanged];
    return self;
}

// Tells the keyboard what it writes in.
- (void)become:(uint32_t)kind {
    BOOL many = kind & MANY, secret = kind & SECRET;
    _kind = kind;
    // One field's text must not reach the keyboard as another kind's.
    self.text = @"";
    self.secureTextEntry = secret;
    self.autocorrectionType = many && !secret ? UITextAutocorrectionTypeDefault : UITextAutocorrectionTypeNo;
    self.spellCheckingType = many && !secret ? UITextSpellCheckingTypeDefault : UITextSpellCheckingTypeNo;
    self.autocapitalizationType = many && !secret ? UITextAutocapitalizationTypeSentences : UITextAutocapitalizationTypeNone;
    self.returnKeyType = many ? UIReturnKeyDefault : UIReturnKeyGo;
    // Not now: a keyboard that changes its height lays the page out, and Blood is busy with an event.
    dispatch_async(dispatch_get_main_queue(), ^{ if (self.isFirstResponder) [self reloadInputViews]; });
}

- (void)hold:(NSString *)value from:(NSUInteger)from to:(NSUInteger)to kind:(uint32_t)kind {
    _mirroring = YES;
    if (kind != _kind) [self become:kind];
    if (![self.text isEqualToString:value]) self.text = value;
    _said = value;
    _place = NSMakeRange(from, to - from);
    [self choose:_place];
    _mirroring = NO;
    _open = YES;
}

- (void)choose:(NSRange)range {
    UITextPosition *from = [self positionFromPosition:self.beginningOfDocument offset:(NSInteger)range.location];
    UITextPosition *to = from ? [self positionFromPosition:from offset:(NSInteger)range.length] : nil;
    if (to) self.selectedTextRange = [self textRangeFromPosition:from toPosition:to];
}

- (NSRange)chosen {
    UITextRange *range = self.selectedTextRange;
    NSUInteger all = self.text.length;
    if (!range) return NSMakeRange(all, 0);
    NSUInteger from = MIN((NSUInteger)[self offsetFromPosition:self.beginningOfDocument toPosition:range.start], all);
    NSUInteger to = MIN((NSUInteger)[self offsetFromPosition:self.beginningOfDocument toPosition:range.end], all);
    return NSMakeRange(from, MAX(from, to) - from);
}

- (void)unselect { [self choose:NSMakeRange(NSMaxRange(self.chosen), 0)]; }

- (void)report {
    if (_mirroring || !_open) return;
    NSString *all = self.text ?: @"";
    NSRange place = self.chosen;
    if ([all isEqualToString:_said] && NSEqualRanges(place, _place)) return;
    _said = [all copy];
    _place = place;
    if (!place.length) menuWanted = NO; // So does Blood.
    NSData *bytes = [all dataUsingEncoding:NSUTF8StringEncoding];
    vampi_edited(handle, bytes.bytes, bytes.length,
        (uint32_t)[[all substringToIndex:place.location] lengthOfBytesUsingEncoding:NSUTF8StringEncoding],
        (uint32_t)[[all substringToIndex:NSMaxRange(place)] lengthOfBytesUsingEncoding:NSUTF8StringEncoding]);
    checkTrap("edited");
    vampi_host_wake();
}

// Words as this field holds them.
- (NSString *)tidy:(NSString *)words {
    BOOL many = _kind & MANY;
    words = [words stringByReplacingOccurrencesOfString:@"\r\n" withString:@"\n"];
    words = [words stringByReplacingOccurrencesOfString:@"\t" withString:many ? @"    " : @" "];
    return [[words componentsSeparatedByCharactersInSet:NSCharacterSet.newlineCharacterSet] componentsJoinedByString:many ? kBreak : @" "];
}

- (BOOL)fits:(NSString *)words at:(NSRange)range {
    NSString *all = [self.text stringByReplacingCharactersInRange:range withString:words];
    return [all lengthOfBytesUsingEncoding:NSUTF8StringEncoding] <= ((BloodSurface *)self.superview).editorBytes;
}

- (void)put:(NSString *)words {
    if (![self fits:words at:self.chosen]) return;
    if (words.length) [self insertText:words]; else [self deleteBackward];
    [self report];
}

- (BOOL)canPerformAction:(SEL)action withSender:(id)sender {
    if (action == @selector(cut:) || action == @selector(copy:)) return !(_kind & SECRET) && self.chosen.length > 0;
    if (action == @selector(paste:)) return UIPasteboard.generalPasteboard.hasStrings;
    if (action == @selector(selectAll:)) return self.chosen.length < self.text.length;
    return [super canPerformAction:action withSender:sender];
}
- (void)copy:(id)sender {
    if ([self canPerformAction:@selector(copy:) withSender:sender])
        UIPasteboard.generalPasteboard.string = [[self.text substringWithRange:self.chosen] stringByReplacingOccurrencesOfString:kBreak withString:@"\n"];
}
- (void)cut:(id)sender {
    if (![self canPerformAction:@selector(cut:) withSender:sender]) return;
    [self copy:sender];
    [self put:@""];
}
- (void)paste:(id)sender {
    (void)sender;
    NSString *words = UIPasteboard.generalPasteboard.string;
    if (words) [self put:[self tidy:words]];
}

// UIKit puts the caret at the end when the keyboard opens, wherever the finger was.
- (void)textFieldDidBeginEditing:(UITextField *)field {
    (void)field;
    _mirroring = YES;
    dispatch_async(dispatch_get_main_queue(), ^{
        [self choose:self->_place];
        self->_mirroring = NO;
        [self report];
    });
}
- (void)textFieldDidChangeSelection:(UITextField *)field {
    (void)field;
    [self report];
}
- (BOOL)textField:(UITextField *)field shouldChangeCharactersInRange:(NSRange)range replacementString:(NSString *)words {
    NSString *tidy = [self tidy:words];
    (void)field;
    if (![self fits:tidy at:range]) return NO;
    if ([tidy isEqualToString:words]) return YES;
    // Dictation, for one, brings its own new lines.
    [self choose:range];
    [self put:tidy];
    return NO;
}
- (BOOL)textFieldShouldReturn:(UITextField *)field {
    if (field.markedTextRange) return NO;
    if (_kind & MANY) [self put:kBreak]; else tell(TELL_ENTER, nil);
    return NO;
}
@end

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
    BloodSurface *view = (BloodSurface *)root.view.subviews.firstObject;
    object_setClass(view, VampiSurface.class);
    [view.input removeFromSuperview];
    view.input = [[VampiField alloc] initWithFrame:CGRectZero];
    [view addSubview:view.input];
    menu = [[UIEditMenuInteraction alloc] initWithDelegate:(VampiSurface *)view];
    [view addInteraction:menu];
    UIScreenEdgePanGestureRecognizer *back = [[UIScreenEdgePanGestureRecognizer alloc] initWithTarget:view action:@selector(swipedBack:)];
    back.edges = UIRectEdgeLeft;
    [view addGestureRecognizer:back];
    surface = view;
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
