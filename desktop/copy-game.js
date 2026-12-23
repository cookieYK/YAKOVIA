// Copies the game, and its version number, from the main folder into this one.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), game = path.join(__dirname, "game");
fs.rmSync(game, { recursive: true, force: true });
for (const name of ["index.html", "music", "lib"]) {
  fs.cpSync(path.join(root, name), path.join(game, name), { recursive: true });
}
const manifest = fs.readFileSync(path.join(root, "android", "AndroidManifest.xml"), "utf8");
const version = /android:versionName="([\d.]+)"/.exec(manifest)[1];
fs.writeFileSync(path.join(game, "version.json"), JSON.stringify(version));
