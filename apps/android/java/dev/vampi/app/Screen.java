package dev.vampi.app;

import android.annotation.SuppressLint;
import android.graphics.PixelFormat;
import android.os.Handler;
import android.os.Looper;
import android.view.Choreographer;
import android.view.HapticFeedbackConstants;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.SurfaceHolder;
import android.view.SurfaceView;
import android.view.ViewConfiguration;
import android.view.accessibility.AccessibilityManager;
import android.view.accessibility.AccessibilityNodeProvider;

/** What Blood draws into. It asks for a picture only when the core said there is something to do, so a still page costs nothing. */
@SuppressLint("ViewConstructor")
final class Screen extends SurfaceView implements SurfaceHolder.Callback2 {
    final Reader reader = new Reader(this);
    private final VampiActivity app;
    private final Handler later = new Handler(Looper.getMainLooper());
    private final Runnable turn = this::soon, hidden = () -> { queued = false; turn(Host.now()); };
    private final Choreographer.FrameCallback vsync = at -> { queued = false; turn(at / 1e6); };
    private final AccessibilityManager access;
    private final AccessibilityManager.AccessibilityStateChangeListener listens = on -> Host.tell(Host.TELL_READER, on ? "on" : "");
    private boolean queued, shown, ready, closed;
    /** Touches carry the time they happened, which may be after the time a picture is for. */
    private double latest;

    Screen(VampiActivity app) {
        super(app);
        this.app = app;
        getHolder().setFormat(PixelFormat.RGBX_8888);
        getHolder().addCallback(this);
        setFocusable(true);
        setFocusableInTouchMode(true);
        setDefaultFocusHighlightEnabled(false);
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_YES);
        access = app.getSystemService(AccessibilityManager.class);
        access.addAccessibilityStateChangeListener(listens);
        post(() -> { if (!closed && access.isEnabled()) listens.onAccessibilityStateChanged(true); });
    }

    void close() {
        closed = true;
        access.removeAccessibilityStateChangeListener(listens);
        later.removeCallbacksAndMessages(null);
        Choreographer.getInstance().removeFrameCallback(vsync);
    }

    // --- When there is something to do ---

    /** Asks for a turn with the next picture of the screen, or while nobody sees it as soon as the thread is free. */
    void soon() {
        if (queued || closed) return;
        queued = true;
        later.removeCallbacks(turn);
        if (shown && ready) Choreographer.getInstance().postFrameCallback(vsync);
        else later.post(hidden);
    }

    private void turn(double now) {
        if (closed) return;
        latest = Math.max(latest, now);
        double wait = Host.frame(latest, shown && ready);
        if (wait == 0) soon();
        // It counts from the picture's time, and the work on it has taken some of it.
        else if (wait > 0 && !queued) later.postDelayed(turn, (long) Math.ceil(Math.max(latest + wait - Host.now(), 0)));
    }

    void shown(boolean is) {
        shown = is;
        restart();
    }

    /** What was queued may wait for a picture of the screen that never comes. */
    private void restart() {
        Choreographer.getInstance().removeFrameCallback(vsync);
        later.removeCallbacks(hidden);
        queued = false;
        soon();
    }

    void knock() { performHapticFeedback(HapticFeedbackConstants.LONG_PRESS); }

    // --- The surface ---

    /** The size of a point changed. */
    void fit() { if (ready) surface(getHolder(), getWidth(), getHeight()); }

    private void surface(SurfaceHolder holder, int w, int h) {
        boolean was = ready;
        if (!was) app.pictures.forget();
        ready = Host.surface(holder.getSurface(), w, h, app.scale(), Host.now());
        app.size();
        if (ready != was) restart();
    }

    @Override
    public void surfaceCreated(SurfaceHolder holder) {}

    @Override
    public void surfaceChanged(SurfaceHolder holder, int format, int w, int h) { surface(holder, w, h); }

    @Override
    public void surfaceDestroyed(SurfaceHolder holder) {
        ready = false;
        Host.surface(null, 0, 0, 1, Host.now());
        restart();
    }

    /** The system waits for a picture before it shows the window, or while it turns the screen. */
    @Override
    public void surfaceRedrawNeeded(SurfaceHolder holder) { if (ready && shown) turn(Host.now()); }

    // --- Fingers, mice ---

    @SuppressLint("ClickableViewAccessibility") // A reader presses through Reader.
    @Override
    public boolean onTouchEvent(MotionEvent e) {
        float s = app.scale();
        double at = e.getEventTime();
        latest = Math.max(latest, at);
        int i = e.getActionIndex();
        boolean draw = false;
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                // A page moves at once, without waiting for the next picture to hand touches on.
                requestUnbufferedDispatch(e);
                draw = Host.touch(Host.DOWN, e.getPointerId(i), e.getX(i) / s, e.getY(i) / s, at);
                break;
            case MotionEvent.ACTION_POINTER_DOWN: draw = Host.touch(Host.DOWN, e.getPointerId(i), e.getX(i) / s, e.getY(i) / s, at); break;
            case MotionEvent.ACTION_UP: case MotionEvent.ACTION_POINTER_UP:
                draw = Host.touch(Host.UP, e.getPointerId(i), e.getX(i) / s, e.getY(i) / s, at);
                break;
            case MotionEvent.ACTION_MOVE:
                for (int p = 0; p < e.getPointerCount(); p++) draw |= Host.touch(Host.MOVE, e.getPointerId(p), e.getX(p) / s, e.getY(p) / s, at);
                break;
            case MotionEvent.ACTION_CANCEL: draw = Host.touch(Host.CANCEL, 0, 0, 0, at); break;
            default: return false;
        }
        if (!draw) return true;
        // On a still page a press is answered right away. While pictures come it takes the next, or it would wait for the one before.
        if (e.getActionMasked() != MotionEvent.ACTION_MOVE && !queued && shown && ready) turn(Host.now());
        else soon();
        return true;
    }

    @Override
    public boolean onGenericMotionEvent(MotionEvent e) {
        float s = app.scale();
        latest = Math.max(latest, e.getEventTime());
        if (!e.isFromSource(InputDevice.SOURCE_CLASS_POINTER)) return super.onGenericMotionEvent(e);
        if (e.getActionMasked() == MotionEvent.ACTION_SCROLL) {
            ViewConfiguration by = ViewConfiguration.get(app);
            float dx = e.getAxisValue(MotionEvent.AXIS_HSCROLL) * by.getScaledHorizontalScrollFactor() / s;
            float dy = -e.getAxisValue(MotionEvent.AXIS_VSCROLL) * by.getScaledVerticalScrollFactor() / s;
            boolean larger = (e.getMetaState() & (KeyEvent.META_CTRL_ON | KeyEvent.META_META_ON)) != 0;
            if (larger && Host.zoom(e.getX() / s, e.getY() / s, (float) Math.exp(e.getAxisValue(MotionEvent.AXIS_VSCROLL) * 0.2), e.getEventTime())) soon();
            else if (Host.wheel(e.getX() / s, e.getY() / s, dx, dy, e.getEventTime())) soon();
            return true;
        }
        return super.onGenericMotionEvent(e);
    }

    @Override
    public boolean onHoverEvent(MotionEvent e) {
        if (access.isTouchExplorationEnabled()) return reader.explore(e);
        float s = app.scale();
        latest = Math.max(latest, e.getEventTime());
        if (Host.hover(e.getX() / s, e.getY() / s, e.getActionMasked() != MotionEvent.ACTION_HOVER_EXIT, e.getEventTime())) soon();
        return true;
    }

    float scaled() { return app.scale(); }

    @Override
    public AccessibilityNodeProvider getAccessibilityNodeProvider() { return reader; }
}
