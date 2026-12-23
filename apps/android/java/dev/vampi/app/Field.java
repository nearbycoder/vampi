package dev.vampi.app;

import android.annotation.SuppressLint;
import android.content.ClipboardManager;
import android.graphics.Rect;
import android.text.Editable;
import android.text.InputFilter;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.ActionMode;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import android.view.inputmethod.InputConnectionWrapper;
import android.view.inputmethod.InputMethodManager;
import android.widget.EditText;
import java.util.Arrays;

/**
 * An invisible text field that gives the soft keyboard something to edit. It mirrors the field that is typed in on the page, and
 * reports its whole text and what is chosen after every change.
 */
@SuppressLint({"ViewConstructor", "AppCompatCustomView"})
final class Field extends EditText implements TextWatcher {
    // Match apps/android/shell/host.blood.
    private static final int MANY = 1, SECRET = 2, SENDS = 4, NUMBER = 8, EMAIL = 16, LINK = 32, PHONE = 64, SEARCH = 128;

    private final VampiActivity app;
    private boolean mirroring = true, open;
    private int kind = -1;
    private ActionMode menu;
    private final Rect at = new Rect();

    Field(VampiActivity app) {
        super(app);
        this.app = app;
        setAlpha(0);
        setEnabled(false);
        setImportantForAutofill(IMPORTANT_FOR_AUTOFILL_NO);
        // A reader finds the field on the page.
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
        setFilters(new InputFilter[] {(source, start, end, dest, from, to) -> {
            // What the core would change is changed here first, so that both count the same letters.
            String was = source.subSequence(start, end).toString();
            String now = was.replace("\r\n", "\n").replace('\r', '\n').replace("\t", many() ? "    " : " ");
            if (!many()) now = now.replace('\n', ' ');
            return now.equals(was) ? null : now;
        }});
        addTextChangedListener(this);
        setOnEditorActionListener((view, action, event) -> {
            if (many()) return false;
            if (event == null) Host.tell(Host.TELL_ENTER, "");
            return (this.kind & SENDS) != 0; // Without one the keyboard goes, as everywhere.
        });
        mirroring = false;
    }

    boolean isOpen() { return open; }

    private boolean many() { return (kind & MANY) != 0; }

    /** Whatever pastes, the core looks at it first: a page or a style is offered and not written into the field. */
    @Override
    public boolean onTextContextMenuItem(int id) {
        if (open && (id == android.R.id.paste || id == android.R.id.pasteAsPlainText)) {
            String text = app.clipboard();
            if (text != null && !text.isEmpty() && pasted(text)) return true;
        }
        return super.onTextContextMenuItem(id);
    }

    @Override
    public InputConnection onCreateInputConnection(EditorInfo info) {
        InputConnection typed = super.onCreateInputConnection(info);
        return typed == null ? null : new InputConnectionWrapper(typed, false) {
            // A keyboard offers what was copied and then types all of it.
            @Override
            public boolean commitText(CharSequence text, int at) {
                return text.length() > 40 && text.toString().indexOf('\n') >= 0 && open && pasted(text.toString()) || super.commitText(text, at);
            }
        };
    }

    private boolean pasted(String text) {
        clearComposingText();
        boolean took = Host.tell(Host.TELL_PASTED, text) != 0;
        app.screen.soon();
        return took;
    }

    void begin(byte[] utf8, int from, int to, int kind) {
        hideMenu();
        mirroring = true;
        boolean other = kind != this.kind;
        if (other) become(kind);
        String text = Host.text(utf8);
        if (!text.contentEquals(getText())) setText(text);
        setSelection(chars(utf8, from), chars(utf8, to));
        mirroring = false;
        if (!open) setEnabled(true);
        open = true;
        requestFocus();
        keyboard().showSoftInput(this, 0);
    }

    /** Tells the keyboard what it writes in. In a secret one it may learn nothing and suggest nothing. */
    private void become(int kind) {
        this.kind = kind;
        boolean secret = (kind & SECRET) != 0;
        // One field's text must not reach the keyboard as another kind's.
        setText("");
        int action = many() ? EditorInfo.IME_FLAG_NO_ENTER_ACTION : (kind & SEARCH) != 0 ? EditorInfo.IME_ACTION_SEARCH
                : (kind & SENDS) != 0 ? EditorInfo.IME_ACTION_GO : EditorInfo.IME_ACTION_DONE;
        setImeOptions(EditorInfo.IME_FLAG_NO_FULLSCREEN | EditorInfo.IME_FLAG_NO_EXTRACT_UI | action
                | (secret ? EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING : 0));
        int type = InputType.TYPE_CLASS_TEXT;
        if ((kind & NUMBER) != 0) type = InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_DECIMAL | InputType.TYPE_NUMBER_FLAG_SIGNED;
        else if ((kind & PHONE) != 0) type = InputType.TYPE_CLASS_PHONE;
        else if ((kind & EMAIL) != 0) type |= InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS;
        else if ((kind & LINK) != 0) type |= InputType.TYPE_TEXT_VARIATION_URI;
        else if (secret) type |= InputType.TYPE_TEXT_VARIATION_PASSWORD | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS;
        else type |= InputType.TYPE_TEXT_FLAG_CAP_SENTENCES | InputType.TYPE_TEXT_FLAG_AUTO_CORRECT | (many() ? InputType.TYPE_TEXT_FLAG_MULTI_LINE : 0);
        setInputType(type);
        // This view is a point wide, and nobody sees where it breaks lines.
        setHorizontallyScrolling(true);
    }

    void end() {
        hideMenu();
        if (!open) return;
        open = false;
        setText(""); // What was written is not left here for anyone.
        keyboard().hideSoftInputFromWindow(getWindowToken(), 0);
        clearFocus();
        setEnabled(false);
        app.screen.requestFocus();
    }

    /** Shows the system's own menu at a point of the screen, or hides it when that is negative. */
    void menu(double x, double y) {
        if (x < 0 || !open) {
            hideMenu();
            return;
        }
        float s = app.scale();
        at.set((int) ((x - 10) * s), (int) ((y - 20) * s), (int) ((x + 10) * s), (int) ((y + 20) * s));
        if (menu != null) {
            menu.invalidateContentRect();
            return;
        }
        menu = app.screen.startActionMode(new ActionMode.Callback2() {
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
                if (app.getSystemService(ClipboardManager.class).hasPrimaryClip()) items.add(0, android.R.id.paste, 2, android.R.string.paste);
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

    private InputMethodManager keyboard() { return app.getSystemService(InputMethodManager.class); }

    /** How many letters the first bytes of a text are. */
    private int chars(byte[] utf8, int bytes) {
        int n = Math.min(Math.max(bytes, 0), utf8.length);
        return Math.min(Host.text(Arrays.copyOf(utf8, n)).length(), length());
    }

    private void report() {
        if (mirroring || !open) return;
        String all = getText().toString();
        int from = Math.max(getSelectionStart(), 0), to = Math.max(getSelectionEnd(), 0);
        Host.edited(Host.utf8(all), Host.utf8(all.substring(0, from)).length, Host.utf8(all.substring(0, to)).length, Host.now());
        app.screen.soon();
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
