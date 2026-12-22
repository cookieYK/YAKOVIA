package com.cookieyk.yakovia;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** The newest published GitHub release that has an APK attached. */
class Release {
    interface Progress {
        /** Returns false to stop the download. */
        boolean update(int percent);
    }

    final String version;
    final String apkUrl;
    final long size;

    private Release(String version, String apkUrl, long size) {
        this.version = version;
        this.apkUrl = apkUrl;
        this.size = size;
    }

    /** Returns null if nothing is published yet or the release has no APK. */
    static Release latest(String repo) throws IOException, JSONException {
        HttpURLConnection c = open("https://api.github.com/repos/" + repo + "/releases/latest");
        try {
            if (c.getResponseCode() == 404) return null;
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            copy(c, out, 0, null);
            return parse(out.toString("UTF-8"));
        } finally {
            c.disconnect();
        }
    }

    static Release parse(String json) throws JSONException {
        JSONObject release = new JSONObject(json);
        JSONArray assets = release.getJSONArray("assets");
        for (int i = 0; i < assets.length(); i++) {
            JSONObject a = assets.getJSONObject(i);
            if (a.getString("name").endsWith(".apk")) {
                return new Release(release.getString("tag_name").replaceFirst("^[vV]", ""),
                        a.getString("browser_download_url"), a.getLong("size"));
            }
        }
        return null;
    }

    /** Compares versions number by number, so 0.10.0 is newer than 0.9.0. */
    static boolean isNewer(String candidate, String current) {
        String[] a = candidate.split("[^0-9]+"), b = current.split("[^0-9]+");
        for (int i = 0; i < Math.max(a.length, b.length); i++) {
            int diff = number(a, i) - number(b, i);
            if (diff != 0) return diff > 0;
        }
        return false;
    }

    private static int number(String[] parts, int i) {
        try {
            return i < parts.length ? Integer.parseInt(parts[i]) : 0;
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    /** Returns false if the player cancelled. */
    boolean download(File target, Progress progress) throws IOException {
        HttpURLConnection c = open(apkUrl);
        try (OutputStream out = new FileOutputStream(target)) {
            if (!copy(c, out, size, progress)) return false;
        } finally {
            c.disconnect();
        }
        if (target.length() != size) throw new IOException("Incomplete download");
        return true;
    }

    private static HttpURLConnection open(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(15000);
        c.setRequestProperty("User-Agent", "Yakovia");
        return c;
    }

    private static boolean copy(HttpURLConnection c, OutputStream out, long size, Progress p)
            throws IOException {
        if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
        try (InputStream in = c.getInputStream()) {
            byte[] buffer = new byte[32768];
            long done = 0;
            for (int n; (n = in.read(buffer)) > 0; ) {
                out.write(buffer, 0, n);
                done += n;
                if (p != null && !p.update((int) (done * 100 / Math.max(1, size)))) return false;
            }
        }
        return true;
    }
}
