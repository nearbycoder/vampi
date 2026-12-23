package dev.vampi.app;

import android.graphics.Rect;
import android.os.Bundle;
import android.view.MotionEvent;
import android.view.View;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityNodeProvider;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * What a screen reader such as TalkBack finds on the screen: the texts, buttons and fields the core named, as nodes of {@link Screen}.
 *
 * <p>Android 9 and 10 only have the calls that later ones deprecate.
 */
@SuppressWarnings("deprecation")
final class Reader extends AccessibilityNodeProvider {
    private static final class Mark {
        final int id;
        final String key, role, name, value;
        final boolean off;
        final float x, y, w, h;

        Mark(int id, JSONObject o) throws JSONException {
            this.id = id;
            key = o.getString("key");
            role = o.getString("role");
            name = o.optString("name");
            value = o.optString("value");
            off = o.optBoolean("off");
            JSONArray at = o.getJSONArray("at");
            x = (float) at.getDouble(0);
            y = (float) at.getDouble(1);
            w = (float) at.getDouble(2);
            h = (float) at.getDouble(3);
        }

        boolean acts() { return !off && (role.equals("button") || role.equals("field")); }
    }

    private final Screen screen;
    private final Map<String, Integer> ids = new HashMap<>();
    private List<Mark> marks = new ArrayList<>();
    private int next = 1, focused = View.NO_ID, under = View.NO_ID;

    Reader(Screen screen) { this.screen = screen; }

    void names(String json) {
        List<Mark> now = new ArrayList<>();
        try {
            JSONArray all = new JSONArray(json);
            for (int i = 0; i < all.length(); i++) {
                JSONObject o = all.getJSONObject(i);
                String key = o.getString("key");
                Integer id = ids.get(key);
                if (id == null) ids.put(key, id = next++);
                now.add(new Mark(id, o));
            }
        } catch (JSONException e) {
            return;
        }
        marks = now;
        if (ids.size() > 20_000) ids.keySet().removeIf(key -> marks.stream().noneMatch(m -> m.key.equals(key)));
        AccessibilityEvent e = event(AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED);
        e.setContentChangeTypes(AccessibilityEvent.CONTENT_CHANGE_TYPE_SUBTREE);
        send(e, View.NO_ID);
    }

    private Mark find(int id) {
        for (Mark m : marks) if (m.id == id) return m;
        return null;
    }

    @Override
    public AccessibilityNodeInfo createAccessibilityNodeInfo(int id) {
        if (id == View.NO_ID) {
            AccessibilityNodeInfo all = AccessibilityNodeInfo.obtain(screen);
            screen.onInitializeAccessibilityNodeInfo(all);
            for (Mark m : marks) all.addChild(screen, m.id);
            all.setScrollable(true);
            all.addAction(AccessibilityNodeInfo.AccessibilityAction.ACTION_SCROLL_FORWARD);
            all.addAction(AccessibilityNodeInfo.AccessibilityAction.ACTION_SCROLL_BACKWARD);
            return all;
        }
        Mark m = find(id);
        if (m == null) return null;
        AccessibilityNodeInfo n = AccessibilityNodeInfo.obtain(screen, id);
        n.setParent(screen);
        n.setPackageName(screen.getContext().getPackageName());
        n.setClassName(m.role.equals("button") ? "android.widget.Button" : m.role.equals("field") ? "android.widget.EditText"
                : m.role.equals("image") ? "android.widget.ImageView" : "android.widget.TextView");
        if (m.role.equals("field")) {
            n.setEditable(true);
            n.setText(m.value.isEmpty() ? m.name : m.value);
            n.setHintText(m.name);
            n.setShowingHintText(m.value.isEmpty());
        } else if (m.role.equals("text")) {
            n.setText(m.name);
        } else {
            n.setContentDescription(m.name);
        }
        int[] at = new int[2];
        screen.getLocationOnScreen(at);
        float s = screen.scaled();
        Rect r = new Rect(Math.round(m.x * s), Math.round(m.y * s), Math.round((m.x + m.w) * s), Math.round((m.y + m.h) * s));
        r.intersect(0, 0, screen.getWidth(), screen.getHeight());
        r.offset(at[0], at[1]);
        n.setBoundsInScreen(r);
        n.setVisibleToUser(true);
        n.setImportantForAccessibility(true);
        n.setEnabled(!m.off);
        n.setClickable(m.acts());
        n.setFocusable(m.acts());
        if (m.acts()) n.addAction(AccessibilityNodeInfo.AccessibilityAction.ACTION_CLICK);
        n.setAccessibilityFocused(focused == id);
        n.addAction(focused == id ? AccessibilityNodeInfo.AccessibilityAction.ACTION_CLEAR_ACCESSIBILITY_FOCUS
                : AccessibilityNodeInfo.AccessibilityAction.ACTION_ACCESSIBILITY_FOCUS);
        return n;
    }

    @Override
    public List<AccessibilityNodeInfo> findAccessibilityNodeInfosByText(String text, int id) {
        List<AccessibilityNodeInfo> out = new ArrayList<>();
        String wanted = text.toLowerCase(java.util.Locale.ROOT);
        for (Mark m : marks) if ((m.name + " " + m.value).toLowerCase(java.util.Locale.ROOT).contains(wanted)) out.add(createAccessibilityNodeInfo(m.id));
        return out;
    }

    @Override
    public boolean performAction(int id, int action, Bundle with) {
        if (action == AccessibilityNodeInfo.ACTION_SCROLL_FORWARD || action == AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD) {
            return Host.tell(Host.TELL_TURN, action == AccessibilityNodeInfo.ACTION_SCROLL_FORWARD ? "down" : "up") != 0;
        }
        if (id == View.NO_ID) return screen.performAccessibilityAction(action, with);
        Mark m = find(id);
        if (m == null) return false;
        switch (action) {
            case AccessibilityNodeInfo.ACTION_CLICK:
                if (!m.acts()) return false;
                send(event(AccessibilityEvent.TYPE_VIEW_CLICKED), id);
                return Host.tell(Host.TELL_PRESS, m.key) != 0;
            case AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS:
                if (focused == id) return false;
                focused = id;
                send(event(AccessibilityEvent.TYPE_VIEW_ACCESSIBILITY_FOCUSED), id);
                return true;
            case AccessibilityNodeInfo.ACTION_CLEAR_ACCESSIBILITY_FOCUS:
                if (focused != id) return false;
                focused = View.NO_ID;
                send(event(AccessibilityEvent.TYPE_VIEW_ACCESSIBILITY_FOCUS_CLEARED), id);
                return true;
            default: return false;
        }
    }

    /** A finger moves over the screen to hear what is there. */
    boolean explore(MotionEvent e) {
        float s = screen.scaled(), x = e.getX() / s, y = e.getY() / s;
        int hit = View.NO_ID;
        if (e.getActionMasked() != MotionEvent.ACTION_HOVER_EXIT) {
            for (Mark m : marks) if (x >= m.x && x < m.x + m.w && y >= m.y && y < m.y + m.h) hit = m.id;
        }
        if (hit == under) return true;
        int was = under;
        under = hit;
        if (hit != View.NO_ID) send(event(AccessibilityEvent.TYPE_VIEW_HOVER_ENTER), hit);
        if (was != View.NO_ID) send(event(AccessibilityEvent.TYPE_VIEW_HOVER_EXIT), was);
        return true;
    }

    private static AccessibilityEvent event(int type) { return AccessibilityEvent.obtain(type); }

    private void send(AccessibilityEvent e, int id) {
        if (screen.getParent() == null) return;
        e.setPackageName(screen.getContext().getPackageName());
        e.setClassName("android.view.View");
        Mark m = find(id);
        if (m != null) e.getText().add(m.name);
        if (id == View.NO_ID) e.setSource(screen);
        else e.setSource(screen, id);
        screen.getParent().requestSendAccessibilityEvent(screen, e);
    }
}
