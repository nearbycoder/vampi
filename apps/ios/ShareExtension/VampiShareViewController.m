// iOS Share Extension for Vampi: accepts shared URLs, plain text, and images from any app
// and hands them into Vampi via the App Group inbox (`group.dev.vampi.app`) and `vampi://share` URL scheme.
#import <UIKit/UIKit.h>
#import <UniformTypeIdentifiers/UniformTypeIdentifiers.h>

static NSString *const kVampiAppGroup = @"group.dev.vampi.app";

@interface VampiShareViewController : UIViewController
@end

@implementation VampiShareViewController {
    UILabel *_status;
    BOOL _started;
}

- (void)viewDidLoad {
    [super viewDidLoad];
    self.view.backgroundColor = [UIColor colorWithRed:0.05 green:0.04 blue:0.04 alpha:0.92];

    UIStackView *card = [UIStackView new];
    card.axis = UILayoutConstraintAxisVertical;
    card.alignment = UIStackViewAlignmentCenter;
    card.spacing = 14;
    card.translatesAutoresizingMaskIntoConstraints = NO;

    _status = [UILabel new];
    _status.text = @"Sending to Vampi…";
    _status.textColor = UIColor.whiteColor;
    _status.font = [UIFont preferredFontForTextStyle:UIFontTextStyleHeadline];

    UIButton *cancel = [UIButton buttonWithType:UIButtonTypeSystem];
    [cancel setTitle:@"Cancel" forState:UIControlStateNormal];
    [cancel setTitleColor:UIColor.lightGrayColor forState:UIControlStateNormal];
    [cancel addTarget:self action:@selector(cancelShare) forControlEvents:UIControlEventTouchUpInside];

    [card addArrangedSubview:_status];
    [card addArrangedSubview:cancel];
    [self.view addSubview:card];

    [NSLayoutConstraint activateConstraints:@[
        [card.centerXAnchor constraintEqualToAnchor:self.view.centerXAnchor],
        [card.centerYAnchor constraintEqualToAnchor:self.view.centerYAnchor],
        [card.leadingAnchor constraintGreaterThanOrEqualToAnchor:self.view.safeAreaLayoutGuide.leadingAnchor constant:24],
        [card.trailingAnchor constraintLessThanOrEqualToAnchor:self.view.safeAreaLayoutGuide.trailingAnchor constant:-24],
    ]];
}

- (void)viewDidAppear:(BOOL)animated {
    [super viewDidAppear:animated];
    if (_started) return;
    _started = YES;
    [self extractAndForward];
}

- (void)cancelShare {
    [self.extensionContext cancelRequestWithError:[NSError errorWithDomain:@"dev.vampi.share" code:0 userInfo:nil]];
}

- (void)openHostURL:(NSURL *)url {
    // Walk responder chain so this compiles cleanly under APPLICATION_EXTENSION_API_ONLY=YES.
    SEL sel = NSSelectorFromString(@"openURL:options:completionHandler:");
    UIResponder *responder = self;
    while (responder) {
        if ([responder respondsToSelector:sel]) {
            void (*fn)(id, SEL, NSURL *, NSDictionary *, void (^)(BOOL)) =
                (void (*)(id, SEL, NSURL *, NSDictionary *, void (^)(BOOL)))[responder methodForSelector:sel];
            fn(responder, sel, url, @{}, ^(BOOL ok) {
                (void)ok;
                dispatch_async(dispatch_get_main_queue(), ^{
                    [self.extensionContext completeRequestReturningItems:nil completionHandler:nil];
                });
            });
            return;
        }
        responder = responder.nextResponder;
    }
    [self.extensionContext completeRequestReturningItems:nil completionHandler:nil];
}

- (void)deliverPayload:(NSDictionary *)payload {
    BOOL wroteInbox = NO;
    NSURL *groupDir = [NSFileManager.defaultManager containerURLForSecurityApplicationGroupIdentifier:kVampiAppGroup];
    if (groupDir) {
        NSData *json = [NSJSONSerialization dataWithJSONObject:payload options:0 error:nil];
        if (json.length) {
            NSURL *inbox = [groupDir URLByAppendingPathComponent:@"shared-inbox.json"];
            wroteInbox = [json writeToURL:inbox atomically:YES];
        }
    }

    NSURLComponents *parts = [NSURLComponents new];
    parts.scheme = @"vampi";
    parts.host = @"share";
    NSMutableArray<NSURLQueryItem *> *items = [NSMutableArray array];
    if (wroteInbox) {
        [items addObject:[NSURLQueryItem queryItemWithName:@"inbox" value:@"1"]];
    } else {
        for (NSString *key in @[@"type", @"url", @"text", @"mime", @"name"]) {
            NSString *val = payload[key];
            if ([val isKindOfClass:NSString.class] && val.length > 0 && val.length <= 4096) {
                [items addObject:[NSURLQueryItem queryItemWithName:key value:val]];
            }
        }
    }
    parts.queryItems = items;
    NSURL *target = parts.URL ?: [NSURL URLWithString:@"vampi://share"];
    dispatch_async(dispatch_get_main_queue(), ^{
        self->_status.text = @"Opening Vampi…";
        [self openHostURL:target];
    });
}

- (NSString *)encodeImageDataUrl:(UIImage *)image {
    if (!image) return nil;
    CGSize sz = image.size;
    CGFloat longest = MAX(sz.width, sz.height);
    UIImage *scaled = image;
    if (longest > 1600 && longest > 0) {
        CGFloat factor = 1600.0 / longest;
        CGSize target = CGSizeMake(floor(sz.width * factor), floor(sz.height * factor));
        UIGraphicsImageRendererFormat *fmt = [UIGraphicsImageRendererFormat defaultFormat];
        fmt.scale = 1.0;
        scaled = [[[UIGraphicsImageRenderer alloc] initWithSize:target format:fmt] imageWithActions:^(UIGraphicsImageRendererContext *ctx) {
            (void)ctx;
            [image drawInRect:CGRectMake(0, 0, target.width, target.height)];
        }];
    }
    NSData *jpeg = UIImageJPEGRepresentation(scaled, 0.84);
    return jpeg.length ? [@"data:image/jpeg;base64," stringByAppendingString:[jpeg base64EncodedStringWithOptions:0]] : nil;
}

- (void)extractAndForward {
    NSArray<NSExtensionItem *> *inputs = self.extensionContext.inputItems;
    for (NSExtensionItem *item in inputs) {
        for (NSItemProvider *provider in item.attachments) {
            if ([provider hasItemConformingToTypeIdentifier:UTTypeURL.identifier]) {
                [provider loadItemForTypeIdentifier:UTTypeURL.identifier options:nil completionHandler:^(id<NSSecureCoding> data, NSError *err) {
                    (void)err;
                    NSURL *url = [(id)data isKindOfClass:NSURL.class] ? (NSURL *)data : nil;
                    if (url.absoluteString.length) {
                        [self deliverPayload:@{@"type": @"url", @"url": url.absoluteString}];
                    } else {
                        dispatch_async(dispatch_get_main_queue(), ^{ [self cancelShare]; });
                    }
                }];
                return;
            }
            if ([provider hasItemConformingToTypeIdentifier:UTTypeImage.identifier]) {
                [provider loadItemForTypeIdentifier:UTTypeImage.identifier options:nil completionHandler:^(id<NSSecureCoding> data, NSError *err) {
                    (void)err;
                    UIImage *img = nil;
                    if ([(id)data isKindOfClass:UIImage.class]) img = (UIImage *)data;
                    else if ([(id)data isKindOfClass:NSURL.class]) img = [UIImage imageWithContentsOfFile:((NSURL *)data).path];
                    else if ([(id)data isKindOfClass:NSData.class]) img = [UIImage imageWithData:(NSData *)data];
                    NSString *dataUrl = [self encodeImageDataUrl:img];
                    if (dataUrl.length) {
                        [self deliverPayload:@{@"type": @"image", @"dataUrl": dataUrl, @"mime": @"image/jpeg"}];
                    } else {
                        dispatch_async(dispatch_get_main_queue(), ^{ [self cancelShare]; });
                    }
                }];
                return;
            }
            if ([provider hasItemConformingToTypeIdentifier:UTTypePlainText.identifier]) {
                [provider loadItemForTypeIdentifier:UTTypePlainText.identifier options:nil completionHandler:^(id<NSSecureCoding> data, NSError *err) {
                    (void)err;
                    NSString *text = [(id)data isKindOfClass:NSString.class] ? (NSString *)data : nil;
                    if (text.length) {
                        BOOL isUrl = [text hasPrefix:@"http://"] || [text hasPrefix:@"https://"];
                        [self deliverPayload:@{@"type": isUrl ? @"url" : @"text", isUrl ? @"url" : @"text": text}];
                    } else {
                        dispatch_async(dispatch_get_main_queue(), ^{ [self cancelShare]; });
                    }
                }];
                return;
            }
        }
    }
    [self cancelShare];
}
@end
