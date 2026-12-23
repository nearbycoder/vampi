// Fetches and decodes the pictures of pages, off the main thread. It sends no token and no cookie.
#import <ImageIO/ImageIO.h>

#import "Vampi.h"

static const unsigned long long kLargestFile = 24000000;
// Which fetch a number stands for now. Numbers are used again. Main thread only.
static NSMutableDictionary<NSNumber *, NSObject *> *wanted;

static NSURLSession *web(void) {
    static NSURLSession *one;
    static dispatch_once_t once;
    dispatch_once(&once, ^{
        NSURLSessionConfiguration *how = NSURLSessionConfiguration.defaultSessionConfiguration;
        how.HTTPShouldSetCookies = NO;
        how.HTTPCookieStorage = nil;
        how.URLCredentialStorage = nil;
        how.HTTPAdditionalHeaders = @{@"Accept": @"image/*"};
        how.timeoutIntervalForRequest = 15;
        how.timeoutIntervalForResource = 60;
        how.HTTPMaximumConnectionsPerHost = 3;
        how.URLCache = [[NSURLCache alloc] initWithMemoryCapacity:0 diskCapacity:64000000 directoryURL:nil];
        one = [NSURLSession sessionWithConfiguration:how];
    });
    return one;
}

// Its pixels, no more than `most` a side, as RGBA whose colours were not multiplied with what shines through.
static NSData *decoded(NSData *file, uint32_t most, size_t *w, size_t *h) {
    CGImageSourceRef from = file.length ? CGImageSourceCreateWithData((__bridge CFDataRef)file, NULL) : NULL;
    if (!from) return nil;
    NSDictionary *how = @{(id)kCGImageSourceCreateThumbnailFromImageAlways: @YES, (id)kCGImageSourceCreateThumbnailWithTransform: @YES,
        (id)kCGImageSourceThumbnailMaxPixelSize: @(most), (id)kCGImageSourceShouldCacheImmediately: @YES};
    CGImageRef image = CGImageSourceCreateThumbnailAtIndex(from, 0, (__bridge CFDictionaryRef)how);
    CFRelease(from);
    if (!image) return nil;
    *w = CGImageGetWidth(image);
    *h = CGImageGetHeight(image);
    NSMutableData *out = [NSMutableData dataWithLength:*w * *h * 4];
    CGColorSpaceRef space = CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
    CGContextRef draws = CGBitmapContextCreate(out.mutableBytes, *w, *h, 8, *w * 4, space, (CGBitmapInfo)kCGImageAlphaPremultipliedLast | kCGBitmapByteOrder32Big);
    CGColorSpaceRelease(space);
    if (draws) CGContextDrawImage(draws, CGRectMake(0, 0, *w, *h), image);
    CGImageAlphaInfo alpha = CGImageGetAlphaInfo(image);
    CGImageRelease(image);
    if (!draws) return nil;
    CGContextRelease(draws);
    if (alpha == kCGImageAlphaNone || alpha == kCGImageAlphaNoneSkipFirst || alpha == kCGImageAlphaNoneSkipLast) return out;
    uint8_t *px = out.mutableBytes;
    for (size_t i = 0; i < out.length; i += 4) {
        uint32_t a = px[i + 3];
        if (a == 0 || a == 255) continue;
        for (int k = 0; k < 3; k++) px[i + k] = (uint8_t)MIN(255u, (px[i + k] * 255u + a / 2) / a);
    }
    return out;
}

void vampiPicture(uint32_t number, uint32_t most, NSString *address) {
    if (!wanted) wanted = [NSMutableDictionary dictionary];
    NSObject *token = [NSObject new];
    wanted[@(number)] = token;
    void (^came)(NSData *) = ^(NSData *file) {
        size_t w = 0, h = 0;
        NSData *px = decoded(file, most, &w, &h);
        after(^{
            if (wanted[@(number)] != token) return;
            BOOL there = px && screen.renderer && ui_metal_upload_image(screen.renderer, number, px.bytes, px.length, (uint32_t)w, (uint32_t)h) == number;
            vampi_photo(shell, number, there ? (uint32_t)w : 0, there ? (uint32_t)h : 0);
            vampiCheck("photo");
            [screen soon];
        });
    };
    NSURL *url = [NSURL URLWithString:address];
    if (!url || [url.scheme isEqualToString:@"data"]) {
        dispatch_async(dispatch_get_global_queue(QOS_CLASS_UTILITY, 0), ^{ came(url ? [NSData dataWithContentsOfURL:url] : nil); });
        return;
    }
    // It goes to a file first, so that a large one does not fill the memory.
    [[web() downloadTaskWithURL:url completionHandler:^(NSURL *file, NSURLResponse *answer, NSError *error) {
        BOOL fine = file && !error && [answer isKindOfClass:NSHTTPURLResponse.class] && ((NSHTTPURLResponse *)answer).statusCode == 200;
        unsigned long long size = fine ? [NSFileManager.defaultManager attributesOfItemAtPath:file.path error:nil].fileSize : 0;
        came(size > 0 && size <= kLargestFile ? [NSData dataWithContentsOfURL:file] : nil);
    }] resume];
}

void vampiPictureDrop(uint32_t number) { [wanted removeObjectForKey:@(number)]; }
