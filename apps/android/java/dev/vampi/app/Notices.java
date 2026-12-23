package dev.vampi.app;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

/** What an agent says while the app is not in front. */
final class Notices {
    private static final String CHANNEL = "vampi";
    private static int last;
    private static boolean missed;

    private Notices() {}

    static void show(VampiActivity app, String title, String text) {
        if (!allowed(app)) {
            missed = true;
            return;
        }
        NotificationManager all = app.getSystemService(NotificationManager.class);
        all.createNotificationChannel(new NotificationChannel(CHANNEL, app.getString(R.string.notices), NotificationManager.IMPORTANCE_DEFAULT));
        Intent open = new Intent(app, VampiActivity.class).setAction(Intent.ACTION_MAIN).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        all.notify(++last % 8, new Notification.Builder(app, CHANNEL)
                .setSmallIcon(R.drawable.notice)
                .setContentTitle(title.isEmpty() ? app.getString(R.string.app) : title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(app, 0, open, PendingIntent.FLAG_IMMUTABLE))
                .build());
    }

    /** The app is in front: nothing there is news any more. Asks for the permission once something was missed for want of it. */
    static void seen(VampiActivity app) {
        app.getSystemService(NotificationManager.class).cancelAll();
        if (!missed || Build.VERSION.SDK_INT < 33 || allowed(app)) return;
        missed = false;
        app.requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, 1);
    }

    private static boolean allowed(VampiActivity app) {
        return Build.VERSION.SDK_INT < 33 || app.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
    }
}
