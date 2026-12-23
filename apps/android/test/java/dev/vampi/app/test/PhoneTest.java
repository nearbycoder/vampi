package dev.vampi.app.test;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.app.Activity;
import android.app.Instrumentation;
import android.app.UiAutomation;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Bundle;
import android.os.Debug;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import android.widget.EditText;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.lang.reflect.Method;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.Callable;
import java.util.concurrent.atomic.AtomicReference;

/**
 * A person at the installed app, for scripts/test-android.mjs. It does the steps of a file, one on a line, and finds what is on the
 * screen by its name as a screen reader does. Then it touches it there. The steps are the cases of {@link #step}.
 */
public final class PhoneTest extends Instrumentation {
    private String steps = "";
    private Activity activity;
    private final StringBuilder log = new StringBuilder();

    @Override
    public void onCreate(Bundle args) {
        super.onCreate(args);
        steps = args.getString("steps", "");
        start();
    }

    @Override
    public void onStart() {
        Bundle result = new Bundle();
        int code = Activity.RESULT_OK;
        String at = "";
        try {
            for (String line : new String(Files.readAllBytes(new File(steps).toPath()), StandardCharsets.UTF_8).split("\n")) {
                at = line.trim();
                if (at.isEmpty() || at.startsWith("#")) continue;
                long from = SystemClock.uptimeMillis();
                String said = step(at);
                log.append("ok  ").append(at.length() > 200 ? at.substring(0, 60) + "…" : at).append(said == null ? "" : "  " + said).append("  (").append(SystemClock.uptimeMillis() - from).append(" ms)\n");
            }
        } catch (Throwable e) {
            code = Activity.RESULT_CANCELED;
            log.append("BAD ").append(at).append(": ").append(e).append('\n');
            try {
                shot("failed");
                log.append("On the screen:\n").append(words()).append('\n');
            } catch (Exception ignored) { }
        }
        result.putString(REPORT_KEY_STREAMRESULT, "\n" + log + (code == Activity.RESULT_OK ? "PASSED\n" : "FAILED\n"));
        finish(code, result);
    }

    private String step(String line) throws Exception {
        int cut = line.indexOf(' ');
        String verb = cut < 0 ? line : line.substring(0, cut), rest = cut < 0 ? "" : line.substring(cut + 1);
        switch (verb) {
            case "open": return open(rest);
            case "agree": click(rest); return null;                       // a button of the system
            case "press": { Rect r = find(rest, true); tap(r); return "at " + r.centerX() + "," + r.centerY(); }
            case "press?": { Rect r = seek(rest, true); if (r != null) tap(r); return r == null ? "not there" : null; }
            case "hold": hold(find(rest, false), 700); return null;
            case "page": page(rest); return null;
            case "to": to(rest); return null;                            // turns a long page until it shows that
            case "see": check(rest, () -> words().contains(rest)); return null;
            case "gone": check("no " + rest, () -> !words().contains(rest)); return null;
            case "names": return "\n" + words();
            case "field": tap(find(rest, true)); check("the keyboard", this::keyboard); return null;
            case "type": input(c -> { c.finishComposingText(); c.commitText(rest.replace("\\n", "\n"), 1); }); return null;
            case "compose": { // The phone's own keyboard is there as well and marks what it saw a while ago, so say each time what is written over.
                int at = text().length();
                for (int i = 1; i <= rest.length(); i++) { int had = at + i - 1; String part = rest.substring(0, i); input(c -> { if (had > at) c.setComposingRegion(at, had); c.setComposingText(part, 1); }); }
                input(InputConnection::finishComposingText); return null;
            }
            case "rub": input(c -> { c.finishComposingText(); c.deleteSurroundingText(Integer.parseInt(rest), 0); }); return null;
            case "enter": input(c -> c.performEditorAction(EditorInfo.IME_ACTION_GO)); return null;
            case "holds": check(rest, () -> rest.equals(text())); return null;
            case "clip": runOnMainSync(() -> clips().setPrimaryClip(ClipData.newPlainText("", rest))); return null;
            case "clip64": { String all = new String(Base64.getDecoder().decode(rest), StandardCharsets.UTF_8); runOnMainSync(() -> clips().setPrimaryClip(ClipData.newPlainText("", all))); return null; }
            case "clear": runOnMainSync(() -> clips().clearPrimaryClip()); return null;
            case "clipped": { // Exactly this is on the clipboard.
                String all = new String(Base64.getDecoder().decode(rest), StandardCharsets.UTF_8);
                AtomicReference<String> has = new AtomicReference<>("");
                check("what was copied", () -> { runOnMainSync(() -> { ClipData c = clips().getPrimaryClip(); has.set(c == null ? "" : String.valueOf(c.getItemAt(0).getText())); }); return all.equals(has.get()); });
                return all.length() + " letters";
            }
            case "types64": input(c -> c.commitText(new String(Base64.getDecoder().decode(rest), StandardCharsets.UTF_8), 1)); return null;
            case "above": { // This is above the keyboard, all of it.
                int[] at = new int[2];
                check(rest + " above the keyboard", () -> {
                    Rect r = seek(rest, true);
                    runOnMainSync(() -> { View all = activity.getWindow().getDecorView(); at[1] = all.getHeight() - all.getRootWindowInsets().getInsets(WindowInsets.Type.ime()).bottom; });
                    at[0] = r == null ? -1 : r.bottom;
                    return r != null && keyboard() && r.bottom <= at[1];
                });
                return at[0] + " above " + at[1];
            }
            case "keyboard": check("keyboard " + rest, () -> keyboard() == rest.equals("up")); return null;
            case "key": sendKeyDownUpSync(KeyEvent.keyCodeFromString("KEYCODE_" + rest.toUpperCase(Locale.ROOT))); return null;
            case "back": getUiAutomation().performGlobalAction(AccessibilityService.GLOBAL_ACTION_BACK); SystemClock.sleep(400); return null;
            case "leave": getUiAutomation().performGlobalAction(AccessibilityService.GLOBAL_ACTION_HOME); check("the app is behind", () -> !activity.hasWindowFocus()); return null;
            case "turn": getUiAutomation().setRotation(rest.equals("0") ? UiAutomation.ROTATION_FREEZE_0 : UiAutomation.ROTATION_FREEZE_90); SystemClock.sleep(1500); return null;
            case "plane": shell("cmd connectivity airplane-mode " + (rest.equals("on") ? "enable" : "disable")); return null;
            case "notice": check("a notice “" + rest + "”", () -> { // what `dumpsys notification` tells of ours
                boolean ours = false;
                for (String l : shell("dumpsys notification --noredact").split("\n")) {
                    if (l.contains("NotificationRecord(")) ours = l.contains("dev.vampi.app");
                    if (ours && l.contains("android.text=") && l.contains(rest)) return true;
                }
                return false;
            }); return null;
            case "shell": { // `command ~ words`: only the lines with one of the words
                String[] part = rest.split(" ~ ");
                StringBuilder out = new StringBuilder();
                for (String l : shell(part[0]).split("\n")) if (part.length < 2 || Arrays.stream(part[1].split(" ")).anyMatch(l::contains)) out.append("\n").append(l.trim());
                return out.length() > 20_000 ? out.substring(0, 20_000) : out.toString();
            }
            case "drag": { float[] v = numbers(rest); drag(v[0], v[1], v[2], v[3], v.length > 4 ? (long) v[4] : 300, true); return null; }
            case "fling": { float[] v = numbers(rest); drag(v[0], v[1], v[2], v[3], 90, false); return null; }
            case "two": two(Long.parseLong(rest)); return null;
            case "tap": { float[] v = numbers(rest); tap(new Rect((int) px(v[0]), (int) px(v[1]), (int) px(v[0]), (int) px(v[1]))); return null; }
            case "wait": SystemClock.sleep(Long.parseLong(rest)); return null;
            case "shot": shot(rest); return null;
            case "took": return took();
            case "lags": return lags(rest);
            case "memory": { Debug.MemoryInfo m = new Debug.MemoryInfo(); Debug.getMemoryInfo(m); return m.getTotalPss() / 1024 + " MB in all, " + m.getMemoryStat("summary.native-heap") + " kB of it native heap, " + m.getMemoryStat("summary.java-heap") + " kB Java, " + m.getMemoryStat("summary.graphics") + " kB graphics, " + m.getMemoryStat("summary.code") + " kB code"; }
            // This test finds things as a screen reader does, which the app pays for. Off, it runs as for most people.
            case "reader": host("tell", new Class<?>[] {int.class, String.class}, 10, rest.equals("on") ? "on" : ""); SystemClock.sleep(400); return null;
            case "order": host(rest, new Class<?>[0]); SystemClock.sleep(400); return null; // As the core orders it, such as `order paste`.
            case "pinch": { float[] v = numbers(rest); pinch(v[0], v[1], v[2], v[3]); return null; }
            case "down": case "up": sendKeySync(new KeyEvent(verb.equals("down") ? KeyEvent.ACTION_DOWN : KeyEvent.ACTION_UP, KeyEvent.keyCodeFromString("KEYCODE_" + rest.toUpperCase(Locale.ROOT)))); return null;
            case "quiet": return quiet(Long.parseLong(rest));
            default: throw new IllegalArgumentException("no step " + verb);
        }
    }

    // --- Steps ---

    private String open(String link) throws Exception {
        Intent intent = link.isEmpty() ? getTargetContext().getPackageManager().getLaunchIntentForPackage("dev.vampi.app")
                : new Intent(Intent.ACTION_VIEW, Uri.parse(link)).setPackage("dev.vampi.app");
        ActivityMonitor monitor = addMonitor("dev.vampi.app.VampiActivity", null, false);
        long from = System.nanoTime();
        getTargetContext().startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        if (activity == null) activity = waitForMonitorWithTimeout(monitor, 30_000);
        removeMonitor(monitor);
        if (activity == null) throw new AssertionError("the app did not start");
        check("the app in front", () -> getUiAutomation().getRootInActiveWindow() != null && getUiAutomation().getRootInActiveWindow().getPackageName().equals("dev.vampi.app"));
        return String.format(Locale.ROOT, "in front after %.0f ms", (System.nanoTime() - from) / 1e6);
    }

    /** Presses and waits for the picture, again and again: how long the core and the drawing of it took. */
    private String lags(String rest) throws Exception {
        String[] part = rest.split(" ", 2);
        int n = Integer.parseInt(part[0]);
        Rect at = find(part[1], true);
        step("reader off");
        List<Double> all = new ArrayList<>();
        double frames = 0, core = 0, view = 0;
        took();
        for (int i = 0; i < n; i++) {
            tap(at);
            SystemClock.sleep(60);
            double[] t = took(new double[5]);
            if (t[3] > 0) { all.add(t[3]); frames += t[0]; core += t[1]; view += t[2]; }
        }
        step("reader on");
        all.sort(null);
        if (all.isEmpty()) return "no picture";
        return String.format(Locale.ROOT, "press to picture: middle %.1f ms, 95th %.1f ms, most %.1f ms, of %d; for a press %.1f pictures, core %.1f ms, drawing %.1f ms", all.get(all.size() / 2), all.get(all.size() * 95 / 100), all.get(all.size() - 1), all.size(), frames / all.size(), core / all.size(), view / all.size());
    }

    private String took() throws Exception {
        double[] t = took(new double[5]);
        double n = Math.max(t[0], 1);
        return String.format(Locale.ROOT, "%.0f pictures: core %.2f ms, drawing %.2f ms each, of that the renderer %.2f ms; the last press %.1f ms", t[0], t[1] / n, t[2] / n, t[4] / n, t[3]);
    }

    /** Fills `out` on the thread that draws. */
    private double[] took(double[] out) throws Exception {
        Method m = getTargetContext().getClassLoader().loadClass("dev.vampi.app.Host").getDeclaredMethod("took", double[].class);
        m.setAccessible(true);
        AtomicReference<Exception> bad = new AtomicReference<>();
        runOnMainSync(() -> { try { m.invoke(null, (Object) out); } catch (Exception e) { bad.set(e); } });
        if (bad.get() != null) throw bad.get();
        return out;
    }

    /** Nothing happens for a while: what that costs. */
    private String quiet(long ms) throws Exception {
        took(new double[5]);
        long cpu = android.os.Process.getElapsedCpuTime(), from = SystemClock.uptimeMillis();
        SystemClock.sleep(ms);
        long used = android.os.Process.getElapsedCpuTime() - cpu, of = SystemClock.uptimeMillis() - from;
        return String.format(Locale.ROOT, "%.0f pictures and %d ms of the processor in %d ms", took(new double[5])[0], used, of);
    }

    private interface Typing { void run(InputConnection c); }

    private void input(Typing typing) throws Exception {
        AtomicReference<RuntimeException> bad = new AtomicReference<>();
        runOnMainSync(() -> {
            try {
                EditText f = editor(activity.getWindow().getDecorView());
                if (f == null || !f.isFocused()) throw new IllegalStateException("no field is typed in");
                InputConnection c = f.onCreateInputConnection(new EditorInfo());
                c.beginBatchEdit();
                typing.run(c);
                c.endBatchEdit();
            } catch (RuntimeException e) { bad.set(e); }
        });
        if (bad.get() != null) throw bad.get();
        SystemClock.sleep(60);
    }

    private String text() {
        AtomicReference<String> out = new AtomicReference<>();
        runOnMainSync(() -> { EditText f = editor(activity.getWindow().getDecorView()); out.set(f == null ? "" : f.getText().toString()); });
        return out.get();
    }

    private static EditText editor(View v) {
        if (v instanceof EditText) return (EditText) v;
        if (!(v instanceof ViewGroup)) return null;
        ViewGroup g = (ViewGroup) v;
        for (int i = 0; i < g.getChildCount(); i++) { EditText hit = editor(g.getChildAt(i)); if (hit != null) return hit; }
        return null;
    }

    private boolean keyboard() {
        AtomicReference<Boolean> out = new AtomicReference<>(false);
        runOnMainSync(() -> { WindowInsets w = activity.getWindow().getDecorView().getRootWindowInsets(); out.set(w != null && w.isVisible(WindowInsets.Type.ime())); });
        return out.get();
    }

    private ClipboardManager clips() { return activity.getSystemService(ClipboardManager.class); }

    private String shell(String command) throws Exception {
        try (ParcelFileDescriptor out = getUiAutomation().executeShellCommand(command); InputStream in = new ParcelFileDescriptor.AutoCloseInputStream(out)) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    // --- What is on the screen ---

    private static String name(AccessibilityNodeInfo n) {
        CharSequence said = n.getContentDescription() != null ? n.getContentDescription() : n.isEditable() && n.getHintText() != null ? n.getHintText() : n.getText();
        return said == null ? "" : said.toString();
    }

    private static void all(AccessibilityNodeInfo n, List<AccessibilityNodeInfo> out) {
        if (n == null) return;
        out.add(n);
        for (int i = 0; i < n.getChildCount(); i++) all(n.getChild(i), out);
    }

    private List<AccessibilityNodeInfo> screen() {
        List<AccessibilityNodeInfo> out = new ArrayList<>();
        all(getUiAutomation().getRootInActiveWindow(), out);
        return out;
    }

    /** Turns the page as a screen reader does when it comes to the last thing on it. */
    private void to(String name) throws Exception {
        for (String way : new String[] {"down", "up"}) {
            for (int i = 0; i < 90; i++) {
                if (seek(name, true) != null) { SystemClock.sleep(500); return; }
                try { page(way); } catch (AssertionError end) { break; }
                SystemClock.sleep(250);
            }
        }
        throw new AssertionError("nowhere “" + name + "”");
    }

    private void page(String way) {
        for (AccessibilityNodeInfo n : screen()) {
            if (n.isScrollable() && n.performAction(way.equals("up") ? AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD : AccessibilityNodeInfo.ACTION_SCROLL_FORWARD)) return;
        }
        throw new AssertionError("nothing turns " + way);
    }

    private String words() {
        StringBuilder out = new StringBuilder();
        for (AccessibilityNodeInfo n : screen()) {
            String said = name(n), kind = String.valueOf(n.getClassName());
            if (said.isEmpty()) continue;
            Rect r = new Rect();
            n.getBoundsInScreen(r);
            out.append(kind.substring(kind.lastIndexOf('.') + 1)).append(" “").append(said).append("”");
            if (n.isEditable()) out.append(" holds “").append(n.isShowingHintText() ? "" : n.getText()).append("”");
            out.append("  ").append(r.toShortString()).append('\n');
        }
        return out.toString();
    }

    /** Where something is, by its whole name or, with a `*` at its end, by how the name begins. `last ` before it means the last one. */
    private Rect seek(String asked, boolean acts) {
        boolean last = asked.startsWith("last ");
        String name = last ? asked.substring(5) : asked;
        Rect found = null;
        for (AccessibilityNodeInfo n : screen()) {
            String said = name(n);
            boolean is = name.endsWith("*") ? said.startsWith(name.substring(0, name.length() - 1)) : said.equals(name);
            if (!is || acts && !n.isClickable()) continue;
            Rect r = new Rect();
            n.getBoundsInScreen(r);
            if (r.width() <= 0 || r.height() <= 0) continue;
            found = r;
            if (!last) break;
        }
        return found;
    }

    private Rect find(String name, boolean acts) throws Exception {
        AtomicReference<Rect> out = new AtomicReference<>();
        check("“" + name + "”", () -> { out.set(seek(name, acts)); return out.get() != null; });
        // It may still be moving into its place.
        for (int i = 0, same = 0; i < 40 && same < 4; i++) {
            SystemClock.sleep(50);
            Rect now = seek(name, acts);
            same = now != null && now.equals(out.get()) ? same + 1 : 0;
            if (now != null) out.set(now);
        }
        return out.get();
    }

    private void check(String what, Callable<Boolean> test) throws Exception {
        for (long until = SystemClock.uptimeMillis() + 10_000; ; SystemClock.sleep(50)) {
            if (test.call()) return;
            if (SystemClock.uptimeMillis() > until) throw new AssertionError("waited for " + what);
        }
    }

    private void click(String label) throws Exception {
        AccessibilityServiceInfo info = getUiAutomation().getServiceInfo();
        info.flags |= AccessibilityServiceInfo.FLAG_RETRIEVE_INTERACTIVE_WINDOWS; // The menu of a selection is a window of its own.
        getUiAutomation().setServiceInfo(info);
        check("the system's “" + label + "”", () -> {
            for (AccessibilityWindowInfo w : getUiAutomation().getWindows()) {
                List<AccessibilityNodeInfo> in = new ArrayList<>();
                all(w.getRoot(), in);
                for (AccessibilityNodeInfo n : in) {
                    if (!label.equalsIgnoreCase(String.valueOf(n.getText())) && !label.equalsIgnoreCase(String.valueOf(n.getContentDescription()))) continue;
                    while (n != null && !n.isClickable()) n = n.getParent();
                    if (n != null) return n.performAction(AccessibilityNodeInfo.ACTION_CLICK);
                }
            }
            return false;
        });
    }

    // --- Fingers. Steps count in points from the left and the top. ---

    private float px(float points) { return points * activity.getResources().getDisplayMetrics().density; }

    private float[] numbers(String s) {
        String[] p = s.split(" ");
        float[] out = new float[p.length];
        for (int i = 0; i < p.length; i++) out[i] = Float.parseFloat(p[i]);
        return out;
    }

    /** Calls a method of the app's Host, which this test cannot name, where the app calls it. */
    private void host(String name, Class<?>[] of, Object... with) throws Exception {
        Method m = getTargetContext().getClassLoader().loadClass("dev.vampi.app.Host").getDeclaredMethod(name, of);
        m.setAccessible(true);
        AtomicReference<Exception> bad = new AtomicReference<>();
        runOnMainSync(() -> { try { m.invoke(null, with); } catch (Exception e) { bad.set(e); } });
        if (bad.get() != null) throw bad.get();
    }

    private void touch(int what, long down, float... at) {
        int n = at.length / 2;
        MotionEvent.PointerProperties[] who = new MotionEvent.PointerProperties[n];
        MotionEvent.PointerCoords[] where = new MotionEvent.PointerCoords[n];
        for (int i = 0; i < n; i++) {
            who[i] = new MotionEvent.PointerProperties();
            who[i].id = i;
            who[i].toolType = MotionEvent.TOOL_TYPE_FINGER;
            where[i] = new MotionEvent.PointerCoords();
            where[i].x = at[i * 2];
            where[i].y = at[i * 2 + 1];
            where[i].pressure = 1;
            where[i].size = 1;
        }
        MotionEvent e = MotionEvent.obtain(down, SystemClock.uptimeMillis(), what, n, who, where, 0, 0, 1, 1, 0, 0, InputDevice.SOURCE_TOUCHSCREEN, 0);
        getUiAutomation().injectInputEvent(e, true);
        e.recycle();
    }

    private void tap(Rect r) {
        long down = SystemClock.uptimeMillis();
        touch(MotionEvent.ACTION_DOWN, down, r.exactCenterX(), r.exactCenterY());
        touch(MotionEvent.ACTION_UP, down, r.exactCenterX(), r.exactCenterY());
    }

    private void hold(Rect r, long ms) {
        long down = SystemClock.uptimeMillis();
        touch(MotionEvent.ACTION_DOWN, down, r.exactCenterX(), r.exactCenterY());
        SystemClock.sleep(ms);
        touch(MotionEvent.ACTION_UP, down, r.exactCenterX(), r.exactCenterY());
    }

    private void drag(float x, float y, float dx, float dy, long ms, boolean rests) {
        long down = SystemClock.uptimeMillis();
        touch(MotionEvent.ACTION_DOWN, down, px(x), px(y));
        for (long now; (now = SystemClock.uptimeMillis() - down) < ms;) {
            touch(MotionEvent.ACTION_MOVE, down, px(x + dx * now / ms), px(y + dy * now / ms));
            SystemClock.sleep(4);
        }
        touch(MotionEvent.ACTION_MOVE, down, px(x + dx), px(y + dy));
        if (rests) { SystemClock.sleep(120); touch(MotionEvent.ACTION_MOVE, down, px(x + dx), px(y + dy)); }
        touch(MotionEvent.ACTION_UP, down, px(x + dx), px(y + dy));
    }

    /** Two fingers around a point, first so far from it and at the end so far. */
    private void pinch(float x, float y, float from, float to) {
        long down = SystemClock.uptimeMillis();
        int second = 1 << MotionEvent.ACTION_POINTER_INDEX_SHIFT;
        touch(MotionEvent.ACTION_DOWN, down, px(x - from), px(y));
        touch(MotionEvent.ACTION_POINTER_DOWN | second, down, px(x - from), px(y), px(x + from), px(y));
        for (int i = 1; i <= 30; i++) {
            float r = from + (to - from) * i / 30;
            touch(MotionEvent.ACTION_MOVE, down, px(x - r), px(y), px(x + r), px(y));
            SystemClock.sleep(8);
        }
        touch(MotionEvent.ACTION_POINTER_UP | second, down, px(x - to), px(y), px(x + to), px(y));
        touch(MotionEvent.ACTION_UP, down, px(x - to), px(y));
    }

    private void two(long ms) {
        long down = SystemClock.uptimeMillis();
        float ax = px(120), ay = px(400), bx = px(280), by = px(420);
        touch(MotionEvent.ACTION_DOWN, down, ax, ay);
        touch(MotionEvent.ACTION_POINTER_DOWN | 1 << MotionEvent.ACTION_POINTER_INDEX_SHIFT, down, ax, ay, bx, by);
        SystemClock.sleep(ms);
        touch(MotionEvent.ACTION_POINTER_UP | 1 << MotionEvent.ACTION_POINTER_INDEX_SHIFT, down, ax, ay, bx, by);
        touch(MotionEvent.ACTION_UP, down, ax, ay);
    }

    private void shot(String name) throws Exception {
        Bitmap picture = getUiAutomation().takeScreenshot();
        // A system that is busy gives none in time.
        for (int i = 0; picture == null && i < 5; i++) { SystemClock.sleep(1000); picture = getUiAutomation().takeScreenshot(); }
        if (picture == null) throw new IllegalStateException("the system gives no picture of the screen");
        try (FileOutputStream out = new FileOutputStream(new File(getTargetContext().getFilesDir(), "test-" + name + ".png"))) {
            picture.compress(Bitmap.CompressFormat.PNG, 100, out);
        }
    }
}
