// The version comes from android/AndroidManifest.xml, by way of copy-game.js.
module.exports = {
  extraMetadata: { version: require("./game/version.json") },
  appId: "com.cookieyk.yakovia",
  files: ["main.js", "pace.js", "preload.js", "game/**"],
  electronLanguages: ["en-US"],
  win: { target: "nsis", icon: "icon.png" },
  nsis: { oneClick: true, artifactName: "Yakovia-Setup.${ext}" },
  linux: { target: "AppImage", icon: "icon.png", category: "Game", syncDesktopName: true, artifactName: "Yakovia.${ext}" },
  // the newer runtime opens without FUSE 2, which many Linux systems no longer have
  toolsets: { appimage: "1.0.3" },
  publish: { provider: "github", owner: "cookieYK", repo: "YAKOVIA" },
};
