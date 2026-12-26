// The enemies of The Stairwell: what they do is lib/mobs.js, how they are built is lib/cast.js, when they come is lib/rooms.js.
// Every attack is shown first, then leaves an opening
#include "world.h"
Foe foes[MAXFOES];
static int trail[CELLS]; static float trailAt; static int trailIn = -1;
int alive() { int n = 0; for (int i = 0; i < MAXFOES; i++) if (foes[i].on && foes[i].hp > 0) n++; return n; }
void foesClear() { memset(foes, 0, sizeof foes); trailIn = -1; }
const char* champName(const Foe& f) { static const char* const N[4] = {"Gloop", "Old Grub", "Mudjaw", "Snaggle"}; return N[f.name & 3]; }
Foe* foeAdd(int kind, float x, float z, float born) {
  for (int i = 0; i < MAXFOES; i++) if (!foes[i].on) { Foe& f = foes[i]; memset(&f, 0, sizeof f); f.on = true; f.kind = kind; f.hp = f.max = floorf(SPEC[kind].hp * tierHp(D.tier, kind == FELLA) + .5f); f.r = SPEC[kind].r; f.x = f.x0 = x; f.z = f.z0 = z; f.born = f.bornIn = born; f.cd = .7f + chance() * 1.3f; f.side = chance() < .5f ? -1 : 1; f.t = chance(0, 3); f.ry = chance(0, 6.3f); return &f; }
  return 0;
}
void foesEnter() {
  foesClear(); bossClear(); const Room& r = here(); RoomState& s = st[cur]; if (s.done) return; if (r.type == BOSS) { Foe* f = foeAdd(FELLA, 0, 0, 0); if (f) { f->cd = 1.1f; f->ry = atan2f(P.x, P.z); } } s.last = 0; s.waveT = -1; s.kids = 0;
  for (int i = 0; i < r.foeN; i++) { const Born& b = r.foes[i]; Foe* f = foeAdd(b.kind, b.x, b.z, 0); if (!f) break; f->champ = b.champ; f->name = b.name; f->hp = f->max = b.hp; f->r = b.r; f->cd = b.cd; f->side = b.side; f->t = b.t; f->ry = b.ry; if (!fits(f->x, f->z, f->r, false)) tuck(f->x, f->z, f->r); f->x0 = f->x; f->z0 = f->z; s.last++; }
}
static int kindOf(char c) { return c == 's' ? JELLY : c == 'b' ? BIGJELLY : c == 'z' ? SHAMBLER : c == 'a' ? GOBLIN : c == 'o' ? BOMB : NEST; }
bool foesMore(float dt) {                                     // the rest come up out of the floor, away from you
  const Room& r = here(); RoomState& s = st[cur]; if (r.planned <= s.last) return false; if (!s.live || P.down > 0) return true; if (s.waveT < 0) { s.waveT = 1.1f; say("More are coming"); shake = fmaxf(shake, .12f); }
  if ((s.waveT -= dt) > 0) return true; s.waveT = -1; float used[8][2]; int n = 0;
  for (const char* c = r.waves[1]; *c; c++) { float bx = 0, bz = 0; for (int t = 0; t < 80; t++) { const Spot& q = r.spots[(int)(chance() * r.spotN) % r.spotN]; bx = q.x; bz = q.z; bool ok = t > 50 || len2(bx - P.x, bz - P.z) > 3; for (int i = 0; i < n; i++) if (len2(used[i][0] - bx, used[i][1] - bz) < 1.6f) ok = false; if (blocked(bx, bz, .3f)) ok = false; if (ok) break; }
    used[n][0] = bx; used[n++][1] = bz; Foe* f = foeAdd(kindOf(*c), bx, bz, .7f); if (f && !fits(bx, bz, f->r, false)) tuck(f->x, f->z, f->r); s.last++; for (int k = 0; k < 8; k++) bit(bx, .3f, bz, 2.6f, 0xffb347); }
  return true;
}
// ---------- the way round walls: steps from every square to yours, worked out a few times a second for everyone ----------
static void trails() {
  if (trailIn == cur && clock_ - trailAt < .35f) return; trailIn = cur; trailAt = clock_; for (int i = 0; i < CELLS; i++) trail[i] = -1; static Spot todo[CELLS]; int n = 0;
  const Spot o = {(int8_t)clampf(floorf(P.x + .5f), -SIDE, SIDE), (int8_t)clampf(floorf(P.z + .5f), -SIDE, SIDE)}; todo[n++] = o; trail[cellI(o.x, o.z)] = 0;
  for (int i = 0; i < n; i++) for (int d = 0; d < 4; d++) { const int x = todo[i].x + DIRS[d][0], z = todo[i].z + DIRS[d][1]; if (!cellOf(here(), x, z) || trail[cellI(x, z)] >= 0 || blocked(x, z, .3f)) continue; trail[cellI(x, z)] = trail[cellI(todo[i].x, todo[i].z)] + 1; const Spot q = {(int8_t)x, (int8_t)z}; todo[n++] = q; }
}
static int stepsAt(int x, int z) { return x < -SIDE || x > SIDE || z < -SIDE || z > SIDE ? -1 : trail[cellI(x, z)]; }
static void wayTo(Foe& f, float ux, float uz, float& wx, float& wz) {
  wx = ux; wz = uz; if (--f.look < 0) { f.look = 6; const float r = fminf(.45f, f.r * .95f), dx = P.x - f.x, dz = P.z - f.z; const int n = (int)ceilf(len2(dx, dz) / .4f); f.direct = true; for (int i = 1; i < n && f.direct; i++) if (blocked(f.x + dx * i / n, f.z + dz * i / n, r)) f.direct = false; }
  if (f.direct) return; trails(); const int x = (int)floorf(f.x + .5f), z = (int)floorf(f.z + .5f); int bd = stepsAt(x, z), bx = 0, bz = 0; bool any = false; if (bd < 0) bd = 999;
  for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { const int n = stepsAt(x + a, z + b); if (n < 0 || (!a && !b) || (a && b && (stepsAt(x + a, z) < 0 || stepsAt(x, z + b) < 0))) continue; if (n < bd) { bd = n; bx = x + a; bz = z + b; any = true; } }
  if (!any) return; const float dx = bx - f.x, dz = bz - f.z, l = len2(dx, dz); if (l < .001f) return; wx = dx / l; wz = dz / l;
}
// ---------- being hit ----------
static void begin(Foe& f, int act) {
  const int me = &f - foes; const float reach = 3.2f, dx = P.x - f.x, dz = P.z - f.z, d = len2(dx, dz); unmark(me); f.act = act; f.at = 0; f.n = 0; f.again = false; f.face = atan2f(dx, dz); f.vx = f.vz = 0; f.ax = P.x; f.az = P.z; f.y = 0; if (act == POUNCE) { const float l = fminf(reach, d); f.ax = f.x + sinf(f.face) * l; f.az = f.z + cosf(f.face) * l; }
}
static void burst(Foe& f, uint32_t c, int n) { for (int i = 0; i < n; i++) bit(f.x, .35f, f.z, 3, c, .15f, 3.4f); }
static uint32_t hue(const Foe& f) { static const uint32_t C[KINDS] = {0x6fdc6a, 0x4f9dff, 0x8fb87a, 0x8fb87a, 0xff8a4a, 0x6fdc6a, 0x7fa86c}; return C[f.kind]; }
static const uint8_t STYLE_[KINDS] = {MAGIC, MAGIC, MELEE, RANGE, MAGIC, MAGIC, MELEE};
static void died(Foe& f, bool blew) {
  const int me = &f - foes; f.dead = .001f; f.act = NOTHING; unmark(me); kills++; if (!blew) burst(f, hue(f), 12); wave(f.x, f.z, 1, hue(f)); if (blew) { f.on = false; }
  if (f.kind == BIGJELLY) for (int k = -1; k < 2; k += 2) { float x = f.x + k * .55f, z = f.z + (chance() - .5f) * .6f; tuck(x, z, .36f); Foe* q = foeAdd(JELLY, x, z, .25f); if (q) q->cd = fmaxf(q->cd, .9f); }
  ::me.stat[2]++; saveSoon = true; if (f.kind == FELLA) { bossWon(); shake = .6f; for (int i = 0; i < MAXFOES; i++) if (&foes[i] != &f && foes[i].on && foes[i].hp > 0) { foes[i].hp = 0; foes[i].dead = .001f; foes[i].act = NOTHING; unmark(i); } return; }
  const float odds = tierOdds(D.tier); int g; drop(STYLE_[f.kind] == MAGIC ? GEL : CLOTH, f.x, f.z); if (chance() < .05f) drop(POTION, f.x - .3f, f.z + .2f); if (chance() < .2f) drop(COIN, f.x + .3f, f.z);
  if (chance() < (f.champ ? .45f : SPEC[f.kind].human ? .07f : .02f) * odds && (g = findGear())) drop(g, f.x - .35f, f.z); if (chance() < (f.champ ? .25f : .03f) * odds && (g = findWeapon(false))) drop(g, f.x + .35f, f.z);
  if (f.champ) { for (int i = 0; i < 4; i++) drop(COIN, f.x + cosf(i * 1.6f) * .7f, f.z + sinf(i * 1.6f) * .7f); drop(HEART, f.x, f.z + .5f); char s[40]; snprintf(s, sizeof s, "%s is down", champName(f)); say(s); }
}
void strike(Foe& f, float dmg, float kx, float kz, bool big, int style) {
  if (f.hp <= 0) return; const Spec& s = SPEC[f.kind]; const int own = STYLE_[f.kind]; float e = 1; if (style >= 0) { if ((style + 1) % 3 == own) e = 1.5f; else if ((own + 1) % 3 == style) e = .7f; } dmg *= e; if (f.kind == FELLA && f.stun > 0) dmg *= 1.5f;   // melee beats range, range beats magic, magic beats melee
  if (style >= 0) gainXp(style, fminf(dmg, f.hp) * (f.kind == FELLA ? 2.5f : 2.3f)); f.hp -= dmg; f.flash = .14f; f.kx += kx * 3 * s.mass; f.kz += kz * 3 * s.mass; combo++; stop_ = big ? .06f : .035f; if (big && shake < .2f) shake = .2f; const bool much = e > 1 || dmg >= 4.5f; { const float v = f.kind == FELLA ? 1 : .85f, low = f.kind == BIGJELLY ? .82f : 1; const int skin = f.kind == FELLA ? S_hit_hide : own == MAGIC ? S_hit_soft : S_hit_body; sfxAt(skin, f.x, f.z, v, low); if (style == MAGIC) sfxAt(S_zap, f.x, f.z, .55f); if (style == RANGE) sfxAt(S_arrow_hit, f.x, f.z, .7f); if (much) sfxAt(S_crit, f.x, f.z, .6f); if (f.hp <= 0 && f.kind != FELLA) sfxAt(own == MAGIC ? S_die_soft : S_die_body, f.x, f.z, 1, f.kind == BIGJELLY ? .75f : 1, .03f); }
  char t[12]; snprintf(t, sizeof t, "%d", (int)(dmg * 10 + .5f)); num(f.x + chance(-.2f, .2f), s.top + .25f, f.z, t, e < 1 ? 0xa79fc4 : much ? 0xffc857 : 0xffffff, much ? 3 : 2); for (int i = 0; i < 6; i++) bit(f.x, .4f, f.z, 2.6f, 0xbffff6);
  if (f.hp <= 0) { died(f, false); return; }
  if (f.kind == FELLA) return; f.hurtFor += dmg; if (f.champ || s.poise >= 99 || f.act == FLINCH || (!s.poise && (f.grace > 0 || (f.act && f.at > .28f)))) return;   // too late to stop that one
  if (s.poise) { if (f.hurtFor < s.poise || f.grace > 0) return; f.hurtFor = 0; } f.grace = s.poise ? 3 : 1.5f; begin(f, FLINCH);
}
// ---------- attacks ----------
static bool st_(Foe& f, int n, float at) { if (f.n != n || f.at < at) return false; f.n = n + 1; return true; }
static void jump(Foe& f, float wind, float air, float high, float dt) { const float k = (f.at - wind) / air; if (k < 0 || k >= 1) { f.y = 0; return; } if (!f.vx && !f.vz) { f.vx = (f.ax - f.x) / air; f.vz = (f.az - f.z) / air; } walkFoe(f.x, f.z, f.vx * dt, f.vz * dt, f.r * .8f); f.y = arch(k) * high; }
static bool doing(Foe& f, float dt) {                         // true when it is over
  const int me = &f - foes; const float t = f.at, s = sinf(f.face), c = cosf(f.face);
  switch (f.act) {
    case FLINCH: return t > .28f;
    case POUNCE: if (st_(f, 0, 0)) { marker(me, f.ax, f.az, f.kind == BIGJELLY ? .95f : .6f, .97f); sfxAt(S_hop, f.x, f.z, 1, f.kind == BIGJELLY ? .75f : 1, .55f); } jump(f, .55f, .42f, .75f, dt); if (t > .8f && t < 1.02f && nearMe(f.x, f.z, f.r + .32f) && f.y < .6f && hover() < .45f) heroHurt(f.vx, f.vz); if (st_(f, 1, .97f)) for (int q = 0; q < 6; q++) bit(f.x, .08f, f.z, 2, hue(f), .1f, 1.4f); return t > 1.55f;
    case LOB: if (st_(f, 0, .6f)) { sfxAt(S_slurp, f.x, f.z); lobGoo(f.x, f.z, f.ax, f.az, .75f); if (f.champ || D.tier > 4) for (int k = -1; k < 2; k += 2) lobGoo(f.x, f.z, f.ax + c * 1.7f * k, f.az - s * 1.7f * k, .9f); } return t > 1.1f;
    case SWIPE: { const float w = .6f; if (st_(f, 0, .05f)) { wedge(me, f.x + s * .5f, f.z + c * .5f, f.face, 1.55f, .85f, w - .05f); sfxAt(S_swing, f.x, f.z, 1, .85f, w - .08f); } if (t > w * .75f && t < w + .12f) walkFoe(f.x, f.z, s * 4.2f * dt, c * 4.2f * dt, f.r); if (st_(f, 1, w + .05f) && nearMe(f.x, f.z, 1.6f) && hover() < .55f && (fabsf(turnBy(atan2f(P.x - f.x, P.z - f.z) - f.face)) < 1 || nearMe(f.x, f.z, .5f))) heroHurt(s, c); return t > w + .75f; }
    case SHOT: if (t < .7f) f.face = atan2f(P.x - f.x, P.z - f.z); if (st_(f, 0, 1)) sfxAt(S_loose, f.x, f.z, .75f), shootArrow(f.x + s * .3f, f.z + c * .3f, sinf(f.face) * 8.6f, cosf(f.face) * 8.6f); return t > 1.35f;
    case SWELL: if (st_(f, 0, 0)) marker(me, f.x, f.z, 1.75f, 1.05f); f.flash = sinf(t * t * 26) > .2f ? .06f : 0; if (st_(f, 1, 1.05f)) { shake = fmaxf(shake, .2f); wave(f.x, f.z, 1.75f, 0xff9a3c); sfxAt(S_boom, f.x, f.z); burst(f, 0xff9a3c, 16); burst(f, 0xffe08a, 6); if (nearMe(f.x, f.z, 1.75f)) heroHurt(P.x - f.x, P.z - f.z); for (int i = 0; i < MAXFOES; i++) { Foe& o = foes[i]; if (&o != &f && o.on && o.hp > 0 && len2(o.x - f.x, o.z - f.z) < 1.75f + o.r) strike(o, 6, 0, 0, false); } f.hp = 0; died(f, true); } return false;
    case BIRTH: if (st_(f, 0, .9f)) { sfxAt(S_slurp, f.x, f.z, 1, .8f); st[cur].kids++; const float a = chance(0, 6.3f); float x = f.x + cosf(a) * 1.3f, z = f.z + sinf(a) * 1.3f; tuck(x, z, .36f); Foe* q = foeAdd(JELLY, x, z, .7f); if (q) q->cd = fmaxf(q->cd, .9f); burst(f, hue(f), 5); } return t > 1.2f;
    default: break;
    case CALL: if (st_(f, 0, .1f)) { char n[48]; snprintf(n, sizeof n, "%s calls for help", champName(f)); say(n); shake = fmaxf(shake, .2f); sfxAt(S_growl_low, f.x, f.z, 1, 1.2f); } if (st_(f, 1, .8f)) for (int k = -1; k < 2; k += 2) { float x = f.x + c * 1.6f * k, z = f.z - s * 1.6f * k; tuck(x, z, .36f); Foe* q = foeAdd(JELLY, x, z, .7f); if (q) q->cd = fmaxf(q->cd, .9f); } return t > 1.1f;
  }
  return true;
}
static int think(Foe& f, float d) {
  switch (f.kind) { case JELLY: return d < 3.4f ? POUNCE : 0; case BIGJELLY: return d < 6.5f ? d < 2 && chance() < .5f ? POUNCE : LOB : 0; case SHAMBLER: return d < 2 ? SWIPE : 0; case GOBLIN: return d < 8 ? SHOT : 0; case BOMB: return d < 1.35f ? SWELL : 0; default: return st[cur].kids < 6 && alive() < 9 ? BIRTH : 0; }
}
static void orbit(Foe& f, float ux, float uz, float d, float far, float m, float dt) {
  const float v = SPEC[f.kind].sp * dt * m, w = far - d, x = f.x, z = f.z, tx = -uz * f.side - ux * k01(w) * 1.2f + ux * k01(-w) * 1.2f, tz = ux * f.side - uz * k01(w) * 1.2f + uz * k01(-w) * 1.2f; walkFoe(f.x, f.z, tx * v, tz * v, f.r); if (len2(f.x - x, f.z - z) < v * .25f && (f.turnT += dt) > .25f) { f.turnT = 0; f.side *= -1; }
}
static void foeTick(Foe& f, float dt) {
  if (f.kind == FELLA) { bossTick(f, dt); return; } dt *= tierSpeed(D.tier);
  if (f.dead <= 0 && f.frozen > 0) { f.frozen -= dt; f.chill -= dt; f.flash -= dt; return; } if (f.chill > 0) { f.chill -= dt; if (chance() < dt * 8) bit(f.x, .5f, f.z, .5f, 0xbff0ff, .07f, .8f); dt *= .5f; }
  { const float sp = len2(f.x - f.x0, f.z - f.z0) / fmaxf(.001f, dt); f.sp += (fminf(9, sp) - f.sp) * fminf(1, dt * 9); f.x0 = f.x; f.z0 = f.z; } f.t += dt; f.flash -= dt; f.grace -= dt; f.hurtFor = fmaxf(0, f.hurtFor - dt * 2);
  if (f.dead > 0) { f.dead += dt; if (f.dead > .42f) f.on = false; return; } if (f.born > 0) { f.born -= dt; return; }
  const Spec& s = SPEC[f.kind]; walkFoe(f.x, f.z, f.kx * dt, f.kz * dt, f.r); { const float k = expf(-dt * 9); f.kx *= k; f.kz *= k; }
  if (s.sp > 0) for (int j = 0; j < MAXFOES; j++) { const Foe& o = foes[j]; if (&o == &f || !o.on || o.hp <= 0) continue; const float dx = f.x - o.x, dz = f.z - o.z, d = len2(dx, dz), w = (f.r + o.r) * .95f; if (d < w && d > .001f) walkFoe(f.x, f.z, dx / d * (w - d) * dt * 7, dz / d * (w - d) * dt * 7, f.r); }
  const float dx = P.x - f.x, dz = P.z - f.z, d = len2(dx, dz) + 1e-5f, ux = dx / d, uz = dz / d; const bool clear = sees(f.x, f.z, P.x, P.z), awake = st[cur].live && P.down <= 0;
  if (!f.act && awake) { f.cd -= dt; if (f.cd < 0 && (clear || f.kind == NEST)) { int k = 0; if (f.champ && !f.called && f.hp < f.max * .5f) { f.called = true; k = CALL; } else k = think(f, d); if (k && k != BIRTH && !f.champ) { int busy = 0; for (int j = 0; j < MAXFOES; j++) if (foes[j].on && foes[j].act > FLINCH && foes[j].act != BIRTH) busy++; if (busy >= 2 + D.tier / 4) { k = 0; f.cd = .25f + chance() * .4f; } } if (k) begin(f, k); } }
  if (f.act) {
    f.at += dt; const int k = f.act; if (doing(f, dt) && f.on && f.act == k) { const bool more = f.champ && !f.again && k != FLINCH && k != CALL && k != BIRTH && chance() < .55f; f.act = NOTHING; f.y = 0; f.cd = k == FLINCH ? fminf(f.cd, .35f) : s.cd0 + chance() * s.cd1; if (more && d < 6) { begin(f, k); f.again = true; } }
    if (f.on && f.act) f.ry = f.act == BIRTH ? f.ry : f.face; return;
  }
  float wx = ux, wz = uz; if (awake && f.kind != NEST) {
    wayTo(f, ux, uz, wx, wz); const float v = s.sp * dt;
    if (!clear) walkFoe(f.x, f.z, wx * v, wz * v, f.r);
    else if (f.kind == JELLY) { const float m = d > 1.2f ? .5f + .9f * fabsf(sinf(f.t * 3)) : 0; walkFoe(f.x, f.z, wx * v * m, wz * v * m, f.r); }
    else if (f.kind == GOBLIN) { if (d < 3.4f) walkFoe(f.x, f.z, -ux * v * 1.05f, -uz * v * 1.05f, f.r); else if (d > 5.6f) walkFoe(f.x, f.z, wx * v, wz * v, f.r); else orbit(f, ux, uz, d, 4.4f, .55f, dt); }
    else { const float stop = f.kind == BOMB ? 0 : f.r + 1.05f; if (d > stop) walkFoe(f.x, f.z, wx * v, wz * v, f.r); else orbit(f, ux, uz, d, stop, .4f, dt); }
  }
  if (f.kind != NEST && awake) { const float a = turnBy((clear ? atan2f(ux, uz) : atan2f(wx, wz)) - f.ry); f.ry += clampf(a, -9 * dt, 9 * dt); }
}
void foesTick(float dt) { for (int i = 0; i < MAXFOES; i++) if (foes[i].on) foeTick(foes[i], dt); }

// ---------- how they look ----------
static void crownOn(Buf& b, const M& m, float y, float s) { const Paint n = {0, {0, 0, 0}, .4f, 1}; box(b, m, v3(.38f * s, .1f * s, .38f * s), v3(0, y + .05f * s, 0), hex(0xffc857), n, true); for (int i = 0; i < 4; i++) box(b, m, v3(.09f * s, .13f * s, .09f * s), v3((i & 1 ? .145f : -.145f) * s, y + .15f * s, (i & 2 ? .145f : -.145f) * s), hex(i ? 0xffc857 : 0xff5d7a), n); }
static void drawJelly(Buf& b, Buf& c, const Foe& f, const M& root, float fade, float die) {
  const bool bigOne = f.kind == BIGJELLY, bomb = f.kind == BOMB; const float base = bigOne ? 1.5f : bomb ? .92f : .82f, w = fabsf(sinf(f.t * 3)), m = fminf(1, f.sp), t = f.at; const Col col = hex(hue(f)), core = bomb ? hex(0xffd27a) : col * .55f, dark = hex(0x17121f), white = hex(0xffffff);
  float sx = 1.08f - .16f * w * m, sy = .92f + .05f * sinf(f.t * 5) - .1f * w * m, sz = 1 + .24f * w * m, y = 0; if (bigOne) { const float q = sinf(f.t * 3.2f); sx = sz = 1 + .04f * q; sy = 1 - .06f * q; } if (bomb) y = fabsf(sinf(f.t * 9)) * .07f * m;
  float q = 0; if (f.act == POUNCE) q = t < .55f ? 1 - .45f * smooth(t / .4f) + (t > .4f ? .02f * sinf(t * 90) : 0) : t < .97f ? 1.25f - .2f * k01((t - .55f) / .42f) : 1 - .35f * arch((t - .97f) / .3f); if (f.act == LOB) q = t < .6f ? 1 - .35f * smooth(t / .5f) : 1 + .3f * arch((t - .6f) / .3f); if (f.act == FLINCH) q = 1 - .3f * arch(t / .28f);
  if (q > 0) { sy = q; sx = sz = 1 / sqrtf(fmaxf(.3f, q)); } if (f.act == SWELL) { const float k = 1 + .45f * smooth(t / 1.05f); sx = sz = k; sy = k * (1 + .06f * sinf(t * 40)); }
  sy *= 1 - die; sx *= 1 + die * .5f; sz *= 1 + die * .5f; if (sy < .03f || fade < .02f) return; const float s = base * fade; const M r = root * mAt(0, y, 0) * mScale(sx * s, sy * s, sz * s);
  const float fl = f.flash > 0 ? .8f : 0; const Paint in = {fl, white, bomb ? .6f : 0, 1}, plain = {fl, white, 0, 1}, gel = {fl, white, .25f, .74f}, g = {0, white, 1, 1};
  box(b, r, v3(.46f, .24f, .42f), v3(0, .19f, -.02f), core, in); for (int k = -1; k < 2; k += 2) { box(b, r, v3(.12f, .16f, .04f), v3(k * .15f, .25f, .42f), dark, plain); box(b, r, v3(.045f, .06f, .02f), v3(k * .15f + .02f, .285f, .443f), white, g); if (bomb) box(b, r * mAt(k * .15f, .35f, .43f) * rotZ(k * .35f), v3(.18f, .05f, .05f), v3(0, 0, 0), dark, plain); } box(b, r, v3(.13f, .03f, .03f), v3(0, .13f, .43f), dark, plain);
  if (bigOne) { box(b, r * mAt(-.14f, .22f, .12f) * rotZ(.6f), v3(.16f, .04f, .04f), v3(0, 0, 0), hex(0xe8e2d2), plain); box(b, r * mAt(.2f, .15f, .16f) * rotXYZ(.4f, .5f, .2f), v3(.1f, .1f, .03f), v3(0, 0, 0), hex(0xffc857), in); }
  if (bomb) { const M u = r * mAt(0, .5f, 0) * rotZ(.2f * sinf(f.t * 14)); box(b, u, v3(.2f, .07f, .2f), v3(0, 0, 0), hex(0x4a3b33), plain); box(b, u, v3(.05f, .16f, .05f), v3(0, .09f, 0), hex(0x4a3428), plain); box(b, u, v3(.1f, .12f, .1f), v3(0, .2f, 0), hex(0xffe08a), g); }
  box(c, r, v3(.84f, .3f, .82f), v3(0, .165f, 0), col, gel); box(c, r, v3(.62f, .16f, .6f), v3(0, .4f, 0), col * 1.12f, gel); box(c, r, v3(.16f, .06f, .12f), v3(-.18f, .49f, .12f), mix(col, white, .6f), gel); if (f.champ) crownOn(b, r, .52f, .8f);
}
static void drawPerson(Buf& b, Buf& c, const Foe& f, const M& root, float fade, float die) {
  const bool gob = f.kind == GOBLIN; const Col skin = hex(0x8fb87a), hair = hex(gob ? 0x2f4a30 : 0x3d4a32), shirt = hex(gob ? 0x2f4a30 : 0x6a5344), pants = hex(0x39402f), shoe = hex(0x2b2433), dark = hex(0x17121f), white = hex(0xffffff); const Paint n = {f.flash > 0 ? .8f : 0, white, 0, 1}, g = {0, white, 1, 1};
  V3 arm[2] = {v3(0, 0, -.1f), v3(0, 0, .1f)}, rig = v3(0, 0, 0); float leg = 0, bob = 0; const float t = f.at, step = f.t * 7.5f; if (f.sp > .25f && !f.act) { leg = sinf(step) * .7f; bob = fabsf(sinf(step)) * .05f; arm[0].x = -leg * .8f; arm[1].x = leg * .8f; rig = v3(.08f, 0, sinf(step) * .05f); }
  if (!gob && !f.act) { arm[0] = v3(-1.1f + sinf(f.t * 3) * .1f, 0, -.05f); arm[1] = v3(-.5f, 0, .15f); } if (gob && !f.act) arm[0] = v3(-.9f, 0, 0);
  if (f.act == SWIPE) { const float w = .6f, up = smooth(t / (w * .8f)), go = smooth((t - w) / .18f); arm[1] = v3(-1.35f, 0, lerp(1.5f * up, -1, go)); arm[0] = v3(-.5f * up, 0, -.4f); rig = v3(.12f * go, lerp(-.7f * up, .8f, go), 0); }
  if (f.act == SHOT) { const float k = smooth(t / .5f); arm[0] = v3(-1.5f * k, 0, 0); arm[1] = v3(-1.45f * k, t < 1 ? -.5f * k : .1f, .25f * k); rig.y = -.25f * k; } if (f.act == FLINCH) { const float k = arch(t / .28f); rig.x = -.4f * k; arm[0] = v3(-.6f * k, 0, -.8f * k); arm[1] = v3(-.6f * k, 0, .8f * k); } if (f.act == CALL) { arm[0] = v3(-2.4f, 0, -.6f); arm[1] = v3(-2.4f, 0, .6f); rig.x = -.15f; }
  if (die > 0) rig.x = -1.45f * smooth(f.dead / .26f); const float s = fade * (1 - k01((f.dead - .24f) / .18f)); if (s < .03f) return; const M r = root * mAt(0, bob + (die > 0 ? .12f * die : 0), 0) * mScale(s, s, s) * rotXYZ(rig.x, rig.y, rig.z);
  for (int i = 0; i < 2; i++) { const M l = r * mAt(i ? .11f : -.11f, .22f, 0) * rotX(i ? -leg : leg); box(b, l, v3(.15f, .17f, .17f), v3(0, -.07f, 0), pants, n, true); box(b, l, v3(.18f, .09f, .25f), v3(0, -.175f, .025f), shoe, n); }
  box(b, r, v3(.43f, .33f, .28f), v3(0, .385f, 0), shirt, n, true); box(b, r, v3(.45f, .06f, .3f), v3(0, .3f, 0), hex(0x4a3428), n); if (!gob) box(b, r, v3(.26f, .14f, .3f), v3(-.22f, .52f, 0), hex(MOSS), n, true);
  for (int i = 0; i < 2; i++) {
    const M a = r * mAt(i ? .27f : -.27f, .53f, 0) * rotXYZ(arm[i].x, arm[i].y, arm[i].z); box(b, a, v3(.12f, .15f, .16f), v3(0, -.055f, 0), shirt * 1.15f, n, true); box(b, a, v3(.11f, .13f, .14f), v3(0, -.19f, 0), skin, n, true);
    if (!gob && i) { box(b, a, v3(.07f, .07f, .5f), v3(0, -.2f, .2f), hex(0x5a4430), n, true); box(b, a, v3(.19f, .19f, .32f), v3(0, -.2f, .48f), hex(0x7a5a3a), n, true); for (int k = 0; k < 2; k++) box(b, a, v3(k ? .05f : .28f, k ? .28f : .05f, .05f), v3(0, -.2f, .52f), hex(0xd9d0bd), n); }
    if (gob && !i) { const Col wood = hex(0x9a6a3c); box(b, a, v3(.05f, .06f, .26f), v3(0, -.24f, .03f), wood, n, true); for (int k = -1; k < 2; k += 2) box(b, a * mAt(0, -.2f, .03f + k * .24f) * rotX(k * .5f), v3(.04f, .05f, .3f), v3(0, 0, 0), wood, n, true); if (f.act != SHOT || t >= 1) box(b, a, v3(.015f, .015f, .66f), v3(0, -.13f, .03f), hex(0xe9d2a8), g); else { box(b, a, v3(.03f, .46f, .03f), v3(0, -.1f, .03f), hex(0xe9d2a8), g); box(b, a, v3(.08f, .1f, .08f), v3(0, -.36f, .03f), hex(0xcfd6e6), g); } }
  }
  const M h = r * mAt(0, .56f, .01f) * rotZ(gob ? 0 : sinf(f.t * 2) * .08f); box(b, h, v3(.5f, .42f, .4f), v3(0, .22f, 0), skin, n, true); box(b, h, v3(.56f, .15f, .47f), v3(0, .43f, -.01f), hair, n, true); box(b, h, v3(.56f, .36f, .13f), v3(0, .26f, -.18f), hair, n, true);
  if (gob) { for (int k = -1; k < 2; k += 2) { box(b, h, v3(.08f, .38f, .42f), v3(k * .27f, .26f, -.02f), hair, n); box(b, h * mAt(k * .34f, .24f, .04f) * rotZ(k * .5f), v3(.24f, .1f, .05f), v3(0, 0, 0), skin, n, true); } box(b, h, v3(.2f, .12f, .2f), v3(0, .54f, -.1f), hair, n); }
  for (int k = -1; k < 2; k += 2) { box(b, h, v3(.09f, .1f, .02f), v3(k * .12f, .2f, .205f), dark, n); box(b, h, v3(.055f, .06f, .014f), v3(k * .12f, .195f, .216f), hex(gob ? 0x8dff7a : 0xff5d7a), g); } box(b, h, v3(.16f, .03f, .012f), v3(0, .08f, .205f), dark, n);
  if (f.champ) crownOn(b, h, .52f, .86f); (void)c;
}
static void drawNest(Buf& b, Buf& c, const Foe& f, const M& root, float fade, float die) {
  const float s = fade * (1 - die), p = f.act == BIRTH ? 1 + .5f * arch(f.at / .9f) : 1 + .05f * sinf(f.t * 3); if (s < .03f) return; const M r = root * mScale(s, s, s); const Col A = hex(0x3f6a4a), B = hex(0x6fdc6a), white = hex(0xffffff); const Paint n = {f.flash > 0 ? .8f : 0, white, 0, 1}, gel = {f.flash > 0 ? .8f : 0, white, .3f, .78f}, g = {0, white, 1, 1};
  box(b, r, v3(1.28f, .24f, 1.18f), v3(0, .12f, 0), A, n, true); box(b, r, v3(1, .24f, .94f), v3(0, .34f, 0), A * 1.1f, n, true); const M u = r * mAt(0, .5f, 0) * mScale(p, 2 - p > .4f ? 2 - p : .4f, p); box(b, u, v3(.2f, .24f, .2f), v3(0, .14f, 0), white, g); box(c, u, v3(.54f, .4f, .52f), v3(0, .16f, 0), B, gel);
  for (int i = 0; i < 7; i++) { const float a = i * .9f + .3f, x = cosf(a) * .55f, z = sinf(a) * .5f; box(b, r, v3(.24f, .22f, .24f), v3(x, .15f, z), B * .8f, n); box(b, r, v3(.08f, .09f, .08f), v3(x * 1.1f, .24f, z * 1.12f), hex(0xf4ffe0), g); }
}
void drawFoes(Buf& b, Buf& c) {
  const Col black = {0, 0, 0}; for (int i = 0; i < MAXFOES; i++) {
    const Foe& f = foes[i]; if (!f.on) continue; if (f.kind == FELLA) { drawFella(b, c, f, 2); continue; } const float k = f.born > 0 ? smooth(1 - f.born / f.bornIn) : 1, die = f.dead > 0 ? smooth(f.dead / .42f) : 0, big = f.champ ? 1.3f : 1; if (!die) disc(c, f.x, .035f, f.z, (f.r + .19f) * k / (1 + f.y * .5f), black, .45f, 0);
    const M root = mAt(f.x, f.y - (f.born > 0 && SPEC[f.kind].human ? .9f * (1 - k) : 0), f.z) * rotY(f.ry + (f.born > 0 ? f.born * 6 : 0)) * mScale(big, big, big); if (f.kind == NEST) drawNest(b, c, f, root, k, die); else if (SPEC[f.kind].human) drawPerson(b, c, f, root, k, die); else drawJelly(b, c, f, root, k, die);
    if (f.frozen > 0 && !die) { const Paint ice = {0, black, .6f, .5f}; box(c, mAt(f.x, 0, f.z) * rotY(f.t), v3(f.r * 2.3f, SPEC[f.kind].top * .8f, f.r * 2.3f), v3(0, SPEC[f.kind].top * .4f, 0), hex(0x8fe8ff), ice); }
    if (f.act == SHOT && f.at < 1) { const float s = sinf(f.face), q = cosf(f.face), w = .045f + (f.at > .7f ? .025f : 0); float l = .6f; while (l < 9 && openAir(f.x + s * l, f.z + q * l)) l += .3f; const float a = f.at > .7f ? .8f : .3f + .2f * sinf(f.at * 20); quad(c, v3(f.x - q * w, .07f, f.z + s * w), v3(f.x + q * w, .07f, f.z - s * w), v3(f.x + s * l + q * w, .07f, f.z + q * l - s * w), v3(f.x + s * l - q * w, .07f, f.z + q * l + s * w), hex(0xff5d7a), k01(a)); quad(c, v3(f.x + s * l - q * w, .07f, f.z + q * l + s * w), v3(f.x + s * l + q * w, .07f, f.z + q * l - s * w), v3(f.x + q * w, .07f, f.z - s * w), v3(f.x - q * w, .07f, f.z + s * w), hex(0xff5d7a), k01(a)); }
  }
}
