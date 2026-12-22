#!/usr/bin/env bash
# Builds yakovia.apk (in the main folder) from the game files. Needs a JDK plus these Ubuntu packages:
#   aapt apksigner zipalign dalvik-exchange libandroid-23-java
# Signing: yakovia.keystore and its password in keystore.pass, both in this folder and never
# committed. Keep them: players can only update to builds signed with the same key.
set -euo pipefail
cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
if [ ! -f yakovia.keystore ]; then
    if [ "${1:-}" != --new-key ]; then
        echo "yakovia.keystore is missing. Put it here, or pass --new-key to make a new one." >&2
        exit 1
    fi
    (umask 077; openssl rand -hex 16 > keystore.pass)
    keytool -genkeypair -keystore yakovia.keystore -storepass:file keystore.pass \
        -alias yakovia -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Yakovia"
fi
rm -rf build && mkdir -p build/gen build/classes build/assets
cp -r ../index.html ../music ../lib build/assets/
aapt package -f -m -0 arsc -0 mp3 -0 woff2 -M AndroidManifest.xml -S res -A build/assets \
    -I "$JAR" -J build/gen -F build/app.apk
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d build/classes \
    $(find src build/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=build/classes.dex build/classes
(cd build && aapt add app.apk classes.dex)
zipalign -f 4 build/app.apk build/aligned.apk
apksigner sign --ks yakovia.keystore --ks-pass file:keystore.pass \
    --v4-signing-enabled false --out ../yakovia.apk build/aligned.apk
