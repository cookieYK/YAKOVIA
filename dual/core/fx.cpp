// Sparks, numbers, warnings on the floor, and whatever is flying through the air
#include "world.h"
struct Bit { float x, y, z, vx, vy, vz, s, life; uint32_t c; };
struct Num { float x, y, z, t; char s[12]; uint32_t c; int k; };
struct Mark { float x, z, r, a, half, t, dur; int owner; uint32_t c; };
struct Wave { float x, z, r, t, dur; uint32_t c; };
struct Lob { float x0, z0, x, z, t, dur; };
struct Goo { float x, z, t; };
struct Arrow { float x, z, dx, dz, life; };
struct Drop { float x, z, t, x0, z0, wait; int what, n; bool on, left; };   // left: waits for you to fetch it
enum { BITS = 72, NUMS = 10, MARKS = 24, WAVES = 8, LOBS = 10, GOOS = 10, ARROWS = 16, DROPS = 32 }; static const float GOO = .95f, STAYS = 3.6f;
static Bit bits[BITS]; static Num nums[NUMS]; static Mark marks[MARKS]; static Wave waves[WAVES]; static Lob lobs[LOBS]; static Goo goos[GOOS]; static Arrow arrows[ARROWS]; static Drop drops[DROPS];
void fxClear() { memset(bits, 0, sizeof bits); memset(marks, 0, sizeof marks); memset(waves, 0, sizeof waves); memset(lobs, 0, sizeof lobs); memset(arrows, 0, sizeof arrows); memset(drops, 0, sizeof drops); for (int i = 0; i < NUMS; i++) nums[i].t = 9; for (int i = 0; i < GOOS; i++) goos[i].t = 99; }
void bit(float x, float y, float z, float v, uint32_t c, float s, float up) { for (int i = 0; i < BITS; i++) if (bits[i].life <= 0) { const float a = chance(0, 6.28f), q = chance(.3f, 1) * v; const Bit b = {x, y, z, sinf(a) * q, chance(.4f, 1) * up, cosf(a) * q, s * chance(.6f, 1.2f), chance(.25f, .55f), c}; bits[i] = b; return; } }
void num(float x, float y, float z, const char* s, uint32_t c, int k) { int o = 0; for (int i = 0; i < NUMS; i++) if (nums[i].t > nums[o].t) o = i; Num& n = nums[o]; n.x = x; n.y = y; n.z = z; n.t = 0; n.c = c; n.k = k; snprintf(n.s, sizeof n.s, "%s", s); }
void wave(float x, float z, float r, uint32_t c, float dur) { int o = 0; for (int i = 0; i < WAVES; i++) if (waves[i].t - waves[i].dur > waves[o].t - waves[o].dur) o = i; const Wave w = {x, z, r, 0, dur, c}; waves[o] = w; }
static void mark(const Mark& m) { int o = 0; for (int i = 0; i < MARKS; i++) if (marks[i].t - marks[i].dur > marks[o].t - marks[o].dur) o = i; marks[o] = m; }
void marker(int owner, float x, float z, float r, float dur) { const Mark m = {x, z, r, 0, 0, 0, owner >= 0 ? dur / tierSpeed(D.tier) : dur, owner, 0xff5d7a}; mark(m); }
void markerFor(float x, float z, float r, float dur, uint32_t c) { const Mark m = {x, z, r, 0, 0, 0, dur, -2, c}; mark(m); }
void wedge(int owner, float x, float z, float a, float r, float half, float dur) { const Mark m = {x, z, r, a, half, 0, dur / tierSpeed(D.tier), owner, 0xff5d7a}; mark(m); }
void unmark(int owner) { for (int i = 0; i < MARKS; i++) if (marks[i].owner == owner) marks[i].dur = 0; }
void lobGoo(float x0, float z0, float x, float z, float secs) { for (int i = 0; i < LOBS; i++) if (lobs[i].t >= lobs[i].dur) { secs /= tierSpeed(D.tier); const Lob l = {x0, z0, x, z, 0, secs}; lobs[i] = l; marker(-1, x, z, GOO, secs); return; } }
void shootArrow(float x, float z, float dx, float dz) { for (int i = 0; i < ARROWS; i++) if (arrows[i].life <= 0) { const Arrow a = {x, z, dx, dz, 2.6f}; arrows[i] = a; return; } }
void cutArrows(float x, float z, float r, float a, float arc) { for (int i = 0; i < ARROWS; i++) if (arrows[i].life > 0 && len2(arrows[i].x - x, arrows[i].z - z) < r && fabsf(turnBy(atan2f(arrows[i].x - x, arrows[i].z - z) - a)) <= arc) { arrows[i].life = 0; bit(arrows[i].x, .5f, arrows[i].z, 1.6f, 0xe9d2a8, .06f, 1.5f); } }
static void take(Drop& d) {
  d.on = false; const int i = d.what; char s[24]; if (isGear(i)) { if (me.owned[i]) return; keepGear(i); wave(P.x, P.z, 1, hueOf(i)); return; }
  if (i == HEART) { if (P.hp < P.max) P.hp++; num(P.x, 1.3f + P.y, P.z, "+20", 0x8dff7a, 2); sfx(S_heart); return; }
  if (i >= RAPID && i <= MAXHP) { if (i == RAPID) P.rapid = true; else if (i == POWER) P.power = true; else if (i == TRIPLE) P.triple = true; else if (i == BOOTS_) P.boots = true; else { P.max++; P.hp++; } snprintf(s, sizeof s, "%s", nameOf(i)); say(s, 3); wave(P.x, P.z, 1.2f, hueOf(i)); sfx(S_buff); return; }
  if (i <= CORE) haul.mat[i] += d.n; else put(i, d.n); snprintf(s, sizeof s, "+%d", d.n); num(P.x, 1.3f + P.y, P.z, s, hueOf(i), 1); if (i >= CORE) { char q[40]; snprintf(q, sizeof q, d.n > 1 ? "%s x%d" : "%s", nameOf(i), d.n); say(q); } sfx(i == COIN ? S_coin : i == GEL ? S_gel : i == CLOTH ? S_cloth : i == CORE ? S_core : i == POTION || i == GREATER ? S_potion : i <= CORE ? S_metal : S_buff);
}
static Drop* free_() { for (int i = 0; i < DROPS; i++) if (!drops[i].on) return &drops[i]; for (int i = 0; i < DROPS; i++) if (drops[i].what <= CLOTH) { take(drops[i]); return &drops[i]; } return 0; }
void toss(int item, int n, float x0, float z0, float x, float z, float wait) { if (!item) return; if (!fits(x, z, .1f, true)) tuck(x, z, .2f); Drop* o = free_(); if (o) { const Drop d = {x, z, 0, x0, z0, wait, item, n, true, isGear(item)}; *o = d; } }
void drop(int item, float x, float z, int n) { toss(item, n, x, z, x + chance(-.2f, .2f), z + chance(-.2f, .2f), 0); }
void gather() { for (int i = 0; i < DROPS; i++) if (drops[i].on) { if (drops[i].what == HEART) drops[i].on = false; else take(drops[i]); } }
bool lying(int item) { for (int i = 0; i < DROPS; i++) if (drops[i].on && drops[i].what == item) return true; return false; }
void fxTick(float dt, float real) {
  for (int i = 0; i < BITS; i++) { Bit& b = bits[i]; if (b.life <= 0) continue; b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= 12 * dt; if (b.y < .04f) { b.y = .04f; b.vy *= -.3f; } }
  for (int i = 0; i < NUMS; i++) nums[i].t += real; for (int i = 0; i < MARKS; i++) marks[i].t += dt; for (int i = 0; i < WAVES; i++) waves[i].t += dt;
  for (int i = 0; i < LOBS; i++) { Lob& l = lobs[i]; if (l.t >= l.dur) continue; l.t += dt; if (l.t < l.dur) continue; wave(l.x, l.z, GOO, 0x4f9dff); for (int k = 0; k < 8; k++) bit(l.x, .15f, l.z, 2.4f, 0x4f9dff, .13f, 2.4f);
    if (openAir(l.x, l.z)) { int o = 0; for (int k = 0; k < GOOS; k++) if (goos[k].t > goos[o].t) o = k; const Goo g = {l.x, l.z, 0}; goos[o] = g; } if (nearMe(l.x, l.z, GOO) && hover() < .6f) heroHurt(0, 0); }
  for (int i = 0; i < GOOS; i++) { Goo& g = goos[i]; if (g.t > STAYS) continue; g.t += dt; if (nearMe(g.x, g.z, GOO * .9f) && hover() < .3f) P.mired = fmaxf(P.mired, .18f); }
  for (int i = 0; i < ARROWS; i++) { Arrow& a = arrows[i]; if (a.life <= 0) continue; a.life -= dt; for (int k = 0; k < 2 && a.life > 0; k++) { a.x += a.dx * dt * .5f; a.z += a.dz * dt * .5f;
    if (nearMe(a.x, a.z, .36f) && P.roll <= 0 && hover() < .8f) { a.life = 0; heroHurt(a.dx, a.dz); } else if (!openAir(a.x, a.z) || blocked(a.x, a.z, .02f, .5f, 0)) { a.life = 0; for (int q = 0; q < 4; q++) bit(a.x, .5f, a.z, 1.6f, 0xe9d2a8, .06f, 1.5f); } } }
  for (int i = 0; i < DROPS; i++) { Drop& d = drops[i]; if (!d.on) continue; if (d.wait > 0) { d.wait -= dt; continue; } d.t += dt; if (d.t < .55f || P.down > 0 || (d.what == HEART && P.hp >= P.max)) continue; const float dx = P.x - d.x, dz = P.z - d.z, l = len2(dx, dz); if (!d.left && l < 1.7f && l > .01f) { const float v = fminf(l, (2.2f - l) * 5 * dt); d.x += dx / l * v; d.z += dz / l * v; }
    if (l < (d.left ? .55f : .4f) && hover() < 1) take(d); }
}
static void fan(Buf& c, const Mark& m, float r0, float r1, Col k, float a) { const int n = 9; for (int i = 0; i < n; i++) { const float p = m.a - m.half + 2 * m.half * i / n, q = p + 2 * m.half / n; quad(c, v3(m.x + sinf(p) * r0, .05f, m.z + cosf(p) * r0), v3(m.x + sinf(p) * r1, .05f, m.z + cosf(p) * r1), v3(m.x + sinf(q) * r1, .05f, m.z + cosf(q) * r1), v3(m.x + sinf(q) * r0, .05f, m.z + cosf(q) * r0), k, a); } }
void drawFx(Buf& S, Buf& C) {
  const Col black = {0, 0, 0}, blue = hex(0x4f9dff); const Paint glow = {0, black, 1, 1}, dull = {0, black, 0, 1};
  for (int i = 0; i < GOOS; i++) { const Goo& g = goos[i]; if (g.t > STAYS) continue; const float s = fminf(1, fminf(g.t / .16f, (STAYS - g.t) / .3f)) * GOO; if (s <= .02f) continue; disc(C, g.x, .03f, g.z, s, blue, .75f, .6f); disc(C, g.x - .2f * s, .036f, g.z - .1f * s, s * .4f, mix(blue, hex(0xffffff), .4f), .5f, .1f, 8); }
  for (int i = 0; i < MARKS; i++) { const Mark& m = marks[i]; if (m.t >= m.dur) continue; const float k = m.t / m.dur; const Col red = hex(m.c); if (m.half > 0) { fan(C, m, 0, m.r, red, .22f); fan(C, m, 0, m.r * k, red, .38f); } else { disc(C, m.x, .045f, m.z, m.r * k, red, .4f, .4f); ringFlat(C, m.x, .05f, m.z, m.r - .06f, m.r, red, .9f); } }
  for (int i = 0; i < WAVES; i++) if (waves[i].t < waves[i].dur) { const Wave& w = waves[i]; const float k = w.t / w.dur, r = w.r * ez('o', k); ringFlat(C, w.x, .06f, w.z, r * .8f, r, hex(w.c), .75f * (1 - k), 24); }
  for (int i = 0; i < BITS; i++) { const Bit& q = bits[i]; if (q.life > 0) { const float s = q.s * k01(q.life * 5); box(S, mAt(q.x, q.y, q.z) * rotXYZ(q.life * 9, q.life * 7, 0), v3(s, s, s), v3(0, 0, 0), hex(q.c), glow); } }
  for (int i = 0; i < LOBS; i++) { const Lob& l = lobs[i]; if (l.t >= l.dur) continue; const float k = l.t / l.dur, x = l.x0 + (l.x - l.x0) * k, z = l.z0 + (l.z - l.z0) * k, y = .8f * (1 - k) + arch(k) * 1.7f; box(S, mAt(x, y, z) * rotXYZ(l.t * 7, l.t * 5, 0), v3(.36f, .36f, .36f), v3(0, 0, 0), blue, dull, true); disc(C, x, .04f, z, .22f, black, .4f, 0, 8); }
  for (int i = 0; i < ARROWS; i++) { const Arrow& a = arrows[i]; if (a.life <= 0) continue; const M m = mAt(a.x, .55f, a.z) * rotY(atan2f(a.dx, a.dz)); box(S, m, v3(.05f, .05f, .5f), v3(0, 0, 0), hex(0xe9d2a8), glow); box(S, m, v3(.11f, .07f, .12f), v3(0, 0, .28f), hex(0xcfd6e6), glow); box(S, m, v3(.13f, .04f, .1f), v3(0, 0, -.25f), hex(0xff8a6a), glow); disc(C, a.x, .04f, a.z, .16f, black, .35f, 0, 6); }
  for (int i = 0; i < DROPS; i++) { const Drop& d = drops[i]; if (!d.on || d.wait > 0) continue; const float k = k01(d.t / .5f), x = lerp(d.x0, d.x, k), z = lerp(d.z0, d.z, k), y = .34f + .06f * sinf(d.t * 4) + arch(k) * .9f; const Col h = hex(hueOf(d.what)); iconSolid(S, x, y, z, sinf(d.t * 1.8f) * .7f, d.what, isGear(d.what) ? .062f : d.what >= RAPID ? .052f : .036f); disc(C, x, .04f, z, .22f, black, .4f, 0, 8);
    if (d.left || (d.what >= RAPID && d.what <= MAXHP) || d.what == CORE) { disc(C, x, .05f, z, .5f, h, .5f + .15f * sinf(d.t * 3), 0, 12); const V3 a = v3(x - .1f, .05f, z), b = v3(x + .1f, .05f, z), u = v3(0, 1.5f, 0); const Col o = {0, 0, 0}; (void)o; quad4(C, a, b, b + u, a + u, h, h, h, h, .16f * k); } }
}
void drawNums(Buf& T, const Camera& cam, int k) { float x, y; for (int i = 0; i < NUMS; i++) { const Num& q = nums[i]; if (q.t < .8f && project(cam, v3(q.x, q.y + .7f * ez('o', k01(q.t / .6f)), q.z), x, y)) centred(T, x, (float)(int)y, q.s, q.k * k, q.c, k01((.8f - q.t) * 4)); } }
