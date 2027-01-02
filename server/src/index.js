// Yakovia rooms: passes messages between the players in a room. It keeps no accounts,
// only which names are taken, so no two players share one, and who is friends with whom. It holds a save only while a
// character moves to another device, or if its player turned the online backup on (see moves.js).
// Every way in is a WebSocket:
//   /host        makes a private room; its code comes back in the "in" message
//   /room/ABCDE  joins that private room
//   /world       joins the open world: the first copy of it that has space
//   /world/3     joins that copy of it, to be with a friend who is there
// and a few plain requests:
//   POST /name   {name, own} takes a name for the character with that private key, letting go of its old one. An empty name only lets go
//   POST /friends {own, name, at, act, to} says where that character is and gives back their friends and requests (see Names)
//   POST /card   {own, card} keeps the page others see when they look this character up; {find} gives back the page of the character with that name
//   POST /save  {act, ...} moves a character to another device, and keeps the online backup (see moves.js)
//   POST /home  {own, name, home, who} keeps the layout of a home for visitors; {find} gives it back (see homes.js)
//   /bell        tells people who asked for it that a new version is out (see bell.js)
//   POST /count  adds to the counts on the private stats page, which is at /stats (see stats.js)
//   GET  /players  the public player pages: look anyone up, rankings, and how players have grown (see players.js)
import { DurableObject } from "cloudflare:workers";
import { stats } from "./stats.js";
import { players, Growth } from "./players.js";
import { Moves, SAVE_BYTES } from "./moves.js";
import { Homes, HOME_BYTES } from "./homes.js";
import { Bell } from "./bell.js";
export { Stats } from "./stats.js";

const PROTOCOL = 1, MAX_PLAYERS = 10, MAX_BYTES = 2000, MAX_PER_SECOND = 40, WORLDS = 20, EMPTY_FOR = 10 * 60 * 1000, SILENT_FOR = 20 * 1000;
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ"; // no I, L or O: easy to misread
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };

// names are the same if only capitals and spaces differ. "Adventurer" is what players without a name are called
const tidy = v => [...(typeof v === "string" ? v.slice(0, 100).replace(/[\p{C}\p{Zl}\p{Zp}\p{M}]/gu, "").trim() : "")].slice(0, 14).join("");
const nameKey = v => tidy(v).normalize("NFKC").toLowerCase().replace(/\s/g, "");
const PLACE = /^([A-Z]{5}|world-[1-9]\d?|solo)$/, AWAY_AFTER = 80 * 1000, MOST_FRIENDS = 50, ASKS_PER_MINUTE = 20, LOOKS_PER_MINUTE = 240;
const CARD_BYTES = 1500, FINDS_PER_MINUTE = 40, CARDS_PER_MINUTE = 20;
const NOBODY = "adventurer", OWN = /^[a-f0-9]{32}$/, NAMES_PER_MINUTE = 40;

const newCode = () => [...crypto.getRandomValues(new Uint32Array(5))].map(n => LETTERS[n % LETTERS.length]).join("");
const reply = (body, status = 200) => Response.json(body, { status, headers: CORS });

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (path === "/") return reply({ name: "Yakovia rooms", protocol: PROTOCOL });
    if (path === "/name") {
      if (request.method !== "POST") return reply({ error: "post only" }, 405);
      const text = await request.text();
      let m = null;
      if (text.length < 500) try { m = JSON.parse(text); } catch {}
      if (!m || typeof m.name !== "string" || typeof m.own !== "string" || !OWN.test(m.own)) return reply({ error: "bad request" }, 400);
      const ok = await env.NAMES.getByName("all").take(m.name, m.own, request.headers.get("CF-Connecting-IP") || "");
      return ok === null ? reply({ error: "slow down" }, 429) : reply(ok === "moved" ? { ok: false, moved: true } : { ok });
    }
    if (path === "/friends") {
      if (request.method !== "POST") return reply({ error: "post only" }, 405);
      const text = await request.text();
      let m = null;
      if (text.length < 500) try { m = JSON.parse(text); } catch {}
      if (!m || typeof m.own !== "string" || !OWN.test(m.own)) return reply({ error: "bad request" }, 400);
      const got = await env.NAMES.getByName("all").friends({ own: m.own, name: m.name, at: m.at, act: m.act, to: m.to }, request.headers.get("CF-Connecting-IP") || "");
      return got === null ? reply({ error: "slow down" }, 429) : reply(got);
    }
    if (path === "/card") {
      if (request.method !== "POST") return reply({ error: "post only" }, 405);
      const text = await request.text();
      let m = null;
      if (text.length < CARD_BYTES + 300) try { m = JSON.parse(text); } catch {}
      const from = request.headers.get("CF-Connecting-IP") || "", names = env.NAMES.getByName("all");
      let got;
      if (m && typeof m.find === "string") got = await names.find(m.find, from);
      else if (m && typeof m.own === "string" && OWN.test(m.own) && m.card && typeof m.card === "object" && !Array.isArray(m.card)) got = await names.keep(m.own, m.name, m.card, from);
      else return reply({ error: "bad request" }, 400);
      return got === null ? reply({ error: "slow down" }, 429) : reply(got);
    }
    if (path === "/save") {
      if (request.method !== "POST") return reply({ error: "post only" }, 405);
      if (+request.headers.get("Content-Length") > SAVE_BYTES * 3) return reply({ error: "too big" }, 413);
      const text = await request.text();
      let m = null;
      if (text.length < SAVE_BYTES * 2) try { m = JSON.parse(text); } catch {}
      if (!m || typeof m !== "object" || typeof m.act !== "string") return reply({ error: "bad request" }, 400);
      const got = await env.NAMES.getByName("all").move({ act: m.act, own: m.own, code: m.code, who: m.who, save: m.save }, request.headers.get("CF-Connecting-IP") || "");
      return got === null ? reply({ error: "slow down" }, 429) : got ? reply(got) : reply({ error: "bad request" }, 400);
    }
    if (path === "/home") {
      if (request.method !== "POST") return reply({ error: "post only" }, 405);
      if (+request.headers.get("Content-Length") > HOME_BYTES * 3) return reply({ error: "too big" }, 413);
      const text = await request.text();
      let m = null;
      if (text.length < HOME_BYTES * 2) try { m = JSON.parse(text); } catch {}
      if (!m || typeof m !== "object") return reply({ error: "bad request" }, 400);
      const got = await env.NAMES.getByName("all").home({ find: m.find, since: m.since, own: m.own, name: m.name, home: m.home, who: m.who }, request.headers.get("CF-Connecting-IP") || "");
      return got === null ? reply({ error: "slow down" }, 429) : got ? reply(got) : reply({ error: "bad request" }, 400);
    }
    if (path === "/bell") {
      const bell = env.NAMES.getByName("bell");
      if (request.method === "GET") return reply(await bell.bell());
      if (request.method !== "POST") return reply({ error: "post only" }, 405);
      const text = await request.text();
      let m = null;
      if (text.length < 1500) try { m = JSON.parse(text); } catch {}
      if (!m || typeof m !== "object") return reply({ error: "bad request" }, 400);
      const got = await bell.bell({ at: m.at, on: m.on, test: m.test }, request.headers.get("CF-Connecting-IP") || "");
      return got === null ? reply({ error: "slow down" }, 429) : got ? reply(got) : reply({ error: "bad request" }, 400);
    }
    if (path === "/count") {
      if (request.method !== "POST") return reply({ error: "post only" }, 405);
      const text = await request.text();
      let m = null;
      if (text.length < 500) try { m = JSON.parse(text); } catch {}
      const ok = await env.STATS.getByName("all").count(m, request.headers.get("CF-Connecting-IP") || "");
      return ok === null ? reply({ error: "slow down" }, 429) : ok ? reply({ ok }) : reply({ error: "bad request" }, 400);
    }
    if (path === "/stats" || path.startsWith("/stats/")) return stats(request, env, path);
    if (path === "/players" || path.startsWith("/players/")) return players(request, env, path);
    const room = path.match(/^\/room\/([A-Z]{5})$/), copy = path.match(/^\/world\/([1-9]\d?)$/);
    if (copy && +copy[1] > WORLDS) return reply({ error: "not found" }, 404);
    if (!room && !copy && path !== "/host" && path !== "/world") return reply({ error: "not found" }, 404);
    if (request.headers.get("Upgrade") !== "websocket") return reply({ error: "websocket only" }, 426);
    if (room) return env.ROOMS.getByName(room[1]).fetch(request);
    if (copy) {
      const stub = env.ROOMS.getByName("world-" + copy[1]);
      await stub.open();
      return stub.fetch(request);
    }
    if (path === "/host") {
      for (let i = 0; i < 5; i++) {
        const stub = env.ROOMS.getByName(newCode());
        if (await stub.open()) return stub.fetch(request);
      }
      return reply({ error: "busy" }, 503);
    }
    // names of world copies are lower case, so no room code can reach one. If all are full, the last one says so
    for (let i = 1; ; i++) {
      const stub = env.ROOMS.getByName("world-" + i);
      if (await stub.seat() || i === WORLDS) return stub.fetch(request);
    }
  },
};

// one object holds every taken name, so two people asking at once can't both get it
export class Names extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS names (key TEXT PRIMARY KEY, own TEXT NOT NULL UNIQUE)");
    // shown: a name with its capitals. friends: a asked b; state 0 waiting, 1 friends, 2 turned down (a is not told), 3 the same, and a has let it go
    this.sql.exec("CREATE TABLE IF NOT EXISTS shown (own TEXT PRIMARY KEY, name TEXT NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS friends (a TEXT NOT NULL, b TEXT NOT NULL, state INTEGER NOT NULL, PRIMARY KEY (a, b))");
    this.sql.exec("CREATE INDEX IF NOT EXISTS friends_b ON friends (b)");
    // cards: what anyone sees when they look a character up. Levels, dungeons, what they wear. Never where they are
    this.sql.exec("CREATE TABLE IF NOT EXISTS cards (own TEXT PRIMARY KEY, card TEXT NOT NULL)");
    this.growth = new Growth(this.sql, own => this.nameOf(own));
    this.homes = new Homes(this);
    this.bells = new Bell(this);
    this.moves = new Moves(this.sql, (old, own) => this.carry(old, own), (map, from, most) => this.allow(map, from, most));
    this.places = new Map(); // where everyone is right now. Only ever kept in memory
    this.looked = new Map();
    this.asked = new Map();
    this.found = new Map();
    this.kept = new Map();
    this.from = 0;
  }

  holder(key) {
    const row = this.sql.exec("SELECT own FROM names WHERE key = ?", key).toArray()[0];
    return row ? row.own : null;
  }

  // true if the name is now yours, false if it is someone else's, null if you ask too often. Addresses are only counted in memory for a minute
  take(name, own, from) {
    const now = Date.now();
    this.minute(now);
    const n = (this.asked.get(from) || 0) + 1;
    this.asked.set(from, n);
    if (n > NAMES_PER_MINUTE) return null;
    const key = nameKey(name);
    if (this.moves.gone(own)) return key ? "moved" : true; // nothing is left under this key
    if (key === NOBODY) return false;
    const holder = key ? this.holder(key) : null;
    if (holder) return holder === own;
    this.sql.exec("DELETE FROM names WHERE own = ?", own);
    if (!key) {
      // the character is gone, and so are its friendships
      this.sql.exec("DELETE FROM friends WHERE a = ? OR b = ?", own, own);
      this.sql.exec("DELETE FROM shown WHERE own = ?", own);
      this.sql.exec("DELETE FROM cards WHERE own = ?", own);
      this.growth.forget(own);
      this.homes.forget(own);
      this.places.delete(own);
    }
    if (key) this.sql.exec("INSERT INTO names (key, own) VALUES (?, ?)", key, own);
    return true;
  }

  minute(now) {
    if (now - this.from > 60000) { this.from = now; this.asked.clear(); this.looked.clear(); this.found.clear(); this.kept.clear(); this.moves.forgetMinute(); this.homes.forgetMinute(); this.bells.forgetMinute(); }
  }

  // true the first `most` times a minute for this address
  allow(map, from, most) {
    this.minute(Date.now());
    const n = (map.get(from) || 0) + 1;
    map.set(from, n);
    return n <= most;
  }

  move(m, from) {
    const got = this.moves.ask(m, from);
    return got === undefined ? false : got;
  }

  // a character has a new private key: its name, friends, card, home and history go with it
  carry(old, own) {
    for (const t of ["names", "shown", "cards", "growth", "homes"]) this.sql.exec(`UPDATE ${t} SET own = ? WHERE own = ?`, own, old);
    this.sql.exec("UPDATE friends SET a = ? WHERE a = ?", own, old);
    this.sql.exec("UPDATE friends SET b = ? WHERE b = ?", own, old);
    this.places.delete(old);
    this.growth.at = 0;
  }

  bell(m, from) { return m ? this.bells.set(m, from) : this.bells.key(); }
  alarm() { return this.bells.tick(); }
  home(m, from) {
    const got = typeof m.find === "string" ? this.homes.find(m, from) : this.homes.keep(m, from);
    return got === undefined ? false : got;
  }

  // does this private key hold a name? Also keeps the capitals as the player wrote them
  holds(own, name) {
    const mine = this.sql.exec("SELECT key FROM names WHERE own = ?", own).toArray()[0], neat = tidy(name);
    if (mine && neat && nameKey(neat) === mine.key && this.nameOf(own) !== neat) this.sql.exec("INSERT INTO shown (own, name) VALUES (?1, ?2) ON CONFLICT (own) DO UPDATE SET name = ?2", own, neat);
    return !!mine;
  }

  byName(name) {
    const key = nameKey(name);
    return key && key !== NOBODY ? this.holder(key) : null;
  }

  areFriends(a, b) {
    return typeof b === "string" && !!this.sql.exec("SELECT 1 AS x FROM friends WHERE state = 1 AND (a = ?1 AND b = ?2 OR a = ?2 AND b = ?1)", a, b).toArray()[0];
  }

  // only a character that holds a name has a card, and only its own private key can change it
  keep(own, name, card, from) {
    if (!this.allow(this.kept, from, CARDS_PER_MINUTE)) return null;
    if (this.moves.gone(own)) return { moved: true };
    const mine = this.sql.exec("SELECT key FROM names WHERE own = ?", own).toArray()[0];
    if (!mine) return { need: "name" };
    let text = JSON.stringify(card);
    const neat = tidy(name);
    if (text.length > CARD_BYTES) return { ok: false };
    if (neat && nameKey(neat) === mine.key && this.nameOf(own) !== neat) this.sql.exec("INSERT INTO shown (own, name) VALUES (?1, ?2) ON CONFLICT (own) DO UPDATE SET name = ?2", own, neat);
    text = this.growth.record(own, card, text);
    this.sql.exec("INSERT INTO cards (own, card) VALUES (?1, ?2) ON CONFLICT (own) DO UPDATE SET card = ?2 WHERE card <> ?2", own, text);
    return { ok: true };
  }

  // the private key stays here: whoever asks gets the name and the card
  find(name, from) {
    if (!this.allow(this.found, from, FINDS_PER_MINUTE)) return null;
    const key = nameKey(name), own = key && key !== NOBODY ? this.holder(key) : null;
    if (!own) return { name: "" };
    const row = this.sql.exec("SELECT card FROM cards WHERE own = ?", own).toArray()[0];
    return { name: this.nameOf(own), card: row ? JSON.parse(row.card) : null };
  }

  // the public pages
  page(name, from) {
    if (!this.allow(this.found, from, FINDS_PER_MINUTE)) return null;
    const key = nameKey(name), own = key && key !== NOBODY ? this.holder(key) : null;
    return own ? this.growth.page(own) : { name: "" };
  }

  top(by, page, from) {
    return this.allow(this.found, from, FINDS_PER_MINUTE) ? this.growth.top(by, page) : null;
  }

  nameOf(own) {
    const row = this.sql.exec("SELECT COALESCE((SELECT name FROM shown WHERE own = ?1), (SELECT key FROM names WHERE own = ?1)) AS name", own).toArray()[0];
    return row && row.name || "";
  }

  // Everything about friends in one call. Private keys never leave here: players are known to each other by name only.
  // Both have to agree, because a friend can see where you are and come into your private world
  friends({ own, name, at, act, to }, from) {
    const now = Date.now(), sql = this.sql;
    this.minute(now);
    const n = (this.looked.get(from) || 0) + 1;
    this.looked.set(from, n);
    if (n > LOOKS_PER_MINUTE) return null;
    if (this.moves.gone(own)) return { moved: true, friends: [], asks: [], sent: [] };
    const mine = sql.exec("SELECT key FROM names WHERE own = ?", own).toArray()[0];
    if (!mine) return { need: "name", friends: [], asks: [], sent: [] };
    // keep the capitals as the player wrote them
    const neat = tidy(name);
    if (neat && nameKey(neat) === mine.key && this.nameOf(own) !== neat) sql.exec("INSERT INTO shown (own, name) VALUES (?1, ?2) ON CONFLICT (own) DO UPDATE SET name = ?2", own, neat);
    if (at === "") this.places.delete(own);
    else if (typeof at === "string" && PLACE.test(at)) this.places.set(own, { at, seen: now });
    let msg = "";
    if (typeof act === "string" && typeof to === "string") {
      const a = (this.asked.get(from) || 0) + 1;
      this.asked.set(from, a);
      if (a > ASKS_PER_MINUTE) return null;
      msg = this.act(act, own, to);
    }
    const friends = [], asks = [], sent = [];
    for (const r of sql.exec("SELECT a, b, state FROM friends WHERE a = ?1 OR b = ?1", own)) {
      const other = r.a === own ? r.b : r.a, who = this.nameOf(other);
      if (!who) continue;
      if (r.state === 1) {
        const p = this.places.get(other), on = !!p && now - p.seen < AWAY_AFTER;
        friends.push({ name: who, on, at: on ? p.at : "" });
      } else if (r.a === own) { if (r.state < 3) sent.push(who); }
      else if (r.state === 0) asks.push(who);
    }
    return { msg, friends, asks, sent };
  }

  act(act, own, to) {
    const sql = this.sql, key = nameKey(to), other = key ? this.holder(key) : null;
    if (!other) return "nobody";
    if (other === own) return "you";
    const get = (a, b) => { const r = sql.exec("SELECT state FROM friends WHERE a = ? AND b = ?", a, b).toArray()[0]; return r ? r.state : null; };
    const put = (a, b, state) => sql.exec("INSERT INTO friends (a, b, state) VALUES (?1, ?2, ?3) ON CONFLICT (a, b) DO UPDATE SET state = ?3", a, b, state);
    const cut = (a, b) => sql.exec("DELETE FROM friends WHERE a = ? AND b = ?", a, b);
    const many = who => sql.exec("SELECT COUNT(*) AS n FROM friends WHERE (a = ?1 AND state < 3) OR (b = ?1 AND state < 2)", who).one().n >= MOST_FRIENDS;
    const out = get(own, other), back = get(other, own);
    if (act === "add" || act === "yes") {
      if (out === 1 || back === 1) return "already";
      // they asked first, so this is a yes. Asking someone you once turned down also is
      if (back !== null && (act === "yes" || back !== 3)) { cut(own, other); put(other, own, 1); return "friends"; }
      if (act === "yes") return "nobody";
      if (out === 0 || out === 2) return "asked";
      if (many(own)) return "full";
      if (many(other)) return "theirs full";
      cut(other, own);
      put(own, other, out === 3 ? 2 : 0);
      return "asked";
    }
    if (act === "no" && back === 0) { put(other, own, 2); return "no"; }
    if (act === "drop") {
      if (out === 1 || back === 1) { cut(own, other); cut(other, own); }
      else if (out === 0) cut(own, other);
      else if (out === 2) put(own, other, 3);
      return "dropped";
    }
    return "";
  }

  // may someone with this private key be shown under this name? "moved": this character lives on another device now
  allows(name, own) {
    if (own && this.moves.gone(own)) return "moved";
    if (!name || nameKey(name) === NOBODY) return true;
    const holder = this.holder(nameKey(name));
    return !holder || holder === own;
  }
}

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rate = new WeakMap();
    this.heard = new WeakMap();
    this.swept = 0;
  }

  // false if this code is already someone's room
  async open() {
    if (await this.ctx.storage.get("open")) return false;
    await this.ctx.storage.put("open", true);
    await this.ctx.storage.setAlarm(Date.now() + EMPTY_FOR);
    return true;
  }

  // a copy of the open world opens itself when someone comes. True if there is space
  async seat() {
    await this.open();
    return this.others(null).length < MAX_PLAYERS;
  }

  async fetch() {
    const { 0: client, 1: server } = new WebSocketPair();
    const open = await this.ctx.storage.get("open");
    this.ctx.acceptWebSocket(server);
    if (!open) this.refuse(server, "no room");
    return new Response(null, { status: 101, webSocket: client });
  }

  // say why before closing, so the game can show it
  refuse(ws, why) {
    ws.send(JSON.stringify({ t: "no", why }));
    ws.close(4000, why);
  }

  // a phone that locks or loses signal never says goodbye, so drop anyone who has gone quiet. The game sends something every few seconds
  sweep(now) {
    if (now - this.swept < 2000) return;
    this.swept = now;
    for (const w of this.others(null)) {
      if (!this.heard.has(w)) this.heard.set(w, now);
      else if (now - this.heard.get(w) > SILENT_FOR) this.left(w);
    }
  }

  // everyone who has said hello, apart from one socket
  others(ws) {
    return this.ctx.getWebSockets().filter(w => w !== ws && w.readyState === 1 && w.deserializeAttachment());
  }

  tell(ws, message) {
    const text = JSON.stringify(message);
    for (const w of this.others(ws)) try { w.send(text); } catch {}
  }

  async webSocketMessage(ws, data) {
    if (typeof data !== "string" || data.length > MAX_BYTES) return ws.close(4001, "too big");
    const now = Date.now(), r = this.rate.get(ws) || { from: now, n: 0 };
    if (now - r.from > 1000) { r.from = now; r.n = 0; }
    r.n++;
    this.rate.set(ws, r);
    this.heard.set(ws, now);
    this.sweep(now);
    if (r.n > MAX_PER_SECOND * 4) return ws.close(4002, "too fast");
    if (r.n > MAX_PER_SECOND) return;
    let m;
    try { m = JSON.parse(data); } catch { return; }
    if (!m || typeof m !== "object") return;
    let me = ws.deserializeAttachment();
    if (m.t === "hi") {
      if (m.v !== PROTOCOL) return this.refuse(ws, "version");
      if (!m.who || typeof m.who !== "object") m.who = {};
      // a name that belongs to someone else is left out, and the game shows "Adventurer"
      const name = tidy(m.who.n), own = typeof m.o === "string" && OWN.test(m.o) ? m.o : "";
      let mine = true;
      if (own || name && nameKey(name) !== NOBODY) try { mine = await this.env.NAMES.getByName("all").allows(name, own); } catch {}
      if (ws.readyState !== 1) return;
      if (mine === "moved") return this.refuse(ws, "moved");
      me = ws.deserializeAttachment();
      m.who.n = mine ? name : "";
      // the same game coming back after a drop takes over from its old connection. The key is never passed on
      const key = typeof m.k === "string" && m.k ? m.k.slice(0, 40) : null;
      if (!me && key) for (const w of this.others(ws)) if (w.deserializeAttachment().key === key) await this.left(w);
      if (!me && this.others(ws).length >= MAX_PLAYERS) return this.refuse(ws, "full");
      // also sent again when someone changes their look or gear
      const who = { id: me ? me.id : crypto.randomUUID().slice(0, 8), who: m.who };
      ws.serializeAttachment({ ...who, key: me ? me.key : key });
      if (!me) ws.send(JSON.stringify({ t: "in", id: who.id, code: this.ctx.id.name, all: this.others(ws).map(w => { const a = w.deserializeAttachment(); return { id: a.id, who: a.who }; }) }));
      this.tell(ws, { t: "hi", ...who });
      if (!me) this.report();
    } else if (m.t === "p") ws.send('{"t":"p"}'); // lets the game notice a dead connection
    else if (m.t === "s" && me) this.tell(ws, { t: "s", id: me.id, s: m.s, n: m.n }); // n: when it was sent, by that player's clock
  }

  async webSocketClose(ws) { await this.left(ws); }
  async webSocketError(ws) { await this.left(ws); }

  async left(ws) {
    const me = ws.deserializeAttachment();
    if (me) {
      ws.serializeAttachment(null);
      this.tell(ws, { t: "bye", id: me.id });
    }
    try { ws.close(); } catch {}
    if (me) this.report();
    if (!this.others(ws).length) await this.ctx.storage.setAlarm(Date.now() + EMPTY_FOR);
  }

  // tells the stats page how many are here. Never in the way of the game: if it fails, nothing happens
  report() {
    this.ctx.waitUntil((async () => { try { await this.env.STATS.getByName("all").room(this.ctx.id.name, this.others(null).length); } catch {} })());
  }

  // an empty room is cleared after ten minutes, so a dropped connection can come back
  async alarm() {
    if (this.others(null).length) await this.ctx.storage.setAlarm(Date.now() + EMPTY_FOR);
    else await this.ctx.storage.deleteAll();
  }
}
