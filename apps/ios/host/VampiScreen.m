// What Blood draws into. It asks for a picture only when the core said there is something to do, so a still page costs nothing.
#import <QuartzCore/CAMetalLayer.h>

#import "Vampi.h"

static UiMetal *renderer; // of `screen`
static BOOL again;        // the last picture did not reach the screen

// --- What Blood's `ui` asks of a window ---

float blood_ui_measure_text(uint64_t h, const uint8_t *text, uint64_t len, float size, uint64_t face, const uint8_t *family, uint64_t family_len) {
    (void)h;
    return renderer ? ui_metal_measure_text(renderer, text, len, size, (uint32_t)face, family, family_len) : 0;
}
// 0 has Blood work out the places in a text from its measures.
uint64_t blood_ui_field_offsets(uint64_t h, const uint8_t *text, uint64_t len, float size, uint64_t face, const uint64_t *at, uint64_t at_n, float *out, uint64_t cap) {
    (void)h; (void)text; (void)len; (void)size; (void)face; (void)at; (void)at_n; (void)out; (void)cap;
    return 0;
}

uint64_t blood_ui_font_metrics(uint64_t h, float size, uint64_t face, float *out, uint64_t cap) {
    (void)h;
    return renderer && cap >= 4 && ui_metal_font_metrics(renderer, size, (uint32_t)face, out) ? 4 : 0;
}
uint64_t blood_ui_present_frame(uint64_t h, const QuadInst *quads, uint64_t quads_n, const TriInst *tris, uint64_t tris_n,
    const IconRun *icons, uint64_t icons_n, const TextRun *runs, uint64_t runs_n, const uint8_t *text, uint64_t text_n,
    const StrokeInst *lines, uint64_t lines_n, const ImageInst *images, uint64_t images_n, const ClipRect *clips, uint64_t clips_n,
    uint64_t flags, uint64_t sidebar) {
    (void)h; (void)sidebar;
    if (!renderer) return 0;
    uint64_t before = ui_metal_dropped_frames(renderer);
    uint64_t us = ui_metal_render_frame(renderer, quads, (uint32_t)quads_n, tris, (uint32_t)tris_n, icons, (uint32_t)icons_n, runs, (uint32_t)runs_n,
        text, text_n, lines, (uint32_t)lines_n, images, (uint32_t)images_n, clips, (uint32_t)clips_n, 0,
        (flags & UI_PRESENT_OFFSCREEN) ? UI_METAL_FRAME_OFFSCREEN : 0u);
    if (ui_metal_dropped_frames(renderer) != before) again = YES;
    return us;
}
uint64_t blood_ui_a11y_update(uint64_t h, const UiA11yNode *nodes, uint64_t n, const uint64_t *removed, uint64_t removed_n,
    const uint8_t *text, uint64_t text_n, uint64_t focus, uint64_t changed) {
    (void)h; (void)nodes; (void)n; (void)removed; (void)removed_n; (void)text; (void)text_n; (void)focus; (void)changed;
    return 1; // VoiceOver gets what is on the screen from `vampi_host_names`.
}

// --- What VoiceOver finds: the texts, buttons and fields the core named ---

@interface VampiMark : UIAccessibilityElement
@property(nonatomic) NSString *key;
@property(nonatomic) BOOL acts;
@end
@implementation VampiMark
- (BOOL)accessibilityActivate { return self.acts && vampiTell(TELL_PRESS, self.key); }
@end

@implementation VampiScreen {
    NSMutableDictionary<NSNumber *, NSString *> *_keys; // Those that are down, by what the core was told.
    CADisplayLink *_link;
    NSTimer *_later;
    double _latest;  // Touches carry the time they happened, which may be after the time a picture is for.
    CGFloat _under;  // What the keyboard covers.
    CGPoint _rolled;
    BOOL _queued;
    NSDictionary<NSString *, VampiMark *> *_marks;
}

+ (Class)layerClass { return CAMetalLayer.class; }

- (instancetype)initWithFrame:(CGRect)frame {
    if (!(self = [super initWithFrame:frame])) return nil;
    _larger = 1;
    self.multipleTouchEnabled = YES;
    // The picture has as many pixels as the screen, also where a point is larger than the system's.
    self.layer.contentsGravity = kCAGravityTopLeft;
    self.layer.masksToBounds = YES;
    _field = [[VampiField alloc] initWithFrame:CGRectMake(-20, -20, 1, 1) textContainer:nil];
    [self addSubview:_field];
    UIScreenEdgePanGestureRecognizer *back = [[UIScreenEdgePanGestureRecognizer alloc] initWithTarget:self action:@selector(back:)];
    back.edges = UIRectEdgeLeft;
    back.delaysTouchesBegan = NO;
    back.cancelsTouchesInView = YES;
    [self addGestureRecognizer:back];
    [self addGestureRecognizer:[[UIHoverGestureRecognizer alloc] initWithTarget:self action:@selector(hover:)]];
    UIPanGestureRecognizer *wheel = [[UIPanGestureRecognizer alloc] initWithTarget:self action:@selector(wheel:)];
    wheel.allowedScrollTypesMask = UIScrollTypeMaskAll;
    wheel.allowedTouchTypes = @[];
    [self addGestureRecognizer:wheel];
    UIPinchGestureRecognizer *pinch = [[UIPinchGestureRecognizer alloc] initWithTarget:self action:@selector(pinch:)];
    pinch.allowedTouchTypes = @[]; // On a pad. Fingers on the glass are told apart by the shell.
    [self addGestureRecognizer:pinch];
    _keys = [NSMutableDictionary dictionary];
    NSNotificationCenter *news = NSNotificationCenter.defaultCenter;
    [news addObserver:self selector:@selector(keyboard:) name:UIKeyboardWillChangeFrameNotification object:nil];
    [news addObserver:self selector:@selector(fit) name:UIAccessibilityReduceMotionStatusDidChangeNotification object:nil];
    for (NSNotificationName name in @[UIAccessibilityVoiceOverStatusDidChangeNotification, UIAccessibilitySwitchControlStatusDidChangeNotification])
        [news addObserver:self selector:@selector(reads) name:name object:nil];
    [self registerForTraitChanges:@[UITraitPreferredContentSizeCategory.class, UITraitHorizontalSizeClass.class, UITraitVerticalSizeClass.class, UITraitDisplayScale.class] withAction:@selector(fit)];
    return self;
}
- (void)close {
    [NSNotificationCenter.defaultCenter removeObserver:self];
    [_link invalidate];
    [_later invalidate];
    _link = nil;
    _shown = NO;
    if (renderer) ui_metal_destroy(renderer);
    renderer = NULL;
}
- (UiMetal *)renderer { return renderer; }
- (BOOL)canBecomeFirstResponder { return YES; }

- (void)didMoveToWindow {
    [super didMoveToWindow];
    [_link invalidate];
    [_later invalidate];
    _link = nil;
    if (!self.window) return;
    _link = [CADisplayLink displayLinkWithTarget:self selector:@selector(beat:)];
    _link.paused = YES;
    CGFloat most = self.window.screen.maximumFramesPerSecond;
    _link.preferredFrameRateRange = CAFrameRateRangeMake(60, most, most);
    [_link addToRunLoop:NSRunLoop.mainRunLoop forMode:NSRunLoopCommonModes];
    [self becomeFirstResponder]; // for a keyboard that is plugged in
    [self reads];
}

// --- When there is something to do ---

- (void)soon {
    if (_queued) return;
    _queued = YES;
    [_later invalidate];
    if (_shown && renderer && _link) _link.paused = NO;
    else after(^{ [self turn:vampiNow()]; });
}
- (void)beat:(CADisplayLink *)link { [self turn:link.timestamp * 1000]; }
- (void)turn:(double)now {
    _queued = NO;
    if (!shell) { _link.paused = YES; return; }
    BOOL draws = _shown && renderer;
    _latest = MAX(_latest, now);
    again = NO;
    double wait = vampi_frame(shell, _latest, draws);
    vampiCheck("frame");
    if (again) { vampi_tell(shell, TELL_AGAIN, NULL, 0, now); wait = 0; }
    if (wait == 0) { [self soon]; return; }
    _link.paused = YES;
    if (wait < 0) return;
    // It counts from the picture's time, and the work on it has taken some of it.
    [_later invalidate];
    _later = [NSTimer timerWithTimeInterval:MAX(_latest + wait - vampiNow(), 0) / 1000 target:self selector:@selector(soon) userInfo:nil repeats:NO];
    [NSRunLoop.mainRunLoop addTimer:_later forMode:NSRunLoopCommonModes];
}
- (void)setShown:(BOOL)shown {
    _shown = shown;
    // What was queued may wait for a picture of the screen that never comes.
    _link.paused = YES;
    _queued = NO;
    [self soon];
}

// --- Its size ---

- (void)layoutSubviews {
    [super layoutSubviews];
    [self fit];
}
- (void)safeAreaInsetsDidChange {
    [super safeAreaInsetsDidChange];
    [self fit];
}
- (void)keyboard:(NSNotification *)news {
    CGRect end = [news.userInfo[UIKeyboardFrameEndUserInfoKey] CGRectValue];
    CGRect over = CGRectIntersection(self.bounds, [self convertRect:end fromCoordinateSpace:self.window.screen.coordinateSpace]);
    // One that floats over a tablet covers nothing for good.
    _under = !CGRectIsNull(over) && CGRectGetMaxY(over) >= CGRectGetMaxY(self.bounds) - 1 ? over.size.height : 0;
    [self fit];
}
- (void)fit {
    CGSize size = self.bounds.size;
    CGFloat pixels = self.window.screen.scale;
    if (!shell || size.width < 1 || size.height < 1 || pixels <= 0) return;
    // Larger text makes everything larger, but never so large that the narrowest phone would be wider.
    CGFloat larger = [UIFontMetrics.defaultMetrics scaledValueForValue:100 compatibleWithTraitCollection:self.traitCollection] / 100;
    _larger = MAX(MIN(larger, MAX(1, MIN(size.width, size.height) / 320)), 0.85);
    CGFloat w = size.width / self.larger, h = size.height / self.larger, scale = pixels * self.larger;
    if (!renderer) {
        renderer = ui_metal_create((__bridge void *)self.layer, (uint32_t)ceil(w), (uint32_t)ceil(h), (float)scale, false);
        if (!renderer) { NSLog(@"Vampi: the GPU cannot draw here"); return; }
        // The font of each face of a page, which scripts/build-ios.sh puts in the app by its number.
        for (NSString *path in [NSBundle.mainBundle pathsForResourcesOfType:@"ttf" inDirectory:@"fonts"]) {
            NSData *file = [path dataUsingEncoding:NSUTF8StringEncoding];
            uint32_t face = (uint32_t)path.lastPathComponent.stringByDeletingPathExtension.intValue;
            if (!ui_metal_register_face(renderer, face, file.bytes, file.length, 0)) NSLog(@"Vampi: no font in %@", path);
        }
        vampi_tell(shell, TELL_SURFACE, NULL, 0, vampiNow());
    } else {
        ui_metal_resize(renderer, (uint32_t)ceil(w), (uint32_t)ceil(h), (float)scale);
        vampi_tell(shell, TELL_AGAIN, NULL, 0, vampiNow());
    }
    self.layer.contentsScale = pixels;
    UIEdgeInsets safe = self.safeAreaInsets;
    vampi_size(shell, w, h, scale, safe.top / self.larger, safe.right / self.larger, safe.bottom / self.larger, safe.left / self.larger, _under / self.larger,
        UIAccessibilityIsReduceMotionEnabled(), vampiNow());
    vampiCheck("size");
    [self soon];
}

// --- Fingers, mice ---

- (CGPoint)at:(CGPoint)p { return CGPointMake(p.x / self.larger, p.y / self.larger); }

- (void)touch:(uint32_t)what of:(NSSet<UITouch *> *)touches {
    BOOL draw = NO;
    for (UITouch *touch in touches) {
        CGPoint p = [self at:[touch locationInView:self]];
        double now = touch.timestamp * 1000;
        _latest = MAX(_latest, now);
        // A finger keeps its object from when it comes down until it is lifted.
        draw |= vampi_touch(shell, what, (uint32_t)((uintptr_t)touch >> 4), p.x, p.y, now);
    }
    vampiCheck("touch");
    if (!draw) return;
    // On a still page a press is answered right away. While pictures come it takes the next.
    if (what != MOVE && !_queued && _shown && renderer) [self turn:vampiNow()];
    else [self soon];
}
- (void)touchesBegan:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event { (void)event; [self touch:DOWN of:touches]; }
- (void)touchesMoved:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event { (void)event; [self touch:MOVE of:touches]; }
- (void)touchesEnded:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event { (void)event; [self touch:UP of:touches]; }
- (void)touchesCancelled:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event { (void)event; [self touch:CANCEL of:touches]; }

- (void)back:(UIScreenEdgePanGestureRecognizer *)swipe { if (swipe.state == UIGestureRecognizerStateBegan) vampiTell(TELL_BACK, nil); }
- (void)hover:(UIHoverGestureRecognizer *)mouse {
    CGPoint p = [self at:[mouse locationInView:self]];
    BOOL inside = mouse.state == UIGestureRecognizerStateBegan || mouse.state == UIGestureRecognizerStateChanged;
    if (vampi_hover(shell, p.x, p.y, inside, vampiNow())) [self soon];
}
- (void)wheel:(UIPanGestureRecognizer *)wheel {
    CGPoint by = [wheel translationInView:self], p = [self at:[wheel locationInView:self]];
    if (wheel.state == UIGestureRecognizerStateBegan) _rolled = CGPointZero;
    if (vampi_wheel(shell, p.x, p.y, (_rolled.x - by.x) / self.larger, (_rolled.y - by.y) / self.larger, vampiNow())) [self soon];
    _rolled = by;
}

- (void)pinch:(UIPinchGestureRecognizer *)pinch {
    CGPoint p = [self at:[pinch locationInView:self]];
    if (pinch.state == UIGestureRecognizerStateChanged && vampi_zoom(shell, p.x, p.y, (float)pinch.scale, vampiNow())) [self soon];
    pinch.scale = 1;
}

// --- A keyboard that is plugged in. While a field is typed in, what edits text stays with it ---

static NSString *named(UIKeyboardHIDUsage code) {
    switch (code) {
        case UIKeyboardHIDUsageKeyboardReturnOrEnter: case UIKeyboardHIDUsageKeypadEnter: return @"enter";
        case UIKeyboardHIDUsageKeyboardTab: return @"tab";
        case UIKeyboardHIDUsageKeyboardSpacebar: return @"space";
        case UIKeyboardHIDUsageKeyboardEscape: return @"escape";
        case UIKeyboardHIDUsageKeyboardDeleteOrBackspace: return @"backspace";
        case UIKeyboardHIDUsageKeyboardDeleteForward: return @"delete";
        case UIKeyboardHIDUsageKeyboardUpArrow: return @"up";
        case UIKeyboardHIDUsageKeyboardDownArrow: return @"down";
        case UIKeyboardHIDUsageKeyboardLeftArrow: return @"left";
        case UIKeyboardHIDUsageKeyboardRightArrow: return @"right";
        case UIKeyboardHIDUsageKeyboardHome: return @"home";
        case UIKeyboardHIDUsageKeyboardEnd: return @"end";
        case UIKeyboardHIDUsageKeyboardPageUp: return @"pageup";
        case UIKeyboardHIDUsageKeyboardPageDown: return @"pagedown";
        default: return nil;
    }
}
- (BOOL)take:(NSSet<UIPress *> *)presses {
    BOOL took = NO;
    for (UIPress *press in presses) {
        UIKey *key = press.key;
        if (!key) continue;
        NSString *name = named(key.keyCode);
        BOOL mod = (key.modifierFlags & (UIKeyModifierCommand | UIKeyModifierControl)) != 0, moves = name.length > 1;
        if (!name) name = key.charactersIgnoringModifiers.lowercaseString;
        if (!name.length || [name hasPrefix:@"UIKey"]) continue;
        BOOL plain = [@[@"enter", @"tab", @"escape"] containsObject:name];
        if (_field.open && !plain && !(mod && name.length == 1 && ![@"acvxzy" containsString:name])) continue;
        if (_field.markedTextRange) continue; // A keyboard that composes takes Enter for itself.
        moves = moves && !plain;
        uint32_t mods = ((key.modifierFlags & UIKeyModifierShift) ? SHIFT : 0u) | ((key.modifierFlags & UIKeyModifierAlternate) || (mod && moves) ? FAR : 0u) | (mod && !moves ? MOD : 0u);
        _keys[@(key.keyCode)] = name;
        NSData *bytes = [name dataUsingEncoding:NSUTF8StringEncoding];
        took |= vampi_key(shell, bytes.bytes, bytes.length, mods, vampiNow());
        vampiCheck("key");
        [self soon];
    }
    return took;
}
- (void)pressesBegan:(NSSet<UIPress *> *)presses withEvent:(UIPressesEvent *)event { if (![self take:presses]) [super pressesBegan:presses withEvent:event]; }
- (void)lift:(NSSet<UIPress *> *)presses {
    for (UIPress *press in presses) {
        NSNumber *code = press.key ? @(press.key.keyCode) : nil;
        NSString *name = code ? _keys[code] : nil;
        if (!name) continue;
        [_keys removeObjectForKey:code];
        if (vampiTell(TELL_UP, name)) [self soon];
    }
}
- (void)releaseKeys {
    if (!_keys.count) return;
    [_keys removeAllObjects];
    if (vampiTell(TELL_UP, @"")) [self soon];
}
- (void)pressesEnded:(NSSet<UIPress *> *)presses withEvent:(UIPressesEvent *)event { [self lift:presses]; [super pressesEnded:presses withEvent:event]; }
- (void)pressesCancelled:(NSSet<UIPress *> *)presses withEvent:(UIPressesEvent *)event { [self lift:presses]; [super pressesCancelled:presses withEvent:event]; }

// --- VoiceOver ---

- (void)reads { vampiTell(TELL_READER, UIAccessibilityIsVoiceOverRunning() || UIAccessibilityIsSwitchControlRunning() ? @"on" : @""); }

- (void)names:(NSData *)marks {
    NSArray<NSDictionary *> *all = [NSJSONSerialization JSONObjectWithData:marks options:0 error:nil];
    if (![all isKindOfClass:NSArray.class]) return;
    NSMutableDictionary<NSString *, VampiMark *> *next = [NSMutableDictionary dictionaryWithCapacity:all.count];
    NSMutableArray *order = [NSMutableArray arrayWithCapacity:all.count];
    BOOL other = all.count != _marks.count;
    for (NSDictionary *of in all) {
        NSString *key = of[@"key"], *role = of[@"role"], *value = of[@"value"];
        NSArray<NSNumber *> *at = of[@"at"];
        if (!key.length || at.count < 4) continue;
        VampiMark *mark = _marks[key];
        if (!mark) { mark = [[VampiMark alloc] initWithAccessibilityContainer:self]; other = YES; }
        BOOL off = [of[@"off"] boolValue], button = [role isEqualToString:@"button"], field = [role isEqualToString:@"field"], heading = [role isEqualToString:@"heading"];
        mark.key = key;
        mark.acts = !off && (button || field);
        mark.accessibilityLabel = of[@"name"];
        mark.accessibilityValue = value;
        mark.accessibilityHint = field ? @"Text field" : nil;
        UIAccessibilityTraits traits = button ? UIAccessibilityTraitButton
            : [role isEqualToString:@"image"] ? UIAccessibilityTraitImage
            : heading ? UIAccessibilityTraitHeader
            : field ? UIAccessibilityTraitNone
            : UIAccessibilityTraitStaticText;
        mark.accessibilityTraits = traits | (off ? UIAccessibilityTraitNotEnabled : UIAccessibilityTraitNone);
        CGRect frame = CGRectMake(at[0].doubleValue * self.larger, at[1].doubleValue * self.larger, at[2].doubleValue * self.larger, at[3].doubleValue * self.larger);
        CGRect clipped = CGRectIntersection(frame, self.bounds);
        mark.accessibilityFrameInContainerSpace = CGRectIsNull(clipped) ? frame : clipped;
        next[key] = mark;
        [order addObject:mark];
    }
    _marks = next;
    self.isAccessibilityElement = NO;
    self.accessibilityContainerType = order.count ? UIAccessibilityContainerTypeSemanticGroup : UIAccessibilityContainerTypeNone;
    self.accessibilityElements = order;
    if (other) UIAccessibilityPostNotification(UIAccessibilityLayoutChangedNotification, nil);
}
- (BOOL)accessibilityScroll:(UIAccessibilityScrollDirection)to {
    if (to != UIAccessibilityScrollDirectionDown && to != UIAccessibilityScrollDirectionUp) return NO;
    // Up is where the fingers go, which brings what is below.
    if (!vampiTell(TELL_TURN, to == UIAccessibilityScrollDirectionUp ? @"down" : @"up")) return NO;
    UIAccessibilityPostNotification(UIAccessibilityPageScrolledNotification, nil);
    return YES;
}
- (BOOL)accessibilityPerformEscape { return vampiTell(TELL_BACK, nil) != 0; }
@end
