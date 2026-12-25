// Native iOS camera, Vision barcode scanner, and VisionKit document scanner (`vampi_host_scan`).
// Supports `photo`, `barcode` (AVFoundation + Vision VNDetectBarcodesRequest), and `document` (VNDocumentCameraViewController).
#import <AVFoundation/AVFoundation.h>
#import <CoreMedia/CoreMedia.h>
#import <Vision/Vision.h>
#import <VisionKit/VisionKit.h>

#import "Vampi.h"

static NSString *jsonString(NSDictionary *dict) {
    NSData *data = [NSJSONSerialization dataWithJSONObject:dict options:0 error:nil];
    return data ? [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding] : @"{}";
}

static NSString *jpegDataUrl(UIImage *image, CGFloat maxSide, NSInteger *outW, NSInteger *outH) {
    if (!image) return @"";
    CGSize sz = image.size;
    CGFloat longest = MAX(sz.width, sz.height);
    UIImage *scaled = image;
    if (longest > maxSide && longest > 0) {
        CGFloat factor = maxSide / longest;
        CGSize target = CGSizeMake(floor(sz.width * factor), floor(sz.height * factor));
        UIGraphicsImageRendererFormat *fmt = [UIGraphicsImageRendererFormat defaultFormat];
        fmt.scale = 1.0;
        UIGraphicsImageRenderer *r = [[UIGraphicsImageRenderer alloc] initWithSize:target format:fmt];
        scaled = [r imageWithActions:^(UIGraphicsImageRendererContext *ctx) {
            (void)ctx;
            [image drawInRect:CGRectMake(0, 0, target.width, target.height)];
        }];
    }
    if (outW) *outW = (NSInteger)lrint(scaled.size.width * scaled.scale);
    if (outH) *outH = (NSInteger)lrint(scaled.size.height * scaled.scale);
    NSData *jpeg = UIImageJPEGRepresentation(scaled, 0.86);
    if (!jpeg.length) return @"";
    return [@"data:image/jpeg;base64," stringByAppendingString:[jpeg base64EncodedStringWithOptions:0]];
}

static NSString *barcodeFormatName(VNBarcodeSymbology sym) {
    if ([sym isEqualToString:VNBarcodeSymbologyQR]) return @"qr_code";
    if ([sym isEqualToString:VNBarcodeSymbologyEAN13]) return @"ean_13";
    if ([sym isEqualToString:VNBarcodeSymbologyEAN8]) return @"ean_8";
    if ([sym isEqualToString:VNBarcodeSymbologyUPCE]) return @"upc_e";
    if ([sym isEqualToString:VNBarcodeSymbologyCode128]) return @"code_128";
    if ([sym isEqualToString:VNBarcodeSymbologyCode39]) return @"code_39";
    if ([sym isEqualToString:VNBarcodeSymbologyPDF417]) return @"pdf417";
    if ([sym isEqualToString:VNBarcodeSymbologyAztec]) return @"aztec";
    if ([sym isEqualToString:VNBarcodeSymbologyDataMatrix]) return @"data_matrix";
    return sym.lowercaseString ?: @"unknown";
}

// --- Document Scanner (VisionKit) ---

@interface VampiDocumentHost : UIViewController <VNDocumentCameraViewControllerDelegate>
@property(nonatomic) BOOL presentedScanner;
@end

@implementation VampiDocumentHost
- (void)viewDidAppear:(BOOL)animated {
    [super viewDidAppear:animated];
    if (self.presentedScanner) return;
    self.presentedScanner = YES;
    VNDocumentCameraViewController *doc = [VNDocumentCameraViewController new];
    doc.delegate = self;
    [self presentViewController:doc animated:YES completion:nil];
}
- (void)finishWith:(NSDictionary *)payload {
    [self dismissViewControllerAnimated:YES completion:^{
        vampiTell(TELL_SCANNED, jsonString(payload));
    }];
}
- (void)documentCameraViewController:(VNDocumentCameraViewController *)controller didFinishWithScan:(VNDocumentCameraScan *)scan {
    (void)controller;
    if (scan.pageCount == 0) {
        [self finishWith:@{@"mode": @"document", @"cancelled": @YES}];
        return;
    }
    UIImage *page = [scan imageOfPageAtIndex:0];
    NSInteger w = 0, h = 0;
    NSString *url = jpegDataUrl(page, 1600, &w, &h);
    [self finishWith:@{
        @"mode": @"document",
        @"dataUrl": url,
        @"mime": @"image/jpeg",
        @"width": @(w),
        @"height": @(h),
    }];
}
- (void)documentCameraViewControllerDidCancel:(VNDocumentCameraViewController *)controller {
    (void)controller;
    [self finishWith:@{@"mode": @"document", @"cancelled": @YES}];
}
- (void)documentCameraViewController:(VNDocumentCameraViewController *)controller didFailWithError:(NSError *)error {
    (void)controller;
    [self finishWith:@{@"mode": @"document", @"error": error.localizedDescription ?: @"Document scan failed."}];
}
@end

// --- Live Camera & Vision Barcode Scanner (AVFoundation + Vision) ---

@interface VampiCameraController : UIViewController <AVCapturePhotoCaptureDelegate, AVCaptureVideoDataOutputSampleBufferDelegate>
@property(nonatomic, copy) NSString *mode;
@end

@implementation VampiCameraController {
    AVCaptureSession *_session;
    AVCaptureVideoPreviewLayer *_preview;
    AVCapturePhotoOutput *_photoOut;
    AVCaptureVideoDataOutput *_videoOut;
    dispatch_queue_t _visionQueue;
    AVCaptureDevicePosition _position;
    UILabel *_statusLabel;
    UIButton *_shutterBtn;
    BOOL _delivered;
    BOOL _busyVision;
}

- (instancetype)initWithMode:(NSString *)mode {
    if (!(self = [super init])) return nil;
    _mode = ([mode isEqualToString:@"barcode"] || [mode isEqualToString:@"document"]) ? [mode copy] : @"photo";
    _position = AVCaptureDevicePositionBack;
    _visionQueue = dispatch_queue_create("dev.vampi.camera.vision", DISPATCH_QUEUE_SERIAL);
    self.modalPresentationStyle = UIModalPresentationFullScreen;
    return self;
}

- (void)viewDidLoad {
    [super viewDidLoad];
    self.view.backgroundColor = UIColor.blackColor;

    UIButton *cancel = [UIButton buttonWithType:UIButtonTypeSystem];
    [cancel setTitle:@"Cancel" forState:UIControlStateNormal];
    [cancel setTitleColor:UIColor.whiteColor forState:UIControlStateNormal];
    cancel.accessibilityLabel = @"Cancel scan";
    cancel.translatesAutoresizingMaskIntoConstraints = NO;
    [cancel addTarget:self action:@selector(onCancel) forControlEvents:UIControlEventTouchUpInside];

    UIButton *flip = [UIButton buttonWithType:UIButtonTypeSystem];
    [flip setTitle:@"Flip" forState:UIControlStateNormal];
    [flip setTitleColor:UIColor.whiteColor forState:UIControlStateNormal];
    flip.accessibilityLabel = @"Switch camera";
    flip.translatesAutoresizingMaskIntoConstraints = NO;
    [flip addTarget:self action:@selector(onFlip) forControlEvents:UIControlEventTouchUpInside];

    _statusLabel = [UILabel new];
    _statusLabel.textColor = UIColor.whiteColor;
    _statusLabel.font = [UIFont preferredFontForTextStyle:UIFontTextStyleSubheadline];
    _statusLabel.textAlignment = NSTextAlignmentCenter;
    _statusLabel.text = [_mode isEqualToString:@"barcode"] ? @"Point camera at a barcode or QR code"
        : [_mode isEqualToString:@"document"] ? @"Frame the document and press Capture" : @"Ready";
    _statusLabel.translatesAutoresizingMaskIntoConstraints = NO;

    _shutterBtn = [UIButton buttonWithType:UIButtonTypeSystem];
    NSString *shutterTitle = [_mode isEqualToString:@"barcode"] ? @"Enter Code" : @"Capture";
    [_shutterBtn setTitle:shutterTitle forState:UIControlStateNormal];
    [_shutterBtn setTitleColor:UIColor.whiteColor forState:UIControlStateNormal];
    _shutterBtn.backgroundColor = [UIColor colorWithRed:0.78 green:0.11 blue:0.21 alpha:1.0];
    _shutterBtn.layer.cornerRadius = 10;
    _shutterBtn.contentEdgeInsets = UIEdgeInsetsMake(12, 24, 12, 24);
    _shutterBtn.accessibilityLabel = shutterTitle;
    _shutterBtn.translatesAutoresizingMaskIntoConstraints = NO;
    [_shutterBtn addTarget:self action:@selector(onShutter) forControlEvents:UIControlEventTouchUpInside];

    [self.view addSubview:cancel];
    [self.view addSubview:flip];
    [self.view addSubview:_statusLabel];
    [self.view addSubview:_shutterBtn];

    UILayoutGuide *safe = self.view.safeAreaLayoutGuide;
    [NSLayoutConstraint activateConstraints:@[
        [cancel.leadingAnchor constraintEqualToAnchor:safe.leadingAnchor constant:16],
        [cancel.topAnchor constraintEqualToAnchor:safe.topAnchor constant:12],
        [flip.trailingAnchor constraintEqualToAnchor:safe.trailingAnchor constant:-16],
        [flip.topAnchor constraintEqualToAnchor:safe.topAnchor constant:12],
        [_shutterBtn.centerXAnchor constraintEqualToAnchor:safe.centerXAnchor],
        [_shutterBtn.bottomAnchor constraintEqualToAnchor:safe.bottomAnchor constant:-20],
        [_statusLabel.leadingAnchor constraintEqualToAnchor:safe.leadingAnchor constant:16],
        [_statusLabel.trailingAnchor constraintEqualToAnchor:safe.trailingAnchor constant:-16],
        [_statusLabel.bottomAnchor constraintEqualToAnchor:_shutterBtn.topAnchor constant:-14],
    ]];

    [self checkPermissionAndStart];
}

- (void)viewDidLayoutSubviews {
    [super viewDidLayoutSubviews];
    _preview.frame = self.view.bounds;
}

- (void)viewWillDisappear:(BOOL)animated {
    [super viewWillDisappear:animated];
    [self stopSession];
}

- (void)checkPermissionAndStart {
    AVAuthorizationStatus auth = [AVCaptureDevice authorizationStatusForMediaType:AVMediaTypeVideo];
    if (auth == AVAuthorizationStatusAuthorized) {
        [self configureSession];
    } else if (auth == AVAuthorizationStatusNotDetermined) {
        [AVCaptureDevice requestAccessForMediaType:AVMediaTypeVideo completionHandler:^(BOOL granted) {
            dispatch_async(dispatch_get_main_queue(), ^{
                if (granted) [self configureSession];
                else self->_statusLabel.text = @"Camera access denied in Settings.";
            });
        }];
    } else {
        _statusLabel.text = @"Camera access denied in Settings.";
    }
}

- (AVCaptureDevice *)cameraForPosition:(AVCaptureDevicePosition)pos {
    AVCaptureDeviceDiscoverySession *disc = [AVCaptureDeviceDiscoverySession
        discoverySessionWithDeviceTypes:@[AVCaptureDeviceTypeBuiltInWideAngleCamera]
        mediaType:AVMediaTypeVideo position:pos];
    return disc.devices.firstObject ?: [AVCaptureDevice defaultDeviceWithMediaType:AVMediaTypeVideo];
}

- (void)configureSession {
    [self stopSession];
    AVCaptureDevice *dev = [self cameraForPosition:_position];
    if (!dev) {
        _statusLabel.text = @"No hardware camera available.";
        return;
    }
    NSError *err = nil;
    AVCaptureDeviceInput *input = [AVCaptureDeviceInput deviceInputWithDevice:dev error:&err];
    if (!input || err) {
        _statusLabel.text = err.localizedDescription ?: @"Could not open camera.";
        return;
    }
    _session = [AVCaptureSession new];
    _session.sessionPreset = AVCaptureSessionPresetPhoto;
    if ([_session canAddInput:input]) [_session addInput:input];

    _photoOut = [AVCapturePhotoOutput new];
    if ([_session canAddOutput:_photoOut]) [_session addOutput:_photoOut];

    if ([_mode isEqualToString:@"barcode"]) {
        _videoOut = [AVCaptureVideoDataOutput new];
        _videoOut.alwaysDiscardsLateVideoFrames = YES;
        [_videoOut setSampleBufferDelegate:self queue:_visionQueue];
        if ([_session canAddOutput:_videoOut]) [_session addOutput:_videoOut];
    }

    _preview = [AVCaptureVideoPreviewLayer layerWithSession:_session];
    _preview.videoGravity = AVLayerVideoGravityResizeAspectFill;
    _preview.frame = self.view.bounds;
    [self.view.layer insertSublayer:_preview atIndex:0];

    AVCaptureSession *running = _session;
    dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED, 0), ^{ [running startRunning]; });
}

- (void)stopSession {
    AVCaptureSession *old = _session;
    _session = nil;
    [_preview removeFromSuperlayer];
    _preview = nil;
    if (old.isRunning) {
        dispatch_async(dispatch_get_global_queue(QOS_CLASS_UTILITY, 0), ^{ [old stopRunning]; });
    }
}

- (void)deliver:(NSDictionary *)payload {
    if (_delivered) return;
    _delivered = YES;
    [self stopSession];
    [self dismissViewControllerAnimated:YES completion:^{
        vampiTell(TELL_SCANNED, jsonString(payload));
    }];
}

- (void)onCancel { [self deliver:@{@"mode": _mode, @"cancelled": @YES}]; }

- (void)onFlip {
    _position = _position == AVCaptureDevicePositionBack ? AVCaptureDevicePositionFront : AVCaptureDevicePositionBack;
    [self configureSession];
}

- (void)onShutter {
    if ([_mode isEqualToString:@"barcode"]) {
        UIAlertController *alert = [UIAlertController alertControllerWithTitle:@"Enter Barcode" message:nil preferredStyle:UIAlertControllerStyleAlert];
        [alert addTextFieldWithConfigurationHandler:^(UITextField *tf) { tf.placeholder = @"Barcode or QR value"; }];
        [alert addAction:[UIAlertAction actionWithTitle:@"Cancel" style:UIAlertActionStyleCancel handler:nil]];
        [alert addAction:[UIAlertAction actionWithTitle:@"Use" style:UIAlertActionStyleDefault handler:^(UIAlertAction *a) {
            (void)a;
            NSString *val = [alert.textFields.firstObject.text stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet];
            if (val.length) [self deliver:@{@"mode": @"barcode", @"value": val, @"format": @"manual"}];
        }]];
        [self presentViewController:alert animated:YES completion:nil];
        return;
    }
    if (!_photoOut || !_session.isRunning) {
        [self deliver:@{@"mode": _mode, @"error": @"Camera is not running on this device."}];
        return;
    }
    AVCapturePhotoSettings *settings = [AVCapturePhotoSettings photoSettings];
    [_photoOut capturePhotoWithSettings:settings delegate:self];
}

- (void)captureOutput:(AVCapturePhotoOutput *)output didFinishProcessingPhoto:(AVCapturePhoto *)photo error:(NSError *)error {
    (void)output;
    if (error || !photo) {
        [self deliver:@{@"mode": _mode, @"error": error.localizedDescription ?: @"Photo capture failed."}];
        return;
    }
    NSData *raw = photo.fileDataRepresentation;
    UIImage *img = raw ? [UIImage imageWithData:raw] : nil;
    NSInteger w = 0, h = 0;
    NSString *url = jpegDataUrl(img, 1600, &w, &h);
    if (!url.length) {
        [self deliver:@{@"mode": _mode, @"error": @"Could not encode photo."}];
        return;
    }
    [self deliver:@{
        @"mode": _mode,
        @"dataUrl": url,
        @"mime": @"image/jpeg",
        @"width": @(w),
        @"height": @(h),
    }];
}

- (void)captureOutput:(AVCaptureOutput *)output didOutputSampleBuffer:(CMSampleBufferRef)sampleBuffer fromConnection:(AVCaptureConnection *)connection {
    (void)output; (void)connection;
    if (_delivered || _busyVision) return;
    CVPixelBufferRef px = CMSampleBufferGetImageBuffer(sampleBuffer);
    if (!px) return;
    _busyVision = YES;
    VNDetectBarcodesRequest *req = [[VNDetectBarcodesRequest alloc] initWithCompletionHandler:^(VNRequest *r, NSError *err) {
        if (!err && r.results.count > 0) {
            VNBarcodeObservation *hit = r.results.firstObject;
            NSString *val = hit.payloadStringValue;
            if (val.length) {
                NSString *fmt = barcodeFormatName(hit.symbology);
                dispatch_async(dispatch_get_main_queue(), ^{
                    [self deliver:@{@"mode": @"barcode", @"value": val, @"format": fmt}];
                });
                return;
            }
        }
        self->_busyVision = NO;
    }];
    req.symbologies = @[
        VNBarcodeSymbologyQR, VNBarcodeSymbologyEAN13, VNBarcodeSymbologyEAN8,
        VNBarcodeSymbologyUPCE, VNBarcodeSymbologyCode128, VNBarcodeSymbologyCode39,
        VNBarcodeSymbologyPDF417, VNBarcodeSymbologyAztec, VNBarcodeSymbologyDataMatrix,
    ];
    VNImageRequestHandler *handler = [[VNImageRequestHandler alloc] initWithCVPixelBuffer:px options:@{}];
    [handler performRequests:@[req] error:nil];
}
@end

UIViewController *vampiScanner(NSString *mode) {
    if ([mode isEqualToString:@"document"] && [VNDocumentCameraViewController isSupported]) {
        VampiDocumentHost *host = [VampiDocumentHost new];
        host.modalPresentationStyle = UIModalPresentationOverFullScreen;
        host.view.backgroundColor = UIColor.clearColor;
        return host;
    }
    return [[VampiCameraController alloc] initWithMode:mode];
}
