// The system's pickers for fields that are not typed in. Values are those a browser has for the same field.
#import "Vampi.h"

@interface VampiPicker : UIViewController
@property(nonatomic) UIControl *control;
@property(nonatomic, copy) NSString *(^says)(void);
@end

@implementation VampiPicker
- (void)viewDidLoad {
    [super viewDidLoad];
    self.view.backgroundColor = UIColor.secondarySystemBackgroundColor;
    self.navigationItem.leftBarButtonItem = [[UIBarButtonItem alloc] initWithBarButtonSystemItem:UIBarButtonSystemItemCancel target:self action:@selector(cancel)];
    self.navigationItem.rightBarButtonItem = [[UIBarButtonItem alloc] initWithBarButtonSystemItem:UIBarButtonSystemItemDone target:self action:@selector(done)];
    self.control.translatesAutoresizingMaskIntoConstraints = NO;
    [self.view addSubview:self.control];
    UILayoutGuide *room = self.view.safeAreaLayoutGuide;
    NSMutableArray<NSLayoutConstraint *> *how = [@[
        [self.control.centerXAnchor constraintEqualToAnchor:room.centerXAnchor],
        [self.control.topAnchor constraintEqualToAnchor:room.topAnchor constant:16],
        [self.control.widthAnchor constraintLessThanOrEqualToAnchor:room.widthAnchor constant:-32],
    ] mutableCopy];
    if ([self.control isKindOfClass:UISlider.class]) [how addObject:[self.control.widthAnchor constraintEqualToAnchor:room.widthAnchor constant:-48]];
    [NSLayoutConstraint activateConstraints:how];
}
- (void)cancel { [self dismissViewControllerAnimated:YES completion:nil]; }
- (void)done {
    vampiTell(TELL_PICKED, self.says());
    [self cancel];
}
@end

@interface VampiColors : UIColorPickerViewController <UIColorPickerViewControllerDelegate>
@end
@implementation VampiColors
- (void)colorPickerViewControllerDidFinish:(UIColorPickerViewController *)picker {
    CGFloat r = 0, g = 0, b = 0;
    [picker.selectedColor getRed:&r green:&g blue:&b alpha:NULL];
    int (^part)(CGFloat) = ^(CGFloat v) { return (int)lrint(MIN(MAX(v, 0), 1) * 255); };
    vampiTell(TELL_PICKED, [NSString stringWithFormat:@"#%02x%02x%02x", part(r), part(g), part(b)]);
}
@end

static UIViewController *sheet(UIControl *control, NSString *(^says)(void)) {
    VampiPicker *inside = [VampiPicker new];
    inside.control = control;
    inside.says = says;
    UINavigationController *all = [[UINavigationController alloc] initWithRootViewController:inside];
    all.sheetPresentationController.detents = @[UISheetPresentationControllerDetent.mediumDetent, UISheetPresentationControllerDetent.largeDetent];
    return all;
}

static NSDateFormatter *format(NSString *how) {
    NSDateFormatter *f = [NSDateFormatter new];
    f.locale = [NSLocale localeWithLocaleIdentifier:@"en_US_POSIX"];
    f.calendar = [NSCalendar calendarWithIdentifier:NSCalendarIdentifierISO8601];
    f.dateFormat = how;
    return f;
}

UIViewController *vampiPicker(NSString *sort, NSString *value) {
    NSDictionary<NSString *, NSString *> *formats = @{@"date": @"yyyy-MM-dd", @"month": @"yyyy-MM", @"week": @"YYYY-'W'ww", @"time": @"HH:mm", @"datetime-local": @"yyyy-MM-dd'T'HH:mm"};
    if (formats[sort]) {
        NSDateFormatter *f = format(formats[sort]);
        UIDatePicker *days = [UIDatePicker new];
        days.date = [f dateFromString:value] ?: NSDate.date;
        BOOL time = [sort isEqualToString:@"time"];
        days.datePickerMode = time ? UIDatePickerModeTime : [sort isEqualToString:@"datetime-local"] ? UIDatePickerModeDateAndTime : UIDatePickerModeDate;
        days.preferredDatePickerStyle = time ? UIDatePickerStyleWheels : UIDatePickerStyleInline;
        return sheet(days, ^{ return [f stringFromDate:days.date]; });
    }
    if ([sort isEqualToString:@"range"]) {
        UISlider *line = [UISlider new];
        line.maximumValue = 100;
        line.value = value.length ? value.floatValue : 50; // The middle, as a browser does.
        return sheet(line, ^{ return [NSString stringWithFormat:@"%ld", lrintf(line.value)]; });
    }
    if ([sort isEqualToString:@"color"]) {
        VampiColors *all = [VampiColors new];
        unsigned rgb = 0;
        if ([value hasPrefix:@"#"]) [[NSScanner scannerWithString:[value substringFromIndex:1]] scanHexInt:&rgb];
        all.selectedColor = [UIColor colorWithRed:(rgb >> 16 & 255) / 255.0 green:(rgb >> 8 & 255) / 255.0 blue:(rgb & 255) / 255.0 alpha:1];
        all.supportsAlpha = NO;
        all.delegate = all;
        return all;
    }
    return nil; // Nothing takes a file yet.
}
