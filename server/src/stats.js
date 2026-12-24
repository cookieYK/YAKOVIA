// Counts for the private stats page. Nothing here says who a player is: each copy of the game makes up a random number for itself,
// used only to tell how many different players there are, and forgotten after 90 days except to know who is new
import { DurableObject } from "cloudflare:workers";
import { page } from "./page.js";

// what the game may count, and the most of each it can claim in one message
const EVENTS = { open: 5, run: 10, crew: 10, clear: 10, death: 10, kills: 400, crates: 400, bosses: 10, fish: 40, tree: 40, rock: 40, chest: 20 };
const WHO = /^[a-f0-9]{32}$/, VERSION = /^\d{1,2}\.\d{1,2}\.\d{1,2}$/, APPS = ["android", "windows", "linux", "web"];
const HOUR = 3600000, KEEP_HOURS = 24 * 90, ON_NOW = 5 * 60000, SESSION = 60 * 24 * HOUR, COOKIE = "yakovia_stats";

const hex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, "0")).join("");
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha = async v => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)));
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return d === 0; };
async function stretch(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256));
}

const PRIVATE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff" };
const answer = (body, status = 200, more = {}) => Response.json(body, { status, headers: { ...PRIVATE, ...more } });

// everything under /stats
export async function stats(request, env, path) {
  const all = env.STATS.getByName("all"), from = request.headers.get("CF-Connecting-IP") || "";
  if (path === "/stats") {
    const nonce = random().slice(0, 24);
    return new Response(page(nonce), { headers: { ...PRIVATE, "Content-Type": "text/html; charset=utf-8", "X-Frame-Options": "DENY", "Content-Security-Policy": `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'` } });
  }
  const cookie = (request.headers.get("Cookie") || "").match(new RegExp("(?:^|; )" + COOKIE + "=([a-f0-9]{64})(?:;|$)")), pass = cookie ? cookie[1] : "";
  const set = (v, age) => ({ "Set-Cookie": `${COOKIE}=${v}; Path=/stats; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict` });
  if (path === "/stats/data" && request.method === "GET") {
    const data = await all.read(pass, Number(new URL(request.url).searchParams.get("tz")) || 0);
    return data ? answer(data) : answer({ error: "sign in" }, 401);
  }
  if (request.method !== "POST") return answer({ error: "not found" }, 404);
  if (path === "/stats/out") { await all.signOut(pass); return answer({ ok: true }, 200, set("", 0)); }
  const text = await request.text();
  let m = null;
  if (text.length < 1000) try { m = JSON.parse(text); } catch {}
  if (!m || typeof m.password !== "string") return answer({ error: "bad request" }, 400);
  const got = path === "/stats/in" ? await all.signIn(m.password, from) : path === "/stats/setup" ? await all.setUp(String(m.token || ""), m.password, env.STATS_SETUP || "", from) : null;
  if (!got) return answer({ error: "not found" }, 404);
  return got.session ? answer({ ok: true }, 200, set(got.session, SESSION / 1000)) : answer({ error: got.error }, got.error === "slow" ? 429 : 403);
}

export class Stats extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    for (const t of ["counts (hr INTEGER, what TEXT, n INTEGER NOT NULL, PRIMARY KEY (hr, what)) WITHOUT ROWID", "seen (hr INTEGER, who TEXT, app TEXT, version TEXT, PRIMARY KEY (hr, who)) WITHOUT ROWID", "first (who TEXT PRIMARY KEY, hr INTEGER) WITHOUT ROWID", "rooms (name TEXT PRIMARY KEY, n INTEGER, at INTEGER) WITHOUT ROWID", "sessions (id TEXT PRIMARY KEY, until INTEGER) WITHOUT ROWID"]) this.sql.exec("CREATE TABLE IF NOT EXISTS " + t);
    this.on = new Map(); // who has been heard from in the last few minutes
    this.asked = new Map();
    this.from = 0;
    this.tidied = 0;
  }

  // true if this address has asked too often in the last minute. Addresses are only held in memory
  often(what, from, most) {
    const now = Date.now(), k = what + from;
    if (now - this.from > 60000) { this.from = now; this.asked.clear(); }
    this.asked.set(k, (this.asked.get(k) || 0) + 1);
    return this.asked.get(k) > most;
  }

  // one message from a game: {who, app, v, n: {run: 1, kills: 12}}. Sent every couple of minutes, with nothing in n if nothing happened
  count(m, from) {
    if (this.often("c", from, 30)) return null;
    if (!m || !WHO.test(m.who)) return false;
    const now = Date.now(), hr = Math.floor(now / HOUR), app = APPS.includes(m.app) ? m.app : "web", v = VERSION.test(m.v) ? m.v : "";
    this.on.set(m.who, now);
    this.sql.exec("INSERT INTO seen VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING", hr, m.who, app, v);
    this.sql.exec("INSERT INTO first VALUES (?, ?) ON CONFLICT DO NOTHING", m.who, hr);
    if (m.n && typeof m.n === "object") for (const k in EVENTS) {
      const n = Object.hasOwn(m.n, k) ? m.n[k] : 0;
      if (Number.isInteger(n) && n > 0) this.sql.exec("INSERT INTO counts VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET n = n + excluded.n", hr, k, Math.min(n, EVENTS[k]));
    }
    if (now - this.tidied > HOUR) {
      this.tidied = now;
      this.sql.exec("DELETE FROM seen WHERE hr < ?", hr - KEEP_HOURS);
      this.sql.exec("DELETE FROM sessions WHERE until < ?", now);
      this.sql.exec("DELETE FROM rooms WHERE at < ?", now - 24 * HOUR);
    }
    return true;
  }

  // a room telling how many are in it
  room(name, n) {
    if (n > 0) this.sql.exec("INSERT INTO rooms VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET n = excluded.n, at = excluded.at", name, n, Date.now());
    else this.sql.exec("DELETE FROM rooms WHERE name = ?", name);
  }

  async start() {
    const id = random();
    this.sql.exec("INSERT INTO sessions VALUES (?, ?)", await sha(id), Date.now() + SESSION);
    return { session: id };
  }

  // the link that sets the password works once: as soon as there is a password it is dead
  async setUp(token, password, want, from) {
    if (this.often("l", from, 8)) return { error: "slow" };
    if (await this.ctx.storage.get("lock")) return { error: "used" };
    if (want.length < 20 || !same(token, want)) return { error: "link" };
    if (password.length < 8 || password.length > 200) return { error: "short" };
    const salt = random(), hash = await stretch(password, salt);
    if (await this.ctx.storage.get("lock")) return { error: "used" };
    await this.ctx.storage.put("lock", { salt, hash });
    return this.start();
  }

  async signIn(password, from) {
    if (this.often("l", from, 8)) return { error: "slow" };
    const lock = await this.ctx.storage.get("lock");
    if (!lock) return { error: "unset" };
    if (password.length > 200 || !same(await stretch(password, lock.salt), lock.hash)) return { error: "wrong" };
    return this.start();
  }

  async signOut(id) { if (id) this.sql.exec("DELETE FROM sessions WHERE id = ?", await sha(id)); }

  // everything the page shows, or null if not signed in. tz: minutes ahead of UTC, so that a day is a day where you are
  async read(id, tz) {
    if (!id || !this.sql.exec("SELECT 1 FROM sessions WHERE id = ? AND until > ?", await sha(id), Date.now()).toArray().length) return null;
    const now = Date.now(), ahead = Math.max(-14, Math.min(14, Math.round(tz / 60))), day = Math.floor((now / HOUR + ahead) / 24), since = (day - 29) * 24 - ahead;
    for (const [w, at] of this.on) if (now - at > ON_NOW) this.on.delete(w);
    const rows = (q, ...a) => this.sql.exec(q, ...a).toArray(), D = `(hr + ${ahead}) / 24`, days = Array.from({ length: 30 }, (_, i) => ({ day: day - 29 + i, players: 0, fresh: 0, n: {} })), at = d => days[d - day + 29];
    for (const r of rows(`SELECT ${D} AS d, COUNT(DISTINCT who) AS n FROM seen WHERE hr >= ? GROUP BY d`, since)) if (at(r.d)) at(r.d).players = r.n;
    for (const r of rows(`SELECT ${D} AS d, COUNT(*) AS n FROM first WHERE hr >= ? GROUP BY d`, since)) if (at(r.d)) at(r.d).fresh = r.n;
    for (const r of rows(`SELECT ${D} AS d, what, SUM(n) AS n FROM counts WHERE hr >= ? GROUP BY d, what`, since)) if (at(r.d)) at(r.d).n[r.what] = r.n;
    const hours = Array(24).fill(0);
    for (const r of rows(`SELECT (hr + ${ahead}) % 24 AS h, COUNT(*) AS n FROM seen WHERE hr >= ? GROUP BY h`, (day - 6) * 24 - ahead)) hours[r.h] = r.n;
    const rooms = rows("SELECT name, n FROM rooms WHERE at > ?", now - 24 * HOUR), sum = l => l.reduce((a, r) => a + r.n, 0), world = rooms.filter(r => r.name.startsWith("world-"));
    const total = {};
    for (const r of rows("SELECT what, SUM(n) AS n FROM counts GROUP BY what")) total[r.what] = r.n;
    const week = (day - 6) * 24 - ahead, share = k => rows(`SELECT ${k} AS k, COUNT(DISTINCT who) AS n FROM seen WHERE hr >= ? GROUP BY k ORDER BY n DESC LIMIT 6`, week);
    return { at: now, now: this.on.size, world: sum(world), friends: sum(rooms) - sum(world), rooms: rooms.length - world.length, days, hours, total, ever: rows("SELECT COUNT(*) AS n FROM first")[0].n, week: rows("SELECT COUNT(DISTINCT who) AS n FROM seen WHERE hr >= ?", week)[0].n, apps: share("app"), versions: share("version") };
  }
}
