package dev.vampi.app;

import android.util.SparseArray;
import android.view.KeyEvent;

/** A keyboard that is plugged in. While a field is typed in, what edits text stays with {@link Field}. */
final class Keys {
    private static final int SHIFT = 1, FAR = 2, MOD = 4;

    /** Keys the core was told of and that are down, by what it was told: with another key the same one writes something else. */
    private static final SparseArray<String> down = new SparseArray<>();

    private Keys() {}

    /** Another window hears the keys from now on. */
    static void lost(VampiActivity app) {
        if (down.size() == 0) return;
        down.clear();
        if (Host.tell(Host.TELL_UP, "") != 0) app.screen.soon();
    }

    static boolean take(VampiActivity app, KeyEvent e) {
        int code = e.getKeyCode();
        if (e.getAction() == KeyEvent.ACTION_UP && down.get(code) != null) {
            String was = down.get(code);
            down.remove(code);
            if (Host.tell(Host.TELL_UP, was) != 0) app.screen.soon();
            return false;
        }
        if (e.getAction() != KeyEvent.ACTION_DOWN || KeyEvent.isModifierKey(code) || (e.getFlags() & KeyEvent.FLAG_SOFT_KEYBOARD) != 0) return false;
        String name = name(code);
        boolean mod = e.isCtrlPressed() || e.isMetaPressed();
        if (name == null) {
            int c = e.getUnicodeChar(e.getMetaState() & ~(KeyEvent.META_CTRL_MASK | KeyEvent.META_META_MASK));
            if (c <= ' ' || e.isSystem()) return false;
            name = new String(Character.toChars(Character.toLowerCase(c)));
        }
        if (app.field.isOpen()) {
            boolean ours = name.equals("escape") || name.equals("tab") || name.equals("enter")
                    || mod && name.length() == 1 && "acvxzy".indexOf(name.charAt(0)) < 0;
            if (!ours) return false;
        }
        boolean moves = name.length() > 1 && !name.equals("enter") && !name.equals("escape") && !name.equals("tab");
        int mods = (e.isShiftPressed() ? SHIFT : 0) | (e.isAltPressed() || mod && moves ? FAR : 0) | (mod && !moves ? MOD : 0);
        down.put(code, name);
        boolean took = Host.key(Host.utf8(name), mods, Host.now());
        app.screen.soon();
        return took;
    }

    private static String name(int code) {
        switch (code) {
            case KeyEvent.KEYCODE_ENTER: case KeyEvent.KEYCODE_NUMPAD_ENTER: case KeyEvent.KEYCODE_DPAD_CENTER: return "enter";
            case KeyEvent.KEYCODE_TAB: return "tab";
            case KeyEvent.KEYCODE_SPACE: return "space";
            case KeyEvent.KEYCODE_ESCAPE: return "escape";
            case KeyEvent.KEYCODE_DEL: return "backspace";
            case KeyEvent.KEYCODE_FORWARD_DEL: return "delete";
            case KeyEvent.KEYCODE_DPAD_UP: return "up";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "down";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "left";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "right";
            case KeyEvent.KEYCODE_MOVE_HOME: return "home";
            case KeyEvent.KEYCODE_MOVE_END: return "end";
            case KeyEvent.KEYCODE_PAGE_UP: return "pageup";
            case KeyEvent.KEYCODE_PAGE_DOWN: return "pagedown";
            default: return null;
        }
    }
}
