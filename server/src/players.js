// The public player pages, at /players: look anyone up, see who ranks highest and how players have grown.
// Everything here comes from the cards the game already sends (see Names in index.js). It never says where anyone is or whether they are playing.
//   GET /players, /players/<name>         the pages
//   GET /players/api/find?name=           one player: their card, places in the rankings, what they gained, and a line for each day
//   GET /players/api/top?by=&page=        a ranking, 25 at a time. Also by=gain:<xp|clears|kills>:<1|7|30>  who gained the most in that many days,
//                                         by=names  every name with its total level, for the search box, and by=world  everyone together and this week's milestones
import { page } from "./look.js";
import { ART, RUDE } from "./art.js";

const SITE = "https://cookieyk.github.io/YAKOVIA/";
const DAY = 864e5, KEEP_DAYS = 400, EACH = 25, FRESH = 60 * 1000, CAP = ART.cap, MOST = 9999999;
const SKILLS = ART.skills.map(s => s[0]), DEEDS = ["kills", "bosses", "champs", "chests", "jobs", "caught", "helped"], DUNGEONS = ART.dungeons.map(d => d[0]);
const OPEN = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=30", "X-Content-Type-Options": "nosniff" };
const answer = (body, status = 200) => Response.json(body, { status, headers: status === 200 ? OPEN : { ...OPEN, "Cache-Control": "no-store" } });
const need = l => 50 * l * (l - 1), today = () => Math.floor(Date.now() / DAY);
const hidden = name => RUDE.test(name.replace(/[\s._-]/g, "")); // the game shows these people as "Adventurer", so they have no page and no place in a ranking
const int = (v, most) => (Number.isFinite(v) && v > 0 ? Math.min(most, Math.floor(v)) : 0);

export async function players(request, env, path) {
  if (request.method !== "GET" && request.method !== "HEAD") return answer({ error: "get only" }, 405);
  const url = new URL(request.url), from = request.headers.get("CF-Connecting-IP") || "";
  if (path.startsWith("/players/api/")) {
    const names = env.NAMES.getByName("all");
    const got = path === "/players/api/find" ? await names.page((url.searchParams.get("name") || "").slice(0, 60), from)
      : path === "/players/api/top" ? await names.top(url.searchParams.get("by") || "total", int(+url.searchParams.get("page"), 1000), from) : undefined;
    return got === undefined ? answer({ error: "not found" }, 404) : got === null ? answer({ error: "slow down" }, 429) : answer(got);
  }
  if (!/^\/players(\/[^/]{0,120})?$/.test(path)) return answer({ error: "not found" }, 404);
  const nonce = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, "0")).join(""), site = env.SITE || SITE, at = new URL(site).origin;
  return new Response(page(nonce, site), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Robots-Tag": "noindex",
    "Content-Security-Policy": `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; connect-src 'self'; img-src ${at} data:; font-src ${at}; frame-src ${at}; form-action 'self'; base-uri 'none'; frame-ancestors 'none'` } });
}

// A card as a plain row of numbers: a level and the xp for each skill, dungeon clears, 7 deeds. The game that made it may be changed, so only sensible numbers pass
const XP = SKILLS.length, CLEARS = XP * 2, FIRST_DEED = CLEARS + 1;
function row(card) {
  const list = v => (Array.isArray(v) ? v : []), L = list(card.l), X = list(card.x), C = list(card.c), d = card.d && typeof card.d === "object" ? card.d : {};
  const levels = SKILLS.map((_, i) => Math.max(1, int(L[i], CAP)));
  return [...levels, ...levels.map((l, i) => (X[i] === undefined ? need(l) : int(X[i], MOST))), DUNGEONS.reduce((n, k) => n + clears(d, k), 0), ...DEEDS.map((_, i) => int(C[i], MOST))];
}
// rows kept from before a skill was added are shorter: that skill starts at level 1 with nothing in it
function grown(text) {
  const r = JSON.parse(text), had = (r.length - 1 - DEEDS.length) / 2, more = XP - had;
  return more > 0 ? [...r.slice(0, had), ...Array(more).fill(1), ...r.slice(had, had * 2), ...Array(more).fill(0), ...r.slice(had * 2)] : r;
}
const clears = (d, k) => (Object.hasOwn(d, k) && Array.isArray(d[k]) ? int(d[k][0], 99999) : 0);
const total = r => Math.floor((r[0] + r[1] + r[2]) / 1.2), allXp = r => r.slice(XP, CLEARS).reduce((a, v) => a + v, 0);
// what each ranking is sorted by: [the number shown, what settles a tie, the smaller number beside it]
const BOARDS = {
  total: r => [total(r), allXp(r), allXp(r)],
  ...Object.fromEntries(SKILLS.map((k, i) => [k, r => [r[i], r[XP + i], r[XP + i]]])),
  clears: r => [r[CLEARS], 0],
  ...Object.fromEntries(DUNGEONS.map(k => ["d:" + k, (r, d) => [clears(d, k), Object.hasOwn(d, k) && Array.isArray(d[k]) ? int(d[k][1], 99) : 0, Object.hasOwn(d, k) && Array.isArray(d[k]) ? int(d[k][1], 99) : 0]])),
  ...Object.fromEntries(DEEDS.map((k, i) => [k, r => [r[FIRST_DEED + i], 0]])),
};

const GAIN = /^gain:(xp|clears|kills):(1|7|30)$/;

// How players grow: for each day someone's card changed, how it was before that day and how it was at the end of it. Lives inside Names
export class Growth {
  constructor(sql, nameOf) {
    this.sql = sql;
    this.nameOf = nameOf;
    this.at = 0;
    this.cleaned = 0;
    sql.exec("CREATE TABLE IF NOT EXISTS growth (own TEXT NOT NULL, day INTEGER NOT NULL, was TEXT NOT NULL, now TEXT NOT NULL, PRIMARY KEY (own, day)) WITHOUT ROWID");
    sql.exec("CREATE INDEX IF NOT EXISTS growth_day ON growth (day)");
  }

  // called with the new card while the old one is still there. Gives back the card to keep
  record(own, card, text) {
    const had = this.sql.exec("SELECT card FROM cards WHERE own = ?", own).toArray()[0];
    if (had && had.card === text) return text;
    const old = had ? JSON.parse(had.card) : card, day = today();
    // someone back on an older version of the game, which does not send xp: hold on to what we knew
    if (Array.isArray(old.x) && !Array.isArray(card.x)) { card = { ...card, x: old.x }; text = JSON.stringify(card); }
    // the same for a skill that was added since
    const more = Array.isArray(old.l) && Array.isArray(card.l) ? old.l.length - card.l.length : 0;
    if (more > 0) { card = { ...card, l: [...card.l, ...old.l.slice(-more)], x: Array.isArray(card.x) && Array.isArray(old.x) ? [...card.x, ...old.x.slice(card.x.length)] : card.x }; text = JSON.stringify(card); }
    const now = row(card), was = row(old);
    // what someone starts a new skill with is not something they gained today
    if (more < 0) {
      const start = r => { for (let i = old.l.length; i < XP; i++) { r[i] = now[i]; r[XP + i] = now[XP + i]; } return r; };
      start(was);
      this.redo(own, start);
    }
    // older versions of the game did not send xp. The first real number is where counting starts, not something they gained today
    if (!Array.isArray(old.x) && Array.isArray(card.x)) {
      const real = r => { for (let i = XP; i < CLEARS; i++) r[i] = now[i]; return r; };
      real(was);
      this.redo(own, real);
    }
    this.sql.exec("INSERT INTO growth (own, day, was, now) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (own, day) DO UPDATE SET now = ?4", own, day, JSON.stringify(was), JSON.stringify(now));
    if (this.cleaned !== day) { this.cleaned = day; this.sql.exec("DELETE FROM growth WHERE day < ?", day - KEEP_DAYS); }
    return text;
  }

  // the same change to every day kept for someone
  redo(own, f) {
    for (const g of this.sql.exec("SELECT day, was, now FROM growth WHERE own = ?", own).toArray()) this.sql.exec("UPDATE growth SET was = ?3, now = ?4 WHERE own = ?1 AND day = ?2", own, g.day, JSON.stringify(f(grown(g.was))), JSON.stringify(f(grown(g.now))));
  }

  forget(own) { this.sql.exec("DELETE FROM growth WHERE own = ?", own); this.at = 0; }

  // everyone with a card, read at most once a minute
  all() {
    if (Date.now() - this.at < FRESH) return this.people;
    this.at = Date.now();
    this.people = [];
    this.sorted = new Map();
    for (const c of this.sql.exec("SELECT c.own, c.card, COALESCE(s.name, n.key) AS name FROM cards c JOIN names n ON n.own = c.own LEFT JOIN shown s ON s.own = c.own")) {
      let card = null;
      try { card = JSON.parse(c.card); } catch {}
      if (card && typeof card === "object" && !hidden(c.name)) this.people.push({ own: c.own, name: c.name, r: row(card), d: card.d && typeof card.d === "object" ? card.d : {}, t: card.w && typeof card.w.t === "string" ? card.w.t.slice(0, 20) : undefined });
    }
    return this.people;
  }

  board(by) {
    const all = this.all();
    if (this.sorted.has(by)) return this.sorted.get(by);
    let list;
    const gain = by.match(GAIN);
    if (gain) {
      const at = gain[1] === "xp" ? allXp : gain[1] === "clears" ? r => r[CLEARS] : r => r[FIRST_DEED], first = this.before(+gain[2]);
      list = all.filter(p => first.has(p.own)).map(p => ({ own: p.own, name: p.name, v: [at(p.r) - at(first.get(p.own)), total(p.r)] }));
    } else if (by === "week") {
      const first = new Map();
      for (const g of this.sql.exec("SELECT own, MIN(day) AS day, was FROM growth WHERE day > ? GROUP BY own", today() - 7)) first.set(g.own, grown(g.was));
      list = all.filter(p => first.has(p.own)).map(p => ({ own: p.own, name: p.name, v: [allXp(p.r) - allXp(first.get(p.own)), p.r[CLEARS] - first.get(p.own)[CLEARS], total(p.r)] }));
    } else list = all.map(p => ({ own: p.own, name: p.name, t: p.t, v: BOARDS[by](p.r, p.d) }));
    const least = SKILLS.includes(by) || by === "total" ? 1 : 0; // everyone starts at level 1, so that alone is no place in a ranking
    list = list.filter(p => p.v[0] > least || least && p.v[1] > 0).sort((a, b) => b.v[0] - a.v[0] || b.v[1] - a.v[1] || (a.name < b.name ? -1 : 1));
    this.sorted.set(by, list);
    return list;
  }

  // how everyone was before the last few days
  before(days) {
    const first = new Map();
    for (const g of this.sql.exec("SELECT own, MIN(day) AS day, was FROM growth WHERE day > ? GROUP BY own", today() - days)) first.set(g.own, grown(g.was));
    return first;
  }

  // everyone together, and who reached a level ending in 0 or 5 this week. Days only, never a time
  world() {
    const all = this.all();
    if (this.sorted.has("world")) return this.sorted.get("world");
    const who = new Map(all.map(p => [p.own, p])), news = [], t = today(), first = this.before(7);
    for (const g of this.sql.exec("SELECT own, day, was, now FROM growth WHERE day > ?", t - 7)) {
      const p = who.get(g.own);
      if (!p) continue;
      const a = grown(g.was), b = grown(g.now);
      for (let i = 0; i < XP; i++) { const n = b[i] - b[i] % 5; if (n >= 10 && a[i] < n) news.push({ name: p.name, day: g.day, what: "level", k: i, n }); }
    }
    news.sort((a, b) => b.day - a.day || b.n - a.n || (a.name < b.name ? -1 : 1));
    // no more than two lines for one player, so one busy evening does not fill the list
    const lines = new Map(), few = news.filter(q => { const n = (lines.get(q.name) || 0) + 1; lines.set(q.name, n); return n <= 2; });
    const add = f => all.reduce((n, p) => n + f(p), 0), got = { players: all.length, clears: add(p => p.r[CLEARS]), kills: add(p => p.r[FIRST_DEED]), week: add(p => (first.has(p.own) ? Math.max(0, allXp(p.r) - allXp(first.get(p.own))) : 0)), today: t, news: few.slice(0, 10) };
    this.sorted.set("world", got);
    return got;
  }

  top(by, page) {
    if (by === "world") return this.world();
    if (by === "names") return { list: this.board("total").concat(this.all().filter(p => total(p.r) <= 1 && !allXp(p.r)).map(p => ({ name: p.name, v: [total(p.r)] }))).slice(0, 5000).map(p => [p.name, p.v[0]]) };
    if (by !== "week" && !GAIN.test(by) && !Object.hasOwn(BOARDS, by)) return { by, count: 0, list: [] };
    const all = this.board(by), at = page * EACH;
    return { by, page, each: EACH, count: all.length, players: this.people.length, list: all.slice(at, at + EACH).map((p, i) => ({ place: at + i + 1, name: p.name, n: p.v[0], more: p.v[2] ?? null, t: p.t })) };
  }

  page(own) {
    const got = this.sql.exec("SELECT card FROM cards WHERE own = ?", own).toArray()[0], name = this.nameOf(own);
    if (hidden(name)) return { name: "" };
    if (!got) return { name, card: null };
    const card = JSON.parse(got.card), now = row(card), t = today(), days = this.sql.exec("SELECT day, was, now FROM growth WHERE own = ? ORDER BY day", own).toArray(), places = {}, gained = {};
    this.all();
    for (const by of [...Object.keys(BOARDS), "week"]) { const i = this.board(by).findIndex(p => p.own === own); if (i >= 0) places[by] = i + 1; }
    for (const [k, n] of [["day", 1], ["week", 7], ["month", 30], ["year", 365]]) {
      const first = days.find(d => d.day > t - n), was = first ? grown(first.was) : now;
      gained[k] = now.map((v, i) => Math.max(0, v - was[i]));
    }
    return { name, card, total: total(now), now, places, players: this.people.length, gained, today: t, first: days.length ? { day: days[0].day, was: grown(days[0].was) } : null, days: days.map(d => [d.day, grown(d.now)]) };
  }
}
