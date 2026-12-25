// The keyboard's text field. It mirrors the field that is typed in on the page, and reports its whole text and what is chosen after
// every change. Nobody sees it.
#import "Vampi.h"

@implementation VampiField {
    BOOL _mirrors;
    uint32_t _kind;
    // What Blood has, or was told.
    NSString *_said;
    NSRange _place;
    UIEditMenuInteraction *_menu;
    CGPoint _point;
}

- (instancetype)initWithFrame:(CGRect)frame textContainer:(NSTextContainer *)container {
    if (!(self = [super initWithFrame:frame textContainer:container])) return nil;
    self.delegate = self;
    self.isAccessibilityElement = NO; // VoiceOver finds the field on the page.
    self.accessibilityElementsHidden = YES;
    self.textColor = self.tintColor = self.backgroundColor = UIColor.clearColor;
    self.scrollsToTop = NO;
    // People write code and addresses here.
    self.smartQuotesType = UITextSmartQuotesTypeNo;
    self.smartDashesType = UITextSmartDashesTypeNo;
    _said = @"";
    [self become:0];
    return self;
}
- (void)didMoveToSuperview {
    [super didMoveToSuperview];
    if (_menu || !self.superview) return;
    _menu = [[UIEditMenuInteraction alloc] initWithDelegate:self];
    [self.superview addInteraction:_menu];
}

- (BOOL)many { return (_kind & MANY) != 0; }

// Tells the keyboard what it writes in. In a secret one it may learn nothing and suggest nothing.
- (void)become:(uint32_t)kind {
    BOOL secret = kind & SECRET, words = !(kind & (SECRET | NUMBER | EMAIL | LINK | PHONE));
    _kind = kind;
    self.text = @""; // One field's text must not reach the keyboard as another kind's.
    self.secureTextEntry = secret;
    self.keyboardType = kind & NUMBER ? UIKeyboardTypeNumbersAndPunctuation : kind & PHONE ? UIKeyboardTypePhonePad : kind & EMAIL ? UIKeyboardTypeEmailAddress
        : kind & LINK ? UIKeyboardTypeURL : UIKeyboardTypeDefault;
    self.autocorrectionType = words ? UITextAutocorrectionTypeDefault : UITextAutocorrectionTypeNo;
    self.spellCheckingType = words ? UITextSpellCheckingTypeDefault : UITextSpellCheckingTypeNo;
    self.autocapitalizationType = words ? UITextAutocapitalizationTypeSentences : UITextAutocapitalizationTypeNone;
    self.smartInsertDeleteType = secret ? UITextSmartInsertDeleteTypeNo : UITextSmartInsertDeleteTypeDefault;
    if (@available(iOS 17.0, *)) self.inlinePredictionType = secret ? UITextInlinePredictionTypeNo : UITextInlinePredictionTypeDefault;
    self.passwordRules = nil;
    self.returnKeyType = self.many ? UIReturnKeyDefault : kind & SEARCH ? UIReturnKeySearch : kind & SENDS ? UIReturnKeyGo : UIReturnKeyDone;
    if (self.isFirstResponder) [self reloadInputViews];
}

- (void)hold:(NSString *)text chosen:(NSRange)chosen kind:(uint32_t)kind {
    _mirrors = YES;
    [_menu dismissMenu];
    if (kind != _kind) [self become:kind];
    if (![self.text isEqualToString:text]) self.text = text;
    _said = [text copy];
    _place = chosen;
    self.selectedRange = chosen;
    _open = YES;
    if (!self.isFirstResponder) [self becomeFirstResponder];
    self.selectedRange = chosen; // UIKit may have put the caret at the end.
    _mirrors = NO;
}
- (void)end {
    [_menu dismissMenu];
    if (!_open) return;
    _open = NO;
    self.text = _said = @""; // What was written is not left here for anyone.
    [self.superview becomeFirstResponder];
}

- (void)report {
    if (_mirrors || !_open) return;
    NSString *all = self.text ?: @"";
    NSRange place = self.selectedRange;
    if (NSMaxRange(place) > all.length || ([all isEqualToString:_said] && NSEqualRanges(place, _place))) return;
    if (![all isEqualToString:_said]) [_menu dismissMenu];
    _said = [all copy];
    _place = place;
    NSData *bytes = [all dataUsingEncoding:NSUTF8StringEncoding];
    vampi_edited(shell, bytes.bytes, bytes.length,
        (uint32_t)[[all substringToIndex:place.location] lengthOfBytesUsingEncoding:NSUTF8StringEncoding],
        (uint32_t)[[all substringToIndex:NSMaxRange(place)] lengthOfBytesUsingEncoding:NSUTF8StringEncoding], vampiNow());
    vampiCheck("edited");
    [screen soon];
}
- (void)textViewDidChange:(UITextView *)view { (void)view; [self report]; }
- (void)textViewDidChangeSelection:(UITextView *)view { (void)view; [self report]; }

// What the core would change is changed here first, so that both count the same letters.
- (NSString *)tidy:(NSString *)words {
    words = [[words stringByReplacingOccurrencesOfString:@"\r\n" withString:@"\n"] stringByReplacingOccurrencesOfString:@"\r" withString:@"\n"];
    words = [words stringByReplacingOccurrencesOfString:@"\t" withString:self.many ? @"    " : @" "];
    return self.many ? words : [words stringByReplacingOccurrencesOfString:@"\n" withString:@" "];
}
- (BOOL)textView:(UITextView *)view shouldChangeTextInRange:(NSRange)range replacementText:(NSString *)words {
    (void)view;
    if (!self.many && [words isEqualToString:@"\n"]) {
        if (self.markedTextRange) return YES;
        vampiTell(TELL_ENTER, nil);
        if (!(_kind & SENDS)) [self.superview becomeFirstResponder]; // The keyboard goes, as everywhere.
        return NO;
    }
    NSString *tidy = [self tidy:words];
    if ([tidy isEqualToString:words]) return YES;
    self.selectedRange = range;
    [self insertText:tidy];
    [self report];
    return NO;
}

- (void)pressesBegan:(NSSet<UIPress *> *)presses withEvent:(UIPressesEvent *)event { if (![screen take:presses]) [super pressesBegan:presses withEvent:event]; }
- (void)pressesEnded:(NSSet<UIPress *> *)presses withEvent:(UIPressesEvent *)event { [screen lift:presses]; [super pressesEnded:presses withEvent:event]; }
- (void)pressesCancelled:(NSSet<UIPress *> *)presses withEvent:(UIPressesEvent *)event { [screen lift:presses]; [super pressesCancelled:presses withEvent:event]; }

// --- The menu for what is chosen ---

- (void)menuAt:(CGPoint)point {
    if (point.x < 0 || !_open) { [_menu dismissMenu]; return; }
    _point = CGPointMake(point.x * screen.larger, point.y * screen.larger);
    [_menu presentEditMenuWithConfiguration:[UIEditMenuConfiguration configurationWithIdentifier:nil sourcePoint:_point]];
}
- (BOOL)canPerformAction:(SEL)action withSender:(id)sender {
    if (action == @selector(cut:) || action == @selector(copy:)) return !(_kind & SECRET) && self.selectedRange.length > 0;
    if (action == @selector(paste:)) return UIPasteboard.generalPasteboard.hasStrings;
    if (action == @selector(selectAll:)) return self.selectedRange.length < self.text.length;
    return [super canPerformAction:action withSender:sender];
}
- (void)paste:(id)sender {
    (void)sender;
    NSString *words = UIPasteboard.generalPasteboard.string;
    // A page or a style is offered by the core and not written into the field.
    if (!words || vampiTell(TELL_PASTED, words)) { [screen soon]; return; }
    [self insertText:[self tidy:words]];
    [self report];
}
- (UIMenu *)editMenuInteraction:(UIEditMenuInteraction *)interaction menuForConfiguration:(UIEditMenuConfiguration *)configuration suggestedActions:(NSArray<UIMenuElement *> *)suggested {
    (void)interaction; (void)configuration; (void)suggested;
    NSMutableArray<UIMenuElement *> *items = [NSMutableArray array];
    void (^add)(NSString *, SEL) = ^(NSString *title, SEL action) {
        if (![self canPerformAction:action withSender:nil]) return;
        BOOL all = action == @selector(selectAll:);
        UIAction *item = [UIAction actionWithTitle:title image:nil identifier:nil handler:^(UIAction *chosen) {
            (void)chosen;
            [UIApplication.sharedApplication sendAction:action to:self from:nil forEvent:nil];
            if (all) [self->_menu reloadVisibleMenu]; else self.selectedRange = NSMakeRange(NSMaxRange(self.selectedRange), 0);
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
    return CGRectMake(_point.x - 10, _point.y - 20, 20, 40);
}
@end
