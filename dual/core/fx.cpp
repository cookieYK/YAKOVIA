// Sparks, numbers, warnings on the floor, and whatever is flying through the air
#include "world.h"
struct Bit { float x, y, z, vx, vy, vz, s, life; uint32_t c; };
struct Num { float x, y, z, t; char s[12]; uint32_t c; int k; };
struct Mark { float x, z, r, a, half, t, dur; int owner; };
struct Wave { float x, z, r, t, dur; uint32_t c; };
struct Lob { float x0, z0, x, z, t, dur; };
struct Goo { float x, z, t; };
struct Arrow { float x, z, dx, dz, life; };
struct Drop { float x, z, t; int what; bool on; };
enum { BITS = 72, NUMS = 10, MARKS = 24, WAVES = 8, LOBS = 10, GOOS = 10, ARROWS = 16, DROPS = 16 }; static const float GOO = .95f, STAYS = 3.6f;
static Bit bits[BITS]; static Num nums[NUMS]; static Mark marks[MARKS]; static Wave waves[WAVES]; static Lob lobs[LOBS]; static Goo goos[GOOS]; static Arrow arrows[ARROWS]; static Drop drops[DROPS];
void fxClear() { memset(bits, 0, sizeof bits); memset(marks, 0, sizeof marks); memset(waves, 0, sizeof waves); memset(lobs, 0, sizeof lobs); memset(arrows, 0, sizeof arrows); memset(drops, 0, sizeof drops); for (int i = 0; i < NUMS; i++) nums[i].t = 9; for (int i = 0; i < GOOS; i++) goos[i].t = 99; }
void bit(float x, float y, float z, float v, uint32_t c, float s, float up) { for (int i = 0; i < BITS; i++) if (bits[i].life <= 0) { const float a = chance(0, 6.28f), q = chance(.3f, 1) * v; const Bit b = {x, y, z, sinf(a) * q, chance(.4f, 1) * up, cosf(a) * q, s * chance(.6f, 1.2f), chance(.25f, .55f), c}; bits[i] = b; return; } }
void num(float x, float y, float z, const char* s, uint32_t c, int k) { int o = 0; for (int i = 0; i < NUMS; i++) if (nums[i].t > nums[o].t) o = i; Num& n = nums[o]; n.x = x; n.y = y; n.z = z; n.t = 0; n.c = c; n.k = k; snprintf(n.s, sizeof n.s, "%s", s); }
void wave(float x, float z, float r, uint32_t c, float dur) { int o = 0; for (int i = 0; i < WAVES; i++) if (waves[i].t - waves[i].dur > waves[o].t - waves[o].dur) o = i; const Wave w = {x, z, r, 0, dur, c}; waves[o] = w; }
static void mark(const Mark& m) { int o = 0; for (int i = 0; i < MARKS; i++) if (marks[i].t - marks[i].dur > marks[o].t - marks[o].dur) o = i; marks[o] = m; }
void marker(int owner, float x, float z, float r, float dur) { const Mark m = {x, z, r, 0, 0, 0, dur, owner}; mark(m); }
void wedge(int owner, float x, float z, float a, float r, float half, float dur) { const Mark m = {x, z, r, a, half, 0, dur, owner}; mark(m); }
void unmark(int owner) { for (int i = 0; i < MARKS; i++) if (marks[i].owner == owner) marks[i].dur = 0; }
void lobGoo(float x0, float z0, float x, float z, float secs) { for (int i = 0; i < LOBS; i++) if (lobs[i].t >= lobs[i].dur) { const Lob l = {x0, z0, x, z, 0, secs}; lobs[i] = l; marker(-1, x, z, GOO, secs); return; } }
void shootArrow(float x, float z, float dx, float dz) { for (int i = 0; i < ARROWS; i++) if (arrows[i].life <= 0) { const Arrow a = {x, z, dx, dz, 2.6f}; arrows[i] = a; return; } }
void drop(int what, float x, float z) { for (int i = 0; i < DROPS; i++) if (!drops[i].on) { const Drop d = {x + chance(-.2f, .2f), z + chance(-.2f, .2f), 0, what, true}; drops[i] = d; return; } }
void fxTick(float dt, float real) {
  for (int i = 0; i < BITS; i++) { Bit& b = bits[i]; if (b.life <= 0) continue; b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= 12 * dt; if (b.y < .04f) { b.y = .04f; b.vy *= -.3f; } }
  for (int i = 0; i < NUMS; i++) nums[i].t += real; for (int i = 0; i < MARKS; i++) marks[i].t += dt; for (int i = 0; i < WAVES; i++) waves[i].t += dt;
  for (int i = 0; i < LOBS; i++) { Lob& l = lobs[i]; if (l.t >= l.dur) continue; l.t += dt; if (l.t < l.dur) continue; wave(l.x, l.z, GOO, 0x4f9dff); for (int k = 0; k < 8; k++) bit(l.x, .15f, l.z, 2.4f, 0x4f9dff, .13f, 2.4f);
    if (openAir(l.x, l.z)) { int o = 0; for (int k = 0; k < GOOS; k++) if (goos[k].t > goos[o].t) o = k; const Goo g = {l.x, l.z, 0}; goos[o] = g; } if (nearMe(l.x, l.z, GOO) && hover() < .6f) heroHurt(0, 0); }
  for (int i = 0; i < GOOS; i++) { Goo& g = goos[i]; if (g.t > STAYS) continue; g.t += dt; if (nearMe(g.x, g.z, GOO * .9f) && hover() < .3f) P.mired = fmaxf(P.mired, .18f); }
  for (int i = 0; i < ARROWS; i++) { Arrow& a = arrows[i]; if (a.life <= 0) continue; a.life -= dt; for (int k = 0; k < 2 && a.life > 0; k++) { a.x += a.dx * dt * .5f; a.z += a.dz * dt * .5f;
    if (nearMe(a.x, a.z, .36f) && P.roll <= 0 && hover() < .8f) { a.life = 0; heroHurt(a.dx, a.dz); } else if (!openAir(a.x, a.z) || blocked(a.x, a.z, .02f, .5f, 0)) { a.life = 0; for (int q = 0; q < 4; q++) bit(a.x, .5f, a.z, 1.6f, 0xe9d2a8, .06f, 1.5f); } } }
  for (int i = 0; i < DROPS; i++) { Drop& d = drops[i]; if (!d.on) continue; d.t += dt; const float dx = P.x - d.x, dz = P.z - d.z, l = len2(dx, dz); if (d.t < .35f || P.down > 0) continue; if (d.what == 1 && P.hp >= HEARTS) continue; if (l < 1.7f && l > .01f) { const float v = fminf(l, (2.2f - l) * 5 * dt); d.x += dx / l * v; d.z += dz / l * v; }
    if (l < .4f) { d.on = false; if (d.what) { P.hp++; num(P.x, 1.3f + P.y, P.z, "+20", 0x8dff7a, 2); } else { coins++; num(P.x, 1.3f + P.y, P.z, "+1", 0xffc857, 1); } } }
}
static void fan(Buf& c, const Mark& m, float r0, float r1, Col k, float a) { const int n = 9; for (int i = 0; i < n; i++) { const float p = m.a - m.half + 2 * m.half * i / n, q = p + 2 * m.half / n; quad(c, v3(m.x + sinf(p) * r0, .05f, m.z + cosf(p) * r0), v3(m.x + sinf(p) * r1, .05f, m.z + cosf(p) * r1), v3(m.x + sinf(q) * r1, .05f, m.z + cosf(q) * r1), v3(m.x + sinf(q) * r0, .05f, m.z + cosf(q) * r0), k, a); } }
void drawFx(Buf& S, Buf& C) {
  const Col red = hex(0xff5d7a), black = {0, 0, 0}, blue = hex(0x4f9dff); const Paint glow = {0, black, 1, 1}, dull = {0, black, 0, 1};
  for (int i = 0; i < GOOS; i++) { const Goo& g = goos[i]; if (g.t > STAYS) continue; const float s = fminf(1, fminf(g.t / .16f, (STAYS - g.t) / .3f)) * GOO; if (s <= .02f) continue; disc(C, g.x, .03f, g.z, s, blue, .75f, .6f); disc(C, g.x - .2f * s, .036f, g.z - .1f * s, s * .4f, mix(blue, hex(0xffffff), .4f), .5f, .1f, 8); }
  for (int i = 0; i < MARKS; i++) { const Mark& m = marks[i]; if (m.t >= m.dur) continue; const float k = m.t / m.dur; if (m.half > 0) { fan(C, m, 0, m.r, red, .22f); fan(C, m, 0, m.r * k, red, .38f); } else { disc(C, m.x, .045f, m.z, m.r * k, red, .4f, .4f); ringFlat(C, m.x, .05f, m.z, m.r - .06f, m.r, red, .9f); } }
  for (int i = 0; i < WAVES; i++) if (waves[i].t < waves[i].dur) { const Wave& w = waves[i]; const float k = w.t / w.dur, r = w.r * ez('o', k); ringFlat(C, w.x, .06f, w.z, r * .8f, r, hex(w.c), .75f * (1 - k), 24); }
  for (int i = 0; i < BITS; i++) { const Bit& q = bits[i]; if (q.life > 0) { const float s = q.s * k01(q.life * 5); box(S, mAt(q.x, q.y, q.z) * rotXYZ(q.life * 9, q.life * 7, 0), v3(s, s, s), v3(0, 0, 0), hex(q.c), glow); } }
  for (int i = 0; i < LOBS; i++) { const Lob& l = lobs[i]; if (l.t >= l.dur) continue; const float k = l.t / l.dur, x = l.x0 + (l.x - l.x0) * k, z = l.z0 + (l.z - l.z0) * k, y = .8f * (1 - k) + arch(k) * 1.7f; box(S, mAt(x, y, z) * rotXYZ(l.t * 7, l.t * 5, 0), v3(.36f, .36f, .36f), v3(0, 0, 0), blue, dull, true); disc(C, x, .04f, z, .22f, black, .4f, 0, 8); }
  for (int i = 0; i < ARROWS; i++) { const Arrow& a = arrows[i]; if (a.life <= 0) continue; const M m = mAt(a.x, .55f, a.z) * rotY(atan2f(a.dx, a.dz)); box(S, m, v3(.05f, .05f, .5f), v3(0, 0, 0), hex(0xe9d2a8), glow); box(S, m, v3(.11f, .07f, .12f), v3(0, 0, .28f), hex(0xcfd6e6), glow); box(S, m, v3(.13f, .04f, .1f), v3(0, 0, -.25f), hex(0xff8a6a), glow); disc(C, a.x, .04f, a.z, .16f, black, .35f, 0, 6); }
  for (int i = 0; i < DROPS; i++) { const Drop& d = drops[i]; if (!d.on) continue; const float y = .3f + .06f * sinf(d.t * 4) + arch(d.t / .35f) * .5f; const M m = mAt(d.x, y, d.z) * rotY(d.t * 2.6f); if (d.what) { for (int k = -1; k < 2; k += 2) box(S, m * rotZ(k * .78f), v3(.13f, .26f, .11f), v3(k * -.045f, .05f, 0), hex(0xff5d7a), glow, k < 0); } else { box(S, m, v3(.24f, .24f, .06f), v3(0, 0, 0), hex(0xffc857), dull, true); box(S, m, v3(.1f, .14f, .07f), v3(0, 0, 0), hex(0xfff0b0), glow); } disc(C, d.x, .04f, d.z, .2f, black, .4f, 0, 8); }
}
void drawNums(Buf& T, const Camera& cam, int k) { float x, y; for (int i = 0; i < NUMS; i++) { const Num& q = nums[i]; if (q.t < .8f && project(cam, v3(q.x, q.y + .7f * ez('o', k01(q.t / .6f)), q.z), x, y)) centred(T, x, (float)(int)y, q.s, q.k * k, q.c, k01((.8f - q.t) * 4)); } }
