package dev.vampi.app.test;

import android.accessibilityservice.AccessibilityService;
import android.app.Activity;
import android.app.Instrumentation;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.app.UiAutomation;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Bundle;
import android.os.PersistableBundle;
import android.os.SystemClock;
import android.view.InputDevice;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.SurfaceView;
import android.view.WindowInsets;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import android.text.InputType;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.ExtractedTextRequest;
import android.view.inputmethod.InputConnection;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.Arrays;
import java.util.concurrent.Callable;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Drives the installed app against {@link FakeServer}. scripts/test-android.sh runs these parts, each
 * in a fresh process: `pair`, then `again` (it must reconnect by itself), `write` (fields, the
 * clipboard, scrolling and layers), then `stranger` (another server has taken the address and must
 * not see the token). Two more only take pictures, and run when named: `show` draws every screen
 * saved in a folder, and `real` pairs with a Vampi that is running.
 */
public final class PhoneTest extends Instrumentation {
    // The input fills the top of the screen under the client's own bar, the panel all the rest.
    private static final String SCREEN = "{\"view\":\"home\",\"title\":\"Test\",\"theme\":{},\"root\":{\"type\":\"col\",\"key\":\"root\","
            + "\"pad\":16,\"h\":\"fill\",\"children\":["
            + "{\"type\":\"input\",\"key\":\"in\",\"name\":\"note\",\"placeholder\":\"Write here\",\"enter\":[{\"entered\":\"{form.note}\"}]},"
            + "{\"type\":\"card\",\"key\":\"big\",\"h\":\"fill\",\"do\":[{\"pressed\":\"panel\"}],\"children\":[{\"type\":\"text\",\"key\":\"t\",\"text\":\"%s\"}]}]}}";

    // What the renderer draws as strokes: the logo, icons and lines of a chart, in a color of their own.
    private static final String MARKS = "{\"view\":\"home\",\"title\":\"Test\",\"theme\":{},\"root\":{\"type\":\"col\",\"key\":\"root\","
            + "\"pad\":16,\"gap\":24,\"h\":\"fill\",\"children\":["
            + "{\"type\":\"logo\",\"key\":\"l\",\"w\":96,\"color\":\"#00ff00\"},{\"type\":\"icon\",\"key\":\"i\",\"name\":\"plus\",\"w\":48,\"color\":\"#00ff00\"},"
            + "{\"type\":\"button\",\"key\":\"b\",\"text\":\"Add\",\"icon\":\"plus\",\"do\":[{\"pressed\":\"add\"}]},"
            + "{\"type\":\"chart\",\"key\":\"c\",\"kind\":\"line\",\"values\":[3,1,4,1,5,9,2,6]}]}}";

    private static final String LONG = "Long text wraps at its spaces and stays inside the card, however many lines it takes. Grüße 🦇\\n\\n"
            + "A second paragraph, then a word wider than the screen: https://example.org/"
            + "a-very-long-address/that-has-no-spaces/and-must-be-split/somewhere/0123456789.";

    // From the bottom up: a button that sends, a field of several lines and a secret one, each 44 dp
    // tall with 8 between. Above them a page that scrolls, with code that is wider than the screen.
    private static final String WRITE = "{\"view\":\"home\",\"title\":\"Test\",\"theme\":{},\"root\":{\"type\":\"col\",\"key\":\"root\","
            + "\"pad\":16,\"gap\":8,\"h\":\"fill\",\"children\":["
            + "{\"type\":\"scroll\",\"key\":\"s\",\"h\":\"fill\",\"gap\":12,\"children\":["
            + "{\"type\":\"button\",\"key\":\"copy\",\"text\":\"Copy\",\"do\":[{\"copy\":\"copied words\"}]},"
            + "{\"type\":\"code\",\"key\":\"code\",\"lang\":\"json\",\"text\":\"{\\n  \\\"command\\\": \\\"npx a-server-with-a-long-name --and --many --arguments --that --run --off\\\"\\n}\"},"
            + "{\"type\":\"text\",\"key\":\"md\",\"md\":true,\"text\":\"%s\"}]},"
            + "{\"type\":\"input\",\"key\":\"key\",\"name\":\"key\",\"placeholder\":\"API key\",\"secret\":true},"
            + "{\"type\":\"input\",\"key\":\"msg\",\"name\":\"msg\",\"placeholder\":\"Message\",\"lines\":6},"
            + "{\"type\":\"button\",\"key\":\"send\",\"text\":\"Send\",\"kind\":\"primary\",\"do\":[{\"sent\":\"{form.msg}\",\"with\":\"{form.key}\"}]}%s]}}";
    private static final String PROSE = "A list:\\n\\n- one with **bold** and `code` in it\\n- two, which is long enough that it wraps onto another line\\n\\n"
            + "| Part | State | Notes |\\n|---|---|---|\\n| Fields | done | several lines |\\n| Tables | done | slide sideways when they are wide |\\n\\n"
            + "One. Two. Three. Four. Five.\\n\\nMore.\\n\\nAnd more.\\n\\nThen more.\\n\\nStill more.\\n\\nEven\\n\\nmore\\n\\nthan\\n\\nfits\\n\\nthe\\n\\nscreen.\\n\\nThe last line.";
    private static final String LAYER = ",{\"type\":\"layer\",\"key\":\"l\",\"place\":\"bottom\",\"dim\":true,\"away\":[{\"set\":{\"open\":\"\"}}],\"children\":["
            + "{\"type\":\"text\",\"key\":\"t\",\"text\":\"A sheet over the page\"},{\"type\":\"button\",\"key\":\"b\",\"text\":\"Done\",\"do\":[{\"set\":{\"open\":\"\"}}]}]}";

    private String part = "pair", from;
    private FakeServer server;
    private Activity activity;
    private final StringBuilder log = new StringBuilder();

    @Override
    public void onCreate(Bundle args) {
        super.onCreate(args);
        part = args.getString("part", part);
        from = args.getString("from");
        start();
    }

    @Override
    public void onStart() {
        Bundle result = new Bundle();
        int code = Activity.RESULT_OK;
        try {
            clearDialogs();
            server = new FakeServer(part.equals("stranger") ? "other" : "crypt", String.format(SCREEN, "First"));
            switch (part) {
                case "pair": pair(); break;
                case "again": again(); break;
                case "write": write(); break;
                case "show": show(); break;
                case "real": real(); break;
                case "stranger": stranger(); break;
                default: throw new AssertionError("no part " + part);
            }
        } catch (Throwable e) {
            code = Activity.RESULT_CANCELED;
            log.append("FAILED ").append(e).append('\n');
            for (StackTraceElement at : e.getStackTrace()) {
                if (at.getClassName().startsWith("dev.vampi")) log.append("  at ").append(at).append('\n');
            }
            try { shot("failed"); } catch (Exception ignored) { }
            if (server != null) log.append("The server saw:\n").append(server.all()).append('\n');
        }
        getUiAutomation().setRotation(UiAutomation.ROTATION_UNFREEZE);
        result.putString(REPORT_KEY_STREAMRESULT, "\n" + log + (code == Activity.RESULT_OK ? "PASSED " : "FAILED ") + part + "\n");
        finish(code, result);
    }

    private void pair() throws Exception {
        String link = "vampi://pair?url=" + Uri.encode("http://127.0.0.1:" + FakeServer.PORT) + "&code=1234-5678";
        launch(new Intent(Intent.ACTION_VIEW, Uri.parse(link)).setPackage("dev.vampi.app"));
        SystemClock.sleep(1500);
        check("a link asks before it pairs", server.count() == 0);
        shot("1-link");
        press("Pair");
        int at = saw("the link pairs with its code", 0, "POST /api/pair", "1234-5678");
        at = saw("the address is checked before the token is sent", at, "GET /api/environment");
        at = saw("a live connection opens with the token", at, "GET /api/live", "Bearer " + FakeServer.TOKEN, "width=");
        SystemClock.sleep(1500);
        shot("2-screen");

        tapPanel();
        at = saw("a touch lands where it is drawn", at, "POST /api/act", "\"pressed\":\"panel\"");

        tapField();
        check("the keyboard opens", until(this::keyboard));
        SystemClock.sleep(800);
        shot("3-keyboard");
        input(c -> { c.setComposingText("hel", 1); c.setComposingText("hello", 1); c.finishComposingText(); });
        input(c -> { c.commitText(" Grüße 🦇", 1); c.setSelection(0, 0); });
        input(c -> c.commitText("Oh ", 1));
        input(c -> { c.setSelection(8, 8); c.finishComposingText(); c.deleteSurroundingText(2, 0); });
        SystemClock.sleep(800);
        shot("4-typed");
        input(c -> c.performEditorAction(EditorInfo.IME_ACTION_GO));
        at = saw("the keyboard's text and Enter reach the server", at, "\"note\":\"Oh hel Grüße 🦇\"", "entered");

        server.push("screen", String.format(SCREEN, "Second, pushed while typing"));
        SystemClock.sleep(800);
        check("a new screen keeps the keyboard open", keyboard());
        SystemClock.sleep(500);
        shot("5-pushed");
        back();
        check("back closes the keyboard first", until(() -> !keyboard()) && !activity.isFinishing());

        getUiAutomation().setRotation(UiAutomation.ROTATION_FREEZE_90);
        at = saw("rotation reports the new size", at, "\"screen\":{", "\"width\"");
        SystemClock.sleep(1500);
        SystemClock.sleep(1500);
        shot("6-rotated");
        int before = server.count();
        tapPanel();
        at = saw("touches still land after rotation", before, "\"pressed\":\"panel\"");
        getUiAutomation().setRotation(UiAutomation.ROTATION_FREEZE_0);
        SystemClock.sleep(1500);

        before = server.count();
        getUiAutomation().performGlobalAction(AccessibilityService.GLOBAL_ACTION_HOME);
        at = saw("leaving the app closes its connection", before, "live closed");
        launch(getTargetContext().getPackageManager().getLaunchIntentForPackage("dev.vampi.app"));
        at = saw("coming back reconnects", at, "GET /api/live", FakeServer.TOKEN);
        SystemClock.sleep(1500);
        shot("7-resumed");
        before = server.count();
        tapPanel();
        saw("and it still works", before, "\"pressed\":\"panel\"");

        // The field may still be focused: Back leaves it, then nothing is left but the app itself.
        for (int i = 0; i < 4 && activity.hasWindowFocus(); i++) { back(); SystemClock.sleep(700); }
        check("back at the top leaves the app without ending it", !activity.hasWindowFocus() && !activity.isDestroyed());
        File kept = new File(getTargetContext().getFilesDir(), "environments");
        byte[] raw = java.nio.file.Files.readAllBytes(kept.toPath());
        check("the saved token is encrypted", raw.length > 28
                && !new String(raw, "ISO-8859-1").contains(FakeServer.TOKEN));
    }

    private void again() throws Exception {
        launch(getTargetContext().getPackageManager().getLaunchIntentForPackage("dev.vampi.app"));
        int at = saw("a restart checks the saved address", 0, "GET /api/environment");
        saw("and reconnects with the saved token", at, "GET /api/live", FakeServer.TOKEN);
        check("without pairing again", !server.all().contains("/api/pair"));
        SystemClock.sleep(1500);
        server.push("screen", String.format(SCREEN, LONG));
        SystemClock.sleep(1500);
        shot("8-long-text"); // Look at it: every line is inside the card.
        server.push("screen", MARKS);
        SystemClock.sleep(1500);
        shot("10-marks");
        // The fangs fill 29% of their square and the plus about 1% of its own.
        float green = green() / (dp(96) * dp(96));
        check("the logo and icons are drawn, " + green, green > 0.27f && green < 0.35f);
    }

    private void write() throws Exception {
        server.screen = String.format(WRITE, PROSE, "");
        launch(getTargetContext().getPackageManager().getLaunchIntentForPackage("dev.vampi.app"));
        saw("it connects", 0, "GET /api/live");
        SystemClock.sleep(1500);
        shot("11-write");

        Rect r = surface();
        drag(r.exactCenterX() + dp(120), r.top + dp(CODE_Y), -dp(200), 0);
        SystemClock.sleep(700);
        shot("12-slid"); // Look at it: the code moved left, the page did not move.
        tap(r.left + dp(48), r.top + dp(COPY_Y));
        check("a button copies", until(() -> "copied words".equals(clipboard())));

        tapAbove(MSG);
        check("the keyboard opens on a field of several lines", until(this::keyboard));
        check("which has a key for a new line", kind().hintText == null
                && (kind().inputType & InputType.TYPE_TEXT_FLAG_MULTI_LINE) != 0);
        SystemClock.sleep(800);
        input(c -> { c.setComposingText("One", 1); c.finishComposingText(); c.commitText("\n", 1); });
        input(c -> { c.setComposingText("にほ", 1); c.setComposingText("にほん", 1); c.setComposingText("日本", 1); c.finishComposingText(); });
        input(c -> c.commitText("\r\nthree 🦇", 1));
        SystemClock.sleep(1500);
        shot("13-lines"); // Three lines, and all of them above the keyboard.
        server.refuses = true;
        int at = server.count();
        tapAbove(SEND);
        at = saw("every line reaches the server", at, "\"msg\":\"One\\n日本\\nthree 🦇\"", "\"sent\"");
        rest(false);
        tapAbove(MSG);
        rest(true);
        check("what the server refused comes back", until(() -> "One\n日本\nthree 🦇".equals(written())));
        server.refuses = false;
        at = server.count();
        tapAbove(SEND);
        saw("and can be sent again", at, "日本", "\"sent\"");
        rest(false);
        tapAbove(MSG);
        rest(true);
        check("then it is gone", until(() -> written().isEmpty()));

        // Dictation replaces what it said before, whole.
        input(c -> { c.setComposingText("take a node", 1); c.setComposingText("take a note", 1); c.commitText("Take a note.", 1); });
        input(c -> { c.setComposingRegion(0, 12); c.commitText("Take a note:\nmilk", 1); });
        at = server.count();
        tapAbove(SEND);
        saw("dictation that corrects itself arrives once", at, "\"msg\":\"Take a note:\\nmilk\"", "\"sent\"");
        rest(false);

        clip("sk-secret-1");
        hold(KEY);
        check("a field that hides its text says so to the keyboard", until(() -> (kind().inputType & InputType.TYPE_MASK_VARIATION) == InputType.TYPE_TEXT_VARIATION_PASSWORD));
        SystemClock.sleep(1500);
        shot("14-menu");
        check("a long press offers to paste", until(() -> click("Paste")));
        SystemClock.sleep(600);
        shot("15-secret"); // Dots, not the key.
        at = server.count();
        tapAbove(SEND);
        saw("a pasted secret is sent with the action that reads it", at, "\"key\":\"sk-secret-1\"", "\"sent\"");

        rest(false);
        server.push("screen", String.format(WRITE, PROSE, LAYER));
        SystemClock.sleep(1500);
        shot("16-layer");
        at = server.count();
        back();
        saw("back closes a layer", at, "\"set\":{\"open\":\"\"}");
        server.push("screen", String.format(WRITE, PROSE, ""));
        SystemClock.sleep(1500);
        check("and stays in the app", activity.hasWindowFocus());
        drag(r.exactCenterX(), r.top + dp(CODE_Y + 160), 0, -dp(260));
        SystemClock.sleep(1500);
        shot("17-scrolled"); // The last line shows.
    }

    /** `from` holds `frame.json` and the screens, each the data of an event as `/api/live` sends it. */
    private void show() throws Exception {
        File[] files = new File(from).listFiles((dir, name) -> name.endsWith(".json") && !name.equals("frame.json"));
        check("there are screens in " + from, files != null && files.length > 0);
        Arrays.sort(files);
        launch(getTargetContext().getPackageManager().getLaunchIntentForPackage("dev.vampi.app"));
        saw("it connects", 0, "GET /api/live");
        SystemClock.sleep(1500);
        server.push("frame", read(new File(from, "frame.json")));
        for (File file : files) {
            server.push("screen", read(file));
            SystemClock.sleep(1500);
            shot("show-" + file.getName().replace(".json", ""));
        }
    }

    private static String read(File file) throws IOException { return new String(Files.readAllBytes(file.toPath()), StandardCharsets.UTF_8); }

    /** `from` is a pairing link. */
    private void real() throws Exception {
        launch(new Intent(Intent.ACTION_VIEW, Uri.parse(from)).setPackage("dev.vampi.app"));
        SystemClock.sleep(1500);
        press("Pair");
        SystemClock.sleep(6000);
        shot("real");
    }

    private void stranger() throws Exception {
        launch(getTargetContext().getPackageManager().getLaunchIntentForPackage("dev.vampi.app"));
        saw("the address is checked", 0, "GET /api/environment");
        saw("and checked again after a pause", 1, "GET /api/environment");
        check("a stranger never sees the token", !server.all().contains(FakeServer.TOKEN));
        SystemClock.sleep(4000);
        shot("9-stranger");
    }

    // --- Tools ---

    private interface Typing { void run(InputConnection c); }

    private void check(String what, boolean ok) {
        if (!ok) throw new AssertionError(what);
        log.append("ok ").append(what).append('\n');
    }

    private int saw(String what, int after, String... parts) throws Exception {
        int at = server.await(after, 20_000, parts);
        check(what, at >= 0);
        return at;
    }

    private static boolean until(Callable<Boolean> test) throws Exception {
        for (int i = 0; i < 100; i++) {
            if (test.call()) return true;
            SystemClock.sleep(100);
        }
        return false;
    }

    private void launch(Intent intent) throws Exception {
        ActivityMonitor monitor = addMonitor("dev.vampi.app.VampiActivity", null, false);
        getTargetContext().startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        if (activity == null) activity = waitForMonitorWithTimeout(monitor, 30_000);
        removeMonitor(monitor);
        if (activity == null) throw new AssertionError("the app did not start");
        check("the app is in front", until(() -> activity.hasWindowFocus() || getUiAutomation().getRootInActiveWindow() != null));
    }

    private boolean click(String label) {
        // The system's menu for selected text is a window of its own.
        AccessibilityServiceInfo info = getUiAutomation().getServiceInfo();
        info.flags |= AccessibilityServiceInfo.FLAG_RETRIEVE_INTERACTIVE_WINDOWS;
        getUiAutomation().setServiceInfo(info);
        for (AccessibilityWindowInfo w : getUiAutomation().getWindows()) {
            AccessibilityNodeInfo root = w.getRoot();
            if (root == null) continue;
            for (AccessibilityNodeInfo n : root.findAccessibilityNodeInfosByText(label)) {
                String said = String.valueOf(n.getText() != null ? n.getText() : n.getContentDescription());
                while (n != null && !n.isClickable()) n = n.getParent();
                if (n != null && label.equalsIgnoreCase(said)) return n.performAction(AccessibilityNodeInfo.ACTION_CLICK);
            }
        }
        return false;
    }

    private void press(String label) throws Exception {
        check("there is a " + label + " button", until(() -> click(label)));
        check("the app has the focus again", until(activity::hasWindowFocus));
    }

    /** A slow boot can leave "System UI isn't responding" on top. */
    private void clearDialogs() {
        for (int i = 0; i < 5; i++) {
            click("Wait");
            SystemClock.sleep(300);
        }
    }

    private Rect surface() {
        AtomicReference<Rect> out = new AtomicReference<>();
        runOnMainSync(() -> {
            View view = find(activity.getWindow().getDecorView());
            int[] at = new int[2];
            view.getLocationOnScreen(at);
            out.set(new Rect(at[0], at[1], at[0] + view.getWidth(), at[1] + view.getHeight()));
        });
        return out.get();
    }

    private static View find(View v) {
        if (v instanceof SurfaceView) return v;
        if (v instanceof ViewGroup) {
            ViewGroup g = (ViewGroup) v;
            for (int i = 0; i < g.getChildCount(); i++) {
                View hit = find(g.getChildAt(i));
                if (hit != null) return hit;
            }
        }
        return null;
    }

    private float dp(float n) { return n * activity.getResources().getDisplayMetrics().density; }

    private void tapPanel() {
        Rect r = surface();
        tap(r.exactCenterX(), r.bottom - dp(40));
    }

    // Above the bottom of the surface, and under its top.
    private static final float SEND = 38, MSG = 90, KEY = 142, COPY_Y = 83, CODE_Y = 175;

    private void tapAbove(float up) {
        Rect r = surface();
        // The system shows what was copied over the left of the fields, so they are touched in the middle.
        tap(up == SEND ? r.left + dp(48) : r.exactCenterX(), r.bottom - dp(up));
    }

    /** Waits until the keyboard has come or gone, and nothing moves. */
    private void rest(boolean open) throws Exception {
        until(() -> keyboard() == open);
        SystemClock.sleep(800);
    }

    private void hold(float up) {
        Rect r = surface();
        long now = SystemClock.uptimeMillis();
        finger(MotionEvent.ACTION_DOWN, now, r.exactCenterX(), r.bottom - dp(up));
        SystemClock.sleep(900);
        finger(MotionEvent.ACTION_UP, now, r.exactCenterX(), r.bottom - dp(up));
    }

    private void drag(float x, float y, float dx, float dy) {
        long now = SystemClock.uptimeMillis();
        finger(MotionEvent.ACTION_DOWN, now, x, y);
        for (int i = 1; i <= 12; i++) {
            SystemClock.sleep(12);
            finger(MotionEvent.ACTION_MOVE, now, x + dx * i / 12, y + dy * i / 12);
        }
        finger(MotionEvent.ACTION_UP, now, x + dx, y + dy);
    }

    private void finger(int action, long since, float x, float y) {
        MotionEvent e = MotionEvent.obtain(since, SystemClock.uptimeMillis(), action, x, y, 0);
        e.setSource(InputDevice.SOURCE_TOUCHSCREEN);
        getUiAutomation().injectInputEvent(e, true);
        e.recycle();
    }

    private String clipboard() {
        AtomicReference<String> out = new AtomicReference<>("");
        runOnMainSync(() -> {
            ClipData clip = activity.getSystemService(ClipboardManager.class).getPrimaryClip();
            if (clip != null) out.set(String.valueOf(clip.getItemAt(0).getText()));
        });
        return out.get();
    }

    private void clip(String text) {
        ClipData clip = ClipData.newPlainText("test", text);
        // Emulators then leave out the bubble that would cover the page.
        PersistableBundle quiet = new PersistableBundle();
        quiet.putBoolean("com.android.systemui.SUPPRESS_CLIPBOARD_OVERLAY", true);
        clip.getDescription().setExtras(quiet);
        runOnMainSync(() -> activity.getSystemService(ClipboardManager.class).setPrimaryClip(clip));
    }

    /** What the focused field tells a keyboard about itself. */
    private EditorInfo kind() {
        EditorInfo out = new EditorInfo();
        runOnMainSync(() -> { if (activity.getCurrentFocus() != null) activity.getCurrentFocus().onCreateInputConnection(out); });
        return out;
    }

    /** What the keyboard sees in the focused field. */
    private String written() {
        AtomicReference<String> out = new AtomicReference<>("nothing takes text");
        runOnMainSync(() -> {
            View focus = activity.getCurrentFocus();
            InputConnection c = focus != null ? focus.onCreateInputConnection(new EditorInfo()) : null;
            if (c != null) out.set(c.getExtractedText(new ExtractedTextRequest(), 0).text.toString());
        });
        return out.get();
    }

    /** The input sits under the client's bar. */
    private void tapField() {
        Rect r = surface();
        tap(r.exactCenterX(), r.top + dp(FIELD_Y));
    }

    private static final float FIELD_Y = 90;

    private void tap(float x, float y) {
        long now = SystemClock.uptimeMillis();
        for (int action : new int[] {MotionEvent.ACTION_DOWN, MotionEvent.ACTION_UP}) {
            finger(action, now, x, y);
            SystemClock.sleep(60);
        }
    }

    private void back() { getUiAutomation().performGlobalAction(AccessibilityService.GLOBAL_ACTION_BACK); }

    private boolean keyboard() {
        WindowInsets w = activity.getWindow().getDecorView().getRootWindowInsets();
        return w != null && w.isVisible(WindowInsets.Type.ime());
    }

    /** Edits as a keyboard does, through the connection the app gave it. */
    private void input(Typing typing) {
        runOnMainSync(() -> {
            View focus = activity.getCurrentFocus();
            InputConnection c = focus != null ? focus.onCreateInputConnection(new EditorInfo()) : null;
            if (c == null) throw new AssertionError("nothing takes text");
            // The installed keyboard may have marked the word at the caret as its own.
            c.finishComposingText();
            typing.run(c);
        });
        SystemClock.sleep(150);
    }

    /** How many pixels of the screen are green, half covered ones as half. */
    private float green() {
        Bitmap b = getUiAutomation().takeScreenshot().copy(Bitmap.Config.ARGB_8888, false);
        int[] all = new int[b.getWidth() * b.getHeight()];
        b.getPixels(all, 0, b.getWidth(), 0, 0, b.getWidth(), b.getHeight());
        float n = 0;
        for (int c : all) if ((c >> 8 & 255) > (c >> 16 & 255) + 60 && (c >> 8 & 255) > (c & 255) + 60) n += (c >> 8 & 255) / 255f;
        return n;
    }

    private void shot(String name) throws Exception {
        Bitmap b = getUiAutomation().takeScreenshot();
        if (b == null) return;
        try (FileOutputStream out = new FileOutputStream(new File(getTargetContext().getFilesDir(), "test-" + name + ".png"))) {
            b.compress(Bitmap.CompressFormat.PNG, 100, out);
        }
    }
}
