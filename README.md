# YAKOVIA

A voxel dungeon crawler with a homestead. Pick a character, find and upgrade weapons,
and fight through random rooms and big bosses. Plays with touch, keyboard or controller.

- `index.html`: the whole game
- `music/`: the four music tracks
- `lib/`: the 3D library (three.js r128) and fonts, bundled so the game works offline
- `android/`: wraps the game as an Android app

**Install on Android:** download [`yakovia.apk`](https://github.com/cookieYK/YAKOVIA/raw/main/yakovia.apk)
on a phone running Android 7.0 or newer and open it.

**Build the APK:** run `android/build.sh`. The packages and signing key it needs are described at
the top of the script. Before each new version, raise `versionCode` and `versionName` in
`android/AndroidManifest.xml`.

**Publish an update:** when the app opens, it looks at this repository's latest release and offers
the update if the release is newer. To publish one:

1. Raise both `versionCode` and `versionName`, then build the APK with the same signing key.
2. Publish a release whose tag matches `versionName` (such as `v0.3.0`) with `yakovia.apk` attached.
   Drafts and pre-releases aren't offered to players.
