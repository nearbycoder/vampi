package dev.vampi.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.widget.EditText;
import java.io.ByteArrayOutputStream;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Native camera, barcode, and document scanner hook for Android (`Host.scan`).
 * Launches system camera / barcode intents, applies document edge cropping & contrast enhancement when requested,
 * includes a pure-Java EAN-13/UPC-A scanline decoder + manual fallback for barcodes, and reports JSON back via {@link Host#TELL_SCANNED}.
 */
@SuppressWarnings("deprecation")
final class Scanner {
    static final int REQ_PHOTO = 4101;
    static final int REQ_BARCODE = 4102;
    static final int REQ_DOCUMENT = 4103;

    private static final String[] EAN_L = {"0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"};
    private static final String[] EAN_G = {"0100111", "0110011", "0011011", "0100001", "0011101", "0111001", "0000101", "0010001", "0001001", "0010111"};
    private static final String[] EAN_R = {"1110010", "1100110", "1101100", "1000010", "1011100", "1001110", "1010000", "1000100", "1001000", "1110100"};
    private static final String[] EAN_FIRST = {"LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"};

    private Scanner() {}

    static void open(VampiActivity app, String rawMode) {
        String mode = "barcode".equals(rawMode) || "document".equals(rawMode) ? rawMode : "photo";
        app.screen.post(() -> {
            if ("barcode".equals(mode)) {
                // Prefer an installed barcode scanner intent if available; otherwise capture frame + decode / prompt.
                Intent scan = new Intent("com.google.zxing.client.android.SCAN");
                if (scan.resolveActivity(app.getPackageManager()) != null) {
                    try {
                        app.startActivityForResult(scan, REQ_BARCODE);
                        return;
                    } catch (ActivityNotFoundException ignored) {
                        // Fall through to camera capture.
                    }
                }
                launchCameraOrPrompt(app, mode, REQ_BARCODE);
                return;
            }
            launchCameraOrPrompt(app, mode, "document".equals(mode) ? REQ_DOCUMENT : REQ_PHOTO);
        });
    }

    private static void launchCameraOrPrompt(VampiActivity app, String mode, int req) {
        Intent cap = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
        try {
            app.startActivityForResult(cap, req);
        } catch (ActivityNotFoundException e) {
            if ("barcode".equals(mode)) {
                promptManualBarcode(app);
            } else {
                deliverError(mode, "No camera app is available on this device.");
            }
        }
    }

    static boolean onResult(VampiActivity app, int requestCode, int resultCode, Intent data) {
        if (requestCode != REQ_PHOTO && requestCode != REQ_BARCODE && requestCode != REQ_DOCUMENT) return false;
        String mode = requestCode == REQ_BARCODE ? "barcode" : requestCode == REQ_DOCUMENT ? "document" : "photo";
        if (resultCode != Activity.RESULT_OK || data == null) {
            deliverCancelled(mode);
            return true;
        }
        if (requestCode == REQ_BARCODE) {
            String value = data.getStringExtra("SCAN_RESULT");
            if (value != null && !value.isEmpty()) {
                String fmt = data.getStringExtra("SCAN_RESULT_FORMAT");
                deliverBarcode(value, fmt != null ? fmt.toLowerCase(java.util.Locale.ROOT) : "unknown", null);
                return true;
            }
        }
        Bundle extras = data.getExtras();
        Object raw = extras != null ? extras.get("data") : null;
        if (!(raw instanceof Bitmap)) {
            if (requestCode == REQ_BARCODE) promptManualBarcode(app);
            else deliverError(mode, "No image was returned by the camera.");
            return true;
        }
        Bitmap bmp = (Bitmap) raw;
        if (requestCode == REQ_BARCODE) {
            String[] decoded = decodeBarcode(bmp);
            if (decoded != null) {
                deliverBarcode(decoded[0], decoded[1], toDataUrl(bmp));
            } else {
                promptManualBarcode(app);
            }
            return true;
        }
        Bitmap out = requestCode == REQ_DOCUMENT ? cropAndEnhanceDocument(bmp) : bmp;
        deliverImage(mode, out);
        return true;
    }

    private static void promptManualBarcode(VampiActivity app) {
        EditText input = new EditText(app);
        input.setHint("Enter barcode or QR value");
        new AlertDialog.Builder(app)
                .setTitle("Scan barcode")
                .setView(input)
                .setPositiveButton(android.R.string.ok, (d, which) -> {
                    String val = input.getText().toString().trim();
                    if (val.isEmpty()) deliverCancelled("barcode");
                    else deliverBarcode(val, "manual", null);
                })
                .setNegativeButton(android.R.string.cancel, (d, which) -> deliverCancelled("barcode"))
                .setOnCancelListener(d -> deliverCancelled("barcode"))
                .show();
    }

    private static Bitmap cropAndEnhanceDocument(Bitmap src) {
        int w = src.getWidth(), h = src.getHeight();
        if (w < 16 || h < 16) return src;
        int[] px = new int[w * h];
        src.getPixels(px, 0, w, 0, 0, w, h);
        int[] gray = new int[w * h];
        for (int i = 0; i < px.length; i++) {
            int c = px[i];
            gray[i] = (Color.red(c) * 77 + Color.green(c) * 150 + Color.blue(c) * 29) >> 8;
        }
        float[] rowScore = new float[h];
        float[] colScore = new float[w];
        float maxRow = 0, maxCol = 0;
        for (int y = 2; y < h - 2; y++) {
            int row = y * w;
            for (int x = 2; x < w - 2; x++) {
                int gx = -gray[row - w + x - 1] + gray[row - w + x + 1] - 2 * gray[row + x - 1] + 2 * gray[row + x + 1] - gray[row + w + x - 1] + gray[row + w + x + 1];
                int gy = -gray[row - w + x - 1] - 2 * gray[row - w + x] - gray[row - w + x + 1] + gray[row + w + x - 1] + 2 * gray[row + w + x] + gray[row + w + x + 1];
                int mag = Math.abs(gx) + Math.abs(gy);
                if (mag > 90) {
                    rowScore[y] += mag;
                    colScore[x] += mag;
                    if (rowScore[y] > maxRow) maxRow = rowScore[y];
                    if (colScore[x] > maxCol) maxCol = colScore[x];
                }
            }
        }
        int top = 0, bottom = h, left = 0, right = w;
        if (maxRow > 500 && maxCol > 500) {
            float pr = maxRow * 0.22f, pc = maxCol * 0.22f;
            int mx = Math.max(1, w / 25), my = Math.max(1, h / 25);
            for (int y = my; y < h * 0.45f; y++) if (rowScore[y] >= pr) { top = y; break; }
            for (int y = h - my; y > h * 0.55f; y--) if (rowScore[y] >= pr) { bottom = y; break; }
            for (int x = mx; x < w * 0.45f; x++) if (colScore[x] >= pc) { left = x; break; }
            for (int x = w - mx; x > w * 0.55f; x--) if (colScore[x] >= pc) { right = x; break; }
            int cw = right - left, ch = bottom - top;
            if (cw < w / 4 || ch < h / 4) { top = 0; bottom = h; left = 0; right = w; }
        }
        int cw = Math.max(1, right - left), ch = Math.max(1, bottom - top);
        Bitmap cropped = Bitmap.createBitmap(src, left, top, cw, ch);
        int[] outPx = new int[cw * ch];
        cropped.getPixels(outPx, 0, cw, 0, 0, cw, ch);
        int lo = 255, hi = 0;
        for (int i = 0; i < outPx.length; i += 4) {
            int c = outPx[i];
            int lum = (Color.red(c) * 77 + Color.green(c) * 150 + Color.blue(c) * 29) >> 8;
            if (lum < lo) lo = lum;
            if (lum > hi) hi = lum;
        }
        float gain = 245f / Math.max(40, hi - lo);
        for (int i = 0; i < outPx.length; i++) {
            int c = outPx[i];
            int r = Math.max(0, Math.min(255, Math.round((Color.red(c) - lo) * gain + 5)));
            int g = Math.max(0, Math.min(255, Math.round((Color.green(c) - lo) * gain + 5)));
            int b = Math.max(0, Math.min(255, Math.round((Color.blue(c) - lo) * gain + 5)));
            outPx[i] = Color.rgb(r, g, b);
        }
        Bitmap enhanced = Bitmap.createBitmap(cw, ch, Bitmap.Config.ARGB_8888);
        enhanced.setPixels(outPx, 0, cw, 0, 0, cw, ch);
        return enhanced;
    }

    private static String[] decodeBarcode(Bitmap bmp) {
        int w = bmp.getWidth(), h = bmp.getHeight();
        if (w < 95 || h < 8) return null;
        int[] rowPx = new int[w];
        int[] gray = new int[w];
        float[] fracs = {0.5f, 0.42f, 0.58f, 0.35f, 0.65f};
        for (float frac : fracs) {
            int y = Math.min(h - 1, Math.max(0, Math.round(h * frac)));
            bmp.getPixels(rowPx, 0, w, 0, y, w, 1);
            int min = 255, max = 0;
            for (int x = 0; x < w; x++) {
                int c = rowPx[x];
                int l = (Color.red(c) * 77 + Color.green(c) * 150 + Color.blue(c) * 29) >> 8;
                gray[x] = l;
                if (l < min) min = l;
                if (l > max) max = l;
            }
            if (max - min < 40) continue;
            int thresh = (min + max) / 2;
            String[] hit = decodeEanRow(gray, w, thresh);
            if (hit != null) return hit;
        }
        return null;
    }

    private static String[] decodeEanRow(int[] gray, int w, int thresh) {
        int[] runColor = new int[w];
        int[] runLen = new int[w];
        int nRuns = 0;
        int dark = gray[0] < thresh ? 1 : 0, len = 1;
        for (int i = 1; i < w; i++) {
            int d = gray[i] < thresh ? 1 : 0;
            if (d == dark) len++;
            else { runColor[nRuns] = dark; runLen[nRuns++] = len; dark = d; len = 1; }
        }
        runColor[nRuns] = dark; runLen[nRuns++] = len;
        int startPx = 0;
        for (int s = 0; s + 58 < nRuns; s++) {
            if (s > 0) startPx += runLen[s - 1];
            if (runColor[s] != 1) continue;
            float u = (runLen[s] + runLen[s + 1] + runLen[s + 2]) / 3f;
            if (u < 1f || Math.abs(runLen[s] - u) > u * 0.6f || Math.abs(runLen[s + 1] - u) > u * 0.6f || Math.abs(runLen[s + 2] - u) > u * 0.6f) continue;
            int total = 0;
            for (int k = 0; k < 59; k++) total += runLen[s + k];
            float mod = total / 95f;
            if (mod < 1f) continue;
            StringBuilder bits = new StringBuilder(95);
            for (int b = 0; b < 95; b++) {
                int px = Math.min(w - 1, (int) (startPx + (b + 0.5f) * mod));
                bits.append(gray[px] < thresh ? '1' : '0');
            }
            String str = bits.toString();
            if (!str.startsWith("101") || !str.substring(45, 50).equals("01010") || !str.endsWith("101")) continue;
            StringBuilder parity = new StringBuilder(6);
            StringBuilder digits = new StringBuilder(13);
            boolean ok = true;
            for (int i = 0; i < 6; i++) {
                String pat = str.substring(3 + i * 7, 10 + i * 7);
                int li = indexOf(EAN_L, pat), gi = indexOf(EAN_G, pat);
                if (li >= 0) { parity.append('L'); digits.append(li); }
                else if (gi >= 0) { parity.append('G'); digits.append(gi); }
                else { ok = false; break; }
            }
            if (!ok) continue;
            int first = indexOf(EAN_FIRST, parity.toString());
            if (first < 0) continue;
            StringBuilder full = new StringBuilder(13);
            full.append(first).append(digits);
            for (int i = 0; i < 6; i++) {
                int ri = indexOf(EAN_R, str.substring(50 + i * 7, 57 + i * 7));
                if (ri < 0) { ok = false; break; }
                full.append(ri);
            }
            if (!ok) continue;
            int sum = 0;
            for (int i = 0; i < 12; i++) sum += (full.charAt(i) - '0') * (i % 2 == 0 ? 1 : 3);
            if ((10 - (sum % 10)) % 10 != full.charAt(12) - '0') continue;
            String code = full.toString();
            return code.charAt(0) == '0' ? new String[] {code.substring(1), "upc_a"} : new String[] {code, "ean_13"};
        }
        return null;
    }

    private static int indexOf(String[] table, String pat) {
        for (int i = 0; i < table.length; i++) if (table[i].equals(pat)) return i;
        return -1;
    }

    private static String toDataUrl(Bitmap bmp) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        bmp.compress(Bitmap.CompressFormat.JPEG, 86, out);
        return "data:image/jpeg;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
    }

    private static void deliverImage(String mode, Bitmap bmp) {
        try {
            String json = new JSONObject()
                    .put("mode", mode)
                    .put("dataUrl", toDataUrl(bmp))
                    .put("mime", "image/jpeg")
                    .put("width", bmp.getWidth())
                    .put("height", bmp.getHeight())
                    .toString();
            Host.tell(Host.TELL_SCANNED, json);
        } catch (JSONException ignored) {}
    }

    private static void deliverBarcode(String value, String format, String dataUrl) {
        try {
            JSONObject o = new JSONObject().put("mode", "barcode").put("value", value).put("format", format);
            if (dataUrl != null) o.put("dataUrl", dataUrl);
            Host.tell(Host.TELL_SCANNED, o.toString());
        } catch (JSONException ignored) {}
    }

    private static void deliverCancelled(String mode) {
        try {
            Host.tell(Host.TELL_SCANNED, new JSONObject().put("mode", mode).put("cancelled", true).toString());
        } catch (JSONException ignored) {}
    }

    private static void deliverError(String mode, String error) {
        try {
            Host.tell(Host.TELL_SCANNED, new JSONObject().put("mode", mode).put("error", error).toString());
        } catch (JSONException ignored) {}
    }
}
