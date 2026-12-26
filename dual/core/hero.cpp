// You: moving, rolling, jumping, the sword, and how all of it looks
#include "world.h"
static const struct { float dur, at, t0, t1; } MOVES[4] = {{.42f, .52f, .4f, .7f}, {.4f, .5f, .38f, .69f}, {.72f, .64f, .53f, .68f}, {.38f, .4f, .26f, .6f}};
static const float ROLL = .44f, HOP = 5.4f, FALL = 13.5f, SPEED = 3.5f, ME = .28f;
Hero P; int lockI = -1, combo, coins, kills; float yaw; Climb climb;
static V3 blade[10][2]; static float bladeA[10]; static int bladeN;
void heroReset() { const int hp = HEARTS; memset(&P, 0, sizeof P); P.hp = hp; P.faceZ = 1; lockI = -1; bladeN = 0; combo = 0; climb.on = false; }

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
  if (P.down > 0 || P.inv > 0 || P.roll > 0 || P.safe > 0 || climb.on) return;
  P.hp--; P.inv = 1.1f; shake = .45f; stop_ = .09f; combo = 0; P.chain = 0; P.hurtT = .25f; num(P.x, 1.4f + P.y, P.z, "-20", 0xff5d7a, 2);
  const float l = len2(kx, kz); if (l > .01f) { P.vx += kx / l * 5; P.vz += kz / l * 5; }
  if (P.hp <= 0) { P.down = 2.2f; P.swing = 0; P.hit = false; say("You fell", 2.2f); }
}
static const float EDGE[KINDS] = {.7f, .7f, 1, 1.5f, .7f, .7f};   // swords are good against archers and poor against slime
static void land() {                                          // the moment a swing connects
  const int m = P.move; const bool slam = m == SLAM, dash = m == DASH; const float reach = slam ? 2.2f : dash ? 2.3f : 1.7f, arc = slam ? PI_ : dash ? .6f : 1.9f, dmg = slam ? 5 : dash ? 3 : 2, knock = slam ? 4.5f : dash ? 3 : 2.2f;
  for (int i = 0; i < MAXFOES; i++) { Foe& f = foes[i]; if (!f.on || f.hp <= 0 || f.born > 0) continue; const float dx = f.x - P.x, dz = f.z - P.z, d = len2(dx, dz), a = atan2f(dx, dz);
    if (d > reach + f.r || (d >= .6f && fabsf(turnBy(a - P.hold)) > arc)) continue; const float o = slam ? a : P.hold; strike(f, dmg * EDGE[f.kind], sinf(o) * knock * .5f, cosf(o) * knock * .5f, slam); }
  Room& r = here(); for (int i = 0; i < r.crateN; i++) { Crate& c = r.crates[i]; const float dx = c.x - P.x, dz = c.z - P.z, d = len2(dx, dz); if (!c.on || d > reach + .4f || (d >= .7f && fabsf(turnBy(atan2f(dx, dz) - P.hold)) > arc)) continue;
    for (int k = 0; k < 9; k++) bit(c.x, .4f, c.z, 2.6f, k % 3 ? 0x8a664c : 0xb58a62, .14f, 3); if ((c.hp -= dmg) > 0) { c.wob = .3f; continue; } c.on = false; shake = fmaxf(shake, .12f); const float q = chance(); if (q < .2f) drop(1, c.x, c.z); else if (q < .8f) drop(0, c.x, c.z); }
  if (r.hideD >= 0 && r.doors[r.hideD] < 0) {                  // is there a crack in that wall?
    const int d = r.hideD, dx = DIRS[d][0], dz = DIRS[d][1]; const float k = r.mouth[d] + .44f, x = dz ? clampf(P.x, -1.35f, 1.35f) : dx * k, z = dz ? dz * k : clampf(P.z, -1.35f, 1.35f), far = len2(x - P.x, z - P.z);
    if (far < reach && (far < .6f || fabsf(turnBy(atan2f(x - P.x, z - P.z) - P.hold)) <= arc)) { for (int i = 0; i < 9; i++) bit(x, .4f, z, 2.4f, STONE[i & 3], .15f, 3); shake = fmaxf(shake, .12f);
      if ((st[cur].crack += dmg >= 4 ? 2 : 1) >= 4) { openHidden(D, cur); stageAgain(cur); shake = .35f; for (int i = 0; i < 24; i++) bit(dz ? chance(-1.4f, 1.4f) : x, chance(.1f, 1), dz ? z : chance(-1.4f, 1.4f), 2.6f, STONE[i & 3], .22f, 3); say("You found a secret room"); } } }
  if (slam) { wave(P.x, P.z, reach, 0xffc857); if (shake < .15f) shake = .15f; }
}
static float assist(float a, bool still) {                    // lean toward whoever is nearly in line
  float best = a, score = 1e9f; for (int i = 0; i < MAXFOES; i++) { const Foe& f = foes[i]; if (!f.on || f.hp <= 0) continue; const float dx = f.x - P.x, dz = f.z - P.z, d = sqrtf(dx * dx + dz * dz); if (d > 8 || d < .3f) continue; const float to = atan2f(dx, dz), off = fabsf(turnBy(to - a)), v = off + d * .15f; if (off < (d < 3.2f ? still ? 3.2f : 1.2f : .32f) && v < score) { score = v; best = to; } } return best;
}
int nearest() { int b = -1; float n = 100; for (int i = 0; i < MAXFOES; i++) if (foes[i].on && foes[i].hp > 0) { const float dx = foes[i].x - P.x, dz = foes[i].z - P.z, d = dx * dx + dz * dz; if (d < n) { n = d; b = i; } } return b; }

void heroTick(float dt, const Input& in) {
  P.t += dt; P.inv -= dt; P.roll -= dt; P.rollCd -= dt; P.cd -= dt; P.want -= dt; P.wantRoll -= dt; P.wantJump -= dt; P.hurtT -= dt; P.safe -= dt; P.mired -= dt;
  if (P.down > 0) { P.down -= dt; P.y = P.floor; return; }
  float ix = in.mx, iz = -in.my; float len = sqrtf(ix * ix + iz * iz); if (len > 1) { ix /= len; iz /= len; len = 1; }
  { const float c = cosf(yaw), s = sinf(yaw), x = ix * c + iz * s, z = -ix * s + iz * c; ix = x; iz = z; }
  const bool moving = len > .15f; if (!moving) ix = iz = 0; else { P.faceX = ix; P.faceZ = iz; }
  if (in.attack) P.want = .3f; if (in.roll) P.wantRoll = .3f; if (in.jump) P.wantJump = .14f;
  if (in.lock) lockI = lockI >= 0 ? -1 : nearest(); if (lockI >= 0 && (!foes[lockI].on || foes[lockI].hp <= 0)) lockI = nearest();
  if (P.wantRoll > 0 && P.rollCd <= 0 && hover() < .3f) { P.wantRoll = 0; P.roll = ROLL; P.rollCd = .95f; P.swing = 0; P.hit = false; for (int i = 0; i < 4; i++) bit(P.x, P.y + .1f, P.z, 1.2f, 0x9aa7ab, .12f, 1); }
  if (P.wantJump > 0 && !P.air && P.roll <= 0) { P.wantJump = 0; P.vy = HOP; P.air = true; }
  P.floor = floorAt(P.x, P.z, P.y, P.air ? .3f : .08f); if (!P.air && P.y > P.floor + .01f) { P.air = true; P.vy = 0; }
  if (P.air) { P.y += P.vy * dt; P.vy -= FALL * dt; if (P.vy < 0 && P.y <= P.floor) { P.y = P.floor; P.air = false; for (int i = 0; i < 4; i++) bit(P.x, P.y + .05f, P.z, 1.4f, 0x9aa7ab, .1f, .8f); } }
  slideOff(dt); const float pace = SPEED * (P.mired > 0 ? .58f : 1);
  const float ox = P.x, oz = P.z;
  if (P.roll > 0) { const float l = sqrtf(P.faceX * P.faceX + P.faceZ * P.faceZ) + 1e-6f, v = 7.2f * (1.35f - .7f * (1 - P.roll / ROLL)); P.vx = P.faceX / l * v; P.vz = P.faceZ / l * v; P.after = .4f; }
  else { P.after -= dt; const float dx = ix * pace - P.vx, dz = iz * pace - P.vz, d = sqrtf(dx * dx + dz * dz), k = d > 40 * dt ? 40 * dt / d : 1, slow = P.swing > 0 ? .55f : 1; P.vx += dx * k * 1; P.vz += dz * k; go(P.vx * dt * (slow - 1), P.vz * dt * (slow - 1)); }
  go(P.vx * dt, P.vz * dt);
  if (moving) P.aim = atan2f(ix, iz);
  float aim = P.aim; if (lockI >= 0) aim = atan2f(foes[lockI].x - P.x, foes[lockI].z - P.z); else if (P.want > 0 || in.attackHeld) aim = assist(P.aim, !moving);
  if ((P.want > 0 || in.attackHeld) && P.cd <= 0 && P.roll <= 0) {
    const int m = P.after > 0 ? DASH : P.chain; P.move = m; P.dur = P.swing = MOVES[m].dur; P.cd = fmaxf(.42f, P.dur * (m == SLAM ? 1.08f : .96f)); P.hitT = P.dur * MOVES[m].at; P.hit = true; P.hold = aim; P.want = 0; P.after = 0; P.chain = m == DASH ? 1 : (P.chain + 1) % 3; P.chainT = 1.1f; bladeN = 0;
  }
  if ((P.chainT -= dt) <= 0) P.chain = 0;
  if (P.hit) { if (lockI >= 0) P.hold = aim; if ((P.hitT -= dt) <= 0) { P.hit = false; land(); } }
  if (P.swing > P.dur * .45f && P.roll <= 0) {                // step into the blow, but stop short of whoever is there
    float v = P.move == DASH ? 5 : P.move == SLAM ? 1.8f : 1.2f; const int i = nearest(); if (i >= 0 && P.hit) { const float dx = foes[i].x - P.x, dz = foes[i].z - P.z, gap = sqrtf(dx * dx + dz * dz) - foes[i].r - .75f; if (fabsf(turnBy(atan2f(dx, dz) - P.hold)) < .5f) v = gap <= 0 ? 0 : gap < 1.5f ? fmaxf(v, fminf(8, gap / fmaxf(.05f, P.hitT))) : v; }
    go(sinf(P.hold) * v * dt, cosf(P.hold) * v * dt);
  }
  P.swing -= dt; const bool fight = P.swing > 0; P.ready = fight ? .4f : P.ready - dt;
  const float to = P.roll > 0 ? atan2f(P.faceX, P.faceZ) : fight ? P.hold : lockI >= 0 ? aim : moving ? atan2f(ix, iz) : P.ready > 0 ? P.hold : P.ry;
  P.ry += turnBy(to - P.ry) * (P.roll > 0 ? 1 : fminf(1, dt * (fight ? 34 : 16)));
  const float mx = P.x - ox, mz = P.z - oz, sp = dt > 0 ? sqrtf(mx * mx + mz * mz) / dt : 0; P.sp += (fminf(9, sp) - P.sp) * (1 - expf(-dt * 12)); P.step += dt * clampf(P.sp * 4.8f, 6, 22);
}
struct Pose { V3 at, rot, sc; V3 head, arm[2], leg[2]; float legY[2]; bool sword; V3 hand; float by, bp; };
float ez(char e, float t) { return e == 'o' ? 1 - (1 - t) * (1 - t) * (1 - t) : e == 'x' ? 1 - (1 - t) * (1 - t) * (1 - t) * (1 - t) : e == 'l' ? t : t * t * (3 - 2 * t); }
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
void drawHero(Buf& b) {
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
void drawBlade(Buf& C) {                                      // the sweep of the blade, both sides so it shows from anywhere
  const Col tr = P.move == SLAM ? hex(0xffe08a) : hex(0xbffff6);
  for (int i = 0; i + 1 < bladeN; i++) { const float a = 1 - (clock_ - bladeA[i + 1]) / .16f; if (a <= 0) break; const float o = .6f * a; quad(C, blade[i][0], blade[i][1], blade[i + 1][1], blade[i + 1][0], tr, o); quad(C, blade[i + 1][0], blade[i + 1][1], blade[i][1], blade[i][0], tr, o); }
}
