package com.cookieyk.yakovia;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.PendingIntent;
import android.app.ProgressDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.os.Build;
import android.util.Log;
import android.widget.Toast;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Offers the player a newer version when one is published on GitHub. */
class Updater {
    private static final String REPO = "cookieYK/YAKOVIA";
    private static final String TAG = "YakoviaUpdate";
    private static final int FLAG_MUTABLE = 1 << 25; // PendingIntent.FLAG_MUTABLE, Android 12+

    private final Activity activity;
    private volatile boolean cancelled;

    Updater(Activity activity) {
        this.activity = activity;
    }

    /** Checks in the background. Stays quiet when offline or already up to date. */
    void check() {
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    final Release release = Release.latest(REPO);
                    if (release == null || !Release.isNewer(release.version, installed().versionName)) return;
                    onScreen(new Runnable() {
                        @Override
                        public void run() {
                            offer(release);
                        }
                    });
                } catch (Exception e) {
                    Log.i(TAG, "Update check skipped", e);
                }
            }
        }).start();
    }

    private void offer(final Release release) {
        new AlertDialog.Builder(activity)
                .setTitle(R.string.update_title)
                .setMessage(activity.getString(R.string.update_message, release.version))
                .setPositiveButton(R.string.update_now, new DialogInterface.OnClickListener() {
                    @Override
                    public void onClick(DialogInterface d, int which) {
                        download(release);
                    }
                })
                .setNegativeButton(R.string.update_later, null)
                .show();
    }

    private void download(final Release release) {
        cancelled = false;
        final ProgressDialog bar = new ProgressDialog(activity);
        bar.setProgressStyle(ProgressDialog.STYLE_HORIZONTAL);
        bar.setMessage(activity.getString(R.string.update_downloading));
        bar.setCanceledOnTouchOutside(false);
        bar.setOnCancelListener(new DialogInterface.OnCancelListener() {
            @Override
            public void onCancel(DialogInterface d) {
                cancelled = true;
            }
        });
        bar.setButton(DialogInterface.BUTTON_NEGATIVE, activity.getString(android.R.string.cancel),
                new DialogInterface.OnClickListener() {
                    @Override
                    public void onClick(DialogInterface d, int which) {
                        d.cancel();
                    }
                });
        bar.show();
        new Thread(new Runnable() {
            @Override
            public void run() {
                File apk = new File(activity.getCacheDir(), "update.apk");
                int problem = 0;
                try {
                    boolean done = release.download(apk, new Release.Progress() {
                        @Override
                        public boolean update(int percent) {
                            bar.setProgress(percent);
                            return !cancelled;
                        }
                    });
                    if (done && !cancelled) {
                        if (isUpdate(apk)) install(apk);
                        else problem = R.string.update_not_newer;
                    }
                } catch (Exception e) {
                    Log.w(TAG, "Update failed", e);
                    problem = R.string.update_failed;
                } finally {
                    apk.delete();
                }
                final int message = problem;
                onScreen(new Runnable() {
                    @Override
                    public void run() {
                        bar.dismiss();
                        if (message != 0) Toast.makeText(activity, message, Toast.LENGTH_LONG).show();
                    }
                });
            }
        }).start();
    }

    /** Guards against a release whose attached APK is an old build. */
    private boolean isUpdate(File apk) throws PackageManager.NameNotFoundException {
        PackageInfo info = activity.getPackageManager().getPackageArchiveInfo(apk.getPath(), 0);
        return info != null && info.packageName.equals(activity.getPackageName())
                && info.versionCode > installed().versionCode;
    }

    /** Hands the APK to Android, which asks the player and checks the signing key. */
    private void install(File apk) throws IOException {
        PackageInstaller installer = activity.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams params =
                new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(activity.getPackageName());
        int id = installer.createSession(params);
        try (PackageInstaller.Session session = installer.openSession(id)) {
            try (InputStream in = new FileInputStream(apk);
                 OutputStream out = session.openWrite("yakovia", 0, apk.length())) {
                byte[] buffer = new byte[32768];
                for (int n; (n = in.read(buffer)) > 0; ) out.write(buffer, 0, n);
                session.fsync(out);
            }
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? FLAG_MUTABLE : 0);
            session.commit(PendingIntent.getBroadcast(activity, id,
                    new Intent(activity, InstallReceiver.class), flags).getIntentSender());
        } catch (IOException | RuntimeException e) {
            installer.abandonSession(id);
            throw e;
        }
    }

    private PackageInfo installed() throws PackageManager.NameNotFoundException {
        return activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0);
    }

    private void onScreen(final Runnable action) {
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (!activity.isFinishing() && !activity.isDestroyed()) action.run();
            }
        });
    }
}
