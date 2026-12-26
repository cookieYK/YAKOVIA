# YAKOVIA

A voxel dungeon crawler with a homestead. Pick a character, find and upgrade weapons,
and fight through random rooms and big bosses. Plays with touch, keyboard or controller.

- `index.html`: the whole game
- `music/`: the music tracks
- `lib/`: the 3D library (three.js r128) and fonts, bundled so the game works offline
- `android/`: wraps the game as an Android app
- `desktop/`: wraps the game as a Windows and Linux app
- `dual/`: a separate version for devices with two screens, starting with the Nintendo 3DS (an early test)
- `web/`: turns the game into a website, for iPhone, iPad, Mac and anything else with a browser

**Play in a browser:** open [cookieyk.github.io/YAKOVIA](https://cookieyk.github.io/YAKOVIA/). On an iPhone or iPad, tap Share,
then Add to Home Screen, and open it from the new icon to play full screen.

**Install on Android:** download [`yakovia.apk`](https://github.com/cookieYK/YAKOVIA/releases/latest/download/yakovia.apk)
on a phone running Android 7.0 or newer and open it.

**Install on Windows:** download
[`Yakovia-Setup.exe`](https://github.com/cookieYK/YAKOVIA/releases/latest/download/Yakovia-Setup.exe)
and open it. F11 switches full screen.

**Install on Linux:** download
[`Yakovia.AppImage`](https://github.com/cookieYK/YAKOVIA/releases/latest/download/Yakovia.AppImage),
allow it to run (right click, Properties, Permissions, or `chmod +x Yakovia.AppImage`) and open it.

**Install on a Steam Deck:** in Desktop Mode, download the Linux app above and keep it somewhere it can stay,
such as the Documents folder. Allow it to run as above, then right click it and choose Add to Steam. Go back to Gaming Mode and start it from
your library, under Non-Steam. The controls only work as a controller when the game is opened from Steam.
If they act like a mouse and keyboard, open the game's controller settings in Steam and pick a Gamepad layout.

**Run the desktop app from the code:** in `desktop/`, run `npm install`, then `npm start`.

**Build the website:** run `node web/build.js`, then put `web/dist` on any web server.

**Build the APK:** run `android/build.sh`. The packages and signing key it needs are described at
the top of the script. Before each new version, raise `versionCode` and `versionName` in
`android/AndroidManifest.xml`.

**Publish an update:** raise both `versionCode` and `versionName` in `android/AndroidManifest.xml`
and push to `main`. GitHub Actions builds the APK and the Windows and Linux apps, signs the APK with the
`SIGNING_KEY` secret, and publishes a release with all three. It then puts the website online with GitHub Pages.
When players open the game, it offers them the new version.

**Version numbers:** stay within 0.2.x for now. A small update goes up by 0.0.1; a larger one can
take a bigger step. `versionCode` always goes up by 1.
Add what changed to `NOTES` in `index.html`, which players see under Patch notes on the title screen.
