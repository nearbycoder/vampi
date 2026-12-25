// The iPhone half of `vampi_mobile.Host`. It does what apps/android/java and apps/android/host do there, by the same names:
// VampiApp.m the life of the app, its secrets, links and notices; VampiScreen.m drawing, fingers, keys and VoiceOver; VampiField.m
// the keyboard; VampiPickers.m and VampiPictures.m what they say. No Vampi behaviour lives here. All of it is on the main thread,
// but where it says so.
//
// Blood asks for things in the middle of a call, when it takes no other. So what makes UIKit call back waits for the end: `after`.
#import <UIKit/UIKit.h>

#import "BloodApp.h"
#import "../mac/ui_abi.h"

// Match apps/android/shell/shell.blood and host.blood.
enum { TELL_AWAKE = 1, TELL_ASLEEP, TELL_LINK, TELL_BACK, TELL_ENTER, TELL_PASTED, TELL_PICKED, TELL_ONLINE, TELL_PLACE, TELL_READER,
    TELL_PRESS, TELL_SURFACE, TELL_HELP, TELL_AGAIN, TELL_TURN, TELL_KEEP, TELL_AWAY, TELL_UP, TELL_UNREAD, TELL_SCANNED, TELL_SHARE };
enum { MOVE = 0, DOWN, UP, CANCEL };
enum { MANY = 1, SECRET = 2, SENDS = 4, NUMBER = 8, EMAIL = 16, LINK = 32, PHONE = 64, SEARCH = 128 };
enum { SHIFT = 1, FAR = 2, MOD = 4 };

// What the glue calls Blood's handle. There is one.
extern uint64_t shell;

double vampiNow(void);
uint32_t vampiTell(uint32_t what, NSString *words);
void vampiCheck(const char *where);
NSString *vampiText(const uint8_t *bytes, size_t len);
static inline void after(dispatch_block_t work) { dispatch_async(dispatch_get_main_queue(), work); }

// The text field nobody sees, which gives the keyboard something to edit.
@interface VampiField : UITextView <UITextViewDelegate, UIEditMenuInteractionDelegate>
@property(nonatomic, readonly) BOOL open;
- (void)hold:(NSString *)text chosen:(NSRange)chosen kind:(uint32_t)kind;
- (void)end;
// Shows the system's own menu at a point of the screen, or hides it when that is negative.
- (void)menuAt:(CGPoint)point;
@end

// What Blood draws into.
@interface VampiScreen : UIView
@property(nonatomic, readonly) VampiField *field;
@property(nonatomic, readonly) UiMetal *renderer;
// The app is in front. While it is not, nothing may be drawn.
@property(nonatomic) BOOL shown;
// How much larger than usual the system's text is. Everything is.
@property(nonatomic, readonly) CGFloat larger;
- (void)close;
// Asks for a turn with the next picture of the screen.
- (void)soon;
// The size of a point, or what is covered, may be another one.
- (void)fit;
- (void)names:(NSData *)marks;
- (BOOL)take:(NSSet<UIPress *> *)presses;
- (void)lift:(NSSet<UIPress *> *)presses;
- (void)releaseKeys;
@end

extern __weak VampiScreen *screen;

UIViewController *vampiPicker(NSString *sort, NSString *value);
UIViewController *vampiScanner(NSString *mode);
void vampiPicture(uint32_t number, uint32_t most, NSString *address);
void vampiPictureDrop(uint32_t number);
void vampiConsumeSharedInbox(void);
