// Moving a character to another device, and the online backup. Lives inside Names, next to everything that belongs to a character's private key.
// A character is only ever in one place. When another device catches it, everything here goes over to a new private key made on that device,
// and the old key is retired: a copy left behind can't be used online any more.
//   POST /save {act, ...}
//   send {own, save}    puts a copy here and gives back a code. Nobody can use the code yet
//   go   {own, code}    the first device has locked its copy: from now on the code works
//   ask  {own, code}    has anyone caught it?
//   back {own, code}    call it back, if nobody has
//   take {code, who}    catch it. who: the new private key. The first to ask gets it, and may ask again if the answer was lost
//   done {code, who}    it has landed, so the copy here is wiped
//   keep {own, save}    the online backup: the newest copy only. Gives back the recovery code
//   stop {own}          turn the backup off and wipe it
//   restore {code, who} bring it back from the backup. This also retires the old key
const DAY = 864e5, OWN = /^[a-f0-9]{32}$/, LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ", MOVE = 8, RECOVER = 12;
export const SAVE_BYTES = 400000;
const TRIES_PER_MINUTE = 20, SAVES_PER_MINUTE = 12, ASKS_PER_MINUTE = 120;
const HELD = 0, WAITING = 1, TAKEN = 2, LANDED = 3;
const newCode = n => [...crypto.getRandomValues(new Uint32Array(n))].map(v => LETTERS[v % LETTERS.length]).join("");
const good = (code, n) => typeof code === "string" && code.length === n && [...code].every(c => LETTERS.includes(c));
// a save has to at least be a character
const isSave = text => { try { const s = JSON.parse(text); return !!s && typeof s === "object" && !Array.isArray(s) && !!s.look && typeof s.look === "object" && !!s.gear && typeof s.gear === "object"; } catch { return false; } };

export class Moves {
  // carry(old, new): takes everything else that belongs to a key over to another one. allow(map, from, most): counts how often an address asks
  constructor(sql, carry, allow) {
    this.sql = sql;
    this.carry = carry;
    this.allow = allow;
    this.tries = new Map();
    this.saves = new Map();
    this.asks = new Map();
    this.cleaned = 0;
    sql.exec("CREATE TABLE IF NOT EXISTS moves (code TEXT PRIMARY KEY, own TEXT NOT NULL, save TEXT NOT NULL, state INTEGER NOT NULL, taker TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL)");
    sql.exec("CREATE INDEX IF NOT EXISTS moves_own ON moves (own)");
    sql.exec("CREATE TABLE IF NOT EXISTS gone (own TEXT PRIMARY KEY, at INTEGER NOT NULL)");
    sql.exec("CREATE TABLE IF NOT EXISTS backups (code TEXT PRIMARY KEY, own TEXT NOT NULL UNIQUE, save TEXT NOT NULL, at INTEGER NOT NULL, restored INTEGER NOT NULL DEFAULT 0)");
  }

  one(query, ...values) { return this.sql.exec(query, ...values).toArray()[0] || null; }
  forgetMinute() { this.tries.clear(); this.saves.clear(); this.asks.clear(); }

  // has this character gone to another device?
  gone(own) { return !!this.one("SELECT 1 AS x FROM gone WHERE own = ?", own); }

  // a new key must really be new
  fresh(who) { return OWN.test(who) && !this.gone(who) && !this.one("SELECT 1 AS x FROM names WHERE own = ?1 UNION SELECT 1 FROM backups WHERE own = ?1", who); }

  clean(now) {
    if (now - this.cleaned < DAY) return;
    this.cleaned = now;
    this.sql.exec("DELETE FROM moves WHERE state = ? AND at < ?", HELD, now - 2 * DAY);
    this.sql.exec("DELETE FROM moves WHERE state >= ? AND at < ?", TAKEN, now - 30 * DAY); // one that nobody caught stays, so it can always be called back
    this.sql.exec("DELETE FROM backups WHERE at < ?", now - 400 * DAY);
  }

  hand(old, who, now) {
    this.carry(old, who);
    this.sql.exec("INSERT INTO gone (own, at) VALUES (?, ?) ON CONFLICT (own) DO NOTHING", old, now);
    this.sql.exec("UPDATE backups SET own = ? WHERE own = ?", who, old);
  }

  // null: asked too often. undefined: makes no sense
  ask(m, from) {
    const now = Date.now(), { act, own, code, who } = m, sql = this.sql;
    this.clean(now);
    if (act === "send" || act === "keep") {
      if (!this.allow(this.saves, from, SAVES_PER_MINUTE)) return null;
      if (!OWN.test(own) || typeof m.save !== "string" || m.save.length > SAVE_BYTES || !isSave(m.save)) return undefined;
      if (this.gone(own)) return { moved: true };
      if (act === "keep") {
        const had = this.one("SELECT code FROM backups WHERE own = ?", own);
        if (had) { sql.exec("UPDATE backups SET save = ?, at = ? WHERE own = ?", m.save, now, own); return { code: had.code }; }
        const c = newCode(RECOVER);
        sql.exec("INSERT INTO backups (code, own, save, at) VALUES (?, ?, ?, ?)", c, own, m.save, now);
        return { code: c };
      }
      // asked twice because an answer was lost: the same code, with the newest copy
      const had = this.one("SELECT code, state FROM moves WHERE own = ? AND state < ?", own, TAKEN);
      if (had) { if (had.state === HELD) sql.exec("UPDATE moves SET save = ?, at = ? WHERE code = ?", m.save, now, had.code); return { code: had.code }; }
      const c = newCode(MOVE);
      sql.exec("INSERT INTO moves (code, own, save, state, at) VALUES (?, ?, ?, ?, ?)", c, own, m.save, HELD, now);
      return { code: c };
    }
    if (act === "go" || act === "ask" || act === "back") {
      if (!this.allow(this.asks, from, ASKS_PER_MINUTE)) return null;
      if (!OWN.test(own) || !good(code, MOVE)) return undefined;
      const r = this.one("SELECT state FROM moves WHERE code = ? AND own = ?", code, own);
      if (!r) return { state: this.gone(own) ? "taken" : "none" };
      if (r.state >= TAKEN) return { state: "taken" };
      if (act === "go") { sql.exec("UPDATE moves SET state = ?, at = ? WHERE code = ?", WAITING, now, code); return { state: "waiting" }; }
      if (act === "back") { sql.exec("DELETE FROM moves WHERE code = ?", code); return { state: "none" }; }
      return { state: r.state === HELD ? "held" : "waiting" };
    }
    if (act === "stop") {
      if (!this.allow(this.asks, from, ASKS_PER_MINUTE)) return null;
      if (!OWN.test(own)) return undefined;
      sql.exec("DELETE FROM backups WHERE own = ?", own);
      return { ok: true };
    }
    if (act === "take" || act === "done") {
      if (!this.allow(this.tries, from, TRIES_PER_MINUTE)) return null;
      if (typeof who !== "string" || !OWN.test(who) || !good(code, MOVE)) return undefined;
      const r = this.one("SELECT own, save, state, taker FROM moves WHERE code = ?", code);
      if (act === "done") { if (r && r.state === TAKEN && r.taker === who) sql.exec("UPDATE moves SET state = ?, save = '' WHERE code = ?", LANDED, code); return { ok: true }; }
      if (!r || r.state === HELD || r.state === LANDED) return { none: true };
      if (r.state === TAKEN) return r.taker === who ? { save: r.save } : { none: true };
      if (!this.fresh(who)) return undefined;
      sql.exec("UPDATE moves SET state = ?, taker = ?, at = ? WHERE code = ?", TAKEN, who, now, code);
      this.hand(r.own, who, now);
      return { save: r.save };
    }
    if (act === "restore") {
      if (!this.allow(this.tries, from, TRIES_PER_MINUTE)) return null;
      if (typeof who !== "string" || !OWN.test(who) || !good(code, RECOVER)) return undefined;
      const r = this.one("SELECT own, save, at, restored FROM backups WHERE code = ?", code);
      if (!r) return { none: true };
      if (r.own === who) return { save: r.save, at: r.at };
      // once a day is plenty for a lost phone
      if (now - r.restored < DAY) return { wait: Math.ceil((DAY - (now - r.restored)) / 3600000) };
      if (!this.fresh(who)) return undefined;
      sql.exec("DELETE FROM moves WHERE own = ? AND state < ?", r.own, TAKEN); // one on its way to another device is called off
      this.hand(r.own, who, now);
      sql.exec("UPDATE backups SET restored = ? WHERE code = ?", now, code);
      return { save: r.save, at: r.at };
    }
    return undefined;
  }
}
