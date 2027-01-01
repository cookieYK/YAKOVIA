// Makes the website in web/dist from the game files. Run: node web/build.js
// The game itself is not changed: this adds the page's icon, a loading screen, web.js and sw.js around it.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const root = path.join(__dirname, ".."), dist = path.join(__dirname, "dist");
// Saved games belong to this address, so changing it would make players lose them.
const SITE = "https://cookieyk.github.io/YAKOVIA/";

fs.rmSync(dist, { recursive: true, force: true });
for (const name of ["music", "lib"]) fs.cpSync(path.join(root, name), path.join(dist, name), { recursive: true });
for (const name of ["web.js", "icon-180.png", "icon-512.png", "preview.jpg"]) fs.copyFileSync(path.join(__dirname, name), path.join(dist, name));
fs.cpSync(path.join(__dirname, "players"), path.join(dist, "players"), { recursive: true }); // pictures for the player pages (server/src/players.js)
fs.writeFileSync(path.join(dist, ".nojekyll"), "");

const manifest = fs.readFileSync(path.join(root, "android", "AndroidManifest.xml"), "utf8");
const version = /android:versionName="([\d.]+)"/.exec(manifest)[1];
const about = "A voxel dungeon crawler with big bosses, a wide world and friends. Play it right here.";

fs.writeFileSync(path.join(dist, "app.webmanifest"), JSON.stringify({
  id: "./", name: "Yakovia", short_name: "Yakovia", description: about, start_url: "./", scope: "./",
  display: "fullscreen", display_override: ["fullscreen", "standalone"], background_color: "#2a1b52", theme_color: "#14111d",
  categories: ["games"], icons: [
    { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
}, null, 1));

const head = `<meta name="description" content="${about}">
<link rel="canonical" href="${SITE}"><link rel="icon" href="icon-180.png"><link rel="apple-touch-icon" href="icon-180.png"><link rel="manifest" href="app.webmanifest">
<meta name="theme-color" content="#14111d"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Yakovia"><meta name="format-detection" content="telephone=no">
<meta property="og:title" content="Yakovia"><meta property="og:description" content="${about}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE}"><meta property="og:image" content="${SITE}preview.jpg"><meta name="twitter:card" content="summary_large_image">
`;
const splash = `<div id="wload" role="status"><b>Yakovia</b><span>Loading</span></div>
<style>#wload{position:fixed;inset:0;z-index:99;display:grid;place-content:center;justify-items:center;gap:10px;background:#2a1b52;color:#fff4dc;font:800 15px Kanit,system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;transition:opacity .4s}#wload b{font:italic 800 min(17vw,92px)/1 Kanit,system-ui,sans-serif;letter-spacing:0;text-shadow:4px 5px 0 #ffc857}#wload.done{opacity:0;pointer-events:none}</style>
`;
// Each replacement must find its place, so a change to the game cannot quietly break the website.
let page = fs.readFileSync(path.join(root, "index.html"), "utf8");
const swap = (from, to) => {
  if (page.split(from).length !== 2) throw new Error("index.html should have exactly one: " + from);
  page = page.replace(from, () => to);
};
swap("</head><body>", head + "</head><body>\n" + splash);
swap("<html>", '<html lang="en">');
swap("\n</body></html>", `\n<script src="web.js"></script>\n</body></html>`);
fs.writeFileSync(path.join(dist, "index.html"), page);
const stamp = path.join(dist, "web.js");
fs.writeFileSync(stamp, fs.readFileSync(stamp, "utf8").replace("__VERSION__", version));

// Every file with a fingerprint of what is in it. sw.js keeps the whole set on the device.
const files = {};
(function walk(dir) {
  for (const e of fs.readdirSync(path.join(dist, dir), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const name = path.posix.join(dir, e.name);
    if (e.isDirectory()) { if (name !== "players") walk(name); }
    else if (!/^\.|LICENSE|preview/.test(e.name)) files[name] = crypto.createHash("sha256").update(fs.readFileSync(path.join(dist, name))).digest("hex").slice(0, 20);
  }
})("");
const short = t => t.length < 160 ? t : t.slice(0, 160).replace(/(?:,|\s)[^,]*$/, "") + " and more";
// what a notification about this version says (see sw.js). Not one of the kept files: it is always looked up fresh
const news = /const NOTES=\[\s*(\["[^]*?"\]),?\s*(?:\[|\])/.exec(page), first = news && JSON.parse(news[1].replace(/,\s*\]$/, "]"));
if (!first) throw new Error("the newest patch notes were not found");
fs.writeFileSync(path.join(dist, "news.json"), JSON.stringify({ version, news: short(first[1].split(". ")[0]) }));
fs.writeFileSync(path.join(dist, "sw.js"), fs.readFileSync(path.join(__dirname, "sw.js"), "utf8").replace("__VERSION__", version).replace("{/*FILES*/}", JSON.stringify(files, null, 1)));
console.log(`Yakovia ${version}: ${Object.keys(files).length} files in web/dist`);
