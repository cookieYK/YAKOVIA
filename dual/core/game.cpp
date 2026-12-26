// One room of The Stairwell. Numbers (speeds, swings, damage, timings) are the web game's, from index.html and lib/mobs.js
#include "draw.h"
#include <stdio.h>
#include <string.h>

static uint32_t seed_ = 1;
static float rnd() { seed_ += 0x6D2B79F5u; uint32_t t = seed_; t = (t ^ t >> 15) * (1 | t); t ^= t + (t ^ t >> 7) * (61 | t); return ((t ^ t >> 14) >> 8) / 16777216.f; }
static float rnd(float a, float b) { return a + rnd() * (b - a); }
static Screens scr;

// ---------- the room: a grid of one-unit squares, 0 rock, 1 floor, 3 a pillar ----------
enum { SIDE = 9, GRID = 19 };
static uint8_t cells[GRID][GRID];
static int cell(int x, int z) { return x < -SIDE || x > SIDE || z < -SIDE || z > SIDE ? 0 : cells[x + SIDE][z + SIDE]; }
static int cellAt(float x, float z) { return cell((int)floorf(x + .5f), (int)floorf(z + .5f)); }
static bool fits(float x, float z, float r) { for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) if (cellAt(x + i * r, z + j * r) != 1) return false; return true; }
static void walk(float& x, float& z, float dx, float dz, float r) {
  const int n = 1 + (int)(sqrtf(dx * dx + dz * dz) / .2f); dx /= n; dz /= n;
  for (int i = 0; i < n; i++) { if (fits(x + dx, z, r)) x += dx; if (fits(x, z + dz, r)) z += dz; }
}
static bool sees(float x, float z, float tx, float tz) { const float dx = tx - x, dz = tz - z; const int n = (int)ceilf(sqrtf(dx * dx + dz * dz) / .4f); for (int i = 1; i < n; i++) if (cellAt(x + dx * i / n, z + dz * i / n) != 1) return false; return true; }
static void carve() {
  memset(cells, 0, sizeof cells);
  for (int x = -7; x <= 7; x++) for (int z = -6; z <= 6; z++) if ((x < 0 ? -x : x) + (z < 0 ? -z : z) <= 9) cells[x + SIDE][z + SIDE] = 1;
  for (int x = -3; x <= 3; x += 6) for (int z = -3; z <= 3; z += 6) cells[x + SIDE][z + SIDE] = 3;
}
static const uint32_t STONE[4] = {0x35505a, 0x2e4650, 0x3d5862, 0x2a404b}, MOSS = 0x2f5853;
struct Torch { float x, y, z; }; static Torch torches[4]; static int torchN;
static Col bake(Col c, V3 p, V3 n) {                          // moonlight plus every torch that reaches this spot
  Col k = lit(c * .86f, n);
  for (int i = 0; i < torchN; i++) { const V3 d = v3(torches[i].x, torches[i].y, torches[i].z + .25f) - p; const float l2 = dot(d, d), w = 2.2f * (.35f + .65f * k01(dot(unit(d), n))) / (1.2f + l2); k.r += c.r * w * 2.3f + w * .05f; k.g += c.g * w * 1.35f + w * .02f; k.b += c.b * w * .6f; }
  return k;
}
static void slab(Buf& b, V3 p, V3 q, V3 r, V3 s, Col c, V3 n, float lowDark = 1) {
  quad4(b, p, q, r, s, bake(c, p, n) * lowDark, bake(c, q, n) * lowDark, bake(c, r, n), bake(c, s, n));
}
static void stone(Buf& b, float x0, float x1, float y0, float y1, float z0, float z1, Col c) {  // no underside: nobody sees it
  const float d = y0 < .05f ? .62f : .92f;
  slab(b, v3(x0, y1, z1), v3(x1, y1, z1), v3(x1, y1, z0), v3(x0, y1, z0), c * 1.12f, v3(0, 1, 0));
  slab(b, v3(x0, y0, z1), v3(x1, y0, z1), v3(x1, y1, z1), v3(x0, y1, z1), c, v3(0, 0, 1), d);
  slab(b, v3(x1, y0, z1), v3(x1, y0, z0), v3(x1, y1, z0), v3(x1, y1, z1), c, v3(1, 0, 0), d);
  slab(b, v3(x0, y0, z0), v3(x0, y0, z1), v3(x0, y1, z1), v3(x0, y1, z0), c, v3(-1, 0, 0), d);
  slab(b, v3(x1, y0, z0), v3(x0, y0, z0), v3(x0, y1, z0), v3(x1, y1, z0), c, v3(0, 0, -1), d);
}
void coreRoom(Buf& b) {
  const uint32_t keep = seed_; seed_ = 4711; const V3 UP = v3(0, 1, 0);
  for (int x = -8; x <= 8; x++) for (int z = -8; z <= 8; z++) if (cell(x, z)) {
    // darker toward the walls
    float sh[2][2]; for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) { int n = 0; for (int a = -1; a < 1; a++) for (int c = -1; c < 1; c++) if (cell(x + i + a, z + j + c) != 1) n++; sh[i][j] = 1 - .17f * n; }
    const Col mortar = hex(0x10191e); const float X = x - .5f, Z = z - .5f;
    slab(b, v3(X, 0, Z + 1), v3(X + 1, 0, Z + 1), v3(X + 1, 0, Z), v3(X, 0, Z), mortar, UP);
    const bool split = rnd() < .45f, up = rnd() < .5f; const float cut = rnd(.35f, .65f);
    for (int k = 0; k < (split ? 2 : 1); k++) {
      float x0 = .035f, x1 = .965f, z0 = .035f, z1 = .965f;
      if (split) { float& lo = up ? z0 : x0; float& hi = up ? z1 : x1; if (k) lo = cut + .03f; else hi = cut - .03f; }
      const Col c = mix(hex(0x36474c), hex(0x465c60), rnd()) * rnd(.86f, 1.1f);
      const float P[4][2] = {{x0, z1}, {x1, z1}, {x1, z0}, {x0, z0}}; Col q[4]; V3 v[4];
      for (int i = 0; i < 4; i++) { const float u = P[i][0], w = P[i][1], s = (sh[0][0] * (1 - u) + sh[1][0] * u) * (1 - w) + (sh[0][1] * (1 - u) + sh[1][1] * u) * w; v[i] = v3(X + u, .012f, Z + w); q[i] = bake(c, v[i], UP) * s; }
      quad4(b, v[0], v[1], v[2], v[3], q[0], q[1], q[2], q[3]);
    }
    if (rnd() < .16f) for (int k = 0; k < 3; k++) { const float u = X + rnd(.1f, .8f), w = Z + rnd(.1f, .8f), s = rnd(.07f, .2f); slab(b, v3(u, .02f, w + s), v3(u + s, .02f, w + s), v3(u + s, .02f, w), v3(u, .02f, w), hex(MOSS) * rnd(1, 1.4f), UP); }
  }
  // walls: tall at the back, low in front so you can always see in
  for (int x = -9; x <= 9; x++) for (int z = -9; z <= 9; z++) {
    if (cell(x, z) == 1) continue; bool edge = cell(x, z) == 3;
    for (int a = -1; a < 2 && !edge; a++) for (int c = -1; c < 2; c++) if (cell(x + a, z + c)) edge = true;
    if (!edge) continue;
    const bool pillar = cell(x, z) == 3; const float high = pillar ? 1.7f : z < -2 ? 2.0f : z > 2 ? .38f : .9f - .13f * z; const int rows = high < .6f ? 1 : (int)(high / .48f + .5f); const float h = high / rows;
    for (int r = 0; r < rows; r++) {
      if (r == rows - 1 && rows > 2 && !pillar && rnd() < .2f) continue;
      const float j = rnd(0, .05f), in = pillar ? .12f - (r == 0 || r == rows - 1 ? .08f : 0) : 0; const bool two = !pillar && rnd() < .5f; const float m = rnd(-.2f, .2f);
      for (int k = 0; k < (two ? 2 : 1); k++) stone(b, x - .5f + in + (two && k ? m + .52f : .015f), x + .5f - in - (two && !k ? .48f - m : .015f), h * r + (r ? .02f : 0), h * (r + 1), z - .49f + in - j, z + .49f - in + j, hex(STONE[(int)(rnd() * 4) & 3]) * rnd(.95f, 1.2f));
    }
    if (rnd() < .3f && !pillar) stone(b, x - .42f, x + .3f, high, high + .035f, z - .4f, z + .5f, hex(MOSS) * 1.2f);
  }
  for (int i = 0; i < torchN; i++) { const Torch& t = torches[i]; stone(b, t.x - .05f, t.x + .05f, t.y - .42f, t.y - .08f, t.z - .02f, t.z + .1f, hex(0x5b4030)); stone(b, t.x - .1f, t.x + .1f, t.y - .12f, t.y - .04f, t.z - .06f, t.z + .14f, hex(0x2b2539)); }
  seed_ = keep;
}

// ---------- everything that moves ----------
enum { MAXFOES = 12, HEARTS = 5 };
enum Move { FORE, BACK_, SLAM, DASH };
static const struct { float dur, at, t0, t1; } MOVES[4] = {{.42f, .52f, .4f, .7f}, {.4f, .5f, .38f, .69f}, {.72f, .64f, .53f, .68f}, {.38f, .4f, .26f, .6f}};
static const float ROLL = .44f, HOP = 5.4f, FALL = 13.5f, SPEED = 3.5f;
struct Hero {
  float x, y, z, vx, vy, vz, ry, faceX, faceZ, aim, hold, t, step, sp, inv, roll, rollCd, wantRoll, wantJump, want, cd, swing, dur, hitT, after, chainT, ready, hurtT, down; int move, chain, hp; bool air, hit;
};
struct Foe { bool on; float x, y, z, ry, hp, max, r, t, cd, flash, sp, act, ax, az, vx, vz, kx, kz, born, dead; int n; };
struct Bit { float x, y, z, vx, vy, vz, s, life; uint32_t c; };
struct Num { float x, y, z, t; char s[12]; uint32_t c; int k; };
struct Mark { float x, z, r, t, dur; };
struct Wave { float x, z, r, t, dur; uint32_t c; };
static Hero P; static Foe foes[MAXFOES]; static Bit bits[64]; static Num nums[10]; static Mark marks[MAXFOES]; static Wave waves[6];
static V3 blade[10][2]; static float bladeA[10]; static int bladeN;
static int lockI = -1, want, kills, falls, combo; static float clock_, shake, stop_, again, yaw, camX, camZ, msgT; static char msg[32]; static bool stats;

static void say(const char* s, float t = 2.4f) { snprintf(msg, sizeof msg, "%s", s); msgT = t; }
static void bit(float x, float y, float z, float v, uint32_t c, float s = .1f, float up = 2) { for (int i = 0; i < 64; i++) if (bits[i].life <= 0) { const float a = rnd(0, 6.28f), q = rnd(.3f, 1) * v; Bit b = {x, y, z, sinf(a) * q, rnd(.4f, 1) * up, cosf(a) * q, s * rnd(.6f, 1.2f), rnd(.25f, .55f), c}; bits[i] = b; return; } }
static void num(float x, float y, float z, const char* s, uint32_t c, int k) { int o = 0; for (int i = 0; i < 10; i++) if (nums[i].t > nums[o].t) o = i; Num& n = nums[o]; n.x = x; n.y = y; n.z = z; n.t = 0; n.c = c; n.k = k; snprintf(n.s, sizeof n.s, "%s", s); }
static void wave(float x, float z, float r, uint32_t c, float dur = .35f) { int o = 0; for (int i = 0; i < 6; i++) if (waves[i].t - waves[i].dur > waves[o].t - waves[o].dur) o = i; Wave w = {x, z, r, 0, dur, c}; waves[o] = w; }

static void addFoe() {
  for (int i = 0; i < MAXFOES; i++) if (!foes[i].on) {
    Foe f; memset(&f, 0, sizeof f); f.on = true; f.r = .36f; f.hp = f.max = 5; f.cd = .5f + rnd() * .96f; f.born = .7f; f.t = rnd(0, 3);
    for (int k = 0; k < 80; k++) { f.x = (float)(int)rnd(-6.9f, 6.9f); f.z = (float)(int)rnd(-5.9f, 5.9f); const float dx = f.x - P.x, dz = f.z - P.z; if (fits(f.x, f.z, .45f) && dx * dx + dz * dz > 9) break; }
    if (!fits(f.x, f.z, .3f)) { f.x = 0; f.z = 0; }
    foes[i] = f; return;
  }
}
static int alive() { int n = 0; for (int i = 0; i < MAXFOES; i++) if (foes[i].on && foes[i].hp > 0) n++; return n; }
static void begin(bool keepWant) {
  memset(&P, 0, sizeof P); P.z = 4; P.ry = P.aim = PI_; P.faceZ = -1; P.hp = HEARTS; memset(foes, 0, sizeof foes); memset(bits, 0, sizeof bits); memset(marks, 0, sizeof marks);
  for (int i = 0; i < 10; i++) nums[i].t = 9; for (int i = 0; i < 6; i++) { waves[i].t = 9; waves[i].dur = 0; }
  lockI = -1; bladeN = 0; again = 0; shake = stop_ = 0; combo = 0; camX = 0; camZ = 2.8f; if (!keepWant) want = 1; for (int i = 0; i < want; i++) addFoe(); say("Clear the room");
}
void coreInit(uint32_t seed, Screens s) {
  seed_ = seed; scr = s; carve(); torchN = 0; kills = falls = 0; yaw = 0; clock_ = 0; stats = true;
  const float tx[4] = {-2, 2, -5, 5}; for (int i = 0; i < 4; i++) { int z = 0; while (z > -9 && cell((int)tx[i], z)) z--; Torch t = {tx[i], 1.35f, z + .55f}; torches[torchN++] = t; }
  begin(false);
}
static void hurt(float kx, float kz) {
  if (P.down > 0 || P.inv > 0 || P.roll > 0) return;
  P.hp--; P.inv = 1.1f; shake = .45f; stop_ = .09f; combo = 0; P.chain = 0; P.hurtT = .25f; num(P.x, 1.4f, P.z, "-20", 0xff5d7a, 2);
  const float l = sqrtf(kx * kx + kz * kz); if (l > .01f) { P.vx += kx / l * 5; P.vz += kz / l * 5; }
  if (P.hp <= 0) { P.down = 2.2f; P.swing = 0; P.hit = false; falls++; say("You fell", 2.2f); }
}
static void strike(Foe& f, float dmg, float kx, float kz, bool big) {
  f.hp -= dmg; f.flash = .14f; f.kx += kx * 3; f.kz += kz * 3; combo++; stop_ = big ? .06f : .035f; if (big && shake < .2f) shake = .2f;
  char s[12]; snprintf(s, sizeof s, "%d", (int)(dmg * 10 + .5f)); num(f.x + rnd(-.2f, .2f), .95f, f.z, s, big ? 0xffc857 : 0xffffff, big ? 3 : 2);
  for (int i = 0; i < 6; i++) bit(f.x, .4f, f.z, 2.6f, 0xbffff6);
  if (f.act > 0 && f.act < .5f) { f.act = 0; f.cd = .35f; marks[&f - foes].dur = 0; }
  if (f.hp <= 0) { f.dead = .001f; marks[&f - foes].dur = 0; kills++; for (int i = 0; i < 14; i++) bit(f.x, .3f, f.z, 3, 0x6fdc6a, .15f, 3.4f); wave(f.x, f.z, 1, 0x6fdc6a); if (!alive()) { again = 3; say("Room clear!"); } }
}
static void land() {                                          // the moment a swing connects
  const int m = P.move; const bool slam = m == SLAM, dash = m == DASH; const float reach = slam ? 2.2f : dash ? 2.3f : 1.7f, arc = slam ? PI_ : dash ? .6f : 1.9f, dmg = slam ? 5 : dash ? 3 : 2, knock = slam ? 4.5f : dash ? 3 : 2.2f;
  for (int i = 0; i < MAXFOES; i++) { Foe& f = foes[i]; if (!f.on || f.hp <= 0 || f.born > .2f) continue; const float dx = f.x - P.x, dz = f.z - P.z, d = sqrtf(dx * dx + dz * dz), a = atan2f(dx, dz);
    if (d > reach + f.r || (d >= .6f && fabsf(turnBy(a - P.hold)) > arc)) continue; const float o = slam ? a : P.hold; strike(f, dmg, sinf(o) * knock * .5f, cosf(o) * knock * .5f, slam); }
  if (slam) { wave(P.x, P.z, reach, 0xffc857); if (shake < .15f) shake = .15f; }
}
static float assist(float a, bool still) {                    // lean toward whoever is nearly in line
  float best = a, score = 1e9f; for (int i = 0; i < MAXFOES; i++) { const Foe& f = foes[i]; if (!f.on || f.hp <= 0) continue; const float dx = f.x - P.x, dz = f.z - P.z, d = sqrtf(dx * dx + dz * dz); if (d > 8 || d < .3f) continue; const float to = atan2f(dx, dz), off = fabsf(turnBy(to - a)), v = off + d * .15f; if (off < (d < 3.2f ? still ? 3.2f : 1.2f : .32f) && v < score) { score = v; best = to; } } return best;
}
static int nearest() { int b = -1; float n = 100; for (int i = 0; i < MAXFOES; i++) if (foes[i].on && foes[i].hp > 0) { const float dx = foes[i].x - P.x, dz = foes[i].z - P.z, d = dx * dx + dz * dz; if (d < n) { n = d; b = i; } } return b; }

static void heroTick(float dt, const Input& in) {
  P.t += dt; P.inv -= dt; P.roll -= dt; P.rollCd -= dt; P.cd -= dt; P.want -= dt; P.wantRoll -= dt; P.wantJump -= dt; P.hurtT -= dt;
  if (P.down > 0) { P.down -= dt; if (P.y > 0) P.y = 0; if (P.down <= 0) begin(true); return; }
  float ix = in.mx, iz = -in.my; float len = sqrtf(ix * ix + iz * iz); if (len > 1) { ix /= len; iz /= len; len = 1; }
  { const float c = cosf(yaw), s = sinf(yaw), x = ix * c + iz * s, z = -ix * s + iz * c; ix = x; iz = z; }
  const bool moving = len > .15f; if (!moving) ix = iz = 0; else { P.faceX = ix; P.faceZ = iz; }
  if (in.attack) P.want = .3f; if (in.roll) P.wantRoll = .3f; if (in.jump) P.wantJump = .14f;
  if (in.lock) lockI = lockI >= 0 ? -1 : nearest(); if (lockI >= 0 && (!foes[lockI].on || foes[lockI].hp <= 0)) lockI = nearest();
  if (P.wantRoll > 0 && P.rollCd <= 0 && P.y < .3f) { P.wantRoll = 0; P.roll = ROLL; P.rollCd = .95f; P.swing = 0; P.hit = false; for (int i = 0; i < 4; i++) bit(P.x, .1f, P.z, 1.2f, 0x9aa7ab, .12f, 1); }
  if (P.wantJump > 0 && !P.air && P.roll <= 0) { P.wantJump = 0; P.vy = HOP; P.air = true; }
  if (P.air) { P.y += P.vy * dt; P.vy -= FALL * dt; if (P.y <= 0) { P.y = 0; P.air = false; for (int i = 0; i < 4; i++) bit(P.x, .05f, P.z, 1.4f, 0x9aa7ab, .1f, .8f); } }
  const float ox = P.x, oz = P.z;
  if (P.roll > 0) { const float l = sqrtf(P.faceX * P.faceX + P.faceZ * P.faceZ) + 1e-6f, v = 7.2f * (1.35f - .7f * (1 - P.roll / ROLL)); P.vx = P.faceX / l * v; P.vz = P.faceZ / l * v; P.after = .4f; }
  else { P.after -= dt; const float dx = ix * SPEED - P.vx, dz = iz * SPEED - P.vz, d = sqrtf(dx * dx + dz * dz), k = d > 40 * dt ? 40 * dt / d : 1, slow = P.swing > 0 ? .55f : 1; P.vx += dx * k * 1; P.vz += dz * k; walk(P.x, P.z, P.vx * dt * (slow - 1), P.vz * dt * (slow - 1), .28f); }
  walk(P.x, P.z, P.vx * dt, P.vz * dt, .28f);
  if (moving) P.aim = atan2f(ix, iz);
  float aim = P.aim; if (lockI >= 0) aim = atan2f(foes[lockI].x - P.x, foes[lockI].z - P.z); else if (P.want > 0 || in.attackHeld) aim = assist(P.aim, !moving);
  if ((P.want > 0 || in.attackHeld) && P.cd <= 0 && P.roll <= 0) {
    const int m = P.after > 0 ? DASH : P.chain; P.move = m; P.dur = P.swing = MOVES[m].dur; P.cd = fmaxf(.42f, P.dur * (m == SLAM ? 1.08f : .96f)); P.hitT = P.dur * MOVES[m].at; P.hit = true; P.hold = aim; P.want = 0; P.after = 0; P.chain = m == DASH ? 1 : (P.chain + 1) % 3; P.chainT = 1.1f; bladeN = 0;
  }
  if ((P.chainT -= dt) <= 0) P.chain = 0;
  if (P.hit) { if (lockI >= 0) P.hold = aim; if ((P.hitT -= dt) <= 0) { P.hit = false; land(); } }
  if (P.swing > P.dur * .45f && P.roll <= 0) {                // step into the blow, but stop short of whoever is there
    float v = P.move == DASH ? 5 : P.move == SLAM ? 1.8f : 1.2f; const int i = nearest(); if (i >= 0 && P.hit) { const float dx = foes[i].x - P.x, dz = foes[i].z - P.z, gap = sqrtf(dx * dx + dz * dz) - foes[i].r - .75f; if (fabsf(turnBy(atan2f(dx, dz) - P.hold)) < .5f) v = gap <= 0 ? 0 : gap < 1.5f ? fmaxf(v, fminf(8, gap / fmaxf(.05f, P.hitT))) : v; }
    walk(P.x, P.z, sinf(P.hold) * v * dt, cosf(P.hold) * v * dt, .28f);
  }
  P.swing -= dt; const bool fight = P.swing > 0; P.ready = fight ? .4f : P.ready - dt;
  const float to = P.roll > 0 ? atan2f(P.faceX, P.faceZ) : fight ? P.hold : lockI >= 0 ? aim : moving ? atan2f(ix, iz) : P.ready > 0 ? P.hold : P.ry;
  P.ry += turnBy(to - P.ry) * (P.roll > 0 ? 1 : fminf(1, dt * (fight ? 34 : 16)));
  const float mx = P.x - ox, mz = P.z - oz, sp = dt > 0 ? sqrtf(mx * mx + mz * mz) / dt : 0; P.sp += (fminf(9, sp) - P.sp) * (1 - expf(-dt * 12)); P.step += dt * clampf(P.sp * 4.8f, 6, 22);
}
static void foeTick(int i, float dt) {                        // the jelly: wobbles over, crouches, then jumps on a marked spot
  Foe& f = foes[i]; f.t += dt; f.flash -= dt; if (f.dead > 0) { f.dead += dt; if (f.dead > .3f) f.on = false; return; } if (f.born > 0) { f.born -= dt; return; }
  const float dx = P.x - f.x, dz = P.z - f.z, d = sqrtf(dx * dx + dz * dz) + 1e-5f; float px = f.x, pz = f.z;
  walk(f.x, f.z, f.kx * dt, f.kz * dt, f.r); { const float k = expf(-dt * 9); f.kx *= k; f.kz *= k; }
  for (int j = 0; j < MAXFOES; j++) if (j != i && foes[j].on && foes[j].hp > 0) { const float ax = f.x - foes[j].x, az = f.z - foes[j].z, l = sqrtf(ax * ax + az * az), w = (f.r + foes[j].r) * .95f; if (l < w && l > .001f) walk(f.x, f.z, ax / l * (w - l) * dt * 7, az / l * (w - l) * dt * 7, f.r); }
  if (f.act <= 0) {
    f.cd -= dt; const bool clear = sees(f.x, f.z, P.x, P.z);
    if (d > 1.2f && P.down <= 0) { const float v = 1.35f * (.5f + .9f * fabsf(sinf(f.t * 3))); float ux = dx / d, uz = dz / d; const float wx = f.x, wz = f.z; walk(f.x, f.z, ux * v * dt, uz * v * dt, f.r); if (fabsf(f.x - wx) + fabsf(f.z - wz) < v * dt * .5f) walk(f.x, f.z, -uz * v * dt, ux * v * dt, f.r); }
    { const float t = turnBy(atan2f(dx, dz) - f.ry); f.ry += clampf(t, -9 * dt, 9 * dt); }
    int busy = 0; for (int j = 0; j < MAXFOES; j++) if (foes[j].on && foes[j].act > 0) busy++;
    if (f.cd < 0 && clear && d < 3.4f && P.down <= 0 && busy < 3) { f.act = .0001f; f.n = 0; f.ax = P.x; f.az = P.z; f.vx = f.vz = 0; f.ry = atan2f(dx, dz); Mark m = {f.ax, f.az, .6f, 0, .97f}; marks[i] = m; }
  } else {
    f.act += dt; const float t = f.act; const float k = (t - .55f) / .42f;
    if (k >= 0 && k < 1) { if (!f.n) { f.n = 1; f.vx = (f.ax - f.x) / .42f; f.vz = (f.az - f.z) / .42f; } walk(f.x, f.z, f.vx * dt, f.vz * dt, f.r * .8f); f.y = sinf(k * PI_) * .75f; } else f.y = 0;
    if (t > .8f && t < 1.02f) { const float hx = P.x - f.x, hz = P.z - f.z, R = f.r + .32f; if (hx * hx + hz * hz < R * R && f.y < .6f && P.y < .45f) hurt(f.vx, f.vz); }
    if (f.n == 1 && t >= .97f) { f.n = 2; for (int q = 0; q < 6; q++) bit(f.x, .08f, f.z, 2, 0x6fdc6a, .1f, 1.4f); }
    if (t > 1.55f) { f.act = 0; f.cd = .8f + rnd() * 1.2f; }
  }
  px = f.x - px; pz = f.z - pz; f.sp += (fminf(9, sqrtf(px * px + pz * pz) / fmaxf(.001f, dt)) - f.sp) * fminf(1, dt * 9);
}
struct Btn { float x, y, w, h; const char* s; };
static float ui() { const float k = scr.botH / 240.f; return k < 1 ? 1 : (float)(int)k; }
static void buttons(Btn* o) { const float u = ui(), w = 98 * u, x = scr.botW - w - 8 * u, h = 30 * u; const char* s[3] = {"+ Enemy", "- Enemy", "Restart"}; for (int i = 0; i < 3; i++) { Btn b = {x, scr.botH - (3 - i) * (h + 6 * u) - 2 * u, w, h, s[i]}; o[i] = b; } }
void coreTick(float dt, const Input& in) {
  if (dt > .05f) dt = .05f; clock_ += dt; msgT -= dt;
  if (in.tap) { Btn b[3]; buttons(b); for (int i = 0; i < 3; i++) if (in.tx >= b[i].x && in.tx < b[i].x + b[i].w && in.ty >= b[i].y && in.ty < b[i].y + b[i].h) {
    if (i == 0 && want < MAXFOES) { want++; addFoe(); again = 0; } if (i == 1 && want > 1) { want--; for (int j = MAXFOES; j-- > 0;) if (foes[j].on && foes[j].hp > 0) { foes[j].on = false; marks[j].dur = 0; if (lockI == j) lockI = -1; break; } if (!alive() && again <= 0) again = 1; } if (i == 2) { kills = falls = 0; begin(false); } } }
  yaw += in.turn * 1.8f * dt; yaw = turnBy(yaw);
  const float real = dt; if (stop_ > 0) { stop_ -= dt; dt *= .08f; }   // a hit holds the picture for a moment
  heroTick(dt, in); for (int i = 0; i < MAXFOES; i++) if (foes[i].on) foeTick(i, dt);
  for (int i = 0; i < 64; i++) { Bit& b = bits[i]; if (b.life <= 0) continue; b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= 12 * dt; if (b.y < .04f) { b.y = .04f; b.vy *= -.3f; } }
  for (int i = 0; i < 10; i++) nums[i].t += real; for (int i = 0; i < MAXFOES; i++) marks[i].t += dt; for (int i = 0; i < 6; i++) waves[i].t += dt;
  shake = fmaxf(0, shake - real * 1.4f); if (again > 0 && P.down <= 0 && (again -= dt) <= 0) { if (P.hp < HEARTS) P.hp++; while (alive() < want) { const int n = alive(); addFoe(); if (alive() == n) break; } }
  { const float k = 1 - expf(-real * 6); float tx = P.x * .8f, tz = P.z * .8f; if (lockI >= 0) { tx += (foes[lockI].x - P.x) * .18f; tz += (foes[lockI].z - P.z) * .18f; } camX += (tx - camX) * k; camZ += (tz - camZ) * k; }
}

// ---------- drawing ----------
struct Pose { V3 at, rot, sc; V3 head, arm[2], leg[2]; float legY[2]; bool sword; V3 hand; float by, bp; };
static float ez(char e, float t) { return e == 'o' ? 1 - (1 - t) * (1 - t) * (1 - t) : e == 'x' ? 1 - (1 - t) * (1 - t) * (1 - t) * (1 - t) : e == 'l' ? t : t * t * (3 - 2 * t); }
struct Key { float t, v[6]; char e; };                        // yaw, pitch, reach, twist, lean, lift
static const Key SWINGS[4][7] = {
  {{0, {20, -18, .26f, 0, 0, 0}, 's'}, {.3f, {108, 20, .29f, 30, -.08f, 0}, 'o'}, {.4f, {118, 24, .28f, 36, -.1f, -.02f}, 'l'}, {.64f, {-70, -4, .44f, -28, .18f, -.09f}, 'o'}, {.76f, {-92, -12, .4f, -36, .14f, -.07f}, 'o'}, {1, {20, -18, .26f, 0, 0, 0}, 's'}, {2, {0}, 0}},
  {{0, {20, -18, .26f, 0, 0, 0}, 's'}, {.26f, {-88, 14, .34f, -30, .02f, -.02f}, 'o'}, {.38f, {-98, 16, .33f, -35, 0, -.04f}, 'l'}, {.63f, {84, 6, .46f, 30, .15f, -.09f}, 'o'}, {.75f, {104, 0, .42f, 37, .1f, -.06f}, 'o'}, {1, {20, -18, .26f, 0, 0, 0}, 's'}, {2, {0}, 0}},
  {{0, {20, -18, .26f, 0, 0, 0}, 's'}, {.2f, {55, 42, .28f, 24, .12f, -.2f}, 'o'}, {.46f, {78, 62, .34f, 12, -.24f, .8f}, 'o'}, {.53f, {76, 70, .34f, 10, -.28f, .84f}, 'l'}, {.64f, {4, 11, .46f, -6, .46f, -.2f}, 'x'}, {.84f, {2, 9, .45f, -6, .42f, -.17f}, 'l'}, {1, {20, -18, .26f, 0, 0, 0}, 's'}},
  {{0, {20, -18, .26f, 0, 0, 0}, 's'}, {.24f, {62, 4, .1f, 42, -.1f, -.08f}, 'o'}, {.46f, {-2, 0, .56f, -26, .38f, -.14f}, 'x'}, {.76f, {-4, -2, .53f, -28, .3f, -.11f}, 'l'}, {1, {20, -18, .26f, 0, 0, 0}, 's'}, {2, {0}, 0}, {2, {0}, 0}}};
static const float BODY[4][2][4] = {{{-.12f, .05f, -.17f, -.13f}, {.22f, -.05f, .09f, .15f}}, {{-.1f, -.05f, -.17f, .13f}, {.22f, .05f, .09f, -.15f}}, {{-.08f, 0, .12f, 0}, {.14f, 0, -.05f, 0}}, {{-.18f, 0, -.22f, 0}, {.32f, 0, .1f, 0}}};
static void swordPose(Pose& o, int m, float k) {
  const Key* K = SWINGS[m]; int i = 1; while (K[i].t < 1 && k > K[i].t) i++; const float e = ez(K[i].e, k01((k - K[i - 1].t) / (K[i].t - K[i - 1].t))); float v[6]; for (int j = 0; j < 6; j++) v[j] = K[i - 1].v[j] + (K[i].v[j] - K[i - 1].v[j]) * e;
  const float D = PI_ / 180, y = v[0] * D, p = v[1] * D, tw = v[3] * D, lean = v[4], lift = v[5], sq = lift < 0 ? 1 + lift * .8f : 1;
  o.rot = v3(lean, tw, 0); o.at = v3(0, fmaxf(0, lift), 0); o.sc = v3(1 + (1 - sq) * .5f, sq, 1 + (1 - sq) * .5f);
  o.sword = true; o.hand = v3(sinf(y * .7f) * v[2] + .07f, .42f + sinf(p) * v[2] * .9f, cosf(y * .7f) * v[2] + .03f); o.by = y; o.bp = p;
  o.arm[0] = v3(-.5f - lift * 1.2f + fmaxf(0, lean) * 1.4f + tw * 1.2f, 0, -.35f - fabsf(tw) * .95f); o.head = v3(-lean * .5f, -tw * .75f, 0);
  const float st = fminf(1, fabsf(tw) * 1.2f + fabsf(lean) * 1.5f); o.leg[0].x = lift > .2f ? -.9f : -.55f * st; o.leg[1].x = lift > .2f ? -.4f : .5f * st;
  const float at = MOVES[m].at; float w[4]; for (int j = 0; j < 4; j++) { const float a = BODY[m][0][j], h = BODY[m][1][j]; if (k < at * .6f) w[j] = a * ez('o', k / (at * .6f)); else if (k < at) w[j] = a + (h - a) * ez('x', (k - at * .6f) / (at * .4f)); else { const float q = (k - at) / (1 - at); w[j] = h * expf(-3.2f * q) * cosf(q * 7.5f) * (1 - q); } }
  o.at.z = w[0]; o.at.x = w[1]; o.sc.y *= 1 + w[2]; o.sc.x *= 1 - w[2] * .5f; o.sc.z *= 1 - w[2] * .5f; o.rot.z = w[3];
}
static void heroPose(Pose& o) {
  memset(&o, 0, sizeof o); o.sc = v3(1, 1, 1); const float t = P.t, b = sinf(t * 2.2f); const bool walking = P.sp > .4f;
  o.rot.z = sinf(t * 1.1f) * .018f; o.arm[0] = v3(sinf(t * 1.7f) * .07f, 0, -.08f - b * .05f); o.arm[1] = v3(sinf(t * 1.7f + 1.4f) * .07f, 0, .08f + b * .05f); o.head.z = sinf(t * .9f) * .035f; float sq = b * .015f;
  if (P.swing > 0) { swordPose(o, P.move, 1 - P.swing / P.dur); if (walking) { const float s = sinf(P.step); o.leg[0].x = o.leg[0].x * .2f + s * .7f; o.leg[1].x = o.leg[1].x * .2f - s * .7f; } return; }
  if (walking) { const float k = fminf(1.12f, .35f + P.sp * .2f), p = P.step, s = sinf(p), a = fabsf(s), rel = turnBy(atan2f(P.vx, P.vz) - P.ry); const bool back = fabsf(rel) > 1.75f; const float dir = back ? -1 : 1, hip = back ? turnBy(rel + PI_) : rel;
    o.at.y = a * .095f * k - .035f * k; sq = a * .11f * k - .055f; o.leg[0] = v3(s * .92f * k * dir, hip, 0); o.leg[1] = v3(-s * .92f * k * dir, hip, 0); o.legY[0] = fmaxf(0, -cosf(p)) * .075f * k; o.legY[1] = fmaxf(0, cosf(p)) * .075f * k; o.arm[0] = v3(-s * 1.05f * k * dir, 0, -.22f - sinf(p * 2) * .16f); o.arm[1] = v3(s * .6f * k * dir - .35f, 0, .22f + sinf(p * 2) * .16f); o.rot = v3(.12f * k * dir, s * .09f, s * .06f); o.head = v3(sinf(p * 2 - .9f) * .07f, 0, -sinf(p - .6f) * .07f); }
  else if (P.ready > 0 || lockI >= 0) { const float s = sinf(t * 5.2f); o.at.y = fabsf(s) * .03f; sq = -.05f + fabsf(s) * .05f; o.rot = v3(.09f, -.24f + s * .05f, s * .045f); o.leg[0].x = -.34f; o.leg[1].x = .34f; o.head.y = .2f; o.arm[0] = v3(-.75f + s * .12f, 0, -.3f); o.arm[1].x = -.5f; }
  o.sc = v3(1 - sq * .5f, 1 + sq, 1 - sq * .5f);
  if (P.air) { const float k = clampf(P.vy / HOP, -1, 1); o.leg[0].x = -.7f; o.leg[1].x = .35f; o.arm[0] = v3(-.6f, 0, -1.1f - k * .4f); o.arm[1] = v3(-.6f, 0, 1.1f + k * .4f); o.sc = v3(1 - k * .05f, 1 + k * .1f, 1 - k * .05f); o.head.x = -k * .15f; }
  if (P.roll > 0) { const float k = 1 - P.roll / ROLL, e = k * k * (3 - 2 * k), a = e * PI_ * 2, tuck = sinf(k * PI_), s = 1 - tuck * .24f, c = .55f * s; o.sc = v3(1 + tuck * .08f, s, 1 + tuck * .08f); o.rot = v3(a, 0, 0); o.at = v3(0, c * (1 - cosf(a)) + tuck * .16f, -c * sinf(a)); o.leg[0] = o.leg[1] = v3(-1.6f * tuck, 0, 0); o.arm[0] = v3(-1.3f * tuck, 0, .15f * tuck); o.arm[1] = v3(-1.3f * tuck, 0, -.15f * tuck); o.head = v3(.45f * tuck, 0, 0); }
  if (P.down > 0) { const float k = k01((2.2f - P.down) * 3.5f); o.rot = v3(-1.45f * k * k, 0, 0); o.at.y = .14f * k; o.arm[0] = v3(0, 0, -1.2f * k); o.arm[1] = v3(0, 0, 1.2f * k); }
}
static M aimDown(V3 d) {                                      // turns "straight down" into this direction
  const V3 a = v3(0, -1, 0), c = cross(a, d); const float k = dot(a, d); if (k < -.9999f) return rotX(PI_); const float f = 1 / (1 + k);
  M m = {v3(k + c.x * c.x * f, c.z + c.x * c.y * f, -c.y + c.x * c.z * f), v3(-c.z + c.x * c.y * f, k + c.y * c.y * f, c.x + c.y * c.z * f), v3(c.y + c.x * c.z * f, -c.x + c.y * c.z * f, k + c.z * c.z * f), v3(0, 0, 0)}; return m;
}
static void drawHero(Buf& b) {
  Pose o; heroPose(o);
  static const Col skin = hex(0xf0c6a0), hair = hex(0x5a3420), shirt = hex(0x4c46a0), pants = hex(0x2b2f45), shoe = hex(0x6b4a34), glow = hex(0x5ff5e0), gold = hex(0xffc857), dark = hex(0x17121f), white = hex(0xf4f1ea), steel = hex(0xc6d0e2), scarf = hex(0xc8405c);
  const Paint n = {P.hurtT > 0 ? .75f : 0, hex(0xff5d6a), 0, 1}, g = {0, glow, 1, 1};
  const M root = mAt(P.x, P.y, P.z) * rotY(P.ry), rig = root * mAt(o.at.x, o.at.y, o.at.z) * rotXYZ(o.rot.x, o.rot.y, o.rot.z) * mScale(o.sc.x, o.sc.y, o.sc.z);
  for (int i = 0; i < 2; i++) { const float x = i ? .11f : -.11f; const M l = rig * mAt(x, .22f + o.legY[i], 0) * rotY(o.leg[i].y) * rotX(o.leg[i].x); box(b, l, v3(.15f, .17f, .17f), v3(0, -.07f, 0), pants, n, true); box(b, l, v3(.18f, .09f, .25f), v3(0, -.175f, .025f), shoe, n, true); }
  box(b, rig, v3(.43f, .33f, .28f), v3(0, .385f, 0), shirt, n, true); box(b, rig, v3(.45f, .06f, .3f), v3(0, .245f, 0), pants * .7f, n); box(b, rig, v3(.08f, .05f, .02f), v3(0, .245f, .155f), gold, n); box(b, rig, v3(.09f, .3f, .02f), v3(0, .4f, .142f), white, n);
  box(b, rig, v3(.46f, .08f, .32f), v3(0, .545f, 0), scarf, n, true); { const float s = sinf(P.t * 6) * .12f * k01(P.sp * .4f + .2f); const M q = rig * mAt(-.1f, .53f, -.17f) * rotX(.35f + k01(P.sp * .25f) * .9f + s); box(b, q, v3(.12f, .3f, .035f), v3(0, -.15f, 0), scarf * .85f, n, true); }
  for (int i = 0; i < 2; i++) {
    M a; if (i && o.sword) { const V3 d = unit(o.hand - v3(.27f, .53f, 0)); a = aimDown(d); a.t = o.hand + d * -.19f; a = rig * a; } else a = rig * mAt(i ? .27f : -.27f, .53f, 0) * rotXYZ(o.arm[i].x, o.arm[i].y, o.arm[i].z);
    box(b, a, v3(.12f, .15f, .16f), v3(0, -.055f, 0), shirt * 1.15f, n, true); box(b, a, v3(.11f, .11f, .14f), v3(0, -.185f, 0), skin, n, true);
    if (i && P.roll <= 0) {
      M w; if (o.sword) w = rig * mAt(o.hand.x, o.hand.y, o.hand.z) * rotY(o.by) * rotX(-o.bp); else { const V3 h = mPt(a, v3(0, -.19f, .05f)); w = root * rotX(.35f) * rotY(-.12f); w.t = h; }
      box(b, w, v3(.05f, .055f, .17f), v3(0, 0, 0), hex(0x5a3a26), n, true); box(b, w, v3(.24f, .07f, .06f), v3(0, 0, .11f), gold, n, true); box(b, w, v3(.045f, .1f, .62f), v3(0, 0, .45f), steel, n, true); box(b, w, v3(.05f, .03f, .5f), v3(0, 0, .42f), glow, g); box(b, w, v3(.04f, .055f, .1f), v3(0, 0, .8f), steel, n, true);
      if (P.swing > 0) { const float k = 1 - P.swing / P.dur; if (k > MOVES[P.move].t0 && k < MOVES[P.move].t1 + .08f) { for (int j = 9; j > 0; j--) { blade[j][0] = blade[j - 1][0]; blade[j][1] = blade[j - 1][1]; bladeA[j] = bladeA[j - 1]; } blade[0][0] = mPt(w, v3(0, 0, .3f)); blade[0][1] = mPt(w, v3(0, 0, .95f)); bladeA[0] = clock_; if (bladeN < 10) bladeN++; } }
    }
  }
  const M h = rig * mAt(0, .56f, .01f) * rotXYZ(o.head.x, o.head.y, o.head.z);
  box(b, h, v3(.5f, .42f, .4f), v3(0, .22f, 0), skin, n, true);
  box(b, h, v3(.56f, .15f, .47f), v3(0, .43f, -.01f), hair, n, true); box(b, h, v3(.56f, .34f, .13f), v3(0, .27f, -.18f), hair, n, true); for (int k = -1; k < 2; k += 2) box(b, h, v3(.07f, .2f, .3f), v3(k * .265f, .32f, -.05f), hair, n); box(b, h, v3(.2f, .1f, .06f), v3(-.12f, .38f, .215f), hair * 1.15f, n); box(b, h, v3(.13f, .07f, .06f), v3(.13f, .395f, .215f), hair * 1.15f, n);
  const bool blink = fmodf(P.t, 3.4f) < .1f || P.down > 0; for (int k = -1; k < 2; k += 2) { box(b, h, v3(.085f, blink ? .02f : .11f, .02f), v3(k * .12f, .2f, .205f), dark, n); if (!blink) { box(b, h, v3(.055f, .07f, .014f), v3(k * .12f, .192f, .216f), glow, g); box(b, h, v3(.024f, .028f, .012f), v3(k * .12f + .016f, .216f, .222f), white, g); } }
  box(b, h, v3(.09f, .022f, .012f), v3(0, .08f, .205f), hex(0x8c4a48), n);
}
static void drawFoe(Buf& b, Buf& c, const Foe& f) {
  const Col green = hex(0x6fdc6a), core = green * .55f, dark = hex(0x17121f), white = hex(0xffffff); float y = 1, lift = f.y, size = 1; const float w = fabsf(sinf(f.t * 3)), m = fminf(1, f.sp);
  float sx = 1.08f - .16f * w * m, sy = .92f + .05f * sinf(f.t * 5) - .1f * w * m, sz = 1 + .24f * w * m;
  if (f.act > 0) { const float t = f.act; y = t < .55f ? 1 - .45f * ez('s', k01(t / .4f)) + (t > .4f ? .02f * sinf(t * 90) : 0) : t < .97f ? 1.25f - .2f * k01((t - .55f) / .42f) : 1 - .35f * sinf(k01((t - .97f) / .3f) * PI_); sx = sz = 1 / sqrtf(fmaxf(.3f, y)); sy = y; }
  if (f.born > 0) { size = 1 - f.born / .7f; size = size * size * (3 - 2 * size); } if (f.dead > 0) { const float k = k01(f.dead / .3f); sy *= 1 - k; sx *= 1 + k * .5f; sz *= 1 + k * .5f; }
  if (size < .02f || sy < .03f) return; const float s = .95f * size; const M r = mAt(f.x, lift, f.z) * rotY(f.ry) * mScale(sx * s, sy * s, sz * s);
  const Paint in = {f.flash > 0 ? .85f : 0, white, 0, 1}, gel = {f.flash > 0 ? .85f : 0, white, .25f, .74f}, g = {0, white, 1, 1};
  box(b, r, v3(.44f, .24f, .4f), v3(0, .19f, -.02f), core, in);
  for (int k = -1; k < 2; k += 2) { box(b, r, v3(.13f, .18f, .04f), v3(k * .16f, .26f, .425f), dark, in); box(b, r, v3(.05f, .07f, .02f), v3(k * .16f + .025f, .3f, .45f), white, g); } box(b, r, v3(.15f, .035f, .03f), v3(0, .12f, .43f), dark, in);
  box(c, r, v3(.84f, .3f, .82f), v3(0, .165f, 0), green, gel); box(c, r, v3(.62f, .16f, .6f), v3(0, .4f, 0), green * 1.12f, gel); box(c, r, v3(.16f, .06f, .12f), v3(-.18f, .49f, .12f), mix(green, white, .6f), gel);
}
static bool project(const Camera& c, V3 p, float& x, float& y) {
  const V3 e = v3(c.eye[0], c.eye[1], c.eye[2]), f = unit(v3(c.at[0], c.at[1], c.at[2]) - e), r = unit(cross(f, v3(0, 1, 0))), u = cross(r, f), d = p - e; const float z = dot(d, f); if (z < .1f) return false;
  const float k = scr.topH * .5f / tanf(c.fovY * .5f) / z; x = scr.topW * .5f + dot(d, r) * k; y = scr.topH * .5f - dot(d, u) * k; return true;
}
static void panel(Buf& b, float x, float y, float w, float h, float u, uint32_t c) { rect(b, x, y, w, h, 0x0b0714); rect(b, x + 2 * u, y + 2 * u, w - 4 * u, h - 4 * u, c); rect(b, x + 2 * u, y + 2 * u, w - 4 * u, 2 * u, 0xffffff, .16f); rect(b, x + 2 * u, y + h - 4 * u, w - 4 * u, 2 * u, 0, .25f); }
static void centred(Buf& b, float cx, float y, const char* s, int k, uint32_t c, float a = 1) { text(b, (float)(int)(cx - textW(s, k) * .5f), y, s, k, c, true, a); }

static void drawBottom(Buf& b, const Perf& pf, int verts) {
  const float u = ui(); const int k = (int)u, W = scr.botW, H = scr.botH; rect(b, 0, 0, W, H, 0x1a1230); for (int i = 0; i < W; i += 32 * k) rect(b, i, 0, u, H, 0x231a3e);
  // map
  const float q = (float)(int)fminf((H - 58 * u) / 17, (W - 130 * u) / 19), ox = 10 * u, oy = 46 * u, mw = q * 19, mh = q * 17; panel(b, ox - 4 * u, oy - 4 * u, mw + 8 * u, mh + 8 * u, u, 0x120c22);
  for (int z = -8; z <= 8; z++) for (int x = -9; x <= 9;) { const int v = cell(x, z); int e = x; while (e < 9 && cell(e + 1, z) == v) e++; if (v) rect(b, ox + (x + 9) * q, oy + (z + 8) * q, (e - x + 1) * q, q, v == 3 ? 0x2a404b : 0x5b7b86); x = e + 1; }
  for (int i = 0; i < MAXFOES; i++) if (foes[i].on && foes[i].hp > 0) { const float x = ox + (foes[i].x + 9.5f) * q, y = oy + (foes[i].z + 8.5f) * q; rect(b, x - 3 * u, y - 3 * u, 6 * u, 6 * u, 0x0b0714); rect(b, x - 2 * u, y - 2 * u, 4 * u, 4 * u, i == lockI ? 0xffc857 : 0xff5d7a); }
  { const float x = ox + (P.x + 9.5f) * q, y = oy + (P.z + 8.5f) * q; rect(b, x - 4 * u, y - 4 * u, 8 * u, 8 * u, 0x0b0714); rect(b, x - 3 * u, y - 3 * u, 6 * u, 6 * u, 0x5ff5e0); rect(b, x + sinf(P.ry) * 6 * u - u, y + cosf(P.ry) * 6 * u - u, 2 * u, 2 * u, 0xffffff); }
  // health
  for (int i = 0; i < HEARTS; i++) heart(b, 10 * u + i * 21 * u, 10 * u, 2 * k, i < P.hp); char s[40]; text(b, 10 * u, 31 * u, "The Stairwell", k, 0xa79fc4);
  // how it is running
  const float x = W - 106 * u; snprintf(s, sizeof s, "%d FPS", (int)(pf.fps + .5f)); text(b, x, 10 * u, s, 2 * k, pf.fps >= 55 ? 0x8dff7a : pf.fps >= 28 ? 0xffc857 : 0xff5d7a);
  snprintf(s, sizeof s, "Game  %d.%d ms", (int)pf.cpuMs, (int)(pf.cpuMs * 10) % 10); text(b, x, 32 * u, s, k, 0xe6def8); snprintf(s, sizeof s, "Draw  %d.%d ms", (int)pf.gpuMs, (int)(pf.gpuMs * 10) % 10); text(b, x, 43 * u, s, k, 0xe6def8);
  snprintf(s, sizeof s, "Tris  %d", verts / 3); text(b, x, 54 * u, s, k, 0xe6def8); snprintf(s, sizeof s, "Enemies  %d", alive()); text(b, x, 70 * u, s, k, 0xe6def8); snprintf(s, sizeof s, "Beaten  %d", kills); text(b, x, 81 * u, s, k, 0xe6def8); snprintf(s, sizeof s, "Falls  %d", falls); text(b, x, 92 * u, s, k, 0xe6def8);
  Btn t[3]; buttons(t); static const uint32_t C[3] = {0x3f8f5a, 0x8f5a3f, 0x5a4a9c}; for (int i = 0; i < 3; i++) { panel(b, t[i].x, t[i].y, t[i].w, t[i].h, u, C[i]); centred(b, t[i].x + t[i].w * .5f, t[i].y + (t[i].h - 7 * u) * .5f, t[i].s, k, 0xffffff); }
}
static int lastVerts;
void coreDraw(Frame& f, const Perf& pf) {
  f.solid.n = f.clear.n = f.top.n = f.bot.n = 0;
  { const float j = shake * .35f, sx = rnd(-j, j), sy = rnd(-j, j), d = 10.4f, s = sinf(yaw), c = cosf(yaw); f.cam.at[0] = camX + sx; f.cam.at[1] = .3f + sy; f.cam.at[2] = camZ + sy; f.cam.eye[0] = f.cam.at[0] + s * d * .74f; f.cam.eye[1] = f.cam.at[1] + d * .69f; f.cam.eye[2] = f.cam.at[2] + c * d * .74f; f.cam.fovY = 34 * PI_ / 180; }
  Buf& S = f.solid; Buf& C = f.clear; const Col black = {0, 0, 0}, red = hex(0xff5d7a);
  // on the floor first: shadows and warnings
  { const float k = 1 / (1 + P.y); disc(C, P.x, .035f, P.z, .45f * (.6f + .4f * k), black, .5f * k, 0); }
  for (int i = 0; i < MAXFOES; i++) { const Foe& q = foes[i]; if (q.on && q.dead <= 0) disc(C, q.x, .035f, q.z, .55f / (1 + q.y * .5f), black, .45f, 0); const Mark& m = marks[i]; if (m.t < m.dur) { const float k = m.t / m.dur; disc(C, m.x, .045f, m.z, m.r * k, red, .4f, .4f); ringFlat(C, m.x, .05f, m.z, m.r - .06f, m.r, red, .9f); } }
  for (int i = 0; i < 6; i++) if (waves[i].t < waves[i].dur) { const Wave& w = waves[i]; const float k = w.t / w.dur, r = w.r * ez('o', k); ringFlat(C, w.x, .06f, w.z, r * .8f, r, hex(w.c), .75f * (1 - k), 24); }
  if (lockI >= 0 && foes[lockI].on) { const float r = .55f + .04f * sinf(clock_ * 6); ringFlat(C, foes[lockI].x, .055f, foes[lockI].z, r, r + .06f, hex(0xffc857), .95f, 16); }
  if (!(P.inv > 0 && P.down <= 0 && fmodf(P.inv * 12, 2) >= 1)) drawHero(S);
  for (int i = 0; i < MAXFOES; i++) if (foes[i].on) drawFoe(S, C, foes[i]);
  const Paint glow = {0, black, 1, 1};
  for (int i = 0; i < torchN; i++) { const Torch& t = torches[i]; const float a = clock_ * 9 + i * 2, h = .2f + .05f * sinf(a) + .03f * sinf(a * 2.3f); box(S, mAt(t.x, t.y, t.z + .04f) * rotY(a * .3f), v3(.15f, h, .15f), v3(0, h * .5f, 0), hex(0xff8a3c), glow); box(S, mAt(t.x, t.y, t.z + .04f) * rotY(a * .3f + .8f), v3(.08f, h * 1.25f, .08f), v3(0, h * .62f, 0), hex(0xffe08a), glow); }
  for (int i = 0; i < 64; i++) { const Bit& q = bits[i]; if (q.life > 0) { const float s = q.s * k01(q.life * 5); box(S, mAt(q.x, q.y, q.z) * rotXYZ(q.life * 9, q.life * 7, 0), v3(s, s, s), v3(0, 0, 0), hex(q.c), glow); } }
  // the sweep of the blade, both sides so it shows from anywhere
  const Col tr = P.move == SLAM ? hex(0xffe08a) : hex(0xbffff6);
  for (int i = 0; i + 1 < bladeN; i++) { const float a = 1 - (clock_ - bladeA[i + 1]) / .16f; if (a <= 0) break; const float o = .6f * a; quad(C, blade[i][0], blade[i][1], blade[i + 1][1], blade[i + 1][0], tr, o); quad(C, blade[i + 1][0], blade[i + 1][1], blade[i][1], blade[i][0], tr, o); }

  Buf& T = f.top; const int k = scr.topH >= 480 ? scr.topH / 240 : 1; float x, y; char s[24];
  for (int i = 0; i < MAXFOES; i++) { const Foe& q = foes[i]; if (q.on && q.hp > 0 && q.hp < q.max && project(f.cam, v3(q.x, q.y + .85f, q.z), x, y)) { const float w = 24 * k; x = (float)(int)(x - w / 2); y = (float)(int)y; rect(T, x - k, y - k, w + 2 * k, 5 * k, 0x0b0714); rect(T, x, y, w * k01(q.hp / q.max), 3 * k, 0xff5d7a); } }
  for (int i = 0; i < 10; i++) { const Num& q = nums[i]; if (q.t < .8f && project(f.cam, v3(q.x, q.y + .7f * ez('o', k01(q.t / .6f)), q.z), x, y)) centred(T, x, (float)(int)y, q.s, q.k * k, q.c, k01((.8f - q.t) * 4)); }
  for (int i = 0; i < HEARTS; i++) heart(T, (8 + i * 12) * k, 8 * k, k, i < P.hp);
  if (combo > 1) { snprintf(s, sizeof s, "%d hits", combo); text(T, 8 * k, 22 * k, s, k, 0xffc857, true); }
  if (msgT > 0) centred(T, scr.topW * .5f, 26 * k, msg, 2 * k, P.down > 0 ? 0xff5d7a : 0xffffff, k01(msgT * 3));
  drawBottom(f.bot, pf, lastVerts); lastVerts = S.n + C.n;
}
Peek corePeek() { Peek p; const int i = nearest(); p.px = P.x; p.py = P.y; p.pz = P.z; p.hp = P.hp; p.foes = alive(); p.kills = kills; p.falls = falls; p.foeX = i < 0 ? 0 : foes[i].x; p.foeZ = i < 0 ? 0 : foes[i].z; p.inRoom = cellAt(P.x, P.z) == 1; for (int j = 0; j < MAXFOES; j++) if (foes[j].on && cellAt(foes[j].x, foes[j].z) != 1) p.inRoom = false; return p; }
