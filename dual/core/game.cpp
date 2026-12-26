// The dungeon as a place: what you can walk on, going from room to room and floor to floor, doors, waves, and putting a frame together
#include "world.h"
static uint32_t seed_ = 1;
float chance() { seed_ += 0x6D2B79F5u; uint32_t t = seed_; t = (t ^ t >> 15) * (1 | t); t ^= t + (t ^ t >> 7) * (61 | t); return ((t ^ t >> 14) >> 8) / 16777216.f; }
float chance(float a, float b) { return a + chance() * (b - a); }
Screens scr; float clock_, shake, stop_; Dungeon D; RoomState st[MAXROOMS]; int cur;
static float camX, camY, camZ; static int lastVerts;

// ---------- where things fit ----------
bool fits(float x, float z, float r, bool out) { const Room& q = here(); for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) { const int v = cellAt(q, x + i * r, z + j * r); if (v != FLOOR && !(out && v == PASSAGE)) return false; } return true; }
int obstacles(Obstacle* o) {
  const Room& r = here(); int n = 0; for (int i = 0; i < r.solidN; i++) { const Solid& s = r.solids[i]; const Obstacle q = {(float)s.x0, (float)s.x1, (float)s.z0, (float)s.z1, (float)s.h}; o[n++] = q; }
  for (int i = 0; i < r.crateN; i++) if (r.crates[i].on) { const Crate& c = r.crates[i]; const Obstacle q = {c.x - .4f, c.x + .4f, c.z - .4f, c.z + .4f, .76f}; o[n++] = q; } if (r.type == CHEST) { const Obstacle q = {-.55f, .55f, -.4f, .4f, .8f}; o[n++] = q; } return n;
}
bool blocked(float x, float z, float r, float y, float e) { if (!fits(x, z, r, true)) return true; Obstacle o[16]; const int n = obstacles(o); for (int i = 0; i < n; i++) if (y < o[i].h - e && x > o[i].x0 - r && x < o[i].x1 + r && z > o[i].z0 - r && z < o[i].z1 + r) return true; return false; }
float floorAt(float x, float z, float y, float e) { float f = 0; Obstacle o[16]; const int n = obstacles(o); const float r = .1f; for (int i = 0; i < n; i++) if (o[i].h > f && y >= o[i].h - e && x > o[i].x0 - r && x < o[i].x1 + r && z > o[i].z0 - r && z < o[i].z1 + r) f = o[i].h; return f; }
bool openAir(float x, float z) { const int v = cellAt(here(), x, z); return v > 0 && v != PILLAR; }
bool sees(float x, float z, float tx, float tz) { const float dx = tx - x, dz = tz - z; const int n = (int)ceilf(len2(dx, dz) / .4f); for (int i = 1; i < n; i++) if (!openAir(x + dx * i / n, z + dz * i / n)) return false; return true; }
bool inWay(float x, float z, float r) { for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) if (cellAt(here(), x + i * r, z + j * r) == PASSAGE) return true; return false; }
void tuck(float& x, float& z, float r) { if (fits(x, z, r, false)) return; float bd = 1e9f, bx = 0, bz = 0; for (int a = -7; a <= 7; a++) for (int b = -7; b <= 7; b++) { const float d = (a - x) * (a - x) + (b - z) * (b - z); if (d < bd && fits(a, b, r, false)) { bd = d; bx = a; bz = b; } } x = bx; z = bz; }
void walkFoe(float& x, float& z, float dx, float dz, float r) {
  const int n = 1 + (int)(len2(dx, dz) / .2f); dx /= n; dz /= n; const bool stuck = blocked(x, z, r);   // one that starts inside something may walk out of it
  for (int i = 0; i < n; i++) { if (fits(x + dx, z, r, false) && (stuck || !blocked(x + dx, z, r))) x += dx; if (fits(x, z + dz, r, false) && (stuck || !blocked(x, z + dz, r))) z += dz; }
}
// ---------- rooms ----------
static void wakeUp() { RoomState& s = st[cur]; s.live = true; if (s.done) return; P.safe = .8f; say("Clear the room"); }
static void enter(int room, int through) {                    // through: the side you left by, or -1
  RoomState& s = st[room]; const bool fresh = !s.seen; const int was = cur; fxClear();
  if (through >= 0) { const float dx = DIRS[through][0] * SPAN, dz = DIRS[through][1] * SPAN; P.x -= dx; P.z -= dz; camX -= dx; camZ -= dz; }   // the same spot in the world, new numbers
  st[was].live = false; cur = room; s.seen = true; s.live = false; const Room& r = here(); if (!r.foeN) s.done = true; stageNeed(room); foesEnter(); lockI = -1; gateK = 0; s.light = fresh && through >= 0 ? .2f : through >= 0 ? s.light : 1;
  if (r.type == CHEST && !s.opened) say(r.secret ? "Secret room" : "Treasure room"); if (r.type == BOSS) say("The boss is not here yet. Soon", 4); if (through < 0) wakeUp();
}
static void place(float x, float z) { P.x = x; P.z = z; P.y = P.floor = 0; camX = x; camY = 0; camZ = z; }
static void begin(uint32_t seed) { planDungeon(D, seed); memset(st, 0, sizeof st); kills = coins = 0; heroReset(); cur = 0; stageInit(0); enter(0, -1); place(0, 0); shake = stop_ = 0; fadeK = 0; say("The Stairwell"); }
static void getUp() { const int hp = HEARTS; heroReset(); P.hp = hp; enter(0, -1); place(0, 0); P.safe = 1; }
static uint32_t number() { return 1 + (uint32_t)(chance() * 999998); }
static Buf* slots_;
void coreInit(uint32_t seed, Screens s, Buf rooms[ROOM_SLOTS]) { seed_ = seed; scr = s; slots_ = rooms; stageInit(rooms); clock_ = 0; yaw = 0; begin(seed < 1000000 ? seed : number()); }

static void stairs(float dt) {                                // walking into them takes you to the other floor
  const Room& r = here(); if (!climb.on) { if (!r.stairs || !st[cur].done || P.air || P.down > 0 || P.inv > .9f || fabsf(P.x - r.stairS * STAIR_X) > .8f || P.z > STAIR_Z + .44f) return; climb.on = true; climb.over = false; climb.t = 0; climb.x = P.x; climb.z = P.z; P.roll = P.swing = 0; P.hit = false; lockI = -1; }
  climb.t += dt; P.t += dt; P.step += dt * 14; P.sp = 3; P.air = false; const float x = r.stairS * STAIR_X;
  if (!climb.over) { const float k = fminf(1, climb.t / .85f); P.x = climb.x + (x - climb.x) * fminf(1, k * 3); P.z = climb.z + (-4.9f - climb.z) * k; P.y = r.stairDir * 1.4f * fmaxf(0, (k - .08f) / .92f); P.ry = PI_; P.vx = 0; P.vz = -3; fadeK = fmaxf(0, (k - .45f) / .5f);
    if (k >= 1) { enter(r.stairRoom, -1); const Room& n = here(); place(n.stairS * STAIR_X, -4.7f); P.y = n.stairDir * 1.3f; P.ry = P.aim = 0; P.faceX = 0; P.faceZ = 1; climb.over = true; climb.t = 0; static const char* const F[3] = {"Lower floor", "Ground floor", "Upper floor"}; say(F[n.floor + 1]); } return; }
  const float k = fminf(1, climb.t / .75f); P.z = -4.7f + 3.1f * k; P.y = r.stairDir * 1.3f * fmaxf(0, 1 - k / .75f); P.ry = 0; P.vz = 3; fadeK = fmaxf(0, 1 - k * 1.8f); if (k >= 1) { P.y = 0; climb.on = false; fadeK = 0; P.vz = 0; }
}
void coreTick(float dt, const Input& in) {
  if (dt > .05f) dt = .05f; clock_ += dt; msgT -= dt;
  if (in.tap) { const int b = hudTap(in.tx, in.ty); if (b == 0) begin(number()); if (b == 1) begin(D.seed); }
  yaw = turnBy(yaw + in.turn * 1.8f * dt); const float real = dt; if (stop_ > 0) { stop_ -= dt; dt *= .08f; }   // a hit holds the picture for a moment
  if (P.down <= 0) stairs(dt); if (!climb.on) { const bool down = P.down > 0; heroTick(dt, in); if (down && P.down <= 0) getUp(); }
  RoomState* s = &st[cur]; if (!climb.on) {
    int d = P.x > 9 ? EAST : P.x < -9 ? WEST : P.z > 9 ? SOUTH : P.z < -9 ? NORTH : -1; if (d >= 0 && here().doors[d] >= 0) { enter(here().doors[d], d); s = &st[cur]; }
    if (!s->live) { bool hit = false; for (int i = 0; i < MAXFOES; i++) if (foes[i].on && foes[i].hp < foes[i].max) hit = true; if (!inWay(P.x, P.z, .62f) || hit) wakeUp(); }
    foesTick(dt); if (!s->done && !alive() && !foesMore(dt)) { s->done = true; say("Room clear"); if (P.hp < HEARTS) { P.hp++; num(P.x, 1.3f, P.z, "+20", 0x8dff7a, 2); } }
    Room& r = here(); for (int i = 0; i < r.crateN; i++) r.crates[i].wob = fmaxf(0, r.crates[i].wob - dt); if (r.type == CHEST && !s->opened && fabsf(P.x) < 1.1f && fabsf(P.z) < 1) { s->opened = true; P.hp = HEARTS; coins += 10 * (1 + r.grade); num(0, 1.3f, 0, "Full health", 0x8dff7a, 1); for (int i = 0; i < 20; i++) bit(0, .7f, 0, 2, 0xffc857, .1f, 5); say("Chest opened"); }
    if (s->done && msgT <= 0) for (int q = 0; q < 4; q++) if (r.doors[q] >= 0 && D.rooms[(int)r.doors[q]].type == BOSS && len2(P.x - DIRS[q][0] * (r.mouth[q] + .7f), P.z - DIRS[q][1] * (r.mouth[q] + .7f)) < 3) say("Boss ahead", .4f);
  }
  fxTick(dt, real); gateK = k01(gateK + (st[cur].live && !st[cur].done ? dt * 5 : -dt * 3.4f)); shake = fmaxf(0, shake - real * 1.4f);
  for (int i = 0; i < D.n; i++) { const float want = i == cur ? 1 : .34f; st[i].light += clampf(want - st[i].light, -real * 3, real * 3); }
  { const float k = 1 - expf(-real * 6); float tx = P.x, tz = P.z; if (lockI >= 0) { tx += (foes[lockI].x - P.x) * .18f; tz += (foes[lockI].z - P.z) * .18f; } camX += (tx - camX) * k; camZ += (tz - camZ) * k; camY += (P.y * .5f - camY) * k; }
  stageTick();
}
void coreDraw(Frame& f, const Perf& pf) {
  f.solid.n = f.clear.n = f.top.n = f.bot.n = f.roomN = 0; Buf& S = f.solid; Buf& C = f.clear; const Col black = {0, 0, 0};
  { const float j = shake * .35f, sx = chance(-j, j), sy = chance(-j, j), d = 10.4f, s = sinf(yaw), c = cosf(yaw); f.cam.at[0] = camX + sx; f.cam.at[1] = .3f + camY + sy; f.cam.at[2] = camZ + sy; f.cam.eye[0] = f.cam.at[0] + s * d * .74f; f.cam.eye[1] = f.cam.at[1] + d * .69f; f.cam.eye[2] = f.cam.at[2] + c * d * .74f; f.cam.fovY = 34 * PI_ / 180; }
  // this room, and the ones you have seen that are close enough to show
  int verts = 0; for (int k = -1; k < 4; k++) { const int room = k < 0 ? cur : here().doors[k]; if (room < 0 || !st[room].seen || f.roomN == 3) continue; const float dx = k < 0 ? 0 : DIRS[k][0], dz = k < 0 ? 0 : DIRS[k][1]; if (k >= 0 && camX * dx + camZ * dz < .5f) continue; const int slot = stageSlot(room); if (slot < 0) continue; const RoomDraw q = {slot, dx * SPAN, dz * SPAN, st[room].light}; f.rooms[f.roomN++] = q; stageDrawn(slot); verts += slots_[slot].n; }
  { const float k = 1 / (1 + hover()); disc(C, P.x, P.floor + .035f, P.z, .45f * (.6f + .4f * k), black, .5f * k, 0); } drawFx(S, C);
  if (lockI >= 0 && foes[lockI].on) { const float r = foes[lockI].r + .2f + .04f * sinf(clock_ * 6); ringFlat(C, foes[lockI].x, .055f, foes[lockI].z, r, r + .06f, hex(0xffc857), .95f, 16); }
  drawMoving(S, C); if (!(P.inv > 0 && P.down <= 0 && fmodf(P.inv * 12, 2) >= 1)) drawHero(S); drawFoes(S, C); drawBlade(C);
  drawTop(f.top, f.cam); drawBottom(f.bot, pf, lastVerts); lastVerts = verts + S.n + C.n;
}
