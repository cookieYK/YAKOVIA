// Draws lib/worldmap.webp: the wilds and both towns seen from straight above, taken from the game itself. The maps in the game show it.
// Run it again whenever the outdoors changes:  node tools/worldmap.js   (needs Playwright with its Chromium)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), OUT = process.argv[2] || path.join(ROOT, "lib", "worldmap.webp");
const TYPES = { html: "text/html", js: "text/javascript", css: "text/css", woff2: "font/woff2", webp: "image/webp" };
const SIDE = 400, DOTS = 6, TILE = 40; // the land is 400 steps wide; 6 dots to a step
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 700, height: 700 } });
  p.on("pageerror", e => console.log("PAGEERROR", e.message));
  await p.route("**/*", r => { const u = new URL(r.request().url()); if (u.host !== "yakovia.invalid") return r.abort(); const f = path.join(ROOT, u.pathname.slice(1) || "index.html"); fs.existsSync(f) ? r.fulfill({ path: f, contentType: TYPES[f.split(".").pop()] || "audio/mpeg" }) : r.abort(); });
  // taken in July, so there is no snow on it
  await p.addInitScript(() => { const D = Date, off = new D(new D().getFullYear(), 6, 1) - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } }; });
  await p.goto("https://yakovia.invalid/"); await p.waitForTimeout(500);
  await p.evaluate(({ SIDE, DOTS, TILE }) => {
    enterAs(0); if (fallen) endDrop(); trip = null; openLobby("wild", [0, 4]); ren.setAnimationLoop(null); WEATHER.hold({ h: 13, rain: 0, fog: 0, storm: 0 });
    for (const l of Object.values(lobby.lands)) { l.g.visible = true; for (const o of l.others.concat(l.staff)) o.m.visible = false; }
    for (const o of scene.children.concat(world.children)) if (o !== world && !o.isLight && !(o.userData.fixed && o.type === "Group") && o !== moon.target && !o.isGroup) o.visible = false;
    P.m.visible = false; if (pet) pet.m.visible = false; aimMark.visible = lockMark.visible = false; dome.m && (dome.m.visible = false);
    scene.background = new THREE.Color(0x2a2150); scene.fog.near = 900; scene.fog.far = 1000;
    for (const l of lobby.pool) l.intensity = 0; hemi.color.setHex(0xe6e6ff); hemi.groundColor.setHex(0x6a6078); hemi.intensity = .62; moon.color.setHex(0xffe9cc); moon.intensity = .56; LOOK.rimK.value = 0;
    seeOn.value = 0;
    const s = moon.shadow.camera; Object.assign(s, { left: -30, right: 30, top: 30, bottom: -30, near: .5, far: 140 }); s.updateProjectionMatrix(); moon.shadow.mapSize.set(4096, 4096); if (moon.shadow.map) { moon.shadow.map.dispose(); moon.shadow.map = null; }
    const px = TILE * DOTS * 2; ren.setPixelRatio(1); ren.setSize(px, px); 
    const c = window.PIC = document.createElement("canvas"); c.width = c.height = SIDE * DOTS; const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
    const eye = new THREE.OrthographicCamera(-TILE / 2, TILE / 2, TILE / 2, -TILE / 2, .1, 120); eye.up.set(0, 0, -1);
    window.TAKE = (i, j) => {
      const x = -SIDE / 2 + (i + .5) * TILE, z = -SIDE / 2 + (j + .5) * TILE, w = lobby.lands.wild.data, R = TILE / 2 + 5;
      for (const [k, q] of w.squares) { q.g.parent.remove(q.g); empty(q.live); empty(q.g); w.squares.delete(k); }
      for (let a = Math.floor((x - R + EDGE) / SQ); a <= Math.floor((x + R + EDGE) / SQ); a++) for (let e = Math.floor((z - R + EDGE) / SQ); e <= Math.floor((z + R + EDGE) / SQ); e++) if (a >= -2 && e >= -2 && a <= SQS + 1 && e <= SQS + 1) { const q = makeSquare(a, e); w.squares.set(a + "," + e, q); lobby.lands.wild.g.add(q.g); }
      for (const q of lobby.lands.wild.sites) q.g.visible = true;
      eye.position.set(x, 70, z); eye.lookAt(x, 0, z); moon.position.set(x - 14, 60, z - 11); moon.target.position.set(x, 0, z); moon.target.updateMatrixWorld();
      SHADE.aim(1); ren.render(scene, eye); SHADE.done(); g.drawImage(ren.domElement, i * TILE * DOTS, j * TILE * DOTS, TILE * DOTS, TILE * DOTS);
    };
  }, { SIDE, DOTS, TILE });
  const n = SIDE / TILE; for (let j = 0; j < n; j++) { for (let i = 0; i < n; i++) await p.evaluate(([i, j]) => TAKE(i, j), [i, j]); process.stdout.write("."); }
  const url = await p.evaluate(() => PIC.toDataURL("image/webp", .76)); fs.writeFileSync(OUT, Buffer.from(url.split(",")[1], "base64")); console.log(" " + (fs.statSync(OUT).size / 1024 | 0) + " KB"); await b.close();
})().catch(e => { console.log("STOP", e.message.slice(0, 900)); process.exit(1); });
