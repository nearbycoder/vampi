package dev.vampi.app.test;

import android.accessibilityservice.AccessibilityService;
import android.app.Activity;
import android.app.Instrumentation;
import android.app.UiAutomation;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.InputDevice;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.SurfaceView;
import android.view.WindowInsets;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import java.io.File;
import java.io.FileOutputStream;
import java.util.concurrent.Callable;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Drives the installed app against {@link FakeServer}. scripts/test-android.sh runs three parts, each
 * in a fresh process: `pair`, then `again` (it must reconnect by itself), then `stranger` (another
 * server has taken the address and must not see the token).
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
            + "{\"type\":\"button\",\"key\":\"b\",\"label\":\"Add\",\"icon\":\"plus\",\"do\":[{\"pressed\":\"add\"}]},"
            + "{\"type\":\"chart\",\"key\":\"c\",\"kind\":\"line\",\"values\":[3,1,4,1,5,9,2,6]}]}}";

    private static final String LONG = "Long text wraps at its spaces and stays inside the card, however many lines it takes. Grüße 🦇\\n\\n"
            + "A second paragraph, then a word wider than the screen: https://example.org/"
            + "a-very-long-address/that-has-no-spaces/and-must-be-split/somewhere/0123456789.";

    private String part = "pair";
    private FakeServer server;
    private Activity activity;
    private final StringBuilder log = new StringBuilder();

    @Override
    public void onCreate(Bundle args) {
        super.onCreate(args);
        part = args.getString("part", part);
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
        shot("5-pushed");
        back();
        check("back closes the keyboard first", until(() -> !keyboard()) && !activity.isFinishing());

        getUiAutomation().setRotation(UiAutomation.ROTATION_FREEZE_90);
        at = saw("rotation reports the new size", at, "\"screen\":{", "\"width\"");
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
        AccessibilityNodeInfo root = getUiAutomation().getRootInActiveWindow();
        if (root == null) return false;
        for (AccessibilityNodeInfo n : root.findAccessibilityNodeInfosByText(label)) {
            if (n.isClickable() && label.equalsIgnoreCase(String.valueOf(n.getText()))) {
                return n.performAction(AccessibilityNodeInfo.ACTION_CLICK);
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

    /** The input sits under the client's bar. */
    private void tapField() {
        Rect r = surface();
        tap(r.exactCenterX(), r.top + dp(FIELD_Y));
    }

    private static final float FIELD_Y = 90;

    private void tap(float x, float y) {
        long now = SystemClock.uptimeMillis();
        for (int action : new int[] {MotionEvent.ACTION_DOWN, MotionEvent.ACTION_UP}) {
            MotionEvent e = MotionEvent.obtain(now, SystemClock.uptimeMillis(), action, x, y, 0);
            e.setSource(InputDevice.SOURCE_TOUCHSCREEN);
            getUiAutomation().injectInputEvent(e, true);
            e.recycle();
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
