// Checks that both versions build the same dungeons: opens the web game in a browser, builds real floors there and compares every room.
//   node dual/host/same.js [how many] [which part]   (needs g++ and Playwright)
const { chromium } = require("playwright"), { execFileSync } = require("child_process"), http = require("http"), fs = require("fs"), os = require("os"), path = require("path");
(async () => {
  const root = path.resolve(__dirname, "../.."), many = +process.argv[2] || 40, bin = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "same-")), "same");
  execFileSync("g++", ["-std=gnu++11", "-O2", path.join(__dirname, "same.cpp"), path.join(__dirname, "../core/dungeon.cpp"), "-o", bin]);
  const part = +process.argv[3] || 0, seeds = part ? [] : [1, 2, 7, 4294967295, 2147483648]; for (let i = part * 1e5; seeds.length < many; i++) seeds.push(Math.imul(i + 11, 2654435761) >>> 0);
  const web = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".html") ? "text/html" : "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0, "127.0.0.1");
  await new Promise(r => web.once("listening", r));
  const b = await chromium.launch(), page = await b.newPage(), at = "http://127.0.0.1:" + web.address().port;
  await page.route("**", r => r.request().url().startsWith(at) ? r.continue() : r.abort());   // nothing here needs the internet
  await page.goto(at + "/"); await page.waitForFunction(() => typeof buildFloor === "function" && typeof world !== "undefined" && !!world);
  const web_ = []; for (const [i, seed] of seeds.entries()) web_.push(await page.evaluate(([seed, tier]) => {   // each one at the next difficulty, 1 to 9
    theme = DUNGEONS.ruins; dest = "ruins"; run = { seed, n: 1 }; tierOn = tier; lobby = null; const T = MOBS, l = rooms = plan(); cur = l[0]; lair = new THREE.Group(); const edges = l.map(r => r.edges.map(e => e.join()).join(";") + (r.edges.length ? ";" : ""));
    const kinds = ["jelly", "bigjelly", "shambler", "goblin", "bomb", "nest"], real = ren.compile; ren.compile = () => {}; const doors = l.map(r => r.doors.map(n => n ? n.i : -1)); const seen = [];
    // what stands in a room before the parts this version does not have yet are added
    const lay = ROOMS_.lay; ROOMS_.lay = (r, add) => { seen[r.i] = r.big.map(q => q[0].toFixed(1) + "," + q[1].toFixed(1) + ";").join("") + "|" + r.crates.map(c => c.x + "," + c.z + ";").join("") + "|" + ((r.waves || [])[0] || "") + "/" + ((r.waves || [])[1] || "") + "|" + r.foes.filter(f => f.kind).map(f => [kinds.indexOf(f.kind), +!!f.champ, f.m.position.x, f.m.position.z, f.hp, f.cd.toFixed(3), f.m.rotation.y.toFixed(3), f.t.toFixed(3), f.side].join() + ";").join(""); return lay(r, add); };
    try { for (const f of new Set(l.map(r => r.floor))) buildFloor(f); } finally { ROOMS_.lay = lay; ren.compile = real; }
    const out = seed + l.map((r, i) => "|" + [r.type, r.x, r.y, r.floor, r.deep, r.type === "chest" ? r.grade : 0, "" + +!!r.secret + (r.hide ? r.hide.d : -1)].join() + "|" + doors[i].join() + "," + (r.stairs ? [r.stairs.to, r.stairs.dir, r.stairs.s, r.stairs.room.i].join() : "") + "|" + [...r.cells].join("") + "|" + r.mouth.join() + "|" + edges[i] + "|" + seen[i]).join("");
    run = null; return out;
  }, [seed, 1 + i % 9]));
  await b.close(); web.close();
  const ours = execFileSync(bin, seeds.map(String), { maxBuffer: 1e9 }).toString().trim().split("\n"); let bad = 0, rooms = 0;
  // the last digit of a printed number may round the other way
  const alike = (a, b) => { if (a === b) return true; const x = a.split(/[,;|/]/), y = b.split(/[,;|/]/); return x.length === y.length && x.every((v, i) => v === y[i] || v.includes(".") && Math.abs(v - y[i]) < .0021); };
  ours.forEach((o, i) => { rooms += (o.split("|").length - 1) / 9; if (alike(o, web_[i])) return; if (!bad++) { let k = 0; while (o[k] === web_[i][k]) k++; console.log("seed", seeds[i], "\nhere", o.slice(Math.max(0, k - 80), k + 60), "\nweb ", web_[i].slice(Math.max(0, k - 80), k + 60)); } });
  console.log(bad ? `FAIL  ${bad} of ${ours.length} dungeons differ` : `ok    ${ours.length} dungeons, ${rooms} rooms: the same as the web game`); process.exit(bad ? 1 : 0);
})();
