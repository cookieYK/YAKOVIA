// The Big Fella, from bossTick in index.html: slam, rocks, leap and charge. Every one is shown on the floor first and leaves an opening
#include "world.h"
struct Ring { float x, z, r, v; bool hit, on; }; enum { RINGS = 6 }; static Ring rings[RINGS]; struct Lane { float x, z, a, len, w, t, dur; }; static Lane lane;
void bossClear() { memset(rings, 0, sizeof rings); lane.dur = 0; }
static void ringOut(float x, float z, float v) { for (int i = 0; i < RINGS; i++) if (!rings[i].on) { const Ring r = {x, z, .8f, v, false, true}; rings[i] = r; return; } }
void bossAfter(float dt) {
  lane.t += dt; for (int i = 0; i < RINGS; i++) { Ring& w = rings[i]; if (!w.on) continue; w.r += w.v * dt; if (!w.hit && fabsf(len2(P.x - w.x, P.z - w.z) - w.r) < .2f + w.v * dt * .5f && hover() < .2f && P.roll <= 0 && P.down <= 0) { w.hit = true; heroHurt(P.x - w.x, P.z - w.z); } if (w.r > 12) w.on = false; }
}
void bossWon() { memset(rings, 0, sizeof rings); lane.dur = 0; }
static void go_(Foe& f, float dx, float dz) { walkFoe(f.x, f.z, dx, dz, f.r); }
void stagger(Foe& f, float secs, const char* s) { f.stun = secs; f.act = NOTHING; f.y = 0; f.cd = fmaxf(f.cd, 1); num(f.x, 3.3f, f.z, s, 0xffc857, 2); }
static bool st_(Foe& f, int n, float at) { if (f.n != n || f.at < at) return false; f.n = n + 1; return true; }
static float part(float t, float a, float b) { return k01((t - a) / (b - a)); }
void bossTick(Foe& f, float dt) {
  const float dx = P.x - f.x, dz = P.z - f.z, d = len2(dx, dz) + 1e-4f, ux = dx / d, uz = dz / d, face = atan2f(dx, dz); const bool rage = f.hp < f.max / 2; const float speed = SPEC[FELLA].sp * tierSpeed(D.tier), rate = rage ? 1.18f : 1;
  f.t += dt; f.flash -= dt; f.steady -= dt; if (f.dead > 0) { f.dead += dt; return; } if (!st[cur].live || P.down > 0 || bossIntro > 0) { f.ry += turnBy(face - f.ry) * k01(dt * 6); return; }
  if (f.chill > 0) { f.chill -= dt; dt *= .8f; }
  if (d < f.r + .28f && f.stun <= 0 && f.y < .5f) heroHurt(dx, dz);
  if (f.stun > 0) { f.stun -= dt; f.sp = 0; return; }
  if (rage && !f.called && f.y <= .1f) { f.called = true; f.act = ROAR; f.at = 0; f.n = 0; }
  if (!f.act) {
    f.ry = face; f.sp = speed; go_(f, ux * speed * (rage ? 1.25f : 1) * dt, uz * speed * (rage ? 1.25f : 1) * dt); if ((f.cd -= dt) >= 0) return;
    int l[4], n = 0; for (int k = STOMP; k <= CHARGE; k++) if (k != f.last && !(d > 4.2f && k == STOMP)) l[n++] = k; int k = l[(int)(chance() * n) % n]; if (d < 2.4f && chance() < .55f && f.last != STOMP) k = STOMP; if (!f.again) { f.again = true; k = LEAP; } f.last = k; f.act = k; f.at = 0; f.n = 0; f.face = face; f.vx = 0; return;
  }
  f.sp = 0; f.at += dt * rate; const float t = f.at; const float over = rage ? .6f : 1;
  switch (f.act) {
    case ROAR: f.ry = face; if (st_(f, 0, .15f)) { shake = .4f; say("Now he's angry"); sfx(S_roar_dog, 1, .75f); } if (st_(f, 1, .7f)) { for (int i = 0; i < 14; i++) { const float a = i / 14.f * 2 * PI_; foeShot(f.x, f.z, sinf(a) * 3.2f, cosf(a) * 3.2f); } for (int s = -1; s < 2; s += 2) { float x = s * 3.8f, z = P.z > 0 ? -3.8f : 3.8f; tuck(x, z, .36f); foeAdd(JELLY, x, z, .5f); } shake = .35f; } if (t > 1.25f) { f.act = NOTHING; f.cd = .8f * over; } break;
    case STOMP: f.ry = face; if (st_(f, 0, 0)) marker(-1, f.x, f.z, 2.3f, .85f / rate); if (st_(f, 1, .85f)) { shake = .45f; wave(f.x, f.z, 2.3f, 0xffb35a); sfx(S_boom); ringOut(f.x, f.z, 5.2f); if (nearMe(f.x, f.z, 2.3f) && P.y < .35f) heroHurt(dx, dz); } if (rage && st_(f, 2, 1.2f)) { shake = .3f; sfx(S_boom, .8f); ringOut(f.x, f.z, 6.4f); } if (t > (rage ? 1.7f : 1.5f)) { f.act = NOTHING; f.cd = 1.2f * over; } break;
    case ROCKS_: { f.ry = face; const int n = rage ? 5 : 3, i = f.n; if (i < n && t >= .45f + i * .36f) { f.n++; const float sp = i ? .9f : 0; float x = P.x + chance(-.5f, .5f) * sp + clampf(P.vx, -1, 1) * .9f, z = P.z + chance(-.5f, .5f) * sp + clampf(P.vz, -1, 1) * .9f; tuck(x, z, .3f); rockThrow(f.x + ux * .6f, f.z + uz * .6f, x, z, .85f); sfxAt(S_swing_big, f.x, f.z, 1, .8f); } if (t > .45f + n * .36f + .5f) { f.act = NOTHING; f.cd = 1.3f * over; } break; }
    case LEAP: if (t < .55f) f.ry = face; if (st_(f, 0, .55f)) { f.vx = f.x; f.vz = f.z; f.ax = P.x; f.az = P.z; tuck(f.ax, f.az, .9f); f.face = face; f.ry = face; marker(-1, f.ax, f.az, 1.9f, .8f / rate); sfx(S_growl_low, .7f, 1.3f); sfx(S_swing_big, 1, .6f); } if (f.n == 1 && t < 1.35f) { const float k = part(t, .55f, 1.35f); f.x = f.vx + (f.ax - f.vx) * k; f.z = f.vz + (f.az - f.vz) * k; f.y = sinf(k * PI_) * 3.1f; }
      if (st_(f, 1, 1.35f)) { f.x = f.ax; f.z = f.az; f.y = 0; shake = .55f; wave(f.x, f.z, 1.9f, 0xffb35a); sfx(S_boom, 1.15f, .75f); ringOut(f.x, f.z, 5.2f); const bool hit = nearMe(f.x, f.z, 1.9f) && hover() < .35f; stagger(f, rage ? 1 : 1.4f, "OPEN!"); if (hit) heroHurt(P.x - f.x, P.z - f.z); } break;
    case CHARGE: { const float wind = .75f; if (t < .2f) f.ry = face; if (st_(f, 0, .2f)) { f.face = face; f.ry = face; const Lane l = {f.x, f.z, face, 9, 1.7f, 0, (wind - .2f) / rate}; lane = l; sfx(S_growl_low, 1, 1.2f); } if (t < wind) break; const float v = 8.2f * rate * dt, x = f.x, z = f.z; go_(f, sinf(f.face) * v, cosf(f.face) * v); f.sp = 8; if (f.n == 1) { f.n = 2; sfx(S_swing_dash, 1.2f, .6f); }
      const bool stuck = len2(f.x - x, f.z - z) < v * .4f; if (stuck || t > wind + 1.1f) { if (stuck) { shake = .5f; sfx(S_boom); sfx(S_crumble); for (int i = 0; i < 12; i++) bit(f.x + sinf(f.face) * .8f, .6f, f.z + cosf(f.face) * .8f, 3, 0xd8c3a0, .18f, 3); } stagger(f, stuck ? 1.7f : 1.1f, "OPEN!"); } break; }
  }
}
void drawBossFx(Buf& C) {
  const Col red = hex(0xff5d7a), hot = hex(0xffb35a); if (lane.t < lane.dur) { const float s = sinf(lane.a), c = cosf(lane.a), w = lane.w / 2; const V3 p = v3(lane.x, .055f, lane.z), q = v3(lane.x + s * lane.len, .055f, lane.z + c * lane.len), e = v3(c * w, 0, -s * w); quad(C, p - e, q - e, q + e, p + e, red, .32f); quad(C, p + e, q + e, q - e, p - e, red, .32f); }
  for (int i = 0; i < RINGS; i++) { const Ring& w = rings[i]; if (!w.on) continue; const float k = k01((12 - w.r) / 2.5f); const int n = 26; ringFlat(C, w.x, .07f, w.z, w.r * .86f, w.r, hot, .85f * k, n); for (int j = 0; j < n; j++) { const float a = j * 2 * PI_ / n, b = (j + 1) * 2 * PI_ / n; const V3 p = v3(w.x + sinf(a) * w.r, .05f, w.z + cosf(a) * w.r), q = v3(w.x + sinf(b) * w.r, .05f, w.z + cosf(b) * w.r), u = v3(0, .3f, 0); quad(C, p, q, q + u, p + u, hot, .35f * k); quad(C, q, p, p + u, q + u, hot, .35f * k); } }
}
void drawFella(Buf& b, Buf& c, const Foe& f, float scale) {
  const Col skin = hex(0x7fa86c), hair = hex(0x231c2c), shirt = hex(0x5a2e48), pants = hex(0x2b2638), shoe = hex(0x17121f), dark = hex(0x17121f), gold = hex(0xffc857), white = {1, 1, 1}; const Paint n = {f.flash > 0 ? .7f : f.hp < f.max / 2 ? .12f + .08f * sinf(f.t * 9) : 0, f.flash > 0 ? white : hex(0xff3b3b), 0, 1}, g = {0, white, 1, 1};
  float ax = 0, az = .25f, a1 = 9, head = 0, rx = 0, ry = 0, sy = 1, leg = 0; const float t = f.at; if (f.sp > .1f) { leg = sinf(f.t * 6) * .6f; ax = -.2f; rx = .06f; }
  if (f.stun > 0) { head = .55f; rx = .22f; ax = -.2f; } else switch (f.act) { case ROAR: ax = -2.2f + sinf(t * 50) * .04f; az = .9f; head = -.5f; rx = -.18f; break; case STOMP: if (t < .85f) { ax = -2.4f - .5f * part(t, 0, .6f); az = .15f; rx = -.2f * part(t, 0, .6f); ry = .12f * part(t, .3f, .8f); } else { ax = -.75f + .3f * part(t, 1, 1.4f); rx = .5f * (1 - part(t, 1.1f, 1.5f)); } break; case ROCKS_: { ax = -1.2f; const float s = (t - .45f) / .36f; a1 = -2.9f + (s - f.n + 1) * 1.2f; break; } case LEAP: if (t < .55f) { const float s = part(t, 0, .4f); sy = 1 - .3f * s; ax = .9f * s; az = .3f; } else { ax = -2.9f; az = .35f; leg = 9; } break; case CHARGE: if (t < .75f) { ax = .7f; az = .2f; rx = .3f; leg = sinf(t * 26) * .7f; } else { ax = -1.5f; az = .1f; rx = .35f; leg = sinf(f.t * 22) * .9f; } break; }
  float die = 0; if (f.dead > 0) { die = k01(f.dead / .7f); rx = -1.45f * smooth(die); } if (!die) disc(c, f.x, .035f, f.z, .95f * scale / 2 / (1 + f.y * .3f), dark, .5f, 0);
  const M m = mAt(f.x, f.y + die * .2f, f.z) * rotY(f.ry) * mScale(scale, scale, scale) * mAt(0, ry, 0) * rotX(rx) * mScale(1, sy, 1);
  for (int i = 0; i < 2; i++) { const M l = m * mAt(i ? .13f : -.13f, .22f, 0) * rotX(leg > 8 ? -.8f : i ? -leg : leg); box(b, l, v3(.18f, .17f, .2f), v3(0, -.07f, 0), pants, n, true); box(b, l, v3(.21f, .09f, .28f), v3(0, -.175f, .025f), shoe, n, true); }
  box(b, m, v3(.56f, .36f, .36f), v3(0, .39f, 0), shirt, n, true); box(b, m, v3(.58f, .06f, .38f), v3(0, .25f, 0), hex(0x3a2430), n); box(b, m, v3(.12f, .08f, .02f), v3(0, .25f, .2f), gold, n); for (int k = -1; k < 2; k += 2) box(b, m, v3(.08f, .34f, .39f), v3(k * .16f, .41f, 0), hex(0x3a1c2e), n);
  for (int i = 0; i < 2; i++) { const M a = m * mAt(i ? .34f : -.34f, .54f, 0) * rotXYZ(i && a1 < 8 ? a1 : ax, 0, (i ? 1 : -1) * az); box(b, a, v3(.2f, .18f, .24f), v3(0, -.05f, 0), shirt * 1.2f, n, true); box(b, a, v3(.19f, .2f, .23f), v3(0, -.23f, 0), skin, n, true); box(b, a, v3(.23f, .15f, .26f), v3(0, -.38f, 0), skin * .92f, n, true); box(b, a, v3(.21f, .04f, .25f), v3(0, -.31f, 0), gold, n); if (i && f.act == ROCKS_ && f.n < 5) box(b, a, v3(.34f, .3f, .32f), v3(0, -.55f, 0), hex(STONE[2]), n, true); }
  const M h = m * mAt(0, .56f, .02f) * rotX(head) * mScale(1.2f, 1.2f, 1.2f); box(b, h, v3(.5f, .4f, .4f), v3(0, .21f, 0), skin, n, true); box(b, h, v3(.14f, .2f, .46f), v3(0, .47f, -.03f), hair, n, true); box(b, h, v3(.12f, .12f, .2f), v3(0, .56f, .1f), hair, n); box(b, h, v3(.42f, .07f, .05f), v3(0, .29f, .205f), hair, n);
  for (int k = -1; k < 2; k += 2) { box(b, h, v3(.1f, .08f, .02f), v3(k * .12f, .22f, .205f), dark, n); box(b, h, v3(.06f, .05f, .014f), v3(k * .12f, .215f, .216f), gold, g); box(b, h, v3(.09f, .12f, .1f), v3(k * .28f, .2f, 0), skin, n, true); box(b, h, v3(.05f, .07f, .03f), v3(k * .09f, .1f, .21f), white, n); } box(b, h, v3(.24f, f.act == ROAR ? .12f : .035f, .012f), v3(0, .06f, .205f), dark, n);
}
