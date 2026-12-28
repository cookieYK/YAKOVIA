package com.cookieyk.yakovia;

import android.Manifest;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.Display;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;

/** Runs the web game full screen. All files come from inside the APK. */
public class MainActivity extends Activity {
    // Never contacted: requests to it are answered from the APK's assets.
    // Changing it would make players lose their saves, which belong to this address.
    private static final String HOST = "yakovia.invalid";

    private WebView web;
    private int limit; // frames a second chosen in Settings, 0 for none
    private Updater updater;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        screenSpeed();
        web.setBackgroundColor(getResources().getColor(R.color.background));
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true); // saved games
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setTextZoom(100);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String path = r.getUrl().getPath();
                if (HOST.equals(r.getUrl().getHost()) && path != null) {
                    String name = path.equals("/") ? "index.html" : path.substring(1);
                    try {
                        return new WebResourceResponse(mime(name), "utf-8", getAssets().open(name));
                    } catch (IOException e) {
                        // Falls through to "not found".
                    }
                }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                        new ByteArrayInputStream(new byte[0]));
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                updater.pageReady();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return !HOST.equals(Uri.parse(url).getHost());
            }
        });
        updater = new Updater(this, web);
        web.addJavascriptInterface(new Bridge(), "YakoviaApp");
        setContentView(web);
        web.requestFocus();
        web.loadUrl("https://" + HOST + "/");
        if (state == null) updater.check();
    }

    /**
     * Many phones show 60 pictures a second unless an app asks for more. Picks the screen's fastest speed, or with a
     * limit the slowest one that still shows every picture evenly. The resolution stays as it is.
     */
    private void screenSpeed() {
        askView();
        Display display = getWindowManager().getDefaultDisplay();
        Display.Mode now = display.getMode(), best = null;
        for (Display.Mode mode : display.getSupportedModes()) {
            if (mode.getPhysicalWidth() != now.getPhysicalWidth() || mode.getPhysicalHeight() != now.getPhysicalHeight()) continue;
            if (best == null || better(mode.getRefreshRate(), best.getRefreshRate(), limit)) best = mode;
        }
        if (best == null) return;
        WindowManager.LayoutParams window = getWindow().getAttributes();
        window.preferredDisplayModeId = best.getModeId();
        getWindow().setAttributes(window);
    }

    /** From Android 15 on, the screen follows what each view asks for. Called by name: older phones don't have it. */
    private void askView() {
        if (Build.VERSION.SDK_INT < 35) return;
        try {
            View.class.getMethod("setRequestedFrameRate", float.class).invoke(web, limit > 0 ? (float) limit : -4f); // -4: high
        } catch (ReflectiveOperationException | RuntimeException e) {
            // The window's own request still counts.
        }
    }

    static boolean better(float speed, float than, int limit) {
        if (limit <= 0) return speed > than;
        boolean a = even(speed, limit), b = even(than, limit);
        return a != b ? a : a ? speed < than : speed > than;
    }

    private static boolean even(float speed, int limit) {
        int times = Math.round(speed / limit);
        return times > 0 && Math.abs(speed / limit - times) < .03f * times;
    }

    /** What the game can ask of the app, as window.YakoviaApp. */
    private class Bridge {
        @JavascriptInterface
        public String version() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (PackageManager.NameNotFoundException e) {
                return "?";
            }
        }

        /** The frame limit chosen in Settings, or 0 for none. */
        @JavascriptInterface
        public void frames(final int wanted) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    limit = wanted;
                    screenSpeed();
                }
            });
        }

        /** How many pictures a second the screen shows right now. */
        @JavascriptInterface
        public float screenHz() {
            return getWindowManager().getDefaultDisplay().getMode().getRefreshRate();
        }

        /** The most it can show at this resolution. */
        @JavascriptInterface
        public float fastestHz() {
            Display display = getWindowManager().getDefaultDisplay();
            Display.Mode now = display.getMode();
            float most = now.getRefreshRate();
            for (Display.Mode mode : display.getSupportedModes()) {
                if (mode.getPhysicalWidth() == now.getPhysicalWidth() && mode.getPhysicalHeight() == now.getPhysicalHeight())
                    most = Math.max(most, mode.getRefreshRate());
            }
            return most;
        }

        /** Whether battery saver is on: it holds many phones at 60. */
        @JavascriptInterface
        public boolean saving() {
            PowerManager power = (PowerManager) getSystemService(POWER_SERVICE);
            return power != null && power.isPowerSaveMode();
        }

        @JavascriptInterface
        public void startUpdate() {
            updater.download();
        }

        @JavascriptInterface
        public void cancelUpdate() {
            updater.cancel();
        }

        /** Photo mode: puts a picture in the phone's gallery. Answers "" when it worked, or what went wrong. */
        @JavascriptInterface
        public String savePicture(String data, String name) {
            if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE)
                    != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[] {Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1);
                return "Allow Yakovia to save pictures, then tap Save again.";
            }
            ContentResolver resolver = getContentResolver();
            ContentValues about = new ContentValues();
            about.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            about.put(MediaStore.MediaColumns.MIME_TYPE, "image/jpeg");
            if (Build.VERSION.SDK_INT >= 29) {
                about.put("relative_path", "Pictures/Yakovia");
                about.put("is_pending", 1);
            }
            Uri uri = null;
            try {
                byte[] picture = Base64.decode(data, Base64.DEFAULT);
                uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, about);
                try (OutputStream out = resolver.openOutputStream(uri)) {
                    out.write(picture);
                }
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues ready = new ContentValues();
                    ready.put("is_pending", 0);
                    resolver.update(uri, ready, null, null);
                }
                return "";
            } catch (IOException | RuntimeException e) {
                if (uri != null) resolver.delete(uri, null, null);
                return "It could not be saved.";
            }
        }

        @JavascriptInterface
        public void exit() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    finishAndRemoveTask();
                }
            });
        }
    }

    private static String mime(String name) {
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".js")) return "text/javascript";
        if (name.endsWith(".css")) return "text/css";
        if (name.endsWith(".woff2")) return "font/woff2";
        if (name.endsWith(".mp3")) return "audio/mpeg";
        return "application/octet-stream";
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) {
            web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        screenSpeed(); // the phone may have changed its mind meanwhile
    }

    @Override
    public void onBackPressed() {
        moveTaskToBack(true); // keeps the current run instead of closing the game
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
