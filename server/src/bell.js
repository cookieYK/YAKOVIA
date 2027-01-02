// Tells people who asked for it that a new version of the game is out: a notification on their phone or computer. Website and Home Screen only.
//   GET  /bell                      {key}: what a browser needs to let this server send to it
//   POST /bell {at, on}             at: the address the browser's own notification service gave out. on: start or stop
//   POST /bell {at, test: true}   sends one right now, to that address only, so people can see that it works
// All that is kept is that address, never who it belongs to. Nothing is sent in the message: the game looks up the news itself (web/sw.js).
// The object looks at the website now and then, so nobody has to tell it that a version came out. Lives inside Names, in a copy of its own named "bell"
const SITE = "https://cookieyk.github.io/YAKOVIA/", LOOK = 10 * 60 * 1000, AT_ONCE = 40, TRIES = 4, ASKS_PER_MINUTE = 20, MOST = 20000;
// only the services browsers really use, so nobody can make this server knock anywhere else
const SERVICE = /^(web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
const b64 = v => btoa(String.fromCharCode(...new Uint8Array(v))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), text = v => b64(new TextEncoder().encode(JSON.stringify(v)));
const good = at => { if (typeof at !== "string" || at.length > 1000) return false; try { const u = new URL(at); return u.protocol === "https:" && !u.port && !u.username && !u.password && SERVICE.test(u.hostname); } catch { return false; } };
const newer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };

export class Bell {
  constructor(names) { this.names = names; this.store = names.ctx.storage; this.sql = names.sql; this.asked = new Map(); this.signed = new Map(); this.ready = false; }
  open() { if (this.ready) return; this.ready = true; this.sql.exec("CREATE TABLE IF NOT EXISTS bells (at TEXT PRIMARY KEY, told TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0)"); }
  forgetMinute() { this.asked.clear(); }

  // made here the first time, and the private half never leaves
  async keys() {
    if (this.pair) return this.pair;
    let k = await this.store.get("bellkeys");
    if (!k) {
      const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
      k = { hidden: await crypto.subtle.exportKey("jwk", p.privateKey), open: b64(await crypto.subtle.exportKey("raw", p.publicKey)) };
      // two asking at once: whoever was first counts
      const first = await this.store.get("bellkeys");
      if (first) k = first; else await this.store.put("bellkeys", k);
    }
    return this.pair = { open: k.open, sign: await crypto.subtle.importKey("jwk", k.hidden, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]) };
  }
  async key() { return { key: (await this.keys()).open }; }

  // null: asked too often. undefined: makes no sense
  async set({ at, on, test }, from) {
    if (!this.names.allow(this.asked, from, ASKS_PER_MINUTE)) return null;
    if (!good(at) || (typeof on !== "boolean" && test !== true)) return undefined;
    this.open();
    if (test === true) { if (!this.sql.exec("SELECT at FROM bells WHERE at = ?", at).toArray().length) return { sent: false }; const code = await this.ring(at); return { sent: code >= 200 && code < 300 }; }
    if (!on) { this.sql.exec("DELETE FROM bells WHERE at = ?", at); return { on: false }; }
    if (this.sql.exec("SELECT COUNT(*) AS n FROM bells").one().n >= MOST) return { on: false, full: true };
    const v = await this.store.get("bellver") || await this.latest() || "";
    if (v) await this.store.put("bellver", v);
    this.sql.exec("INSERT INTO bells (at, told) VALUES (?1, ?2) ON CONFLICT (at) DO NOTHING", at, v);
    if (await this.store.getAlarm() === null) await this.store.setAlarm(Date.now() + LOOK);
    return { on: true };
  }

  async latest() {
    try { const a = await fetch(SITE + "sw.js?" + Math.floor(Date.now() / 6e4), { cf: { cacheTtl: 0 } }); return a.ok ? /Yakovia (\d+(?:\.\d+)+)/.exec((await a.text()).slice(0, 200))?.[1] || "" : ""; } catch { return ""; }
  }

  // every ten minutes: is there something new, and who still has to hear it. A few at a time
  async tick() {
    this.open();
    let v = await this.store.get("bellver") || "";
    const now = await this.latest();
    if (now && (!v || newer(now, v))) { if (!v) this.sql.exec("UPDATE bells SET told = ?", now); v = now; await this.store.put("bellver", v); this.sql.exec("UPDATE bells SET tries = 0"); }
    const some = this.sql.exec("SELECT at, tries FROM bells WHERE told <> ? AND tries < ? ORDER BY tries LIMIT ?", v, TRIES, AT_ONCE).toArray();
    await Promise.all(some.map(async ({ at }) => {
      const code = await this.ring(at);
      if (code === 404 || code === 410) this.sql.exec("DELETE FROM bells WHERE at = ?", at); // turned off, or the app is gone
      else if (code >= 200 && code < 300) this.sql.exec("UPDATE bells SET told = ?, tries = 0 WHERE at = ?", v, at);
      else this.sql.exec("UPDATE bells SET tries = tries + 1 WHERE at = ?", at);
    }));
    const left = this.sql.exec("SELECT COUNT(*) AS n, COALESCE(SUM(told <> ? AND tries = 0), 0) AS soon FROM bells", v).one();
    if (left.n) await this.store.setAlarm(Date.now() + (left.soon ? 3000 : LOOK)); // nobody left: it sleeps until someone asks again
  }

  async ring(at) {
    const to = new URL(at).origin, t = Math.floor(Date.now() / 1000);
    let pass = this.signed.get(to);
    if (!pass || pass.until < t + 600) {
      const k = await this.keys(), head = text({ typ: "JWT", alg: "ES256" }) + "." + text({ aud: to, exp: t + 12 * 3600, sub: SITE });
      pass = { until: t + 12 * 3600, say: "vapid t=" + head + "." + b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k.sign, new TextEncoder().encode(head))) + ", k=" + k.open };
      this.signed.set(to, pass);
    }
    try { return (await fetch(at, { method: "POST", redirect: "manual", headers: { Authorization: pass.say, TTL: "259200", Urgency: "normal", Topic: "update", "Content-Length": "0" } })).status; } catch { return 0; }
  }
}
