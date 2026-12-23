package dev.vampi.app;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.ColorSpace;
import android.graphics.ImageDecoder;
import android.net.http.HttpResponseCache;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.util.Log;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Fetches and decodes the pictures of pages on threads of its own. It sends no token and no cookie. */
final class Pictures {
    private static final int LARGEST_FILE = 24_000_000, CACHE = 64_000_000;
    private final ExecutorService threads = Executors.newFixedThreadPool(3, r -> {
        Thread t = new Thread(r, "pictures");
        t.setPriority(Thread.MIN_PRIORITY + 1);
        t.setDaemon(true);
        return t;
    });
    private final Handler main = new Handler(Looper.getMainLooper());
    /** Which fetch a number stands for now. Numbers are used again. */
    private final Map<Integer, Object> wanted = new HashMap<>();

    Pictures(Context app) {
        threads.execute(() -> {
            try {
                if (HttpResponseCache.getInstalled() == null) HttpResponseCache.install(new File(app.getCacheDir(), "pictures"), CACHE);
            } catch (IOException e) {
                Log.w("Vampi", "pictures are fetched every time", e);
            }
        });
    }

    void fetch(int number, int most, String url) {
        Object token = new Object();
        synchronized (wanted) { wanted.put(number, token); }
        threads.execute(() -> {
            synchronized (wanted) { if (wanted.get(number) != token) return; }
            Bitmap picture = null;
            try {
                picture = decode(url.startsWith("data:") ? inside(url) : read(url), most);
            } catch (IOException | RuntimeException | OutOfMemoryError e) {
                Log.i("Vampi", "a picture did not come: " + e.getClass().getSimpleName());
            }
            int w = 0, h = 0;
            synchronized (wanted) {
                if (wanted.get(number) != token) return;
                if (picture != null && Host.put(number, picture)) {
                    w = picture.getWidth();
                    h = picture.getHeight();
                }
            }
            if (picture != null) picture.recycle();
            int width = w, height = h;
            main.post(() -> {
                synchronized (wanted) { if (wanted.get(number) != token) return; }
                Host.came(number, width, height);
                Host.soon();
            });
        });
    }

    void drop(int number) { synchronized (wanted) { wanted.remove(number); } }

    /** The surface is a new one, and all are asked for again. */
    void forget() { synchronized (wanted) { wanted.clear(); } }

    void close() {
        forget();
        threads.shutdown();
        HttpResponseCache cache = HttpResponseCache.getInstalled();
        if (cache != null) cache.flush();
    }

    private static Bitmap decode(byte[] file, int most) throws IOException {
        Bitmap made = ImageDecoder.decodeBitmap(ImageDecoder.createSource(ByteBuffer.wrap(file)), (decoder, info, source) -> {
            int w = info.getSize().getWidth(), h = info.getSize().getHeight();
            float by = Math.min(1f, (float) most / Math.max(w, h));
            if (by < 1f) decoder.setTargetSize(Math.max(1, Math.round(w * by)), Math.max(1, Math.round(h * by)));
            decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
            decoder.setUnpremultipliedRequired(true);
            decoder.setTargetColorSpace(ColorSpace.get(ColorSpace.Named.SRGB));
        });
        if (made.getConfig() == Bitmap.Config.ARGB_8888) return made;
        Bitmap plain = made.copy(Bitmap.Config.ARGB_8888, false);
        made.recycle();
        return plain;
    }

    /** What a {@code data:} address holds. */
    private static byte[] inside(String url) throws IOException {
        int at = url.indexOf(',');
        if (at < 0) throw new IOException("no picture in it");
        String body = url.substring(at + 1);
        if (url.substring(0, at).endsWith(";base64")) return Base64.decode(body, Base64.DEFAULT);
        return URLDecoder.decode(body.replace("+", "%2B"), "UTF-8").getBytes(StandardCharsets.ISO_8859_1);
    }

    private static byte[] read(String url) throws IOException {
        HttpURLConnection line = (HttpURLConnection) new URL(url).openConnection();
        line.setConnectTimeout(10_000);
        line.setReadTimeout(15_000);
        line.setRequestProperty("Accept", "image/*");
        try (InputStream in = line.getInputStream()) {
            ByteArrayOutputStream out = new ByteArrayOutputStream(1 << 16);
            byte[] part = new byte[1 << 16];
            for (int n; (n = in.read(part)) >= 0;) {
                out.write(part, 0, n);
                if (out.size() > LARGEST_FILE) throw new IOException("too large");
            }
            return out.toByteArray();
        } finally {
            line.disconnect();
        }
    }
}
