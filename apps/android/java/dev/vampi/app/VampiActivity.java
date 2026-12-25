package dev.vampi.app;

import android.animation.ValueAnimator;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Log;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.security.SecureRandom;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * The window of Vampi. Everything on it is drawn by Blood into {@link Screen}, over the whole of it. Here is what only Java can
 * reach: the life of the app, what bars and the keyboard cover, links, the clipboard and the network.
 *
 * <p>Android 9 to 14 still need the older window calls, so their deprecation is accepted.
 */
@SuppressWarnings("deprecation")
public final class VampiActivity extends Activity {
    private static final String TAG = "Vampi";

    Screen screen;
    Field field;
    Pictures pictures;
    private FrameLayout root;
    private ConnectivityManager.NetworkCallback network;
    private BroadcastReceiver zone;
    private final float[] covered = new float[5];

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        Host.app = this;
        Secrets.in(getApplicationContext());
        getWindow().setFormat(PixelFormat.OPAQUE);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE | WindowManager.LayoutParams.SOFT_INPUT_STATE_HIDDEN);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        WindowManager.LayoutParams of = getWindow().getAttributes();
        of.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        getWindow().setAttributes(of);
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        if (Build.VERSION.SDK_INT >= 29) {
            getWindow().setStatusBarContrastEnforced(false);
            getWindow().setNavigationBarContrastEnforced(false);
        }

        pictures = new Pictures(getApplicationContext());
        screen = new Screen(this);
        field = new Field(this);
        root = new FrameLayout(this);
        root.addView(field, new FrameLayout.LayoutParams(1, 1));
        root.addView(screen);
        root.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            cover(insets);
            return insets;
        });
        setContentView(root);

        if (!Host.open(getApplicationContext().getAssets(), Host.utf8(about()), Host.now())) {
            Log.e(TAG, "Vampi does not start");
            finish();
            return;
        }
        if (saved == null) take(getIntent());

        network = new ConnectivityManager.NetworkCallback() {
            private boolean first = true;

            @Override
            public void onAvailable(Network now) {
                boolean was = first;
                first = false;
                if (was) return;
                news("lost"); // From one network to another it says only this.
                news("");
            }

            // Without a network when it begins, the first one that comes is news.
            @Override
            public void onUnavailable() { first = false; }

            @Override
            public void onLost(Network gone) { first = false; news("lost"); }

            private void news(String what) { screen.post(() -> { if (Host.app == VampiActivity.this) Host.tell(Host.TELL_ONLINE, what); }); }
        };
        getSystemService(ConnectivityManager.class).registerDefaultNetworkCallback(network);
        zone = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                TimeZone.setDefault(null);
                Host.tell(Host.TELL_PLACE, place());
            }
        };
        registerReceiver(zone, new IntentFilter(Intent.ACTION_TIMEZONE_CHANGED));
    }

    /** What the core has to know before anything is measured. */
    private String about() {
        try {
            byte[] seed = new byte[8];
            new SecureRandom().nextBytes(seed);
            StringBuilder hex = new StringBuilder();
            for (byte b : seed) hex.append(String.format(Locale.ROOT, "%02x", b));
            String name = Settings.Global.getString(getContentResolver(), Settings.Global.DEVICE_NAME);
            float scale = scale();
            return new JSONObject().put("seed", hex).put("name", name == null || name.isEmpty() ? Build.MODEL : name)
                    .put("dir", getFilesDir() + "/vampi").put("place", place()).put("scale", scale)
                    .put("width", getResources().getDisplayMetrics().widthPixels / scale)
                    .put("height", getResources().getDisplayMetrics().heightPixels / scale)
                    .put("still", still() ? "true" : "").toString();
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
    }

    private String place() { return TimeZone.getDefault().getID() + "\n" + getResources().getConfiguration().getLocales().get(0).toLanguageTag(); }

    private static boolean still() { return !ValueAnimator.areAnimatorsEnabled(); }

    /** Pixels in a point. Larger text makes everything larger, but never so large that the narrowest phone would be wider. */
    float scale() {
        Configuration now = getResources().getConfiguration();
        float larger = Math.min(now.fontScale, Math.max(1f, now.smallestScreenWidthDp / 320f));
        return getResources().getDisplayMetrics().density * Math.max(larger, 0.85f);
    }

    // --- What is covered ---

    private void cover(WindowInsets w) {
        if (Build.VERSION.SDK_INT >= 30) {
            Insets bars = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            put(bars.top, bars.right, bars.bottom, bars.left, w.getInsets(WindowInsets.Type.ime()).bottom);
        } else {
            int bottom = w.getSystemWindowInsetBottom(), bar = w.getStableInsetBottom();
            put(w.getSystemWindowInsetTop(), w.getSystemWindowInsetRight(), Math.min(bottom, bar), w.getSystemWindowInsetLeft(), bottom > bar ? bottom : 0);
        }
        size();
    }

    private void put(int... px) { for (int i = 0; i < 5; i++) covered[i] = px[i]; }

    /** Tells the core how much room it has. */
    void size() {
        if (screen.getWidth() == 0 || screen.getHeight() == 0) return;
        float s = scale();
        Host.size(new float[] {screen.getWidth() / s, screen.getHeight() / s, s, covered[0] / s, covered[1] / s, covered[2] / s, covered[3] / s, covered[4] / s},
                still(), Host.now());
        screen.soon();
    }

    // --- The life of the app ---

    /** Beside another app, the person may be in that one while this one can be seen. */
    @Override
    public void onTopResumedActivityChanged(boolean top) { Host.tell(Host.TELL_AWAY, top ? "" : "yes"); }

    @Override
    protected void onStart() {
        super.onStart();
        Host.tell(Host.TELL_PLACE, place());
        Host.tell(Host.TELL_AWAKE, "");
        screen.shown(true);
        Notices.seen(this);
    }

    @Override
    protected void onResume() {
        super.onResume();
        size(); // Motion may have been turned off in the settings meanwhile.
    }

    @Override
    public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (!has) Keys.lost(this);
    }

    @Override
    protected void onPause() {
        Host.tell(Host.TELL_KEEP, ""); // onStop may come seconds later, or never.
        super.onPause();
    }

    @Override
    protected void onStop() {
        screen.shown(false);
        Host.tell(Host.TELL_ASLEEP, "");
        super.onStop();
    }

    @Override
    protected void onDestroy() {
        if (network != null) getSystemService(ConnectivityManager.class).unregisterNetworkCallback(network);
        if (zone != null) unregisterReceiver(zone);
        pictures.close();
        screen.close();
        // A new activity may already have taken over.
        if (Host.app == this) {
            Host.close();
            Host.app = null;
        }
        super.onDestroy();
    }

    @Override
    public void onConfigurationChanged(Configuration now) {
        super.onConfigurationChanged(now);
        Host.tell(Host.TELL_PLACE, place());
        screen.fit();
    }

    @Override
    public void onBackPressed() { if (Host.tell(Host.TELL_BACK, "") == 0) moveTaskToBack(true); }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) { return Keys.take(this, event) || super.dispatchKeyEvent(event); }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (Scanner.onResult(this, requestCode, resultCode, data)) return;
        super.onActivityResult(requestCode, resultCode, data);
    }

    // --- Links ---

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        take(intent);
    }

    private void take(Intent intent) {
        if (intent == null) return;
        if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        if (Intent.ACTION_SEND.equals(intent.getAction())) {
            String shared = intent.getStringExtra(Intent.EXTRA_TEXT);
            if (shared != null && !shared.isEmpty()) {
                try {
                    String type = shared.startsWith("http://") || shared.startsWith("https://") ? "url" : "text";
                    String json = new JSONObject().put("type", type).put("url".equals(type) ? "url" : "text", shared).toString();
                    root.post(() -> { if (Host.app == this) Host.tell(Host.TELL_SHARE, json); });
                } catch (JSONException ignored) {}
            }
            return;
        }
        if (intent.getData() == null || !Intent.ACTION_VIEW.equals(intent.getAction())) return;
        String link = intent.getDataString();
        root.post(() -> { if (Host.app == this) Host.tell(Host.TELL_LINK, link); });
    }

    // --- Called through Host ---

    /** The font of a face, which scripts/build-android.sh puts in the app by its number, or none. */
    Typeface typeface(int face) {
        try {
            return Typeface.createFromAsset(getAssets(), "fonts/" + face + ".ttf");
        } catch (RuntimeException e) {
            return null;
        }
    }

    void browse(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (ActivityNotFoundException e) {
            Log.w(TAG, "nothing can open that link");
        }
    }

    void copy(String text) {
        try {
            getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Vampi", text));
        } catch (RuntimeException e) { // The system takes about half a million letters at once.
            Log.w(TAG, "not copied", e);
            root.post(() -> Toast.makeText(this, R.string.not_copied, Toast.LENGTH_LONG).show());
        }
    }

    /** What is on the clipboard, blank when it is empty, and none when the system does not say. Only when a person asked for it. */
    String clipboard() {
        try {
            ClipboardManager board = getSystemService(ClipboardManager.class);
            if (!board.hasPrimaryClip()) return "";
            ClipData clip = board.getPrimaryClip();
            return clip == null ? null : clip.getItemCount() == 0 ? "" : clip.getItemAt(0).coerceToText(this).toString();
        } catch (RuntimeException e) {
            return null;
        }
    }

    /** Answers once Blood is no longer in the middle of asking. */
    void paste() {
        root.post(() -> {
            String text = clipboard();
            if (text == null) Host.tell(Host.TELL_UNREAD, ""); else Host.tell(Host.TELL_PASTED, text);
        });
    }

    void tint(int rgb) {
        int color = 0xff000000 | rgb;
        root.setBackgroundColor(color);
        int light = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        int flags = root.getSystemUiVisibility() & ~light;
        root.setSystemUiVisibility(Color.luminance(color) > 0.4f ? flags | light : flags);
    }
}
