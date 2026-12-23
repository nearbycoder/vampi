package dev.vampi.app;

import android.app.AlertDialog;
import android.app.DatePickerDialog;
import android.app.TimePickerDialog;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.text.format.DateFormat;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.SeekBar;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.time.temporal.IsoFields;
import java.time.temporal.TemporalAdjusters;
import java.util.Locale;
import java.util.function.Consumer;
import java.util.function.IntConsumer;

/** The system's pickers for fields that are not typed in. Values are those a browser has for the same field. */
final class Pickers {
    private Pickers() {}

    static void open(VampiActivity app, String sort, String value) {
        app.screen.post(() -> {
            switch (sort) {
                case "date": day(app, value, d -> picked(d.toString())); break;
                case "month": day(app, value + "-01", d -> picked(d.toString().substring(0, 7))); break;
                case "week": day(app, dayOf(value), d -> picked(String.format(Locale.ROOT, "%04d-W%02d",
                        d.get(IsoFields.WEEK_BASED_YEAR), d.get(IsoFields.WEEK_OF_WEEK_BASED_YEAR)))); break;
                case "time": time(app, value, t -> picked(t.toString().substring(0, 5))); break;
                case "datetime-local":
                    int at = value.indexOf('T');
                    day(app, at > 0 ? value.substring(0, at) : value, d ->
                            time(app, at > 0 ? value.substring(at + 1) : "", t -> picked(d + "T" + t.toString().substring(0, 5))));
                    break;
                case "color": color(app, value); break;
                case "range": range(app, value); break;
                default: // Nothing takes a file yet.
            }
        });
    }

    private static void picked(String value) { Host.tell(Host.TELL_PICKED, value); }

    private static void day(VampiActivity app, String value, Consumer<LocalDate> then) {
        LocalDate from;
        try {
            from = LocalDate.parse(value);
        } catch (DateTimeParseException e) {
            from = LocalDate.now();
        }
        new DatePickerDialog(app, (view, y, m, d) -> then.accept(LocalDate.of(y, m + 1, d)), from.getYear(), from.getMonthValue() - 1, from.getDayOfMonth()).show();
    }

    private static String dayOf(String week) {
        try {
            LocalDate any = LocalDate.of(Integer.parseInt(week.substring(0, 4)), 1, 4);
            return any.with(IsoFields.WEEK_OF_WEEK_BASED_YEAR, Integer.parseInt(week.substring(6))).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).toString();
        } catch (RuntimeException e) {
            return "";
        }
    }

    private static void time(VampiActivity app, String value, Consumer<LocalTime> then) {
        LocalTime from;
        try {
            from = LocalTime.parse(value);
        } catch (DateTimeParseException e) {
            from = LocalTime.now();
        }
        new TimePickerDialog(app, (view, h, m) -> then.accept(LocalTime.of(h, m)), from.getHour(), from.getMinute(), DateFormat.is24HourFormat(app)).show();
    }

    private static void color(VampiActivity app, String value) {
        float[] hsv = {0, 0, 0};
        try {
            Color.colorToHSV(Color.parseColor(value), hsv);
        } catch (IllegalArgumentException e) {
            // Begin with black, as a browser does.
        }
        int pad = Math.round(24 * app.getResources().getDisplayMetrics().density);
        LinearLayout box = new LinearLayout(app);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(pad, pad, pad, 0);
        GradientDrawable now = new GradientDrawable();
        now.setCornerRadius(pad / 3f);
        now.setColor(Color.HSVToColor(hsv));
        View shown = new View(app);
        shown.setBackground(now);
        box.addView(shown, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, pad * 3));
        int[] names = {R.string.hue, R.string.saturation, R.string.brightness};
        float[] most = {360, 1, 1};
        for (int i = 0; i < 3; i++) {
            int part = i;
            SeekBar bar = bar(app, 1000, Math.round(hsv[i] / most[i] * 1000), v -> {
                hsv[part] = v / 1000f * most[part];
                now.setColor(Color.HSVToColor(hsv));
            });
            bar.setContentDescription(app.getString(names[i]));
            bar.setPadding(pad / 2, pad, pad / 2, 0);
            box.addView(bar);
        }
        new AlertDialog.Builder(app).setView(box)
                .setPositiveButton(android.R.string.ok, (d, which) -> picked(String.format(Locale.ROOT, "#%06x", Color.HSVToColor(hsv) & 0xffffff)))
                .setNegativeButton(android.R.string.cancel, null).show();
    }

    private static void range(VampiActivity app, String value) {
        int from = 50;
        try {
            from = Math.round(Float.parseFloat(value));
        } catch (NumberFormatException e) {
            // The middle, as a browser does.
        }
        int[] now = {from};
        int pad = Math.round(24 * app.getResources().getDisplayMetrics().density);
        SeekBar bar = bar(app, 100, from, v -> now[0] = v);
        bar.setPadding(pad, pad, pad, 0);
        new AlertDialog.Builder(app).setView(bar)
                .setPositiveButton(android.R.string.ok, (d, which) -> picked(String.valueOf(now[0])))
                .setNegativeButton(android.R.string.cancel, null).show();
    }

    private static SeekBar bar(VampiActivity app, int most, int from, IntConsumer moved) {
        SeekBar bar = new SeekBar(app);
        bar.setMax(most);
        bar.setProgress(from);
        bar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar b, int value, boolean byPerson) { moved.accept(value); }

            @Override
            public void onStartTrackingTouch(SeekBar b) {}

            @Override
            public void onStopTrackingTouch(SeekBar b) {}
        });
        return bar;
    }
}
