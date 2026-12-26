// What you shoot, what blows up, and the spell every weapon carries. Numbers from attack, castSpell and landed in index.html
#include "world.h"
enum What { ARROW, BOLT_, ORB_, GEMSHOT, CRESCENT, HOUND, FOEORB };
struct Shot { bool on, mine, pierce, mini, fin, big; uint8_t what; int8_t end; uint8_t id, volley; uint16_t hit; float x, z, dx, dz, life, dmg, r, curve, home, blast, blastDmg, size; };
struct Later { bool on; uint8_t what, id; int8_t n; float t, dur, x, z, r, dmg, a; };
enum { L_RAIN, L_METEOR, L_SPIN, L_WAVE, L_SPIKE, L_POWDER, L_GEM, L_BURN, L_ROCK, L_CAST };
enum { SHOTS = 60, LATERS = 48, SPIKES = 24 };
static Shot shots[SHOTS]; static Later later[LATERS]; static struct { float x, z, t, h; uint32_t c; } spike[SPIKES]; static bool struck_[256]; static uint8_t volleyN; static uint8_t cut_[MAXFOES];
void shotsClear() { memset(shots, 0, sizeof shots); memset(later, 0, sizeof later); for (int i = 0; i < SPIKES; i++) spike[i].t = 9; }
static Shot* send(int what, float x, float z, float a, float v, float dmg, int id) { for (int i = 0; i < SHOTS; i++) if (!shots[i].on) { Shot& s = shots[i]; memset(&s, 0, sizeof s); s.on = s.mine = true; s.what = what; s.x = x; s.z = z; s.dx = sinf(a) * v; s.dz = cosf(a) * v; s.life = 2.6f; s.dmg = dmg; s.id = id; s.r = .14f; s.size = 1; s.end = -1; return &s; } return 0; }
static Later* soon(int what, float wait, float dur, float x, float z) { for (int i = 0; i < LATERS; i++) if (!later[i].on) { Later& l = later[i]; memset(&l, 0, sizeof l); l.on = true; l.what = what; l.t = -wait; l.dur = dur; l.x = x; l.z = z; return &l; } return 0; }
void foeShot(float x, float z, float dx, float dz) { Shot* s = send(FOEORB, x, z, 0, 0, 1, 0); if (s) { s->mine = false; s->dx = dx; s->dz = dz; } }
void rockThrow(float x0, float z0, float x, float z, float secs) { Later* l = soon(L_ROCK, 0, secs, x, z); if (l) { l->a = x0; l->dmg = z0; l->r = 1.05f; } marker(-1, x, z, 1.05f, secs); }
static void spikes(float x, float z, uint32_t c, float h) { int o = 0; for (int i = 0; i < SPIKES; i++) if (spike[i].t > spike[o].t) o = i; spike[o].x = x; spike[o].z = z; spike[o].t = 0; spike[o].h = h; spike[o].c = c; }
static void crates(float x, float z, float r, float dmg) { Room& q = here(); for (int i = 0; i < q.crateN; i++) if (q.crates[i].on && len2(q.crates[i].x - x, q.crates[i].z - z) < r) hitCrate(i, dmg); hitWall(x, z, r, dmg); }
void chill(Foe& f, float secs, bool hard) { if (f.hp <= 0) return; f.chill = fmaxf(f.chill, secs); if (hard && f.kind != FELLA) f.frozen = fmaxf(f.frozen, secs); }
static void burn(Foe& f, float dmg, int id) { if (f.lit > clock_ + .5f) return; f.lit = clock_ + 1.6f; for (int i = 1; i < 4; i++) { Later* l = soon(L_BURN, .45f * i, .01f, 0, 0); if (l) { l->n = &f - foes; l->dmg = dmg * .14f; l->id = id; } } }
int blast(float x, float z, float r, float dmg, int style, uint32_t c) {
  int n = 0; wave(x, z, r, c, .4f); for (int i = 0; i < 12; i++) bit(x + chance(-.3f, .3f), .3f, z + chance(-.3f, .3f), 3.4f, c, .15f, 3.5f); for (int i = 0; i < MAXFOES; i++) { Foe& f = foes[i]; if (!f.on || f.hp <= 0 || f.y > 1.7f || len2(f.x - x, f.z - z) >= r + f.r) continue; n++; const float a = atan2f(f.x - x, f.z - z); strike(f, dmg, sinf(a) * 1.5f, cosf(a) * 1.5f, true, style); } crates(x, z, r, dmg); if (c == 0x8fe8ff) sfxAt(S_ice, x, z); else if (c == 0xb78bff || c == 0x5ff5e0) { sfxAt(c == 0x5ff5e0 ? S_gem_big : S_arc_big, x, z); sfxAt(S_boom, x, z, .8f, .8f); } else { sfxAt(S_boom, x, z, .62f, 1.25f); if (c == 0xff8a3a || c == 0xff9a3c) sfxAt(S_fire, x, z, .6f); } return n;
}
static void volleyHit(Shot& s) { if (!s.volley || struck_[s.volley]) return; struck_[s.volley] = true; if (!s.fin) { P.chain = P.chain < 2 ? P.chain + 1 : 2; P.chainT = 2.6f; } }
bool flying() { for (int i = 0; i < SHOTS; i++) if (shots[i].on && shots[i].volley == volleyN && volleyN && !struck_[volleyN] && !shots[i].fin) return true; return false; }
void cutShots(float x, float z, float r, float a, float arc) { for (int i = 0; i < SHOTS; i++) { Shot& s = shots[i]; if (s.on && !s.mine && len2(s.x - x, s.z - z) < r && fabsf(turnBy(atan2f(s.x - x, s.z - z) - a)) <= arc) s.on = false; } }
// ---------- a shot from the weapon in your hand ----------
void fire(int step, float aim, float power, float tx, float tz) {
  const int id = weapon(), st = styleOf(id); const float bo = power * boost(st), wide = P.triple ? 1.25f : 1; const int what = st == MAGIC ? id == STAFF2 ? GEMSHOT : ORB_ : baseOf(id) == BOWS ? ARROW : BOLT_; const float v = st == MAGIC ? 7.5f : 14, base = st == MAGIC ? 2 : baseOf(id) == BOWS ? 2.6f : 3; if (!++volleyN) volleyN = 1; struck_[volleyN] = false; const bool fin = step == RAIN || step == BLAST || step == METEOR;
  struct { int what, id; float aim, v, bo; bool fin; Shot* go(float off, float dmg, float side) const { Shot* s = send(what, P.x + sinf(aim) * .2f + cosf(aim) * side, P.z + cosf(aim) * .2f - sinf(aim) * side, aim + off, v, dmg * bo, id); if (s) { s->volley = volleyN; s->fin = fin; s->pierce = what == BOLT_; } return s; } } G = {what, id, aim, v, bo, fin};
  const int many = P.triple ? 3 : 1; const float O[3] = {0, -.22f, .22f};
  if (step == QUICK || step == BOLT || step == ORB) for (int i = 0; i < many; i++) G.go(O[i], base, 0);
  else if (step == TWIN) for (int i = 0; i < many; i++) for (int s = -1; s < 2; s += 2) G.go(O[i], base, s * .17f);
  else if (step == BURST) for (int i = -1; i < 2; i++) G.go(i * .07f, 1.6f, i * .1f);
  else if (step == ORBS) for (int s = -1; s < 2; s += 2) { Shot* q = G.go(s * .5f, 1.6f, s * .2f); if (q) q->curve = -s * 2.6f; }
  else if (step == BLAST) { Shot* q = G.go(0, 4, 0); if (q) { q->blast = 1.5f * wide; q->blastDmg = 6 * bo; q->size = 2; } shake = fmaxf(shake, .16f); P.vx -= sinf(aim) * 5; P.vz -= cosf(aim) * 5; }
  else { const bool rain = step == RAIN; Later* l = soon(rain ? L_RAIN : L_METEOR, rain ? .12f : 0, rain ? .34f : .55f, tx, tz); if (l) { l->r = (rain ? 1.7f : 2) * wide; l->dmg = (rain ? 9 : 8) * bo; l->id = id; markerFor(tx, tz, l->r, .5f, rain ? id == BOW2 ? 0x8fe8ff : id == BOW3 ? 0xff8a3a : 0x8dff7a : 0xb78bff); } }
  if (fin) P.chain = 0; else P.volleyAt = .35f; if (st == MAGIC) sfx(id == STAFF2 && !fin ? S_gem_go : fin ? S_cast_big : S_cast, 1, fin ? .82f : 1); else sfx(baseOf(id) == BOWS ? S_loose : S_crossbow, 1, fin ? .82f : 1); if (step == RAIN) sfxAt(S_rain, tx, tz); if (step == METEOR) { sfxAt(S_fall, tx, tz); sfxAt(S_arc_call, tx, tz); }
}
// ---------- spells ----------
bool castSpell() {
  const int id = weapon(); if (!id || P.roll > 0 || P.down > 0) return false; const int k = spellRank(id), at = id - SWORD; if (P.cds[at] > 0) { sfx(S_no, .6f); return false; } const Spell& S = SPELLS[at]; P.cds[at] = S.cd * (1 - .08f * (k - 1));
  static const uint8_t FIN[BASES] = {UPPER, SLAM, RAIN, BLAST, METEOR}; P.move = FIN[baseOf(id)]; P.dur = P.swing = moveDur(P.move); P.hit = false; P.after = 0; P.cd = P.dur; P.chain = 0; P.hold = P.aim; num(P.x, 1.5f + P.y, P.z, S.name, S.hue, 1); sfx(styleOf(id) == MAGIC ? S_arc_charge : S_cast_big, 1, styleOf(id) == MELEE ? .85f : id == STAFF2 ? 1.2f : 1); for (int i = 0; i < 12; i++) bit(P.x, .2f, P.z, 1.5f, S.hue, .1f, 4);
  Later* l = soon(L_CAST, 0, id == SWORD ? .05f : P.dur * moveAt(P.move), 0, 0); if (l) { l->id = id; l->n = k; l->a = P.aim; l->dmg = boost(styleOf(id)) * (P.power ? 2 : 1) * (P.might > 0 ? 1.3f : 1); } return true;
}
static void cast(const Later& l) {
  const int id = l.id, k = l.n; const float a = l.a, bo = l.dmg, x = P.x + sinf(a) * .5f, z = P.z + cosf(a) * .5f; const uint32_t hue = SPELLS[id - SWORD].hue; shake = fmaxf(shake, .16f); Shot* s;
  switch (id) {
    case SWORD: P.spin = (2 + k) * .17f; P.swing = P.dur = P.cd = P.spin; P.move = FORE; for (int i = 0; i < 2 + k; i++) { Later* q = soon(L_SPIN, i * .17f, .05f, 0, 0); if (q) { q->r = 1.8f + .15f * k; q->dmg = 2.4f * bo; } } break;
    case SWORD2: for (int i = 0; i < k; i++) { Later* q = soon(L_WAVE, i * .16f, .01f, x, z); if (q) { q->a = a; q->dmg = 4.5f * bo; } } break;
    case SWORD3: memset(cut_, 0, sizeof cut_); for (int i = 0; i < 5 + k; i++) { const float X = P.x + sinf(a) * (1 + i * .85f), Z = P.z + cosf(a) * (1 + i * .85f); if (!openAir(X, Z)) break; Later* q = soon(L_SPIKE, i * .06f, .02f, X, Z); if (q) { q->a = a; q->n = i; q->dmg = 3.2f * bo; } } for (int i = 1; i < k; i++) for (int e = -1; e < 2; e += 2) if ((s = send(CRESCENT, x, z, a + e * .42f * i, 8, 2.5f * bo, id))) { s->r = .5f; s->pierce = true; s->size = .7f; s->life = 2.2f; } break;
    case BOW: if ((s = send(ARROW, x, z, a, 17, (7 + k) * bo, id))) { s->r = .25f + .08f * k; s->pierce = s->big = true; s->size = 1.8f + .2f * k; } break;
    case BOW2: if ((s = send(ARROW, x, z, a, 12, 3 * bo, id))) { s->r = .25f; s->size = 1.9f; s->end = 1; s->blast = 1.9f + .25f * k; s->blastDmg = 4 * bo; s->mini = true; } break;
    case BOW3: for (int i = 0; i < 2 + k; i++) if ((s = send(HOUND, x, z, a + (i - (1 + k) / 2.f) * .5f, 7.5f, 4 * bo, id))) { s->r = .35f; s->pierce = true; s->home = 5; s->life = 2.4f; } break;
    case CROSSBOW: for (int i = 0; i < 5 + 2 * k; i++) if ((s = send(BOLT_, x, z, a + (i / (4 + 2.f * k) - .5f) * 1.15f, 14, 2.4f * bo, id))) s->pierce = true; break;
    case CROSSBOW2: if ((s = send(BOLT_, x, z, a, 10, 3 * bo, id))) { s->r = .25f; s->size = 2.2f; s->end = 2; s->blast = 1.8f + .2f * k; s->blastDmg = 4 * bo; s->mini = true; } break;
    case STAFF: wave(P.x, P.z, 2.6f, hue, .5f); for (int i = 0; i < 8 + 2 * k; i++) { const float q = a + i * 6.283f / (8 + 2 * k); if ((s = send(ORB_, P.x + sinf(q) * .4f, P.z + cosf(q) * .4f, q, 7, 3.4f * bo, id))) s->curve = 1.5f; } sfx(S_arc_big, 1.1f); break;
    case STAFF2: for (int i = 0; i < 3 + 2 * k; i++) { Later* q = soon(L_GEM, 0, .42f + i * .09f, 0, 0); if (q) { q->a = i * 6.283f / (3 + 2 * k); q->dmg = 1.8f * bo; q->n = i; } } break;
  }
}
static int nearFoe(float x, float z, unsigned skip) { int b = -1; float bd = 6; for (int i = 0; i < MAXFOES; i++) if (foes[i].on && foes[i].hp > 0 && !(skip >> i & 1)) { const float d = len2(foes[i].x - x, foes[i].z - z); if (d < bd) { bd = d; b = i; } } return b; }
static void lands(Shot& s, Foe& f, int i) {                   // what a better weapon's shot does when it hits
  if (s.id == BOW2) { chill(f, 2, false); for (int k = 0; k < 5; k++) bit(s.x, .5f, s.z, 1, 0xbff0ff, .09f); } else if (s.id == BOW3) burn(f, s.dmg, s.id);
  else if (s.id == CROSSBOW2) { wave(s.x, s.z, 1, 0xff9a3c, .25f); for (int k = 0; k < MAXFOES; k++) if (k != i && foes[k].on && foes[k].hp > 0 && len2(foes[k].x - s.x, foes[k].z - s.z) < 1 + foes[k].r) strike(foes[k], s.dmg * .3f, 0, 0, false, RANGE); }
  else if (s.id == STAFF2 && !s.mini) for (int k = -1; k < 2; k++) { const float a = atan2f(s.dx, s.dz) + k * 1.1f; Shot* q = send(GEMSHOT, s.x + sinf(a) * .2f, s.z + cosf(a) * .2f, a, 7, s.dmg * .4f, STAFF2); if (q) { q->mini = true; q->life = .6f; q->hit = 1u << i; q->home = 7; q->size = .5f; } }
  else if (s.what == ORB_) for (int k = 0; k < MAXFOES; k++) if (k != i && !(s.hit >> k & 1) && foes[k].on && foes[k].hp > 0 && len2(foes[k].x - s.x, foes[k].z - s.z) < 1.2f + foes[k].r) strike(foes[k], s.dmg / 2, 0, 0, false, MAGIC);
}
static void ended(Shot& s) {
  s.on = false; const int st = s.id ? styleOf(s.id) : 0;
  if (s.blast > 0) { const uint32_t c = s.id == BOW2 ? 0x8fe8ff : s.id == CROSSBOW2 ? 0xff8a3c : 0xffc857; if (blast(s.x, s.z, s.blast, s.blastDmg, st, c)) volleyHit(s); shake = fmaxf(shake, .2f);
    if (s.end == 1) { for (int i = 0; i < MAXFOES; i++) if (foes[i].on && len2(foes[i].x - s.x, foes[i].z - s.z) < s.blast + foes[i].r) chill(foes[i], 1.8f + .5f * spellRank(s.id), true); for (int i = 0; i < 7; i++) spikes(s.x + sinf(i * .9f) * s.blast * .7f, s.z + cosf(i * .9f) * s.blast * .7f, i % 2 ? 0xc8f6ff : 0x8fe8ff, .6f); }
    if (s.end == 2) { Later* l = soon(L_POWDER, 0, .45f, s.x, s.z); if (l) { l->r = s.blast * 1.25f; l->dmg = s.blastDmg * 1.125f; } markerFor(s.x, s.z, s.blast * 1.25f, .45f, 0xff9a3c); } }
  else for (int i = 0; i < 3; i++) bit(s.x, .55f, s.z, 1.4f, s.mine ? 0xbffff6 : 0xff5d7a, .08f, 1.2f);
  if (s.volley && !struck_[s.volley]) { bool more = false; for (int i = 0; i < SHOTS; i++) if (shots[i].on && shots[i].volley == s.volley) more = true; if (!more && s.volley == volleyN) P.chain = 0; }
}
void shotsTick(float dt) {
  if (P.volleyAt > 0) P.volleyAt -= dt; for (int i = 0; i < SPIKES; i++) spike[i].t += dt;
  for (int i = 0; i < SHOTS; i++) {
    Shot& s = shots[i]; if (!s.on) continue; if (s.home > 0) { const int t = nearFoe(s.x, s.z, s.hit); if (t >= 0) { const float v = len2(s.dx, s.dz), a = atan2f(s.dx, s.dz), b = a + clampf(turnBy(atan2f(foes[t].x - s.x, foes[t].z - s.z) - a), -s.home * dt, s.home * dt); s.dx = sinf(b) * v; s.dz = cosf(b) * v; } }
    if (s.curve) { const float c = cosf(s.curve * dt), n = sinf(s.curve * dt), dx = s.dx; s.dx = dx * c + s.dz * n; s.dz = -dx * n + s.dz * c; s.curve *= expf(-dt * 2.5f); } s.life -= dt; if (s.mine && chance() < dt * 14 && s.what >= ORB_) bit(s.x, .55f, s.z, .5f, s.what == HOUND ? 0xff9a3c : s.id == STAFF2 ? 0x9ffff0 : 0xb78bff, .06f, .6f);
    const int steps = len2(s.dx, s.dz) * dt > .25f ? 3 : 1; for (int q = 0; q < steps && s.on; q++) {
      if (s.life > 0 && s.mine) for (int k = 0; k < MAXFOES; k++) { Foe& f = foes[k]; if (!f.on || f.hp <= 0 || f.born > 0 || f.y > 2.4f || (s.hit >> k & 1) || len2(f.x - s.x, f.z - s.z) >= f.r + s.r) continue; s.hit |= 1u << k; strike(f, s.dmg, s.dx * .05f, s.dz * .05f, s.big, s.id ? styleOf(s.id) : MELEE); lands(s, f, k); volleyHit(s); if (s.blast > 0 || !s.pierce) s.life = 0; break; }
      if (s.life > 0) { s.x += s.dx * dt / steps; s.z += s.dz * dt / steps; } if (s.life > 0 && !openAir(s.x, s.z)) { if (s.mine) hitWall(s.x, s.z, .5f, s.dmg); s.life = 0; }
      Room& r = here(); for (int c = 0; c < r.crateN && s.life > 0; c++) if (r.crates[c].on && fabsf(r.crates[c].x - s.x) < .5f && fabsf(r.crates[c].z - s.z) < .5f) { if (s.mine) hitCrate(c, s.pierce ? 9 : s.dmg); if (!s.pierce) s.life = 0; } for (int c = 0; c < r.solidN; c++) if (r.solids[c].h > .6 && s.x > r.solids[c].x0 && s.x < r.solids[c].x1 && s.z > r.solids[c].z0 && s.z < r.solids[c].z1) s.life = 0;
      if (s.life > 0 && !s.mine && nearMe(s.x, s.z, .36f) && P.roll <= 0 && hover() < .8f) { s.life = 0; heroHurt(s.dx, s.dz); }
      if (s.life <= 0) ended(s); }
  }
  for (int i = 0; i < LATERS; i++) {
    Later& l = later[i]; if (!l.on) continue; l.t += dt; if (l.t < l.dur) continue; l.on = false; const int st = l.id ? styleOf(l.id) : MELEE;
    switch (l.what) {
      case L_CAST: if (P.down <= 0) cast(l); break;
      case L_RAIN: { const uint32_t c = l.id == BOW2 ? 0x8fe8ff : l.id == BOW3 ? 0xff8a3a : 0x8dff7a; blast(l.x, l.z, l.r, l.dmg, st, c); if (l.id != BOW) for (int k = 0; k < MAXFOES; k++) if (foes[k].on && len2(foes[k].x - l.x, foes[k].z - l.z) < l.r + foes[k].r) { if (l.id == BOW2) chill(foes[k], 3, false); else burn(foes[k], l.dmg * .44f, l.id); } break; }
      case L_METEOR: blast(l.x, l.z, l.r, l.dmg, st, l.id == STAFF2 ? 0x5ff5e0 : 0xb78bff); shake = fmaxf(shake, .24f); break;
      case L_SPIN: { wave(P.x, P.z, l.r, 0xffc857, .22f); for (int k = 0; k < MAXFOES; k++) if (foes[k].on && foes[k].hp > 0 && len2(foes[k].x - P.x, foes[k].z - P.z) < l.r + foes[k].r) { const float a = atan2f(foes[k].x - P.x, foes[k].z - P.z); strike(foes[k], l.dmg, sinf(a) * .8f, cosf(a) * .8f, false, MELEE); } crates(P.x, P.z, l.r, 9); cutShots(P.x, P.z, l.r, 0, 9); sfx(S_swing_dash, .9f); break; }
      case L_WAVE: { Shot* s = send(CRESCENT, l.x, l.z, l.a, 9, l.dmg, SWORD2); if (s) { s->r = .75f; s->pierce = s->big = true; s->life = 2.2f; } sfx(S_swing_big); break; }
      case L_SPIKE: spikes(l.x, l.z, l.n % 2 ? 0x7a3fd0 : 0xc77dff, 1.1f); for (int k = 0; k < MAXFOES; k++) if (foes[k].on && foes[k].hp > 0 && cut_[k] < 2 && len2(foes[k].x - l.x, foes[k].z - l.z) < .85f + foes[k].r) { cut_[k]++; strike(foes[k], l.dmg, sinf(l.a), cosf(l.a), false, MELEE); } crates(l.x, l.z, .9f, 9); sfxAt(S_crumble, l.x, l.z, .8f, .8f + l.n * .05f); break;
      case L_POWDER: blast(l.x, l.z, l.r, l.dmg, RANGE, 0xff9a3c); shake = fmaxf(shake, .4f); break;
      case L_GEM: { const float t = l.dur, a = l.a + t * 4 + t * t * 5, x = P.x + sinf(a) * 1.1f, z = P.z + cosf(a) * 1.1f; const int f = nearFoe(x, z, 0); Shot* s = send(GEMSHOT, x, z, f >= 0 ? atan2f(foes[f].x - x, foes[f].z - z) : P.aim, 10, l.dmg, STAFF2); if (s) { s->home = 6; s->life = 1.4f; s->size = 1.1f; } sfx(S_gem_go, .8f); break; }
      case L_BURN: { Foe& f = foes[(int)l.n]; if (f.on && f.hp > 0) { for (int k = 0; k < 4; k++) bit(f.x, .4f, f.z, 1, k % 2 ? 0xffc25a : 0xff7a2a, .1f, 2); strike(f, l.dmg, 0, 0, false, st); } break; }
      case L_ROCK: wave(l.x, l.z, 1.05f, 0xffb35a); for (int k = 0; k < 9; k++) bit(l.x, .3f, l.z, 3, STONE[k & 3], .18f, 3.4f); shake = fmaxf(shake, .12f); sfxAt(S_crumble, l.x, l.z, 1.2f); sfxAt(S_boom, l.x, l.z, .45f, 1.4f); if (nearMe(l.x, l.z, 1.05f)) heroHurt(P.x - l.x, P.z - l.z); break;
    }
  }
}
void drawShots(Buf& S, Buf& C) {
  const Col black = {0, 0, 0}, white = {1, 1, 1}; const Paint g = {0, black, 1, 1}, n = {0, black, .4f, 1}; const V3 o = v3(0, 0, 0);
  for (int i = 0; i < SHOTS; i++) { const Shot& s = shots[i]; if (!s.on) continue; const M m = mAt(s.x, .55f, s.z) * rotY(atan2f(s.dx, s.dz)) * mScale(s.size, s.size, s.size);
    const Col c = hex(!s.mine ? 0xff5d7a : s.id == BOW2 ? 0x8fe8ff : s.id == BOW3 || s.id == CROSSBOW2 ? 0xff8a3a : s.id == STAFF2 ? 0x5ff5e0 : s.id == STAFF ? 0xb78bff : s.id == SWORD3 ? 0xc77dff : s.what == CRESCENT ? 0xbfd8ff : 0x8dff7a);
    switch (s.what) {
      case ARROW: box(S, m, v3(.04f, .04f, .5f), v3(0, 0, -.05f), hex(0xe9d2a8), g); box(S, m, v3(.1f, .1f, .14f), v3(0, 0, .26f), s.big || s.id >= BOW2 ? c : hex(0xcfd6e6), g); box(S, m, v3(.14f, .03f, .1f), v3(0, 0, -.27f), hex(0x5ff5e0), g); if (s.big || s.id >= BOW2) box(C, m, v3(.2f, .2f, .7f), o, c, (Paint){0, black, 1, .3f}); break;
      case BOLT_: box(S, m, v3(.05f, .05f, .34f), o, hex(0xe9d2a8), g); box(S, m, v3(.1f, .1f, .12f), v3(0, 0, .2f), s.id == CROSSBOW2 ? c : hex(0xffc857), g); break;
      case ORB_: case FOEORB: { const M q = m * rotXYZ(clock_ * 7, clock_ * 5, 0); box(S, q, v3(.2f, .2f, .2f), o, s.mine ? mix(c, white, .4f) : c, g); box(C, q, v3(.34f, .34f, .34f), o, c, (Paint){0, black, 1, .4f}); break; }
      case GEMSHOT: { const M q = m * rotZ(clock_ * 8); box(S, q, v3(.12f, .12f, .34f), o, c, g); box(S, q, v3(.06f, .06f, .44f), o, white, g); break; }
      case CRESCENT: for (int k = -3; k <= 3; k++) box(C, m * rotY(k * .3f), v3(.27f, .05f, .16f + .04f * (3 - abs(k))), v3(0, 0, .55f), mix(c, white, k ? .2f : .6f), (Paint){0, black, 1, .8f}); break;
      case HOUND: { const float r = clock_ * 17; const M q = m * mAt(0, -.1f + fabsf(sinf(r * .5f)) * .14f, 0) * mScale(1.35f, 1.35f, 1.35f); const Col H = hex(0xffc25a); box(S, q, v3(.2f, .18f, .34f), v3(0, 0, -.08f), c, g); box(S, q, v3(.22f, .2f, .2f), v3(0, .12f, .17f), c, g); box(S, q, v3(.12f, .09f, .13f), v3(0, .08f, .31f), H, g); for (int k = -1; k < 2; k += 2) { box(S, q, v3(.05f, .1f, .05f), v3(k * .075f, .26f, .13f), H, g); for (int e = 0; e < 2; e++) box(S, q * mAt(k * .07f, -.08f, e ? .06f : -.2f) * rotX(sinf(r + e * 2.2f + k) * .8f), v3(.05f, .17f, .05f), v3(0, -.07f, 0), c, g); } break; }
    } disc(C, s.x, .04f, s.z, .14f * s.size, c, .35f, 0, 8); }
  for (int i = 0; i < SPIKES; i++) if (spike[i].t < .55f) { const float t = spike[i].t, k = t < .12f ? t / .12f : 1 - fmaxf(0, t - .32f) / .23f; if (k < .02f) continue; for (int j = 0; j < 3; j++) { const float h = spike[i].h * k * (j ? .6f : 1); box(S, mAt(spike[i].x + (j ? sinf(j * 2.4f) * .3f : 0), h * .4f, spike[i].z + (j ? cosf(j * 2.4f) * .3f : 0)) * rotXYZ(j * .2f, j, .15f * j), v3(.17f, h, .17f), o, hex(spike[i].c), n, true); } }
  for (int i = 0; i < LATERS; i++) { const Later& l = later[i]; if (!l.on || l.t < 0) continue; const float k = k01(l.t / l.dur);
    if (l.what == L_ROCK) { const M m = mAt(l.a + (l.x - l.a) * k, 2.4f + (.3f - 2.4f) * k * k + 2.2f * arch(k), l.dmg + (l.z - l.dmg) * k) * rotXYZ(.3f, l.t * 9, 0); box(S, m, v3(.62f, .5f, .58f), o, hex(STONE[2]), n, true); box(S, m, v3(.4f, .42f, .46f), v3(.2f, .16f, .08f), hex(STONE[0]), n, true); }
    if (l.what == L_METEOR) { const M m = mAt(l.x - 3 * (1 - k), 8 - 7.7f * k * k, l.z - (1 - k)) * rotXYZ(l.t * 8, l.t * 6, 0); const Col c = hex(l.id == STAFF2 ? 0x5ff5e0 : 0xb78bff); box(S, m, v3(.6f, .6f, .6f), o, mix(c, white, .4f), g); box(C, m, v3(.95f, .95f, .95f), o, c, (Paint){0, black, 1, .4f}); }
    if (l.what == L_RAIN) for (int q = 0; q < 14; q++) { const float a = q * 2.4f, d = sqrtf((q + .5f) / 14) * l.r, y = 7 * (1 - k01(k * 1.15f - (q % 5) * .03f)); box(S, mAt(l.x + sinf(a) * d, y + .3f, l.z + cosf(a) * d), v3(.05f, .6f, .05f), o, hex(l.id == BOW2 ? 0xd8f6ff : l.id == BOW3 ? 0xff8a3a : 0xe9d2a8), g); }
    if (l.what == L_GEM) { const float a = l.a + l.t * 4 + l.t * l.t * 5, up = smooth(l.t / .2f); box(S, mAt(P.x + sinf(a) * 1.1f, .1f + up * .68f, P.z + cosf(a) * 1.1f) * rotY(a), v3(.12f, .34f * up + .02f, .12f), o, hex(0x5ff5e0), g); } }
}
