// Yakovia rooms: passes messages between the players in a room. It keeps no accounts and no saves.
//   POST /new        makes a room and answers {"code":"ABCDE"}
//   GET  /room/ABCDE opens a WebSocket to that room
import { DurableObject } from "cloudflare:workers";

const PROTOCOL = 1, MAX_PLAYERS = 10, MAX_BYTES = 2000, MAX_PER_SECOND = 25, EMPTY_FOR = 10 * 60 * 1000;
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ"; // no I, L or O: easy to misread
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };

const newCode = () => [...crypto.getRandomValues(new Uint32Array(5))].map(n => LETTERS[n % LETTERS.length]).join("");
const reply = (body, status = 200) => Response.json(body, { status, headers: CORS });

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (path === "/new" && request.method === "POST") {
      for (let i = 0; i < 5; i++) {
        const code = newCode();
        if (await env.ROOMS.getByName(code).open()) return reply({ code });
      }
      return reply({ error: "busy" }, 503);
    }
    const room = path.match(/^\/room\/([A-Z]{5})$/);
    if (room) {
      if (request.headers.get("Upgrade") !== "websocket") return reply({ error: "websocket only" }, 426);
      return env.ROOMS.getByName(room[1]).fetch(request);
    }
    return path === "/" ? reply({ name: "Yakovia rooms", protocol: PROTOCOL }) : reply({ error: "not found" }, 404);
  },
};

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rate = new WeakMap();
  }

  // false if this code is already someone's room
  async open() {
    if (await this.ctx.storage.get("open")) return false;
    await this.ctx.storage.put("open", true);
    await this.ctx.storage.setAlarm(Date.now() + EMPTY_FOR);
    return true;
  }

  async fetch() {
    const { 0: client, 1: server } = new WebSocketPair();
    const open = await this.ctx.storage.get("open");
    this.ctx.acceptWebSocket(server);
    // say why before closing, so the game can show it
    const refuse = why => {
      server.send(JSON.stringify({ t: "no", why }));
      server.close(4000, why);
    };
    if (!open) refuse("no room");
    else if (this.ctx.getWebSockets().filter(w => w !== server && w.readyState === 1).length >= MAX_PLAYERS) refuse("full");
    return new Response(null, { status: 101, webSocket: client });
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
    if (r.n > MAX_PER_SECOND * 4) return ws.close(4002, "too fast");
    if (r.n > MAX_PER_SECOND) return;
    let m;
    try { m = JSON.parse(data); } catch { return; }
    if (!m || typeof m !== "object") return;
    const me = ws.deserializeAttachment();
    if (m.t === "hi") {
      if (m.v !== PROTOCOL) {
        ws.send(JSON.stringify({ t: "no", why: "version" }));
        return ws.close(4003, "version");
      }
      // also sent again when someone changes their look or gear
      const who = { id: me ? me.id : crypto.randomUUID().slice(0, 8), who: m.who };
      ws.serializeAttachment(who);
      if (!me) ws.send(JSON.stringify({ t: "in", id: who.id, all: this.others(ws).map(w => w.deserializeAttachment()) }));
      this.tell(ws, { t: "hi", ...who });
    } else if (m.t === "s" && me) this.tell(ws, { t: "s", id: me.id, s: m.s });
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
