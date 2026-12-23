// Yakovia rooms: passes messages between the players in a room. It keeps no accounts and no saves.
// Every way in is a WebSocket:
//   /host        makes a private room; its code comes back in the "in" message
//   /room/ABCDE  joins that private room
//   /world       joins the open world: the first copy of it that has space
import { DurableObject } from "cloudflare:workers";

const PROTOCOL = 1, MAX_PLAYERS = 10, MAX_BYTES = 2000, MAX_PER_SECOND = 25, WORLDS = 20, EMPTY_FOR = 10 * 60 * 1000, SILENT_FOR = 20 * 1000;
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ"; // no I, L or O: easy to misread
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };

const newCode = () => [...crypto.getRandomValues(new Uint32Array(5))].map(n => LETTERS[n % LETTERS.length]).join("");
const reply = (body, status = 200) => Response.json(body, { status, headers: CORS });

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (path === "/") return reply({ name: "Yakovia rooms", protocol: PROTOCOL });
    const room = path.match(/^\/room\/([A-Z]{5})$/);
    if (!room && path !== "/host" && path !== "/world") return reply({ error: "not found" }, 404);
    if (request.headers.get("Upgrade") !== "websocket") return reply({ error: "websocket only" }, 426);
    if (room) return env.ROOMS.getByName(room[1]).fetch(request);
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
    const me = ws.deserializeAttachment();
    if (m.t === "hi") {
      if (m.v !== PROTOCOL) return this.refuse(ws, "version");
      // the same game coming back after a drop takes over from its old connection. The key is never passed on
      const key = typeof m.k === "string" && m.k ? m.k.slice(0, 40) : null;
      if (!me && key) for (const w of this.others(ws)) if (w.deserializeAttachment().key === key) await this.left(w);
      if (!me && this.others(ws).length >= MAX_PLAYERS) return this.refuse(ws, "full");
      // also sent again when someone changes their look or gear
      const who = { id: me ? me.id : crypto.randomUUID().slice(0, 8), who: m.who };
      ws.serializeAttachment({ ...who, key: me ? me.key : key });
      if (!me) ws.send(JSON.stringify({ t: "in", id: who.id, code: this.ctx.id.name, all: this.others(ws).map(w => { const a = w.deserializeAttachment(); return { id: a.id, who: a.who }; }) }));
      this.tell(ws, { t: "hi", ...who });
    } else if (m.t === "p") ws.send('{"t":"p"}'); // lets the game notice a dead connection
    else if (m.t === "s" && me) this.tell(ws, { t: "s", id: me.id, s: m.s });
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
    if (!this.others(ws).length) await this.ctx.storage.setAlarm(Date.now() + EMPTY_FOR);
  }

  // an empty room is cleared after ten minutes, so a dropped connection can come back
  async alarm() {
    if (this.others(null).length) await this.ctx.storage.setAlarm(Date.now() + EMPTY_FOR);
    else await this.ctx.storage.deleteAll();
  }
}
