// The dungeon as a place: what you can walk on, going from room to room and floor to floor, doors, waves, and putting a frame together
#include "world.h"
static uint32_t seed_ = 1;
float chance() { seed_ += 0x6D2B79F5u; uint32_t t = seed_; t = (t ^ t >> 15) * (1 | t); t ^= t + (t ^ t >> 7) * (61 | t); return ((t ^ t >> 14) >> 8) / 16777216.f; }
float chance(float a, float b) { return a + chance() * (b - a); }
Screens scr; float clock_, shake, stop_; Dungeon D; RoomState st[MAXROOMS]; int cur, over; float overT, winT, bossIntro;
static float camX, camY, camZ, camD = 10.4f; static int lastVerts;

// ---------- where things fit ----------
bool fits(float x, float z, float r, bool out) { const Room& q = here(); for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) { const int v = cellAt(q, x + i * r, z + j * r); if (v != FLOOR && !(out && v == PASSAGE)) return false; } return true; }
int obstacles(Obstacle* o) {
  const Room& r = here(); int n = 0; for (int i = 0; i < r.solidN; i++) { const Solid& s = r.solids[i]; const Obstacle q = {(float)s.x0, (float)s.x1, (float)s.z0, (float)s.z1, (float)s.h}; o[n++] = q; }
  for (int i = 0; i < r.crateN; i++) if (r.crates[i].on) { const Crate& c = r.crates[i]; const Obstacle q = {c.x - .4f, c.x + .4f, c.z - .4f, c.z + .4f, .76f}; o[n++] = q; } if (r.type == CHEST) { const Obstacle q = {-.55f, .55f, -.4f, .4f, .8f}; o[n++] = q; } return n;
}
bool blocked(float x, float z, float r, float y, float e) { if (!fits(x, z, r, true)) return true; Obstacle o[24]; const int n = obstacles(o); for (int i = 0; i < n; i++) if (y < o[i].h - e && x > o[i].x0 - r && x < o[i].x1 + r && z > o[i].z0 - r && z < o[i].z1 + r) return true; return false; }
float floorAt(float x, float z, float y, float e) { float f = 0; Obstacle o[24]; const int n = obstacles(o); const float r = .1f; for (int i = 0; i < n; i++) if (o[i].h > f && y >= o[i].h - e && x > o[i].x0 - r && x < o[i].x1 + r && z > o[i].z0 - r && z < o[i].z1 + r) f = o[i].h; return f; }
bool openAir(float x, float z) { const int v = cellAt(here(), x, z); return v > 0 && v != PILLAR; }
bool sees(float x, float z, float tx, float tz) { const float dx = tx - x, dz = tz - z; const int n = (int)ceilf(len2(dx, dz) / .4f); for (int i = 1; i < n; i++) if (!openAir(x + dx * i / n, z + dz * i / n)) return false; return true; }
bool inWay(float x, float z, float r) { for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) if (cellAt(here(), x + i * r, z + j * r) == PASSAGE) return true; return false; }
void tuck(float& x, float& z, float r) { if (fits(x, z, r, false)) return; float bd = 1e9f, bx = 0, bz = 0; for (int a = -7; a <= 7; a++) for (int b = -7; b <= 7; b++) { const float d = (a - x) * (a - x) + (b - z) * (b - z); if (d < bd && fits(a, b, r, false)) { bd = d; bx = a; bz = b; } } x = bx; z = bz; }
void walkFoe(float& x, float& z, float dx, float dz, float r) {
  const int n = 1 + (int)(len2(dx, dz) / .2f); dx /= n; dz /= n; const bool stuck = blocked(x, z, r);   // one that starts inside something may walk out of it
  for (int i = 0; i < n; i++) { if (fits(x + dx, z, r, false) && (stuck || !blocked(x + dx, z, r))) x += dx; if (fits(x, z + dz, r, false) && (stuck || !blocked(x, z + dz, r))) z += dz; }
}
// ---------- rooms ----------
static void wakeUp() { RoomState& s = st[cur]; s.live = true; if (s.done) return; P.safe = .8f; sfx(S_gate); if (here().type == BOSS) { bossIntro = 2.1f; msgT = 0; sfx(S_rumble, 1.4f); } else say("Clear the room"); }
// ---------- treasure ----------
static void openChest() {                                     // what is inside is lib/vault.js. It flies out to a half circle in front
  RoomState& s = st[cur]; const int g = here().grade & 3; s.opened = true; shake = fmaxf(shake, .2f); sfx(S_chest); static const char* const N[4] = {"Wooden chest", "Iron chest", "Golden chest", "Ancient chest"}; static const uint32_t C[4] = {0xff6a2a, 0x59c8ff, 0xffd23c, 0xff5aa8}; say(N[g], 3); wave(0, 0, 2.2f, C[g], .6f); for (int i = 0; i < 24; i++) bit(0, .7f, 0, 2.4f, i % 3 ? 0xffc857 : C[g], .1f, 5);
  struct { int id[14], n[14], k; void put(int i, int c) { if (i && c > 0 && k < 14) { id[k] = i; n[k++] = c; } } bool has(int i) const { for (int q = 0; q < k; q++) if (id[q] == i) return true; return false; } } L; L.k = 0;
  static const int COINS[4] = {6, 11, 20, 34}, CL[4] = {0, 3, 5, 8}, PO[4] = {1, 1, 2, 2}, BU[4] = {1, 2, 2, 3}, NEED[4] = {1, 1, 2, 3}, WAY[4][3] = {{1, 3, 0}, {2, 4, 0}, {5, 6, 4}, {6, 4, 4}}; int got = 0, best[3] = {0, 0, 0};
  for (int i = 0; i < 3; i++) { const int w = WAY[g][i]; int it = 0; for (int t = 0; t < 12 && w; t++) { it = w == 1 ? chance() < .35f ? findWeapon(false) : 0 : w == 2 ? chance() < .75f ? findWeapon(false) : 0 : w == 5 ? chance() < .5f ? findGear() : 0 : w == 6 ? findWeapon(false) : findGear(); if (w == 3 && !it) it = findWeapon(false); bool twice = false; for (int q = 0; q < i; q++) if (it && best[q] == it) twice = true; if (!twice) break; it = 0; } best[i] = it; if (it) got++; }
  L.put(COIN, (int)(COINS[g] * tierLoot(D.tier) * chance(.85f, 1.15f) + .5f) + (got < NEED[g] ? NEED[g] - got : 0) * 12); L.put(CLOTH, CL[g]); if (g > 2 || (g == 2 && chance() < .35f)) L.put(CORE, 1); L.put(g > 2 ? GREATER : POTION, PO[g]);
  for (int i = 0, t = 0; i < BU[g] && t < 60; t++) { const int b = RAPID + (int)(chance() * 5) % 5; if (L.has(b)) continue; L.put(b, 1); i++; } for (int i = 0; i < 3; i++) L.put(best[i], 1);
  for (int i = 0; i < L.k; i++) { const int j = L.k - 1 - i, k = (j % 2 ? 1 : -1) * ((j + 1) / 2); const float a = k * fminf(.52f, 4.4f / L.k), d = 2.1f + (j % 2) * .5f; toss(L.id[i], L.n[i], 0, .2f, sinf(a) * d, cosf(a) * d, .35f + i * .12f); }
}
// ---------- the end of a run ----------
static void finish(bool won) {
  over = won ? WON : FELL; overT = 0; P.swing = P.roll = 0; gather(); me.stat[won ? 1 : 4]++; if (!won) sfx(S_fell);
  if (won) { for (int i = COIN; i <= CORE; i++) me.bank[i] += haul.mat[i]; if (D.tier >= me.tier[0] && D.tier < MAXTIER) me.tier[0] = D.tier + 1; } saveSoon = true; hudReset();
}
static void bossFell() {
  st[cur].done = true; winT = 3.6f; lockI = -1; me.stat[3]++; const int g = findGear(); gather(); if (g) keepGear(g); haul.mat[CORE] += 1 + (D.tier - 1) / 2; haul.mat[CLOTH] += 3; for (int i = COIN; i <= IRON; i++) haul.mat[i] = (uint32_t)(haul.mat[i] * tierLoot(D.tier) + .5f); say("Dungeon cleared!", 3.4f); wave(P.x, P.z, 2, 0xffc857, .8f); for (int i = 0; i < 40; i++) bit(P.x, .5f, P.z, 3, i % 3 == 0 ? 0xffc857 : i % 3 == 1 ? 0x5ff5e0 : 0xff5d7a, .12f, 7); sfx(S_victory);
}
static void enter(int room, int through) {                    // through: the side you left by, or -1
  RoomState& s = st[room]; const bool fresh = !s.seen; const int was = cur; gather(); fxClear(); shotsClear(); bossIntro = 0;
  if (through >= 0) { const float dx = DIRS[through][0] * SPAN, dz = DIRS[through][1] * SPAN; P.x -= dx; P.z -= dz; camX -= dx; camZ -= dz; }   // the same spot in the world, new numbers
  st[was].live = false; cur = room; s.seen = true; s.live = false; const Room& r = here(); if (!r.foeN && r.type != BOSS) s.done = true; stageNeed(room); foesEnter(); lockI = -1; gateK = 0; s.light = fresh && through >= 0 ? .2f : through >= 0 ? s.light : 1;
  if (r.type == CHEST && !s.opened) say(r.secret ? "Secret room" : "Treasure room"); if (through < 0) wakeUp();
}
static void place(float x, float z) { P.x = x; P.z = z; P.y = P.floor = 0; camX = x; camY = 0; camZ = z; }
static void begin(uint32_t seed, int tier) {
  planDungeon(D, seed, tier); memset(st, 0, sizeof st); memset(&haul, 0, sizeof haul); kills = 0; over = PLAYING; winT = bossIntro = 0; me.stat[0]++; fxClear(); heroReset(); cur = 0; stageInit(0); enter(0, -1); place(0, 0); shake = stop_ = 0; fadeK = 0; hudReset(); char s[32]; if (tier > 1) snprintf(s, sizeof s, "Difficulty %d", tier); say(tier > 1 ? s : "The Stairwell");
}
static uint32_t number() { return 1 + (uint32_t)(chance() * 999998); }
static Buf* slots_;
void coreInit(uint32_t seed, Screens s, Buf rooms[ROOM_SLOTS], const void* save, int saveN) { seed_ = seed; scr = s; slots_ = rooms; stageInit(rooms); clock_ = 0; yaw = 0; if (!kitLoad(save, saveN)) kitNew(); if (!me.tier[0]) me.tier[0] = 1; pick = 1; begin(seed < 1000000 ? seed : number(), 1); saveSoon = false; }
const void* coreSave(int* n, bool leaving) {                   // written when a room is clear or a run is over, so a slow card never stops a fight
  static float last; if (clock_ < last) last = 0; if (!saveSoon || (!leaving && !over && (!st[cur].done || clock_ - last < 4) && clock_ - last < 60)) return 0; last = clock_; saveSoon = false; kitSeal(); *n = sizeof me; return &me;
}

static void stairs(float dt) {                                // walking into them takes you to the other floor
  const Room& r = here(); if (!climb.on) { if (!r.stairs || !st[cur].done || P.air || P.down > 0 || P.inv > .9f || fabsf(P.x - r.stairS * STAIR_X) > .8f || P.z > STAIR_Z + .55f) return; climb.on = true; climb.over = false; climb.t = 0; climb.x = P.x; climb.z = P.z; for (int i = 0; i < 4; i++) sfx(S_step_stone, .8f, r.stairDir > 0 ? .94f + i * .05f : 1.1f - i * .05f, i * .135f); P.roll = P.swing = 0; P.hit = false; lockI = -1; }
  climb.t += dt; P.t += dt; P.step += dt * 14; P.sp = 3; P.air = false; const float x = r.stairS * STAIR_X;
  if (!climb.over) { const float k = fminf(1, climb.t / .85f); P.x = climb.x + (x - climb.x) * fminf(1, k * 3); P.z = climb.z + (-4.9f - climb.z) * k; P.y = r.stairDir * 1.4f * fmaxf(0, (k - .08f) / .92f); P.ry = PI_; P.vx = 0; P.vz = -3; fadeK = fmaxf(0, (k - .45f) / .5f);
    if (k >= 1) { enter(r.stairRoom, -1); const Room& n = here(); place(n.stairS * STAIR_X, -4.7f); P.y = n.stairDir * 1.3f; P.ry = P.aim = 0; P.faceX = 0; P.faceZ = 1; climb.over = true; climb.t = 0; static const char* const F[3] = {"Lower floor", "Ground floor", "Upper floor"}; say(F[n.floor + 1]); } return; }
  const float k = fminf(1, climb.t / .75f); P.z = -4.7f + 3.1f * k; P.y = r.stairDir * 1.3f * fmaxf(0, 1 - k / .75f); P.ry = 0; P.vz = 3; fadeK = fmaxf(0, 1 - k * 1.8f); if (k >= 1) { P.y = 0; climb.on = false; fadeK = 0; P.vz = 0; }
}
static void tick(float dt, const Input& raw) {
  if (dt > .05f) dt = .05f; clock_ += dt; msgT -= dt; xpShown -= dt;
  Input in = raw; if (in.tap) switch (hudTap(in.tx, in.ty)) { case T_NEW: begin(number(), pick); return; case T_NEXT: pick = D.tier < MAXTIER ? D.tier + 1 : MAXTIER; begin(number(), pick); return; case T_SPELL: in.spell = true; break; default: break; }
  if (over) { overT += dt; P.t += dt; if (over == WON && chance() < dt * 6) bit(P.x + chance(-1, 1), 2.2f, P.z + chance(-1, 1), .8f, chance() < .5f ? 0xffc857 : 0x5ff5e0, .1f, .5f); fxTick(dt, dt); if (raw.jump && overT > 1) { if (over == WON) pick = D.tier < MAXTIER ? D.tier + 1 : MAXTIER; begin(number(), pick); return; } stageTick(); return; }
  if (winT > 0) { if ((winT -= dt) <= 0) { winT = 0; finish(true); return; } }
  if (bossIntro > 0) bossIntro -= dt; if (bossIntro > 0 || winT > 0) { const float turn = in.turn; memset(&in, 0, sizeof in); in.turn = turn; }
  if (in.drink) { int q = 0; for (int i = 0; i < 4 && !q; i++) if ((me.bar[i] == POTION || me.bar[i] == GREATER) && me.pack[me.bar[i]]) q = me.bar[i]; if (!q) q = me.pack[POTION] ? POTION : GREATER; useItem(q); }
  if (in.swap) { const int w = weapon(); for (int k = 1; k <= 10; k++) { const int i = SWORD + ((w ? w - SWORD : 9) + k) % 10; if (me.bag[i] && canWear(i)) { wear(i); say(nameOf(i), 1.2f); break; } } }
  yaw = turnBy(yaw + in.turn * 1.8f * dt); const float real = dt; if (stop_ > 0) { stop_ -= dt; dt *= .08f; }   // a hit holds the picture for a moment
  if (P.down <= 0) stairs(dt); if (!climb.on) { const bool down = P.down > 0; heroTick(dt, in); if (down && P.down <= 0) { finish(false); return; } shotsTick(dt); }
  RoomState* s = &st[cur]; if (!climb.on) {
    int d = P.x > 9 ? EAST : P.x < -9 ? WEST : P.z > 9 ? SOUTH : P.z < -9 ? NORTH : -1; if (d >= 0 && here().doors[d] >= 0) { enter(here().doors[d], d); s = &st[cur]; }
    if (!s->live) { bool hit = false; for (int i = 0; i < MAXFOES; i++) if (foes[i].on && foes[i].hp < foes[i].max) hit = true; if (!inWay(P.x, P.z, .62f) || hit) wakeUp(); }
    foesTick(dt); bossAfter(dt); if (!s->done && here().type == BOSS) { if (foes[0].on && foes[0].dead > .9f) bossFell(); }
    else if (!s->done && !alive() && !foesMore(dt)) { s->done = true; say("Room clear"); sfx(S_gate_up); sfx(S_ready, 1.1f, 1, .1f); if (P.hp < P.max) { P.hp++; num(P.x, 1.3f, P.z, "+20", 0x8dff7a, 2); }
      bool armed = false; for (int i = SWORD; i <= STAFF; i++) if (me.owned[i]) armed = true; const int w = armed ? 0 : findWeapon(true); if (w) { toss(w, 1, P.x, P.z, P.x, P.z - 1, 0); say("Something dropped"); } }   // your first cleared room always turns up something to hold
    Room& r = here(); for (int i = 0; i < r.crateN; i++) r.crates[i].wob = fmaxf(0, r.crates[i].wob - dt); if (r.type == CHEST && !s->opened && fabsf(P.x) < 1.2f && fabsf(P.z) < 1.1f) openChest();
    if (s->done && msgT <= 0) for (int q = 0; q < 4; q++) if (r.doors[q] >= 0 && D.rooms[(int)r.doors[q]].type == BOSS && len2(P.x - DIRS[q][0] * (r.mouth[q] + .7f), P.z - DIRS[q][1] * (r.mouth[q] + .7f)) < 3) say("Boss ahead", .4f);
  }
  fxTick(dt, real); gateK = k01(gateK + (st[cur].live && !st[cur].done ? dt * 5 : -dt * 3.4f)); shake = fmaxf(0, shake - real * 1.4f);
  for (int i = 0; i < D.n; i++) { const float want = i == cur ? 1 : .34f; st[i].light += clampf(want - st[i].light, -real * 3, real * 3); }
  { const float k = 1 - expf(-real * 6); float tx = P.x, tz = P.z; if (bossIntro > 0 && foes[0].on) { tx = (P.x + foes[0].x) / 2; tz = (P.z + foes[0].z) / 2; } else if (lockI >= 0) { tx += (foes[lockI].x - P.x) * .18f; tz += (foes[lockI].z - P.z) * .18f; } camX += (tx - camX) * k; camZ += (tz - camZ) * k; camY += (P.y * .5f - camY) * k; camD += ((here().type == BOSS ? 12.8f : 10.4f) - camD) * k * .5f; }
  stageTick();
}
void coreTick(float dt, const Input& raw) { tick(dt, raw); soundTick(dt); }
void coreDraw(Frame& f, const Perf& pf) {
  f.solid.n = f.clear.n = f.top.n = f.bot.n = f.roomN = 0; Buf& S = f.solid; Buf& C = f.clear; const Col black = {0, 0, 0};
  { const float j = shake * .35f, sx = chance(-j, j), sy = chance(-j, j), d = camD, s = sinf(yaw), c = cosf(yaw); f.cam.at[0] = camX + sx; f.cam.at[1] = .3f + camY + sy; f.cam.at[2] = camZ + sy; f.cam.eye[0] = f.cam.at[0] + s * d * .74f; f.cam.eye[1] = f.cam.at[1] + d * .69f; f.cam.eye[2] = f.cam.at[2] + c * d * .74f; f.cam.fovY = 34 * PI_ / 180; }
  // this room, and the ones you have seen that are close enough to show
  int verts = 0; for (int k = -1; k < 4; k++) { const int room = k < 0 ? cur : here().doors[k]; if (room < 0 || !st[room].seen || f.roomN == 3) continue; const float dx = k < 0 ? 0 : DIRS[k][0], dz = k < 0 ? 0 : DIRS[k][1]; if (k >= 0 && camX * dx + camZ * dz < .5f) continue; const int slot = stageSlot(room); if (slot < 0) continue; const RoomDraw q = {slot, dx * SPAN, dz * SPAN, st[room].light}; f.rooms[f.roomN++] = q; stageDrawn(slot); verts += slots_[slot].n; }
  { const float k = 1 / (1 + hover()); disc(C, P.x, P.floor + .035f, P.z, .45f * (.6f + .4f * k), black, .5f * k, 0); } drawFx(S, C);
  if (lockI >= 0 && foes[lockI].on) { const float r = foes[lockI].r + .2f + .04f * sinf(clock_ * 6); ringFlat(C, foes[lockI].x, .055f, foes[lockI].z, r, r + .06f, hex(0xffc857), .95f, 16); }
  drawMoving(S, C); if (!(P.inv > 0 && P.down <= 0 && fmodf(P.inv * 12, 2) >= 1)) drawHero(S); drawFoes(S, C); drawBlade(C); drawBossFx(C); drawShots(S, C);
  drawTop(f.top, f.cam); drawBottom(f.bot, pf, lastVerts); lastVerts = verts + S.n + C.n;
}
