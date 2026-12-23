// The version comes from android/AndroidManifest.xml, by way of copy-game.js.
module.exports = {
  extraMetadata: { version: require("./game/version.json") },
  appId: "com.cookieyk.yakovia",
  files: ["main.js", "preload.js", "game/**"],
  electronLanguages: ["en-US"],
  win: { target: "nsis", icon: "icon.png" },
  nsis: { oneClick: true, artifactName: "Yakovia-Setup.${ext}" },
  publish: { provider: "github", owner: "cookieYK", repo: "YAKOVIA" },
};
