package dev.vampi.app;

import android.app.AlertDialog;
import android.app.NativeActivity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.text.Editable;
import android.text.InputFilter;
import android.text.InputType;
import android.text.TextWatcher;
import android.util.AtomicFile;
import android.util.Log;
import android.view.ActionMode;
import android.view.Menu;
import android.view.MenuItem;
import android.view.SurfaceView;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.widget.EditText;
import android.widget.FrameLayout;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.Arrays;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * What only Java can reach: insets, the soft keyboard's text, the clipboard, the Keystore and links. Everything
 * on screen is drawn by Blood into {@link #surface}.
 *
 * <p>Android 9 to 14 still need the older window calls, so their deprecation is accepted.
 */
@SuppressWarnings("deprecation")
public final class VampiActivity extends NativeActivity {
    private static final String TAG = "Vampi";
    private static final String KEY = "vampi-environments";
    // Match apps/android/shell/shell.blood.
    private static final int TELL_LINK = 3, TELL_BACK = 4, TELL_ENTER = 5, TELL_PASTED = 6;
    // Match apps/android/shell/host.blood.
    private static final int MANY = 1, SECRET = 2;
    /** Stands for a new line in a field of several lines, where Blood would turn a real one into a space. */
    private static final char BREAK = '\ue00a';

    private FrameLayout root;
    private SurfaceView surface;
    private Field field;
    private boolean ready;
    private String link;

    private native int tell(int what, byte[] text);
    private native void edited(byte[] text, int from, int to);
    private native void placed(int left, int top);

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        // NativeActivity draws into the whole window. Draw into a view instead, so the system bars
        // and the keyboard never cover Vampi.
        getWindow().takeSurface(null);
        getWindow().setFormat(PixelFormat.OPAQUE);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        surface = new SurfaceView(this);
        surface.getHolder().addCallback(this);
        field = new Field();
        root = new FrameLayout(this);
        root.addView(field, new FrameLayout.LayoutParams(1, 1));
        root.addView(surface);
        root.setBackgroundColor(Color.BLACK);
        root.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            inset(insets);
            return insets;
        });
        setContentView(root);
        if (saved == null) take(getIntent());
    }

    private void inset(WindowInsets w) {
        int left, top, right, bottom;
        if (Build.VERSION.SDK_INT >= 30) {
            Insets i = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                    | WindowInsets.Type.ime());
            left = i.left; top = i.top; right = i.right; bottom = i.bottom;
        } else {
            left = w.getSystemWindowInsetLeft();
            top = w.getSystemWindowInsetTop();
            right = w.getSystemWindowInsetRight();
            bottom = w.getSystemWindowInsetBottom();
        }
        root.setPadding(left, top, right, bottom);
        float density = getResources().getDisplayMetrics().density;
        placed(Math.round(left * 16 / density), Math.round(top * 16 / density));
    }

    @Override
    public void onBackPressed() {
        if (tell(TELL_BACK, null) == 0) moveTaskToBack(true);
    }

    // --- Links ---

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        take(intent);
    }

    private void take(Intent intent) {
        if (intent == null || intent.getData() == null || !Intent.ACTION_VIEW.equals(intent.getAction())) return;
        if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        link = intent.getDataString();
        if (ready) offer();
    }

    /** Any page can open a link, so ask before pairing with the address it names. */
    private void offer() {
        String asked = link;
        link = null;
        if (asked == null) return;
        Uri uri = Uri.parse(asked);
        String url = uri.isHierarchical() ? uri.getQueryParameter("url") : null;
        if (url == null) return;
        new AlertDialog.Builder(this)
                .setTitle(R.string.pair_title)
                .setMessage(getString(R.string.pair_text, url))
                .setPositiveButton(R.string.pair_yes, (d, which) -> tell(TELL_LINK, utf8(asked)))
                .setNegativeButton(android.R.string.cancel, null)
                .show();
    }

    // --- Called by the native library, on the UI thread ---

    void ready() {
        ready = true;
        root.post(this::offer);
    }

    /** The font of a face, which scripts/build-android.sh puts in the app by its number, or none. */
    Typeface typeface(int face) {
        try {
            return Typeface.createFromAsset(getAssets(), "fonts/" + face + ".ttf");
        } catch (RuntimeException e) {
            return null;
        }
    }

    void open(byte[] url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(text(url))));
        } catch (ActivityNotFoundException e) {
            Log.w(TAG, "nothing can open that link");
        }
    }

    void edit(byte[] text, int from, int to, int kind) { field.begin(text, from, to, kind); }

    void editEnd() { field.end(); }

    void menu(int x, int y) { field.menu(x, y); }

    void copy(byte[] text) {
        getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Vampi", text(text)));
    }

    /** Answers once Blood is no longer in the middle of asking. */
    void paste() {
        root.post(() -> {
            ClipData clip = getSystemService(ClipboardManager.class).getPrimaryClip();
            if (clip != null && clip.getItemCount() > 0) tell(TELL_PASTED, utf8(clip.getItemAt(0).coerceToText(this)));
        });
    }

    void tint(int rgb) {
        int color = 0xff000000 | rgb;
        root.setBackgroundColor(color);
        getWindow().setStatusBarColor(color);
        getWindow().setNavigationBarColor(color);
        int light = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        int flags = root.getSystemUiVisibility() & ~light;
        root.setSystemUiVisibility(Color.luminance(color) > 0.4f ? flags | light : flags);
    }

    byte[] load() {
        AtomicFile file = file();
        if (!file.getBaseFile().exists()) return new byte[0];
        try {
            byte[] sealed = file.readFully();
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, sealed, 0, 12));
            return cipher.doFinal(sealed, 12, sealed.length - 12);
        } catch (Exception e) {
            Log.e(TAG, "saved environments could not be read", e);
            return new byte[0];
        }
    }

    void save(byte[] text) {
        AtomicFile file = file();
        FileOutputStream out = null;
        try {
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, key());
            byte[] sealed = cipher.doFinal(text);
            out = file.startWrite();
            out.write(cipher.getIV());
            out.write(sealed);
            file.finishWrite(out);
        } catch (Exception e) {
            // Tokens are never written unsealed, so a phone without a working Keystore pairs again.
            Log.e(TAG, "environments could not be saved", e);
            if (out != null) file.failWrite(out);
        }
    }

    private AtomicFile file() { return new AtomicFile(new File(getFilesDir(), "environments")); }

    private static SecretKey key() throws Exception {
        KeyStore store = KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        SecretKey known = (SecretKey) store.getKey(KEY, null);
        if (known != null) return known;
        KeyGenerator made = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        made.init(new KeyGenParameterSpec.Builder(KEY, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build());
        return made.generateKey();
    }

    private static byte[] utf8(CharSequence s) { return s.toString().getBytes(StandardCharsets.UTF_8); }

    private static String text(byte[] utf8) { return new String(utf8, StandardCharsets.UTF_8); }

    /**
     * An invisible text field that gives the soft keyboard something to edit. It mirrors the field
     * Blood has focused, and reports its whole text and selection after every change.
     */
    private final class Field extends EditText implements TextWatcher {
        private boolean mirroring = true;
        private boolean open;
        private int kind = -1;
        private ActionMode menu;
        private final Rect at = new Rect();

        Field() {
            super(VampiActivity.this);
            setAlpha(0);
            setEnabled(false);
            setImportantForAutofill(IMPORTANT_FOR_AUTOFILL_NO);
            setFilters(new InputFilter[] {(source, start, end, dest, from, to) -> {
                // What Blood would change is changed here first, so that both count the same letters.
                String was = source.subSequence(start, end).toString();
                String now = was.replace("\r\n", "\n").replace('\r', '\n').replace("\t", many() ? "    " : " ");
                if (!many()) now = now.replace('\n', ' ');
                return now.equals(was) ? null : now;
            }});
            addTextChangedListener(this);
            setOnEditorActionListener((view, action, event) -> {
                if (many()) return false;
                if (event == null) tell(TELL_ENTER, null);
                return true;
            });
            mirroring = false;
        }

        private boolean many() { return (kind & MANY) != 0; }

        void begin(byte[] utf8, int from, int to, int kind) {
            hideMenu();
            mirroring = true;
            if (kind != this.kind) become(kind);
            String text = text(utf8);
            if (many()) text = text.replace(BREAK, '\n');
            if (!text.contentEquals(getText())) setText(text);
            setSelection(chars(utf8, from), chars(utf8, to));
            mirroring = false;
            open = true;
            setEnabled(true);
            requestFocus();
            keyboard().showSoftInput(this, 0);
        }

        /** Tells the keyboard what it writes in: only here may it learn nothing and suggest nothing. */
        private void become(int kind) {
            this.kind = kind;
            boolean secret = (kind & SECRET) != 0;
            // One field's text must not reach the keyboard as another kind's.
            setText("");
            setImeOptions(EditorInfo.IME_FLAG_NO_FULLSCREEN | EditorInfo.IME_FLAG_NO_EXTRACT_UI
                    | (many() ? EditorInfo.IME_FLAG_NO_ENTER_ACTION : EditorInfo.IME_ACTION_GO)
                    | (secret ? EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING : 0));
            setInputType(InputType.TYPE_CLASS_TEXT
                    | (secret ? InputType.TYPE_TEXT_VARIATION_PASSWORD | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS : 0)
                    | (many() ? InputType.TYPE_TEXT_FLAG_MULTI_LINE | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES : 0));
            // This view is a point wide, and nobody sees where it breaks lines.
            setHorizontallyScrolling(true);
        }

        void end() {
            hideMenu();
            if (!open) return;
            open = false;
            keyboard().hideSoftInputFromWindow(getWindowToken(), 0);
            clearFocus();
            setEnabled(false);
        }

        /** Shows the system's own menu at a point of the surface in 1/16 dp, or hides it when that is negative. */
        void menu(int x, int y) {
            if (x < 0 || !open) {
                hideMenu();
                return;
            }
            float px = getResources().getDisplayMetrics().density / 16;
            at.set(Math.round((x - 160) * px), Math.round((y - 320) * px), Math.round((x + 160) * px), Math.round((y + 320) * px));
            if (menu != null) {
                menu.invalidateContentRect();
                return;
            }
            menu = surface.startActionMode(new ActionMode.Callback2() {
                @Override
                public boolean onCreateActionMode(ActionMode mode, Menu items) { return onPrepareActionMode(mode, items); }

                @Override
                public boolean onPrepareActionMode(ActionMode mode, Menu items) {
                    items.clear();
                    boolean some = getSelectionStart() != getSelectionEnd(), secret = (kind & SECRET) != 0;
                    if (some && !secret) {
                        items.add(0, android.R.id.cut, 0, android.R.string.cut);
                        items.add(0, android.R.id.copy, 1, android.R.string.copy);
                    }
                    if (getSystemService(ClipboardManager.class).hasPrimaryClip()) items.add(0, android.R.id.paste, 2, android.R.string.paste);
                    if (Math.abs(getSelectionEnd() - getSelectionStart()) < length()) items.add(0, android.R.id.selectAll, 3, android.R.string.selectAll);
                    return items.size() > 0;
                }

                @Override
                public boolean onActionItemClicked(ActionMode mode, MenuItem item) {
                    onTextContextMenuItem(item.getItemId() == android.R.id.paste ? android.R.id.pasteAsPlainText : item.getItemId());
                    if (item.getItemId() == android.R.id.selectAll) {
                        mode.invalidate();
                    } else {
                        hideMenu();
                        setSelection(getSelectionEnd());
                    }
                    return true;
                }

                @Override
                public void onDestroyActionMode(ActionMode mode) { if (menu == mode) menu = null; }

                @Override
                public void onGetContentRect(ActionMode mode, View view, Rect out) { out.set(at); }
            }, ActionMode.TYPE_FLOATING);
        }

        private void hideMenu() {
            ActionMode was = menu;
            menu = null;
            if (was != null) was.finish();
        }

        private InputMethodManager keyboard() { return getSystemService(InputMethodManager.class); }

        /** How many letters the first bytes of a text are. A stand-in for a new line is one, as that is. */
        private int chars(byte[] utf8, int bytes) {
            int n = Math.min(Math.max(bytes, 0), utf8.length);
            return Math.min(text(Arrays.copyOf(utf8, n)).length(), length());
        }

        private void report() {
            if (mirroring || !open) return;
            String all = getText().toString();
            if (many()) all = all.replace('\n', BREAK);
            int from = Math.max(getSelectionStart(), 0), to = Math.max(getSelectionEnd(), 0);
            edited(utf8(all), utf8(all.substring(0, from)).length, utf8(all.substring(0, to)).length);
        }

        @Override
        protected void onSelectionChanged(int from, int to) {
            super.onSelectionChanged(from, to);
            report();
        }

        @Override
        public void afterTextChanged(Editable text) {
            if (!mirroring) hideMenu();
            report();
        }

        @Override
        public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

        @Override
        public void onTextChanged(CharSequence s, int start, int before, int count) {}
    }
}
