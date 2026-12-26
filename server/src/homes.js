// The newest layout of each player's home, so others can look in, also when its owner is away. Lives inside Names.
//   POST /home {own, name, home, who}   keeps your home. who: 0 everyone may visit, 1 friends only, 2 nobody (then the layout is not kept at all)
//   POST /home {find, own, since}       the home of the character with that name. own: who is asking, to see whether you are friends.
//                                       since: the copy you already have
// The layout is only passed on: every game checks what it gets before it builds anything from it.
export const HOME_BYTES = 60000;
const KEEPS_PER_MINUTE = 20, VISITS_PER_MINUTE = 40, OWN = /^[a-f0-9]{32}$/;
const isHome = text => { try { const h = JSON.parse(text); return !!h && typeof h === "object" && Array.isArray(h.items) && Array.isArray(h.names); } catch { return false; } };

export class Homes {
  constructor(names) {
    this.names = names;
    this.sql = names.sql;
    this.kept = new Map();
    this.seen = new Map();
    this.sql.exec("CREATE TABLE IF NOT EXISTS homes (own TEXT PRIMARY KEY, home TEXT NOT NULL, who INTEGER NOT NULL, at INTEGER NOT NULL)");
  }

  forgetMinute() { this.kept.clear(); this.seen.clear(); }
  forget(own) { this.sql.exec("DELETE FROM homes WHERE own = ?", own); }

  // null: asked too often. undefined: makes no sense
  keep({ own, name, home, who }, from) {
    if (!this.names.allow(this.kept, from, KEEPS_PER_MINUTE)) return null;
    if (typeof own !== "string" || !OWN.test(own) || ![0, 1, 2].includes(who) || typeof home !== "string" || home.length > HOME_BYTES || who < 2 && !isHome(home)) return undefined;
    if (this.names.moves.gone(own)) return { moved: true };
    if (!this.names.holds(own, name)) return { need: "name" };
    const old = this.sql.exec("SELECT at FROM homes WHERE own = ?", own).toArray()[0], at = Math.max(Date.now(), old ? old.at + 1 : 0);
    this.sql.exec("INSERT INTO homes (own, home, who, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (own) DO UPDATE SET home = ?2, who = ?3, at = ?4", own, who === 2 ? "" : home, who, at);
    return { ok: true };
  }

  find({ find, own, since }, from) {
    if (!this.names.allow(this.seen, from, VISITS_PER_MINUTE)) return null;
    const theirs = this.names.byName(find);
    if (!theirs) return { name: "" };
    const name = this.names.nameOf(theirs), r = this.sql.exec("SELECT home, who, at FROM homes WHERE own = ?", theirs).toArray()[0];
    if (!r) return { name };
    if (own !== theirs && (r.who === 2 || r.who === 1 && !this.names.areFriends(theirs, own))) return { name, shut: r.who };
    if (r.who === 2) return { name, shut: 2 };
    return since === r.at ? { name, same: true } : { name, home: r.home, at: r.at, age: Math.round((Date.now() - r.at) / 1000) };
  }
}
