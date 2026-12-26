// You: moving, rolling, jumping, the sword, and how all of it looks
#include "world.h"
static const struct { float dur, at, t0, t1; } MOVES[MOVES_N] = {{.42f, .52f, .4f, .7f}, {.4f, .5f, .38f, .69f}, {.72f, .64f, .53f, .68f}, {.38f, .4f, .26f, .6f}, {.26f, .45f, 0, 0}, {.3f, .45f, 0, 0}, {.56f, .55f, 0, 0},
  {.78f, .68f, 0, 0}, {.9f, .7f, 0, 0}, {1.2f, .6f, 0, 0}, {.42f, .3f, 0, 0}, {.5f, .3f, 0, 0}, {.82f, .55f, 0, 0}, {.4f, .5f, 0, 0}, {.54f, .55f, 0, 0}, {.92f, .55f, 0, 0}};
static const uint8_t CHAIN[BASES] = {JAB, FORE, QUICK, BOLT, ORB}; static const float CD[BASES] = {.3f, .42f, .5f, .7f, .6f};
float moveDur(int m) { return MOVES[m].dur; } float moveAt(int m) { return MOVES[m].at; }
static inline int base() { return baseOf(weapon()); }
static inline int style() { return weapon() ? styleOf(weapon()) : MELEE; }
static const float ROLL = .44f, HOP = 5.4f, FALL = 13.5f, SPEED = 3.5f, ME = .28f;
Hero P; int lockI = -1, combo, kills; float yaw; Climb climb;
static V3 blade[10][2]; static float bladeA[10]; static int bladeN;
void heroReset() { memset(&P, 0, sizeof P); P.hp = P.max = heartsMax(); P.faceZ = 1; lockI = -1; bladeN = 0; combo = 0; climb.on = false; }
void heroArm() { P.chain = 0; P.swing = P.volleyAt = P.spin = 0; P.hit = false; bladeN = 0; }

static bool mayStand(float x, float z) { return !blocked(x, z, ME, P.y, P.air ? .3f : .08f) && fits(x, z, ME, st[cur].done || !st[cur].live || inWay(P.x, P.z, ME)); }
static void go(float dx, float dz) {
  const int n = 1 + (int)(len2(dx, dz) / .2f); dx /= n; dz /= n; for (int i = 0; i < n; i++) { if (mayStand(P.x + dx, P.z)) P.x += dx; if (mayStand(P.x, P.z + dz)) P.z += dz; }
}
// coming down beside something, you slide off its edge rather than into it
static void slideOff(float dt) {
  Obstacle o[16]; const int n = obstacles(o); for (int i = 0; i < n; i++) { const Obstacle& q = o[i]; if (!(P.y < q.h - (P.air ? .3f : .08f) && P.x > q.x0 - ME && P.x < q.x1 + ME && P.z > q.z0 - ME && P.z < q.z1 + ME)) continue;
    const float w[4][2] = {{q.x0 - ME - .002f - P.x, 0}, {q.x1 + ME + .002f - P.x, 0}, {0, q.z0 - ME - .002f - P.z}, {0, q.z1 + ME + .002f - P.z}}; int b = -1; for (int k = 0; k < 4; k++) { const float l = fabsf(w[k][0] + w[k][1]); if (!blocked(P.x + w[k][0], P.z + w[k][1], ME, P.y) && (b < 0 || l < fabsf(w[b][0] + w[b][1]))) b = k; } if (b < 0) continue; const float l = fabsf(w[b][0] + w[b][1]), k = fminf(1, 5 * dt / fmaxf(l, .001f)); P.x += w[b][0] * k; P.z += w[b][1] * k; }
}
void heroHurt(float kx, float kz) {
  if (P.down > 0 || P.inv > 0 || P.roll > 0 || P.safe > 0 || climb.on || !inRun()) return; int blow = 1 + tierHurt(D.tier) - (armorPieces() > 3 ? 1 : 0); if (blow < 1) blow = 1;
  P.hp -= blow; sfx(S_hurt); P.inv = 1.1f; shake = .45f; stop_ = .09f; combo = 0; P.chain = 0; P.hurtT = .25f; { char t[8]; snprintf(t, sizeof t, "-%d", blow * 20); num(P.x, 1.4f + P.y, P.z, t, 0xff5d7a, 2); }
  const float l = len2(kx, kz); if (l > .01f) { P.vx += kx / l * 5; P.vz += kz / l * 5; }
  if (P.hp <= 0) { P.down = 2.2f; P.swing = 0; P.hit = false; P.spin = 0; say("You fell", 2.2f); }
}
static void crack(float x, float z, float dmg) {              // the hidden wall gives a little
  const int d = here().hideD, dz = DIRS[d][1]; for (int i = 0; i < 9; i++) bit(x, .4f, z, 2.4f, STONE[i & 3], .15f, 3); shake = fmaxf(shake, .12f); sfxAt(S_crumble, x, z);
  if ((st[cur].crack += dmg >= 4 ? 2 : 1) >= 4) { openHidden(D, cur); stageAgain(cur); shake = .35f; for (int i = 0; i < 24; i++) bit(dz ? chance(-1.4f, 1.4f) : x, chance(.1f, 1), dz ? z : chance(-1.4f, 1.4f), 2.6f, STONE[i & 3], .22f, 3); say("You found a secret room"); }
}
static bool crackAt(float px, float pz, float& x, float& z) { const Room& r = here(); const int d = r.hideD; if (d < 0 || r.doors[d] >= 0) return false; const int dx = DIRS[d][0], dz = DIRS[d][1]; const float k = r.mouth[d] + .44f; x = dz ? clampf(px, -1.35f, 1.35f) : dx * k; z = dz ? dz * k : clampf(pz, -1.35f, 1.35f); return true; }
void hitWall(float px, float pz, float r, float dmg) { float x, z; if (crackAt(px, pz, x, z) && len2(x - px, z - pz) < r + .3f) crack(x, z, dmg); }
void hitCrate(int i, float dmg) {
  Crate& c = here().crates[i]; for (int k = 0; k < 9; k++) bit(c.x, .4f, c.z, 2.6f, k % 3 ? 0x8a664c : 0xb58a62, .14f, 3); if ((c.hp -= dmg) > 0) { c.wob = .3f; sfxAt(S_crate, c.x, c.z); return; } sfxAt(S_crate_break, c.x, c.z); c.on = false; me.stat[5]++; shake = fmaxf(shake, .12f);
  const int w = chance() < .08f * tierOdds(D.tier) ? findWeapon(false) : 0; const float q = chance(); drop(w ? w : q < .15f ? HEART : q < .27f ? POTION : q < .8f ? COIN : GEL, c.x, c.z);
}
static void land() {                                          // the moment a swing connects
  const int m = P.move; const bool slam = m == SLAM, dash = m == DASH, upper = m == UPPER, fist = m == JAB || m == CROSS || upper; const float wide = P.triple ? 1.25f : 1, reach = (slam ? 2.2f : dash ? 2.3f : upper ? 1.5f : fist ? 1.25f : 1.7f) * wide, arc = slam ? PI_ : fminf(PI_, (dash ? .6f : upper ? 1.7f : fist ? 1.2f : 1.9f) * wide), knock = slam ? 4.5f : dash ? 3 : upper ? 3.5f : fist ? 1.4f : 2.2f;
  const float dmg = (slam ? 5 : dash ? 3 : upper ? 2.5f : fist ? 1 : 2) * boost(MELEE) * (P.power ? 2 : 1) * (P.might > 0 ? 1.3f : 1); bool any = false;
  for (int i = 0; i < MAXFOES; i++) { Foe& f = foes[i]; if (!f.on || f.hp <= 0 || f.born > 0 || f.y > 1.7f) continue; const float dx = f.x - P.x, dz = f.z - P.z, d = len2(dx, dz), a = atan2f(dx, dz);
    if (d > reach + f.r || (d >= .6f && fabsf(turnBy(a - P.hold)) > arc)) continue; any = true; const float o = slam ? a : P.hold; strike(f, dmg, sinf(o) * knock * .5f, cosf(o) * knock * .5f, slam || upper, MELEE);
    if (slam && f.kind == FELLA && f.hp > 0 && f.stun <= 0 && f.y < .1f && f.steady <= 0) { f.steady = 6; stagger(f, .7f, "STAGGER"); } }
  cutShots(P.x, P.z, reach, P.hold, arc); cutArrows(P.x, P.z, reach, P.hold, arc);
  Room& r = here(); for (int i = 0; i < r.crateN; i++) { const Crate& c = r.crates[i]; const float dx = c.x - P.x, dz = c.z - P.z, d = len2(dx, dz); if (!c.on || d > reach + .4f || (d >= .7f && fabsf(turnBy(atan2f(dx, dz) - P.hold)) > arc)) continue; any = true; hitCrate(i, dmg); }
  float x, z; if (crackAt(P.x, P.z, x, z)) { const float far = len2(x - P.x, z - P.z); if (far < reach && (far < .6f || fabsf(turnBy(atan2f(x - P.x, z - P.z) - P.hold)) <= arc)) { any = true; crack(x, z, dmg); } }
  if (slam) { sfx(S_boom, .6f, 1.35f); wave(P.x, P.z, reach, 0xffc857); if (shake < .15f) shake = .15f; }
  const int step = dash ? 0 : m - CHAIN[base()]; P.chain = any && step < 2 ? step + 1 : 0; P.chainT = 2.2f;   // a miss starts the combo over
}
static float assist(float a, bool still) {                    // lean toward whoever is nearly in line
  float best = a, score = 1e9f; for (int i = 0; i < MAXFOES; i++) { const Foe& f = foes[i]; if (!f.on || f.hp <= 0) continue; const float dx = f.x - P.x, dz = f.z - P.z, d = sqrtf(dx * dx + dz * dz); if (d > 8 || d < .3f) continue; const float to = atan2f(dx, dz), off = fabsf(turnBy(to - a)), v = off + d * .15f; if (off < (d < 3.2f ? still ? 3.2f : 1.2f : .32f) && v < score) { score = v; best = to; } } return best;
}
int nearest() { int b = -1; float n = 100; for (int i = 0; i < MAXFOES; i++) if (foes[i].on && foes[i].hp > 0) { const float dx = foes[i].x - P.x, dz = foes[i].z - P.z, d = dx * dx + dz * dz; if (d < n) { n = d; b = i; } } return b; }

void heroTick(float dt, const Input& in) {
  P.t += dt; P.inv -= dt; P.roll -= dt; P.rollCd -= dt; P.cd -= dt; P.want -= dt; P.wantRoll -= dt; P.wantJump -= dt; P.hurtT -= dt; P.safe -= dt; P.mired -= dt; P.potT -= dt; P.swift -= dt; P.might -= dt; P.spin -= dt; for (int i = 0; i < 10; i++) P.cds[i] -= dt;
  if (P.down > 0) { P.down -= dt; P.y = P.floor; return; }
  float ix = in.mx, iz = -in.my; float len = sqrtf(ix * ix + iz * iz); if (len > 1) { ix /= len; iz /= len; len = 1; }
  { const float c = cosf(yaw), s = sinf(yaw), x = ix * c + iz * s, z = -ix * s + iz * c; ix = x; iz = z; }
  const bool moving = len > .15f; if (!moving) ix = iz = 0; else { P.faceX = ix; P.faceZ = iz; }
  if (in.attack) P.want = .3f; if (in.roll) P.wantRoll = .3f; if (in.jump) P.wantJump = .14f;
  if (in.lock) { sfx(lockI >= 0 ? S_unlock : S_lock); lockI = lockI >= 0 ? -1 : nearest(); } if (lockI >= 0 && (!foes[lockI].on || foes[lockI].hp <= 0)) lockI = nearest();
  if (P.wantRoll > 0 && P.rollCd <= 0 && hover() < .3f) { P.wantRoll = 0; P.roll = ROLL; P.rollCd = .95f; P.swing = P.spin = 0; P.hit = false; sfx(S_roll); for (int i = 0; i < 4; i++) bit(P.x, P.y + .1f, P.z, 1.2f, 0x9aa7ab, .12f, 1); }
  if (P.wantJump > 0 && !P.air && P.roll <= 0) { P.wantJump = 0; P.vy = HOP; P.air = true; sfx(S_jump); }
  P.floor = floorAt(P.x, P.z, P.y, P.air ? .3f : .08f); if (!P.air && P.y > P.floor + .01f) { P.air = true; P.vy = 0; }
  if (P.air) { P.y += P.vy * dt; P.vy -= FALL * dt; if (P.vy < 0 && P.y <= P.floor) { P.y = P.floor; P.air = false; sfx(P.y > .3f ? S_step_wood : S_step_stone, .9f); sfx(S_land, fminf(1, .3f - P.vy * .1f)); for (int i = 0; i < 4; i++) bit(P.x, P.y + .05f, P.z, 1.4f, 0x9aa7ab, .1f, .8f); } }
  slideOff(dt); const float pace = (P.boots ? 4.6f : SPEED) * paceOf() * (P.swift > 0 ? 1.25f : 1) * (P.mired > 0 ? .58f : 1);
  const float ox = P.x, oz = P.z;
  if (P.roll > 0) { const float l = sqrtf(P.faceX * P.faceX + P.faceZ * P.faceZ) + 1e-6f, v = 7.2f * (1.35f - .7f * (1 - P.roll / ROLL)); P.vx = P.faceX / l * v; P.vz = P.faceZ / l * v; P.after = .4f; }
  else { P.after -= dt; const float dx = ix * pace - P.vx, dz = iz * pace - P.vz, d = sqrtf(dx * dx + dz * dz), k = d > 40 * dt ? 40 * dt / d : 1, slow = P.swing > 0 ? .55f : 1; P.vx += dx * k * 1; P.vz += dz * k; go(P.vx * dt * (slow - 1), P.vz * dt * (slow - 1)); }
  go(P.vx * dt, P.vz * dt);
  if (moving) P.aim = atan2f(ix, iz);
  float aim = P.aim; if (lockI >= 0) aim = atan2f(foes[lockI].x - P.x, foes[lockI].z - P.z); else if (P.want > 0 || in.attackHeld) aim = assist(P.aim, !moving);
  const int kind = base(); const bool melee = kind <= SWORDS;
  if ((P.want > 0 || in.attackHeld) && P.cd <= 0 && P.roll <= 0 && !(P.volleyAt > 0 && flying())) {   // a shot still in the air decides what comes next
    const bool dash = P.after > 0 && kind == SWORDS; const int m = dash ? DASH : CHAIN[kind] + P.chain; const bool fin = !dash && P.chain == 2; P.move = m; P.dur = P.swing = MOVES[m].dur * (P.rapid ? .75f : 1); P.cd = fmaxf(CD[kind] * (P.rapid ? .55f : 1), P.dur * (fin ? 1.08f : .96f)); P.hitT = P.dur * MOVES[m].at; P.hit = true; P.hold = aim; P.want = 0; P.after = 0; P.chainT = 2.2f; bladeN = 0;
    if (melee) sfx(kind == FISTS ? S_punch : fin ? S_swing_big : dash ? S_swing_dash : S_swing, 1, kind == FISTS && fin ? .75f : 1); else if (kind == BOWS) sfx(S_draw, 1, clampf(.26f / P.hitT, .7f, 2));
  }
  if (in.spell) castSpell();
  if ((P.chainT -= dt) <= 0) P.chain = 0;
  if (P.hit) { if (lockI >= 0) P.hold = aim; if ((P.hitT -= dt) <= 0) { P.hit = false; if (melee) land(); else {
    float tx = P.x + sinf(P.hold) * 3.5f, tz = P.z + cosf(P.hold) * 3.5f; const int i = lockI >= 0 ? lockI : nearest(); if (i >= 0) { const float dx = foes[i].x - P.x, dz = foes[i].z - P.z; if (len2(dx, dz) < 7 && (i == lockI || fabsf(turnBy(atan2f(dx, dz) - P.hold)) < .5f)) { tx = foes[i].x; tz = foes[i].z; } }
    fire(P.move, P.hold, (P.power ? 2 : 1) * (P.might > 0 ? 1.3f : 1), tx, tz); } } }
  if (melee && P.spin <= 0 && P.swing > P.dur * .45f && P.roll <= 0) {                // step into the blow, but stop short of whoever is there
    float v = P.move == DASH ? 5 : P.move == SLAM ? 1.8f : 1.2f; const int i = nearest(); if (i >= 0 && P.hit) { const float dx = foes[i].x - P.x, dz = foes[i].z - P.z, gap = sqrtf(dx * dx + dz * dz) - foes[i].r - .75f; if (fabsf(turnBy(atan2f(dx, dz) - P.hold)) < .5f) v = gap <= 0 ? 0 : gap < 1.5f ? fmaxf(v, fminf(8, gap / fmaxf(.05f, P.hitT))) : v; }
    go(sinf(P.hold) * v * dt, cosf(P.hold) * v * dt);
  }
  P.swing -= dt; const bool fight = P.swing > 0; P.ready = fight ? .4f : P.ready - dt;
  const float to = P.roll > 0 ? atan2f(P.faceX, P.faceZ) : fight ? P.hold : lockI >= 0 ? aim : moving ? atan2f(ix, iz) : P.ready > 0 ? P.hold : P.ry;
  P.ry += turnBy(to - P.ry) * (P.roll > 0 ? 1 : fminf(1, dt * (fight ? 34 : 16)));
  const float mx = P.x - ox, mz = P.z - oz, sp = dt > 0 ? sqrtf(mx * mx + mz * mz) / dt : 0; P.sp += (fminf(9, sp) - P.sp) * (1 - expf(-dt * 12)); const float was = P.step; P.step += dt * clampf(P.sp * 4.8f, 6, 22);
  if (P.sp > .6f && !P.air && P.roll <= 0 && floorf(P.step / PI_ + .5f) != floorf(was / PI_ + .5f)) { const float k = .42f + .4f * fminf(1, P.sp / 4.4f); sfx(P.y > .3f ? S_step_wood : S_step_stone, k); static bool other; if ((other = !other) && (isMetal(me.worn[CHEST_]) || isMetal(me.worn[PANTS]) || isMetal(me.worn[BOOTS]))) sfx(S_armor, .7f * k); }
}
struct Pose { V3 at, rot, sc; V3 head, arm[2], leg[2], armAt[2], to[2]; float legY[2], big[2], pull; bool reach[2], gripOn, nocked; M grip; };   // to: where a hand has to be. grip: where the weapon is, inside the body
float ez(char e, float t) { return e == 'o' ? 1 - (1 - t) * (1 - t) * (1 - t) : e == 'x' ? 1 - (1 - t) * (1 - t) * (1 - t) * (1 - t) : e == 'l' ? t : t * t * (3 - 2 * t); }
struct Key { float t, v[6]; char e; };                        // yaw, pitch, reach, twist, lean, lift
static const Key SWINGS[4][7] = {
  {{0, {20, -18, .26f, 0, 0, 0}, 's'}, {.3f, {108, 20, .29f, 30, -.08f, 0}, 'o'}, {.4f, {118, 24, .28f, 36, -.1f, -.02f}, 'l'}, {.64f, {-70, -4, .44f, -28, .18f, -.09f}, 'o'}, {.76f, {-92, -12, .4f, -36, .14f, -.07f}, 'o'}, {1, {20, -18, .26f, 0, 0, 0}, 's'}, {2, {0}, 0}},
  {{0, {20, -18, .26f, 0, 0, 0}, 's'}, {.26f, {-88, 14, .34f, -30, .02f, -.02f}, 'o'}, {.38f, {-98, 16, .33f, -35, 0, -.04f}, 'l'}, {.63f, {84, 6, .46f, 30, .15f, -.09f}, 'o'}, {.75f, {104, 0, .42f, 37, .1f, -.06f}, 'o'}, {1, {20, -18, .26f, 0, 0, 0}, 's'}, {2, {0}, 0}},
  {{0, {20, -18, .26f, 0, 0, 0}, 's'}, {.2f, {55, 42, .28f, 24, .12f, -.2f}, 'o'}, {.46f, {78, 62, .34f, 12, -.24f, .8f}, 'o'}, {.53f, {76, 70, .34f, 10, -.28f, .84f}, 'l'}, {.64f, {4, 11, .46f, -6, .46f, -.2f}, 'x'}, {.84f, {2, 9, .45f, -6, .42f, -.17f}, 'l'}, {1, {20, -18, .26f, 0, 0, 0}, 's'}},
  {{0, {20, -18, .26f, 0, 0, 0}, 's'}, {.24f, {62, 4, .1f, 42, -.1f, -.08f}, 'o'}, {.46f, {-2, 0, .56f, -26, .38f, -.14f}, 'x'}, {.76f, {-4, -2, .53f, -28, .3f, -.11f}, 'l'}, {1, {20, -18, .26f, 0, 0, 0}, 's'}, {2, {0}, 0}, {2, {0}, 0}}};
static const float BODY[MOVES_N][2][4] = {{{-.12f, .05f, -.17f, -.13f}, {.22f, -.05f, .09f, .15f}}, {{-.1f, -.05f, -.17f, .13f}, {.22f, .05f, .09f, -.15f}}, {{-.08f, 0, .12f, 0}, {.14f, 0, -.05f, 0}}, {{-.18f, 0, -.22f, 0}, {.32f, 0, .1f, 0}},
  {{-.04f, 0, -.07f, .05f}, {.15f, .03f, .06f, -.09f}}, {{-.07f, 0, -.1f, -.07f}, {.2f, -.03f, .08f, .12f}}, {{-.05f, .04f, -.26f, -.14f}, {.1f, -.02f, .2f, .13f}}, {{-.05f, 0, -.05f, 0}, {-.09f, 0, .05f, -.05f}}, {{-.07f, 0, -.1f, 0}, {-.12f, 0, .06f, -.06f}}, {{-.02f, 0, -.16f, .06f}, {-.1f, 0, .16f, -.06f}},
  {{.04f, 0, -.07f, 0}, {-.15f, 0, -.07f, .05f}}, {{.05f, 0, -.1f, 0}, {-.18f, 0, -.09f, -.06f}}, {{.08f, 0, -.2f, 0}, {-.34f, 0, .1f, .08f}}, {{-.12f, .03f, -.12f, -.1f}, {.2f, -.03f, .09f, .13f}}, {{0, 0, -.14f, .06f}, {.05f, 0, .12f, -.06f}}, {{-.06f, 0, .16f, 0}, {.14f, 0, -.12f, 0}}};
static void embody(Pose& o, int m, float k) {                 // how the whole body moves with it: winds up, lands, and rings out like a spring
  const float at = MOVES[m].at; float w[4]; for (int j = 0; j < 4; j++) { const float a = BODY[m][0][j], h = BODY[m][1][j]; if (k < at * .6f) w[j] = a * ez('o', k / (at * .6f)); else if (k < at) w[j] = a + (h - a) * ez('x', (k - at * .6f) / (at * .4f)); else { const float q = (k - at) / (1 - at); w[j] = h * expf(-3.2f * q) * cosf(q * 7.5f) * (1 - q); } }
  o.at.z = w[0]; o.at.x = w[1]; o.sc.y *= 1 + w[2]; o.sc.x *= 1 - w[2] * .5f; o.sc.z *= 1 - w[2] * .5f; o.rot.z = w[3];
}
static void swordPose(Pose& o, int m, float k) {
  const Key* K = SWINGS[m]; int i = 1; while (K[i].t < 1 && k > K[i].t) i++; const float e = ez(K[i].e, k01((k - K[i - 1].t) / (K[i].t - K[i - 1].t))); float v[6]; for (int j = 0; j < 6; j++) v[j] = K[i - 1].v[j] + (K[i].v[j] - K[i - 1].v[j]) * e;
  const float D = PI_ / 180, y = v[0] * D, p = v[1] * D, tw = v[3] * D, lean = v[4], lift = v[5], sq = lift < 0 ? 1 + lift * .8f : 1;
  o.rot = v3(lean, tw, 0); o.at = v3(0, fmaxf(0, lift), 0); o.sc = v3(1 + (1 - sq) * .5f, sq, 1 + (1 - sq) * .5f);
  o.reach[1] = o.gripOn = true; o.to[1] = v3(sinf(y * .7f) * v[2] + .07f, .42f + sinf(p) * v[2] * .9f, cosf(y * .7f) * v[2] + .03f); o.grip = mAt(o.to[1].x, o.to[1].y, o.to[1].z) * rotY(y) * rotX(-p);
  o.arm[0] = v3(-.5f - lift * 1.2f + fmaxf(0, lean) * 1.4f + tw * 1.2f, 0, -.35f - fabsf(tw) * .95f); o.head = v3(-lean * .5f, -tw * .75f, 0);
  const float st = fminf(1, fabsf(tw) * 1.2f + fabsf(lean) * 1.5f); o.leg[0].x = lift > .2f ? -.9f : -.55f * st; o.leg[1].x = lift > .2f ? -.4f : .5f * st;
  embody(o, m, k);
}
// guard up, then a jab, a cross and a rising uppercut. m -1: only the guard
static void fistPose(Pose& o, int m, float k) {
  const float at = m >= 0 ? MOVES[m].at : 1, e = m < 0 ? 0 : k < at ? (k / at) * (k / at) : 1 - k01((k - at) / (1 - at)) * k01((k - at) / (1 - at)); float tw = 0, lean = .05f, lift = 0;
  struct { Pose& o; void set(int i, float rx, float out, float big) { const float s = i ? 1 : -1; o.arm[i] = v3(rx, 0, s * -.12f); o.armAt[i] = v3(-s * .12f * out, 0, .17f * out); o.big[i] = big; } } A = {o}; A.set(0, -1.15f, 0, 0); A.set(1, -1.15f, 0, 0);
  if (m == JAB) { A.set(0, -1.15f - .45f * e, e, .45f * e); tw = .5f * e; lean = .05f + .1f * e; } else if (m == CROSS) { A.set(1, -1.15f - .42f * e, e, .5f * e); tw = -.6f * e; lean = .05f + .14f * e; }
  else if (m == UPPER) { const float up = k < at ? k / at : 1; const bool wind = k < at * .6f; A.set(1, wind ? -.2f : -.2f - 2.6f * fminf(1, (k - at * .6f) / (at * .5f)), e, .6f * up); tw = wind ? .35f : -.5f * e; lean = wind ? .22f : -.18f * e; lift = wind ? 0 : sinf(k01((k - at * .6f) / .55f) * PI_) * .34f; }
  o.rot = v3(lean, tw, 0); o.at = v3(0, lift, 0); o.head = v3(-lean * .5f, -tw * .6f, 0); o.leg[0].x = -.4f * (m >= 0 ? e : .4f); o.leg[1].x = -o.leg[0].x; if (m >= 0) embody(o, m, k); else { const float q = sinf(P.t * 5.2f) * .09f; o.arm[0].x += q; o.arm[1].x -= q; }
}
static M unturn(const M& m) { M o = {v3(m.x.x, m.y.x, m.z.x), v3(m.x.y, m.y.y, m.z.y), v3(m.x.z, m.y.z, m.z.z), v3(0, 0, 0)}; return o; }
// facing the target with the arrow on the string, then side-on as the string comes back across the chest
static void bowPose(Pose& o, int m, float k) {
  const float at = m >= 0 ? MOVES[m].at : 1, q = m >= 0 ? fminf(1, k / at) : 0; const bool loosed = m >= 0 && k >= at; const float after = loosed ? (k - at) / (1 - at) : 0, rest = smooth((after - .45f) / .55f), draw = m < 0 || loosed ? 0 : smooth((q - .14f) / .62f), turn = loosed ? 1 - rest : draw;
  const float yaw = lerp(-.42f, -1.32f, turn), raise = m == RAIN ? lerp(0, .95f, loosed ? 1 - rest : smooth(q * 1.8f)) : 0, roll = m == TWIN ? lerp(-.16f, -1.2f, loosed ? 1 - rest : smooth(q * 2.5f)) : -.16f, hop = m == RAIN ? sinf(k01((k - .12f) / .72f) * PI_) * .36f : 0, sway = (m >= 0 ? .35f : 1) * sinf(P.t * 2.6f) * .008f;
  o.rot = v3(m == RAIN ? -.12f * turn : -.05f * draw, yaw, 0); o.at = v3(0, hop, 0); o.head = v3(-raise * .45f, -yaw * .94f, .05f * draw); o.leg[0].x = -.18f - .2f * turn; o.leg[1].x = .18f + .2f * turn;
  const M in = unturn(rotXYZ(o.rot.x, o.rot.y, 0)); const V3 dir = v3(0, sinf(raise), cosf(raise)), nock = v3(lerp(-.05f, -.23f, turn) - raise * .1f, .47f + sway, lerp(.27f, .12f, turn) + raise * .1f); V3 grip = nock + dir * lerp(.2f, .52f, draw); if (loosed) { const float kick = expf(-after * 5); grip = nock + dir * lerp(.5f, .2f, rest) + v3(0, kick * .03f, kick * .03f); }
  const float tip = loosed ? .32f * sinf(fminf(1, after * 2.2f) * PI_) * (1 - rest) : 0; o.reach[0] = o.reach[1] = o.gripOn = true; o.to[1] = mPt(in, grip); o.grip = in * rotXYZ(-raise + tip, 0, roll); o.grip.t = o.to[1]; o.pull = draw; o.nocked = !loosed || rest > .6f; o.to[0] = mPt(o.grip, v3(0, 0, -.17f - draw * .15f)); if (loosed && rest < .6f) o.to[0] = mPt(in, nock + v3(-.08f, .04f, -.12f)); if (m >= 0) embody(o, m, k);
}
static void castPose(Pose& o, int m, float k) {               // crossbows and staves
  const float at = MOVES[m].at, draw = fminf(1, k / at), after = k > at ? (k - at) / (1 - at) : 0, kick = k < at ? 0 : (1 - after) * (1 - after) * (1 - after);
  struct { Pose& o; void set(float ax, float az, float ox, float oz, float tw, float lean, float lift) { o.arm[1] = v3(ax, 0, az); o.arm[0] = v3(ox, 0, oz); o.rot = v3(lean, tw, 0); o.at.y = fmaxf(0, lift); if (lift < 0) o.sc.y = 1 + lift * .8f; o.head = v3(-lean * .4f, -sinf(tw) * .7f, 0); } } A = {o};
  if (m == BOLT || m == BURST) { const float j = m == BURST && k > at ? sinf(k * 60) * .16f * (1 - after) : 0; A.set(-1.55f - kick * .35f + j, 0, -1.4f - kick * .2f, .55f, kick * .12f, -kick * .16f + j * .3f, 0); }
  else if (m == BLAST) { const float br = k < at ? draw : 1 - after; A.set(-1.55f - kick * .9f, 0, -1.45f - kick * .6f, .55f, -.15f * br, (k < at ? .16f * draw : 0) - kick * .42f, k < at ? -.2f * draw : kick * .18f); }
  else if (m == ORB) A.set(k < at ? -2.3f * draw : -2.3f + 2.2f * fminf(1, after * 3), .15f, -.4f, -.5f, .5f * draw * (k < at ? 1 : 1 - fminf(1, after * 4) * 1.6f), k < at ? -.08f : .18f * (1 - after), 0);
  else if (m == ORBS) { const float e = smooth(draw); A.set(-1.5f, .9f * sinf(e * PI_), -1.5f, -.9f * sinf(e * PI_), e * PI_ * 2, 0, sinf(e * PI_) * .18f); }
  else { const float up = k < at ? sqrtf(draw) : fmaxf(0, 1 - after * 5); A.set(-.6f - 2.5f * up, .2f * up, -.6f - 2.3f * up, -.4f * up, 0, k < at ? -.22f * up : .45f * (1 - after), k < at ? up * .42f : -.18f * (1 - after)); }
  for (int i = 0; i < 2; i++) o.leg[i].x = o.at.y > .2f ? i ? -.3f : -.8f : (i ? .3f : -.3f) * draw * (1 - after); embody(o, m, k);
}
static void heroPose(Pose& o) {
  memset(&o, 0, sizeof o); o.sc = v3(1, 1, 1); const float t = P.t, b = sinf(t * 2.2f); const bool walking = P.sp > .4f;
  o.rot.z = sinf(t * 1.1f) * .018f; o.arm[0] = v3(sinf(t * 1.7f) * .07f, 0, -.08f - b * .05f); o.arm[1] = v3(sinf(t * 1.7f + 1.4f) * .07f, 0, .08f + b * .05f); o.head.z = sinf(t * .9f) * .035f; float sq = b * .015f;
  const int kind = base(); if (P.swing > 0 && P.down <= 0) { const float k = k01(1 - P.swing / P.dur); const int m = P.move; if (m <= DASH) swordPose(o, m, P.spin > 0 ? .55f : k); else if (m <= UPPER) fistPose(o, m, k); else if (m <= RAIN) bowPose(o, m, k); else castPose(o, m, k); if (walking && m != ORBS) { const float s = sinf(P.step); o.leg[0].x = o.leg[0].x * .2f + s * .7f; o.leg[1].x = o.leg[1].x * .2f - s * .7f; } return; }
  if (walking) { const float k = fminf(1.12f, .35f + P.sp * .2f), p = P.step, s = sinf(p), a = fabsf(s), rel = turnBy(atan2f(P.vx, P.vz) - P.ry); const bool back = fabsf(rel) > 1.75f; const float dir = back ? -1 : 1, hip = back ? turnBy(rel + PI_) : rel;
    o.at.y = a * .095f * k - .035f * k; sq = a * .11f * k - .055f; o.leg[0] = v3(s * .92f * k * dir, hip, 0); o.leg[1] = v3(-s * .92f * k * dir, hip, 0); o.legY[0] = fmaxf(0, -cosf(p)) * .075f * k; o.legY[1] = fmaxf(0, cosf(p)) * .075f * k; o.arm[0] = v3(-s * 1.05f * k * dir, 0, -.22f - sinf(p * 2) * .16f); o.arm[1] = v3(s * .6f * k * dir - .35f, 0, .22f + sinf(p * 2) * .16f); o.rot = v3(.12f * k * dir, s * .09f, s * .06f); o.head = v3(sinf(p * 2 - .9f) * .07f, 0, -sinf(p - .6f) * .07f); }
  else if ((P.ready > 0 || lockI >= 0) && kind == FISTS) fistPose(o, -1, 0); else if ((P.ready > 0 || lockI >= 0) && kind == BOWS) bowPose(o, -1, 0);
  else if (P.ready > 0 || lockI >= 0) { const float s = sinf(t * 5.2f); o.at.y = fabsf(s) * .03f; sq = -.05f + fabsf(s) * .05f; o.rot = v3(.09f, -.24f + s * .05f, s * .045f); o.leg[0].x = -.34f; o.leg[1].x = .34f; o.head.y = .2f; o.arm[0] = v3(-.75f + s * .12f, 0, -.3f); o.arm[1].x = -.5f; }
  o.sc = v3(1 - sq * .5f, 1 + sq, 1 - sq * .5f);
  if (P.air) { const float k = clampf(P.vy / HOP, -1, 1); o.leg[0].x = -.7f; o.leg[1].x = .35f; o.arm[0] = v3(-.6f, 0, -1.1f - k * .4f); o.arm[1] = v3(-.6f, 0, 1.1f + k * .4f); o.sc = v3(1 - k * .05f, 1 + k * .1f, 1 - k * .05f); o.head.x = -k * .15f; }
  if (P.roll > 0) { const float k = 1 - P.roll / ROLL, e = k * k * (3 - 2 * k), a = e * PI_ * 2, tuck = sinf(k * PI_), s = 1 - tuck * .24f, c = .55f * s; o.sc = v3(1 + tuck * .08f, s, 1 + tuck * .08f); o.rot = v3(a, 0, 0); o.at = v3(0, c * (1 - cosf(a)) + tuck * .16f, -c * sinf(a)); o.leg[0] = o.leg[1] = v3(-1.6f * tuck, 0, 0); o.arm[0] = v3(-1.3f * tuck, 0, .15f * tuck); o.arm[1] = v3(-1.3f * tuck, 0, -.15f * tuck); o.head = v3(.45f * tuck, 0, 0); }
  if (winT > 0 || over == WON) { const float s = sinf(t * 9), h = fabsf(sinf(t * 4.5f)); o.at.y = h * .22f; o.arm[0] = v3(0, 0, -2.6f - s * .25f); o.arm[1] = v3(0, 0, 2.6f + s * .25f); o.rot = v3(0, sinf(t * 2.2f) * .5f, s * .06f); o.leg[0].x = -h * .5f; o.leg[1].x = h * .3f; o.head = v3(-.2f, 0, s * .08f); o.gripOn = o.reach[0] = o.reach[1] = false; }
  if (P.down > 0 || over == FELL) { const float k = over ? 1 : k01((2.2f - P.down) * 3.5f); o.rot = v3(-1.45f * k * k, 0, 0); o.at.y = .14f * k; o.arm[0] = v3(0, 0, -1.2f * k); o.arm[1] = v3(0, 0, 1.2f * k); }
}
static M aimDown(V3 d) {                                      // turns "straight down" into this direction
  const V3 a = v3(0, -1, 0), c = cross(a, d); const float k = dot(a, d); if (k < -.9999f) return rotX(PI_); const float f = 1 / (1 + k);
  M m = {v3(k + c.x * c.x * f, c.z + c.x * c.y * f, -c.y + c.x * c.z * f), v3(-c.z + c.x * c.y * f, k + c.y * c.y * f, c.x + c.y * c.z * f), v3(c.y + c.x * c.z * f, -c.x + c.y * c.z * f, k + c.z * c.z * f), v3(0, 0, 0)}; return m;
}
// ---------- what you wear ----------
struct Look { uint8_t worn[WORN]; Col skin, hair, shirt, pants, shoe, eyes; };
static Col metal(int item) { static const uint32_t A[SETS] = {0xb58c5c, 0x94643a, 0x513aa0, 0x98a4bf, 0x3fa3d2, 0xb8b2c4, 0xc8323a}; return hex(A[setOf(item)]); }
static Col trim(int item) { static const uint32_t K[SETS] = {0x5e4018, 0x47301f, 0xffc857, 0x414b66, 0x43288c, 0x5a5468, 0xf4f1ea}; return hex(K[setOf(item)]); }
static void body(Buf& b, const Look& L, const Pose& o, const M& root, const Paint& n, bool blink, float flow, float t) {
  static const Col gold = hex(0xffc857), dark = hex(0x17121f), white = hex(0xf4f1ea), scarf = hex(0xc8405c); const Paint g = {0, L.eyes, 1, 1}; const int hat = L.worn[HAT], chest = L.worn[CHEST_], legs = L.worn[PANTS], boots = L.worn[BOOTS], cape = L.worn[CAPE];
  const M rig = root * mAt(o.at.x, o.at.y, o.at.z) * rotXYZ(o.rot.x, o.rot.y, o.rot.z) * mScale(o.sc.x, o.sc.y, o.sc.z); const Col leg = legs ? metal(legs) : L.pants, foot = boots ? metal(boots) : L.shoe, top = chest ? metal(chest) : L.shirt;
  for (int i = 0; i < 2; i++) { const M l = rig * mAt(i ? .11f : -.11f, .22f + o.legY[i], 0) * rotY(o.leg[i].y) * rotX(o.leg[i].x); box(b, l, v3(legs ? .17f : .15f, .17f, legs ? .19f : .17f), v3(0, -.07f, 0), leg, n, true); box(b, l, v3(boots ? .2f : .18f, boots ? .1f : .09f, boots ? .28f : .25f), v3(0, -.175f, .025f), foot, n, true); if (boots) box(b, l, v3(.205f, .035f, .22f), v3(0, -.115f, 0), trim(boots), n); }
  const bool robe = chest && setOf(chest) == WIZARD; box(b, rig, v3(chest ? .47f : .43f, chest ? .35f : .33f, chest ? .33f : .28f), v3(0, .39f, 0), top, n, true); box(b, rig, v3(chest ? .49f : .45f, .06f, chest ? .35f : .3f), v3(0, .245f, 0), chest ? trim(chest) : L.pants * .7f, n); box(b, rig, v3(.08f, .05f, .02f), v3(0, .245f, chest ? .18f : .155f), gold, n);
  if (chest) { box(b, rig, v3(robe ? .08f : .24f, .24f, .02f), v3(0, .4f, .17f), robe ? trim(chest) : top * 1.25f, n); if (robe) box(b, rig, v3(.5f, .12f, .38f), v3(0, .18f, 0), top * .9f, n, true); } else { box(b, rig, v3(.09f, .3f, .02f), v3(0, .4f, .142f), white, n); box(b, rig, v3(.46f, .08f, .32f), v3(0, .545f, 0), scarf, n, true); }
  if (cape) { const M q = rig * mAt(0, .56f, -.18f) * rotX(.14f + flow * .8f + sinf(t * 5) * .05f); const Col c = hex(hueOf(cape)); box(b, q, v3(.46f, .26f, .035f), v3(0, -.12f, 0), c, n, true); box(b, q * mAt(0, -.24f, 0) * rotX(flow * .3f + sinf(t * 5 - 1) * .08f), v3(.52f, .24f, .035f), v3(0, -.11f, 0), c * .85f, n, true); box(b, rig, v3(.12f, .06f, .04f), v3(0, .54f, .18f), gold, n); }
  else if (!chest) { const M q = rig * mAt(-.1f, .53f, -.17f) * rotX(.35f + flow * .9f + sinf(t * 6) * .12f * k01(flow + .2f)); box(b, q, v3(.12f, .3f, .035f), v3(0, -.15f, 0), scarf * .85f, n, true); }
  M arm[2]; for (int i = 0; i < 2; i++) { const float s = i ? .27f : -.27f; if (o.reach[i]) { const V3 d = unit(o.to[i] - v3(s, .53f, 0)); arm[i] = aimDown(d); arm[i].t = o.to[i] + d * -.19f; arm[i] = rig * arm[i]; } else { const float z = 1 + o.big[i]; arm[i] = rig * mAt(s + o.armAt[i].x, .53f, o.armAt[i].z) * rotXYZ(o.arm[i].x, o.arm[i].y, o.arm[i].z) * mScale(z, z, z); }
    const M& a = arm[i]; box(b, a, v3(.12f, .15f, .16f), v3(0, -.055f, 0), top * 1.15f, n, true); box(b, a, v3(.11f, .11f, .14f), v3(0, -.185f, 0), L.skin, n, true); if (chest && !robe) { box(b, a, v3(.18f, .1f, .21f), v3(i ? .02f : -.02f, 0, 0), top, n, true); box(b, a, v3(.185f, .025f, .215f), v3(i ? .02f : -.02f, -.045f, 0), trim(chest), n); } if (robe) box(b, a, v3(.15f, .04f, .18f), v3(0, -.13f, 0), trim(chest), n); }
  const M h = rig * mAt(0, .56f, .01f) * rotXYZ(o.head.x, o.head.y, o.head.z); box(b, h, v3(.5f, .42f, .4f), v3(0, .22f, 0), L.skin, n, true);
  const int kind = hat ? setOf(hat) : -1; const bool helm = kind == BRONZE || kind == IRONSET || kind == CRYSTALSET, hood = kind == LEATHER || kind == ASH;
  if (helm) { const Col A = metal(hat), K = trim(hat); box(b, h, v3(.58f, .2f, .5f), v3(0, .42f, -.01f), A, n, true); box(b, h, v3(.58f, .3f, .16f), v3(0, .2f, -.17f), A, n, true); for (int k = -1; k < 2; k += 2) box(b, h, v3(.08f, .3f, .4f), v3(k * .265f, .2f, 0), A * .92f, n, true); box(b, h, v3(.6f, .045f, .52f), v3(0, .325f, -.01f), K, n); box(b, h, v3(.06f, .19f, .04f), v3(0, .24f, .225f), K, n); if (kind != IRONSET) box(b, h, v3(.09f, .16f, .42f), v3(0, .58f, -.05f), hex(kind == BRONZE ? 0x6a2fd0 : 0x9fe6f6), n, true); }
  else if (hood) { const Col A = metal(hat), K = trim(hat); box(b, h, v3(.6f, .16f, .5f), v3(0, .44f, -.02f), A, n, true); box(b, h, v3(.6f, .42f, .16f), v3(0, .22f, -.2f), A, n, true); for (int k = -1; k < 2; k += 2) box(b, h, v3(.09f, .4f, .42f), v3(k * .27f, .22f, .01f), A * .95f, n, true); box(b, h, v3(.5f, .04f, .03f), v3(0, .37f, .235f), K, n); box(b, h, v3(.24f, .2f, .16f), v3(0, .36f, -.32f), A * .9f, n, true); box(b, h, v3(.4f, .1f, .05f), v3(0, .35f, .205f), L.hair, n); }
  else {
    box(b, h, v3(.56f, .15f, .47f), v3(0, .43f, -.01f), L.hair, n, true); box(b, h, v3(.56f, .34f, .13f), v3(0, .27f, -.18f), L.hair, n, true); for (int k = -1; k < 2; k += 2) box(b, h, v3(.07f, .2f, .3f), v3(k * .265f, .32f, -.05f), L.hair, n); box(b, h, v3(.2f, .1f, .06f), v3(-.12f, .38f, .215f), L.hair * 1.15f, n); box(b, h, v3(.13f, .07f, .06f), v3(.13f, .395f, .215f), L.hair * 1.15f, n);
    if (kind == WIZARD) { const Col A = metal(hat); box(b, h, v3(.86f, .05f, .8f), v3(0, .46f, -.01f), A, n, true); box(b, h, v3(.5f, .16f, .46f), v3(0, .55f, -.01f), A, n, true); box(b, h, v3(.51f, .05f, .47f), v3(0, .505f, -.01f), trim(hat), n); box(b, h * mAt(0, .62f, -.02f) * rotX(-.2f), v3(.32f, .2f, .3f), v3(0, .09f, 0), A, n, true); box(b, h * mAt(0, .8f, -.08f) * rotX(-.6f), v3(.17f, .2f, .17f), v3(0, .07f, 0), A, n, true); }
    if (kind == SANTA) { box(b, h, v3(.62f, .11f, .54f), v3(0, .45f, -.01f), white, n, true); box(b, h, v3(.5f, .18f, .44f), v3(0, .57f, -.02f), metal(hat), n, true); const M q = h * mAt(.1f, .68f, -.04f) * rotZ(-.9f + sinf(t * 5) * .1f); box(b, q, v3(.26f, .26f, .26f), v3(0, .08f, 0), metal(hat), n, true); box(b, q, v3(.15f, .15f, .15f), v3(0, .28f, 0), white, n, true); }
  }
  for (int k = -1; k < 2; k += 2) { box(b, h, v3(.085f, blink ? .02f : .11f, .02f), v3(k * .12f, .2f, .205f), dark, n); if (!blink) { box(b, h, v3(.055f, .07f, .014f), v3(k * .12f, .192f, .216f), L.eyes, g); box(b, h, v3(.024f, .028f, .012f), v3(k * .12f + .016f, .216f, .222f), white, g); } } box(b, h, v3(.09f, .022f, .012f), v3(0, .08f, .205f), hex(0x8c4a48), n);
  const int w = L.worn[WEAPON]; if (!w || P.roll > 0 || P.down > 0 || over == FELL) return; M m; const M& a = arm[1];
  if (o.gripOn) m = rig * o.grip; else { const V3 p = mPt(a, v3(0, -.19f, .05f)); switch (baseOf(w)) {
    case BOWS: m = root * rotXYZ(.15f, -.35f, -.5f); break; case STAVES: m = P.swing > 0 ? a * rotXYZ(-o.arm[1].x * .5f, 0, -.2f) : root * rotXYZ(.12f, 0, -.1f); break;
    case CROSSBOWS: m = P.swing > 0 ? root * rotY(o.rot.y) * rotX(o.arm[1].x + 1.55f) : root * rotX(P.ready > 0 ? .1f : .5f) * rotY(-.1f); break; default: m = root * rotX(.35f) * rotY(-.12f); } m.t = p; }
  drawWeapon(b, m, w, n, o.pull, o.nocked);
  if (P.swing > 0 && P.move <= DASH) { const float k = 1 - P.swing / P.dur; if (P.spin > 0 || (k > MOVES[P.move].t0 && k < MOVES[P.move].t1 + .08f)) { for (int j = 9; j > 0; j--) { blade[j][0] = blade[j - 1][0]; blade[j][1] = blade[j - 1][1]; bladeA[j] = bladeA[j - 1]; } blade[0][0] = mPt(m, v3(0, 0, .3f)); blade[0][1] = mPt(m, v3(0, 0, .95f)); bladeA[0] = clock_; if (bladeN < 10) bladeN++; } }
}
void drawHero(Buf& b) {
  Pose o; heroPose(o); Look L; memcpy(L.worn, me.worn, WORN); L.skin = hex(0xf0c6a0); L.hair = hex(0x5a3420); L.shirt = hex(0x4c46a0); L.pants = hex(0x2b2f45); L.shoe = hex(0x6b4a34); L.eyes = hex(0x5ff5e0);
  const Paint n = {P.hurtT > 0 ? .75f : 0, hex(0xff5d6a), 0, 1}; body(b, L, o, mAt(P.x, P.y, P.z) * rotY(P.ry + (P.spin > 0 ? P.spin * -34 : 0)), n, fmodf(P.t, 3.4f) < .1f || P.down > 0 || over == FELL, k01(P.sp * .25f), P.t);
}
void drawBlade(Buf& C) {                                      // the sweep of the blade, both sides so it shows from anywhere
  const Col tr = P.move == SLAM ? hex(0xffe08a) : hex(0xbffff6);
  for (int i = 0; i + 1 < bladeN; i++) { const float a = 1 - (clock_ - bladeA[i + 1]) / .16f; if (a <= 0) break; const float o = .6f * a; quad(C, blade[i][0], blade[i][1], blade[i + 1][1], blade[i + 1][0], tr, o); quad(C, blade[i + 1][0], blade[i + 1][1], blade[i][1], blade[i][0], tr, o); }
}
