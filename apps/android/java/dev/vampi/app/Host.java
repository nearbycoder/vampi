package dev.vampi.app;

import android.content.res.AssetManager;
import android.graphics.Bitmap;
import android.graphics.Typeface;
import android.view.Surface;
import java.nio.charset.StandardCharsets;

/**
 * The two ways between Java and the native library. {@code apps/android/host/glue.c} names every method here. All of it is on
 * the UI thread, but {@link #put} and what is about secrets. Times are {@link #now}, points are the core's.
 */
final class Host {
    // Match apps/android/shell/shell.blood.
    static final int TELL_AWAKE = 1, TELL_ASLEEP = 2, TELL_LINK = 3, TELL_BACK = 4, TELL_ENTER = 5, TELL_PASTED = 6, TELL_PICKED = 7,
            TELL_ONLINE = 8, TELL_PLACE = 9, TELL_READER = 10, TELL_PRESS = 11, TELL_TURN = 15, TELL_KEEP = 16, TELL_AWAY = 17, TELL_UP = 18, TELL_UNREAD = 19,
            TELL_SCANNED = 20, TELL_SHARE = 21;
    static final int MOVE = 0, DOWN = 1, UP = 2, CANCEL = 3;

    /** The activity that is there now. */
    static VampiActivity app;

    static { System.loadLibrary("vampi"); }

    private Host() {}

    static native boolean open(AssetManager assets, byte[] about, double now);
    static native void close();
    static native boolean surface(Surface surface, int width, int height, double scale, double now);
    /** Width, height, pixels in a point, then what is covered at the top, right, bottom, left, and by the keyboard. */
    static native void size(float[] of, boolean still, double now);
    static native boolean touch(int what, int finger, float x, float y, double now);
    static native boolean hover(float x, float y, boolean inside, double now);
    static native boolean wheel(float x, float y, float dx, float dy, double now);
    static native boolean zoom(float x, float y, float by, double now);
    static native boolean key(byte[] name, int mods, double now);
    static native void edited(byte[] text, int from, int to, double now);
    static native int tell(int what, byte[] text, double now);
    static native boolean put(int number, Bitmap picture);
    static native void came(int number, int width, int height);
    static native double frame(double now, boolean shown);
    static native void took(double[] out);

    /** Milliseconds of the clock touches are timed with. */
    static double now() { return System.nanoTime() / 1e6; }

    static int tell(int what, String text) {
        int answer = tell(what, utf8(text), now());
        soon();
        return answer;
    }

    static byte[] utf8(CharSequence s) { return s.toString().getBytes(StandardCharsets.UTF_8); }
    static String text(byte[] utf8) { return new String(utf8, StandardCharsets.UTF_8); }

    // --- Called by the native library ---

    static void soon() { if (app != null) app.screen.soon(); }
    static void secretSave(byte[] name, byte[] text) { Secrets.save(text(name), text); }
    static byte[] secretLoad(byte[] name) { return Secrets.load(text(name)); }
    static void browse(byte[] url) { if (app != null) app.browse(text(url)); }
    static void copy(byte[] text) { if (app != null) app.copy(text(text)); }
    static void paste() { if (app != null) app.paste(); }
    static void notify(byte[] title, byte[] text) { if (app != null) Notices.show(app, text(title), text(text)); }
    static void edit(byte[] text, int from, int to, int kind) { if (app != null) app.field.begin(text, from, to, kind); }
    static void editEnd() { if (app != null) app.field.end(); }
    static void menu(double x, double y) { if (app != null) app.field.menu(x, y); }
    static void pick(byte[] sort, byte[] value) { if (app != null) Pickers.open(app, text(sort), text(value)); }
    static void tint(int rgb) { if (app != null) app.tint(rgb); }
    static void names(byte[] marks) { if (app != null) app.screen.reader.names(text(marks)); }
    static void photo(int number, int most, byte[] url) { if (app != null) app.pictures.fetch(number, most, text(url)); }
    static void photoDrop(int number) { if (app != null) app.pictures.drop(number); }
    static void knock() { if (app != null) app.screen.knock(); }
    static void scan(byte[] mode) { if (app != null) Scanner.open(app, text(mode)); }
    static Typeface typeface(int face) { return app != null ? app.typeface(face) : null; }
}
