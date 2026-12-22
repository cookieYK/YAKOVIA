package com.cookieyk.yakovia;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.PendingIntent;
import android.content.ActivityNotFoundException;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.util.Log;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import android.widget.Toast;

import org.json.JSONObject;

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
    private final WebView web;
    private volatile Release release;
    private volatile boolean cancelled;
    private boolean pageReady, offered;

    Updater(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;
    }

    /** Checks in the background. Stays quiet when offline or already up to date. */
    void check() {
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    Release latest = Release.latest(REPO);
                    if (latest == null || !Release.isNewer(latest.version, installed().versionName)) return;
                    release = latest;
                    onScreen(new Runnable() {
                        @Override
                        public void run() {
                            offer();
                        }
                    });
                } catch (Exception e) {
                    Log.i(TAG, "Update check skipped", e);
                }
            }
        }).start();
    }

    /** Call on the UI thread once the game page has loaded. */
    void pageReady() {
        pageReady = true;
        offer();
    }

    private void offer() {
        if (!pageReady || release == null || offered) return;
        offered = true;
        web.evaluateJavascript(script("offer", release.version), new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String shown) {
                if (!"true".equals(shown) && !activity.isFinishing()) offerPlainly();
            }
        });
    }

    /** Used if the game page is broken, so players can still get the version that fixes it. */
    private void offerPlainly() {
        new AlertDialog.Builder(activity)
                .setTitle(R.string.update_title)
                .setMessage(activity.getString(R.string.update_message, release.version))
                .setPositiveButton(R.string.update_now, new DialogInterface.OnClickListener() {
                    @Override
                    public void onClick(DialogInterface d, int which) {
                        try {
                            activity.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(release.apkUrl)));
                        } catch (ActivityNotFoundException e) {
                            Toast.makeText(activity, R.string.update_failed, Toast.LENGTH_LONG).show();
                        }
                    }
                })
                .setNegativeButton(R.string.update_later, null)
                .show();
    }

    void cancel() {
        cancelled = true;
    }

    /** Downloads the offered release and opens Android's install prompt. */
    void download() {
        final Release wanted = release;
        if (wanted == null) return;
        cancelled = false;
        new Thread(new Runnable() {
            @Override
            public void run() {
                File apk = new File(activity.getCacheDir(), "update.apk");
                int problem = 0;
                try {
                    boolean done = wanted.download(apk, new Release.Progress() {
                        private int shown = -1;

                        @Override
                        public boolean update(int percent) {
                            if (percent != shown) tell("progress", String.valueOf(shown = percent));
                            return !cancelled;
                        }
                    });
                    if (!done || cancelled) return;
                    if (isUpdate(apk)) install(apk);
                    else problem = R.string.update_not_newer;
                } catch (Exception e) {
                    Log.w(TAG, "Update failed", e);
                    problem = R.string.update_failed;
                } finally {
                    apk.delete();
                }
                if (cancelled) return;
                if (problem == 0) tell("done", "");
                else tell("failed", activity.getString(problem));
            }
        }).start();
    }

    private void tell(final String what, final String value) {
        onScreen(new Runnable() {
            @Override
            public void run() {
                web.evaluateJavascript(script(what, value), null);
            }
        });
    }

    private static String script(String what, String value) {
        return "window.appUpdate?appUpdate(" + JSONObject.quote(what) + "," + JSONObject.quote(value) + "):false";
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
