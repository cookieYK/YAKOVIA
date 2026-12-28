// Draws what the player pages on the web need, from the game's own models: one picture with every piece of gear, and server/src/art.js with the names, the small icons and the brick wall.
// Run after adding gear, a dungeon or a stone: NODE_PATH=<folder with playwright> node tools/playerart.js
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), CELL = 72;
const types = { html: "text/html", js: "text/javascript", css: "text/css", woff2: "font/woff2", webp: "image/webp" };
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 640, height: 360 } });
  await p.route("**/*", r => { const u = new URL(r.request().url()); if (u.host !== "game.invalid") return r.abort(); const f = u.pathname.slice(1) || "index.html"; r.fulfill({ path: path.join(root, f), contentType: types[f.split(".").pop()] }).catch(() => {}); });
  await p.goto("https://game.invalid/");
  await p.waitForTimeout(800);
  const got = await p.evaluate(async CELL => {
    // the same little picture with one shape per colour instead of one per square
    const thin = svg => { const by = {}; for (const m of svg.matchAll(/x="(\d+)" y="(\d+)"[^>]*fill="(#\w+)"/g)) (by[m[3]] = by[m[3]] || []).push(`M${m[1]} ${m[2]}h1.02v1.02h-1.02z`); return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">` + Object.entries(by).map(([c, d]) => `<path fill="${c}" d="${d.join("")}"/>`).join("") + "</svg>"; };
    const icons = itemIcons(), ids = [...gearIds(), ...Object.keys(PETS).map(k => "pet:" + k)].filter(k => icons[k]), across = 10, c = document.createElement("canvas"), g = c.getContext("2d"), gear = {};
    c.width = across * CELL; c.height = Math.ceil(ids.length / across) * CELL;
    for (let i = 0; i < ids.length; i++) {
      const im = new Image(); im.src = icons[ids[i]]; await im.decode();
      g.drawImage(im, i % across * CELL, Math.floor(i / across) * CELL, CELL, CELL);
      const [kind, set, slot] = ids[i].split(":");
      gear[ids[i]] = [i, kind === "pet" ? PETS[set].name : nameOf(ids[i]), ...(kind === "gear" ? [statOf(slot, set)] : kind === "weapon" ? [skillsFor(ids[i]) + " weapon" + (levelFor(ids[i]) > 1 ? ", level " + levelFor(ids[i]) + " to use" : "")] : [])]; // where it is on the sheet, its name, what it does
    }
    return { sheet: c.toDataURL("image/webp", .9), art: {
      across, cell: CELL, rows: c.height / CELL, gear, cap: CAP,
      skills: [["Strength", "melee"], ["Range", "range"], ["Magic", "magic"], ["Woodcutting", "wood"], ["Mining", "mine"], ["Crafting", "craft"], ["Fishing", "fish"], ["Alchemy", "alch"]].map(([n, k]) => [k, n, thin(artOf(n))]),
      dungeons: Object.keys(DUNGEONS).filter(open_).map(k => [k, DUNGEONS[k].name, thin(JOBS.draw(k))]),
      stones: Object.fromEntries(Object.entries(SOUL.STONES).map(([k, s]) => [k, [s.name, "#" + s.c[k === "nether" || k === "obsid" || k === "drake" || k === "cinder" || k === "infin" ? 2 : 0].toString(16).padStart(6, "0")]])),
      titles: Object.fromEntries(Object.keys(TITLES.T).map(k => [k, [TITLES.name(k), TITLES.hue(k)]])),
    }, rude: RUDE.source };
  }, CELL);
  await b.close();
  fs.writeFileSync(path.join(root, "web/players/gear.webp"), Buffer.from(got.sheet.split(",")[1], "base64"));
  const css = fs.readFileSync(path.join(root, "lib/brick.css"), "utf8"), wall = css.slice(css.indexOf(":root{"), css.indexOf("\n", css.indexOf(":root{")));
  fs.writeFileSync(path.join(root, "server/src/art.js"), `// made by tools/playerart.js from the game itself: change it there, not here\nexport const WALL = ${JSON.stringify(wall)};\nexport const ART = ${JSON.stringify(got.art)};\n// names the game itself hides\nexport const RUDE = new RegExp(${JSON.stringify(got.rude)}, "i");\n`);
  console.log(Object.keys(got.art.gear).length + " pieces, " + got.art.dungeons.length + " dungeons, picture " + Math.round(fs.statSync(path.join(root, "web/players/gear.webp")).size / 1024) + " KB");
})();
