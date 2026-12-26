// Plays the game without a console: a simple player goes through whole dungeons, everything is checked, and pictures of both screens are saved.
//   dual/host/check.sh <folder for the pictures> [topW topH bottomW bottomH] [first dungeon]
#include "../core/world.h"
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <string>
#include <vector>
struct Pic { int w, h; std::vector<float> c, z; Pic(int W, int H, float r, float g, float b) : w(W), h(H), c(W * H * 3), z(W * H, 1e9f) { for (int i = 0; i < W * H; i++) { c[i * 3] = r; c[i * 3 + 1] = g; c[i * 3 + 2] = b; } } };
struct P4 { float x, y, z; const Vtx* v; };
static void fill(Pic& p, P4 a, P4 b, P4 c, bool depth, bool write, bool cull) {
  float area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); if (cull && area >= 0) return; if (fabsf(area) < 1e-6f) return;
  int x0 = fmaxf(0, floorf(fminf(a.x, fminf(b.x, c.x)))), x1 = fminf(p.w - 1, ceilf(fmaxf(a.x, fmaxf(b.x, c.x)))), y0 = fmaxf(0, floorf(fminf(a.y, fminf(b.y, c.y)))), y1 = fminf(p.h - 1, ceilf(fmaxf(a.y, fmaxf(b.y, c.y))));
  for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { float X = x + .5f, Y = y + .5f, u = ((b.x - X) * (c.y - Y) - (b.y - Y) * (c.x - X)) / area, v = ((c.x - X) * (a.y - Y) - (c.y - Y) * (a.x - X)) / area, w = 1 - u - v; if (u < 0 || v < 0 || w < 0) continue;
    float z = 1 / (u / a.z + v / b.z + w / c.z); int i = y * p.w + x; if (depth && z >= p.z[i]) continue; float al = (u * a.v->a + v * b.v->a + w * c.v->a) / 255; float k[3] = {u * a.v->r + v * b.v->r + w * c.v->r, u * a.v->g + v * b.v->g + w * c.v->g, u * a.v->b + v * b.v->b + w * c.v->b}; for (int q = 0; q < 3; q++) p.c[i * 3 + q] += (k[q] - p.c[i * 3 + q]) * al; if (write) p.z[i] = z; }
}
static void d3(Pic& p, const Buf& b, const Camera& c, bool write, float ox = 0, float oz = 0, float light = 1) {
  float f[3], r[3], u[3]; for (int i = 0; i < 3; i++) f[i] = c.at[i] - c.eye[i]; float l = sqrtf(f[0] * f[0] + f[1] * f[1] + f[2] * f[2]); for (int i = 0; i < 3; i++) f[i] /= l; r[0] = -f[2]; r[1] = 0; r[2] = f[0]; l = sqrtf(r[0] * r[0] + r[2] * r[2]); r[0] /= l; r[2] /= l; u[0] = r[1] * f[2] - r[2] * f[1]; u[1] = r[2] * f[0] - r[0] * f[2]; u[2] = r[0] * f[1] - r[1] * f[0];
  const float k = p.h * .5f / tanf(c.fovY / 2); for (int i = 0; i + 2 < b.n; i += 3) { P4 q[3]; bool ok = true; for (int j = 0; j < 3; j++) { const Vtx& v = b.v[i + j]; float d[3] = {v.x + ox - c.eye[0], v.y - c.eye[1], v.z + oz - c.eye[2]}, z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2]; if (z < .5f) ok = false; q[j].x = p.w * .5f + (d[0] * r[0] + d[2] * r[2]) * k / z; q[j].y = p.h * .5f - (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) * k / z; q[j].z = z; q[j].v = &v; } if (ok) { Vtx w[3]; for (int j = 0; j < 3; j++) { w[j] = *q[j].v; w[j].r *= light; w[j].g *= light; w[j].b *= light; q[j].v = &w[j]; } fill(p, q[0], q[1], q[2], true, write, true); } }
}
static void d2(Pic& p, const Buf& b) { for (int i = 0; i + 2 < b.n; i += 3) { P4 q[3]; for (int j = 0; j < 3; j++) { q[j].x = b.v[i + j].x; q[j].y = b.v[i + j].y; q[j].z = 1; q[j].v = &b.v[i + j]; } fill(p, q[0], q[1], q[2], false, false, false); } }
static void save(const std::string& n, const Pic& p) { FILE* f = fopen(n.c_str(), "wb"); if (!f) { perror(n.c_str()); exit(2); } fprintf(f, "P6 %d %d 255\n", p.w, p.h); for (float v : p.c) fputc((int)fmaxf(0, fminf(255, v)), f); fclose(f); }
static Buf mk(int n) { Buf b = {(Vtx*)malloc(n * sizeof(Vtx)), 0, n, false, false}; return b; }
static Buf rooms[ROOM_SLOTS]; static Frame f; static std::string out; static int shot, most[5]; static bool in = true, good = true, full = false, blank = false, reused = false; static int drew[ROOM_SLOTS], ticks; static const Perf pf = {60, 3.2f, 4.1f}; static Input none;
static void snap(const char* name) {
  if (out.empty()) return; Pic t(scr.topW, scr.topH, 7, 18, 24), b(scr.botW, scr.botH, 0, 0, 0); for (int i = 0; i < f.roomN; i++) d3(t, rooms[f.rooms[i].slot], f.cam, true, f.rooms[i].x, f.rooms[i].z, f.rooms[i].light); d3(t, f.solid, f.cam, true); d3(t, f.clear, f.cam, false); d2(t, f.top); d2(b, f.bot);
  char s[64]; snprintf(s, sizeof s, "/%02d-%s-top.ppm", shot, name); save(out + s, t); snprintf(s, sizeof s, "/%02d-%s-bottom.ppm", shot++, name); save(out + s, b);
}
static void open_(uint32_t seed, Screens s, Buf* r) { for (int k = 0; k < ROOM_SLOTS; k++) drew[k] = -9; coreInit(seed, s, r); }   // done once in the real thing, before anything is on screen
static void frame(const Input& i, float dt = 1 / 30.f) {
  for (int k = 0; k < ROOM_SLOTS; k++) rooms[k].fresh = false; int was[ROOM_SLOTS]; for (int k = 0; k < ROOM_SLOTS; k++) was[k] = rooms[k].n;
  coreTick(dt, i); ticks++; for (int k = 0; k < ROOM_SLOTS; k++) { if ((rooms[k].fresh || rooms[k].n != was[k]) && ticks - drew[k] < 2) reused = true; if (rooms[k].full) full = true; if (rooms[k].n > most[0]) most[0] = rooms[k].n; }
  coreDraw(f, pf); for (int k = 0; k < f.roomN; k++) drew[f.rooms[k].slot] = ticks; if (!f.roomN || f.rooms[0].x || f.rooms[0].z) blank = true;
  Buf* q[4] = {&f.solid, &f.clear, &f.top, &f.bot}; for (int k = 0; k < 4; k++) { if (q[k]->n > most[k + 1]) most[k + 1] = q[k]->n; if (q[k]->full) full = true; for (int j = 0; j < q[k]->n; j++) if (!isfinite(q[k]->v[j].x + q[k]->v[j].y + q[k]->v[j].z)) good = false; }
  if (!climb.on) { if (!fits(P.x, P.z, .2f, true)) in = false; for (int k = 0; k < MAXFOES; k++) if (foes[k].on && !fits(foes[k].x, foes[k].z, .2f, false)) in = false; }
}
// walk toward a spot, round whatever is in the way
static Input toward(float tx, float tz) {
  static int from[CELLS]; for (int i = 0; i < CELLS; i++) from[i] = -1; std::vector<int> todo; const int gx = (int)floorf(tx + .5f), gz = (int)floorf(tz + .5f), sx = (int)floorf(P.x + .5f), sz = (int)floorf(P.z + .5f); Input i = none; float x = tx, z = tz;
  if (abs(gx) <= SIDE && abs(gz) <= SIDE) { todo.push_back(cellI(gx, gz)); from[cellI(gx, gz)] = cellI(gx, gz); for (size_t k = 0; k < todo.size(); k++) { const int cx = todo[k] / GRID - SIDE, cz = todo[k] % GRID - SIDE; for (int d = 0; d < 4; d++) { const int X = cx + DIRS[d][0], Z = cz + DIRS[d][1]; if (abs(X) > SIDE || abs(Z) > SIDE || from[cellI(X, Z)] >= 0 || blocked(X, Z, .28f)) continue; from[cellI(X, Z)] = todo[k]; todo.push_back(cellI(X, Z)); } }
    if (abs(sx) <= SIDE && abs(sz) <= SIDE && from[cellI(sx, sz)] >= 0 && (sx != gx || sz != gz)) { const int n = from[cellI(sx, sz)]; x = n / GRID - SIDE; z = n % GRID - SIDE; } }
  const float dx = x - P.x, dz = z - P.z, l = len2(dx, dz); if (l > .05f) { i.mx = dx / l; i.my = -dz / l; } return i;
}
static Input fight(int k) { const int e = nearest(); if (e < 0) return none; const Foe& q = foes[e]; const float dx = q.x - P.x, dz = q.z - P.z, d = len2(dx, dz); Input i = none; if (d > q.r + .8f) i = toward(q.x, q.z); if (d < q.r + 1.6f) i.attack = k % 3 == 0; i.roll = k % 41 == 7; return i; }
// which door leads toward a room of this kind
static int route(bool (*want)(int)) { int first[MAXROOMS]; for (int i = 0; i < D.n; i++) first[i] = -2; std::vector<int> todo(1, cur); first[cur] = -1; for (size_t k = 0; k < todo.size(); k++) { const int r = todo[k]; if (r != cur && want(r)) return first[r]; for (int d = 0; d < 5; d++) { const int n = d < 4 ? D.rooms[r].doors[d] : D.rooms[r].stairs ? D.rooms[r].stairRoom : -1; if (n < 0 || first[n] != -2) continue; first[n] = r == cur ? d : first[r]; todo.push_back(n); } } return -1; }
static bool unseen(int r) { return !st[r].seen && D.rooms[r].type != BOSS; } static bool boss(int r) { return D.rooms[r].type == BOSS; }
static bool tour(uint32_t seed, bool pics) {                  // through everything, ending at the boss's door. The player cannot be beaten here
  open_(seed, scr, rooms); int k = 0, inRoom = 0, last = -1; bool kinds[KINDS] = {false}, saw[4] = {false};
  for (; k < 30 * 60 * 14; k++) {
    P.hp = HEARTS; if (P.down > 0) return false; if (cur != last) { last = cur; inRoom = 0; } else inRoom++; Input i = none; const Room& r = here(); if (inRoom > 30 * 100) { printf("stuck in room %d of %u (type %d, %d left, at %.1f %.1f)\n", cur, seed, r.type, alive(), P.x, P.z); return false; }
    if (climb.on || (st[cur].live && !st[cur].done)) i = climb.on ? none : fight(k); else if (!st[cur].live && inWay(P.x, P.z, .62f) && !st[cur].done) { int d = 0; for (int q = 0; q < 4; q++) if (P.x * DIRS[q][0] + P.z * DIRS[q][1] > 4) d = q; i = toward(DIRS[d][0] * (r.mouth[d] - 1), DIRS[d][1] * (r.mouth[d] - 1)); }
    else if (r.type == CHEST && !st[cur].opened) i = toward(0, 1);
    else if (r.hideD >= 0 && r.doors[r.hideD] < 0) { const int d = r.hideD; const float m = r.mouth[d] - .1f; i = toward(DIRS[d][0] * m, DIRS[d][1] * m); if (fabsf(P.x - DIRS[d][0] * m) + fabsf(P.z - DIRS[d][1] * m) < .7f) i.attack = k % 3 == 0; if (pics && !saw[0] && i.attack) { saw[0] = true; snap("crack"); } }
    else { int d = route(unseen); if (d < 0) d = route(boss); if (d < 0) break; if (d == 4) { i = toward(r.stairS * STAIR_X, STAIR_Z + .7f); if (fabsf(P.x - r.stairS * STAIR_X) < .5f && P.z < STAIR_Z + 1.3f) { i = none; i.mx = r.stairS * STAIR_X - P.x; i.my = 1; } if (pics && !saw[1] && P.z < 0) { saw[1] = true; snap("stairs"); } }
      else { const float a = P.x * DIRS[d][0] + P.z * DIRS[d][1]; i = (a > r.mouth[d] + .4f) ? none : toward(DIRS[d][0] * SIDE, DIRS[d][1] * SIDE); if (a > r.mouth[d] + .4f) { i.mx = DIRS[d][0]; i.my = -DIRS[d][1]; } if (pics && !saw[2] && a > 8 && st[cur].done && !boss(cur)) { saw[2] = true; snap("doorway"); } } }
    frame(i); if (pics) { if (inRoom == 40 && !climb.on && shot < 12) snap("room"); for (int q = 0; q < MAXFOES; q++) if (foes[q].on && foes[q].act > FLINCH && foes[q].at > .55f && !kinds[foes[q].kind]) { kinds[foes[q].kind] = true; static const char* const N[KINDS] = {"slime", "bigslime", "shambler", "goblin", "bomb", "nest"}; snap(N[foes[q].kind]); } if (boss(cur) && inRoom == 30) snap("boss"); }
  }
  for (int i = 0; i < D.n; i++) if (!st[i].seen || !st[i].done || (D.rooms[i].type == CHEST && !st[i].opened)) { printf("room %d of %u was missed\n", i, seed); return false; } return true;
}
static int bad; static void need(bool ok, const char* s) { printf("%s  %s\n", ok ? "ok  " : "FAIL", s); if (!ok) bad++; }
int main(int n, char** a) {
  out = n > 1 ? a[1] : "."; Screens s = {400, 240, 320, 240}; if (n > 5) { s.topW = atoi(a[2]); s.topH = atoi(a[3]); s.botW = atoi(a[4]); s.botH = atoi(a[5]); } scr = s; const int first = n > 6 ? atoi(a[6]) : 1; for (int i = 0; i < ROOM_SLOTS; i++) rooms[i] = mk(ROOM_VERTS); f.solid = mk(SOLID_VERTS); f.clear = mk(CLEAR_VERTS); f.top = mk(TOP_VERTS); f.bot = mk(BOT_VERTS);
  int through = 0, rooms_ = 0; for (int i = 0; i < 6; i++) { if (tour(first + i, i == 0)) through++; rooms_ += D.n; if (!i) out = ""; } out = n > 1 ? a[1] : "."; printf("%d rooms in 6 dungeons\n", rooms_); need(through == 6, "every room of six dungeons can be reached and cleared");
  // a real fight: this player can be hurt
  { open_(first, scr, rooms); for (int k = 0; k < 2000 && !(isFight(here()) && st[cur].live); k++) { int d = route(unseen); if (d == 4 || d < 0) break; const float q = P.x * DIRS[d][0] + P.z * DIRS[d][1]; Input i = toward(DIRS[d][0] * SIDE, DIRS[d][1] * SIDE); if (q > here().mouth[d] + .4f) { i = none; i.mx = DIRS[d][0]; i.my = -DIRS[d][1]; } frame(i); }
    const int room = cur; bool fell = false; for (int k = 0; k < 90 * 30 && !fell; k++) { frame(none); fell = P.down > 0; } need(fell, "standing still gets you beaten"); for (int k = 0; k < 10; k++) frame(none); snap("fell"); for (int k = 0; k < 90; k++) frame(none); need(P.hp == HEARTS && cur == 0 && !st[room].done, "you get back up at the start"); }
  { Input i = none; i.jump = true; float high = 0; frame(i); for (int k = 0; k < 28; k++) { frame(none); high = fmaxf(high, P.y); } need(high > .6f && P.y == 0, "jump goes up and lands"); }
  { Room& r = here(); const Crate c = {P.x, P.z + 1.4f, 2, 0, true}; r.crates[r.crateN++] = c; Input i = none; i.jump = true; i.my = -1; frame(i); i.jump = false; for (int k = 0; k < 11; k++) frame(i); for (int k = 0; k < 25; k++) frame(none); need(fabsf(P.y - .76f) < .01f, "you can jump onto a crate"); i.my = -1; for (int k = 0; k < 40; k++) frame(i); need(P.y == 0, "and off again"); r.crates[0].on = false; }
  { Input i = none; i.turn = 1; for (int k = 0; k < 50; k++) frame(i); snap("turned"); i.tap = true; i.tx = scr.botW - 40 * scr.botH / 240; i.ty = scr.botH - scr.botH / 240 * 60; const uint32_t was = D.seed; for (int k = 0; k < 20; k++) { frame(i); i.tap = k % 2; } need(D.seed != was, "New dungeon makes a new one"); i = none; i.mx = 1; for (int k = 0; k < 100; k++) frame(i, k % 7 ? .016f : .2f); }
  need(in, "nobody ever leaves the floor"); need(good, "no broken numbers in any triangle"); need(!full, "nothing ran out of space"); need(!blank, "the room you are in is always drawn"); need(!reused, "no room is rewritten while the screen still needs it");
  printf("room %d/%d  solid %d/%d  clear %d/%d  top %d/%d  bottom %d/%d vertices\n", most[0], ROOM_VERTS, most[1], f.solid.cap, most[2], f.clear.cap, most[3], f.top.cap, most[4], f.bot.cap); return bad;
}
