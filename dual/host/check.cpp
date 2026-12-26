// Plays the game without a console: a simple player fights for a while, everything is checked, and pictures of both screens are saved.
//   dual/host/check.sh <folder for the pictures>
#include "../core/core.h"
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <string>
#include <vector>
static Screens scr;
struct Pic { int w, h; std::vector<float> c, z; Pic(int W, int H, float r, float g, float b) : w(W), h(H), c(W * H * 3), z(W * H, 1e9f) { for (int i = 0; i < W * H; i++) { c[i * 3] = r; c[i * 3 + 1] = g; c[i * 3 + 2] = b; } } };
struct P4 { float x, y, z; const Vtx* v; };
static void fill(Pic& p, P4 a, P4 b, P4 c, bool depth, bool write, bool cull) {
  float area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); if (cull && area >= 0) return; if (fabsf(area) < 1e-6f) return;
  int x0 = fmaxf(0, floorf(fminf(a.x, fminf(b.x, c.x)))), x1 = fminf(p.w - 1, ceilf(fmaxf(a.x, fmaxf(b.x, c.x)))), y0 = fmaxf(0, floorf(fminf(a.y, fminf(b.y, c.y)))), y1 = fminf(p.h - 1, ceilf(fmaxf(a.y, fmaxf(b.y, c.y))));
  for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { float X = x + .5f, Y = y + .5f, u = ((b.x - X) * (c.y - Y) - (b.y - Y) * (c.x - X)) / area, v = ((c.x - X) * (a.y - Y) - (c.y - Y) * (a.x - X)) / area, w = 1 - u - v; if (u < 0 || v < 0 || w < 0) continue;
    float z = 1 / (u / a.z + v / b.z + w / c.z); int i = y * p.w + x; if (depth && z >= p.z[i]) continue; float al = (u * a.v->a + v * b.v->a + w * c.v->a) / 255; float k[3] = {u * a.v->r + v * b.v->r + w * c.v->r, u * a.v->g + v * b.v->g + w * c.v->g, u * a.v->b + v * b.v->b + w * c.v->b}; for (int q = 0; q < 3; q++) p.c[i * 3 + q] += (k[q] - p.c[i * 3 + q]) * al; if (write) p.z[i] = z; }
}
static void d3(Pic& p, const Buf& b, const Camera& c, bool write) {
  float f[3], r[3], u[3]; for (int i = 0; i < 3; i++) f[i] = c.at[i] - c.eye[i]; float l = sqrtf(f[0] * f[0] + f[1] * f[1] + f[2] * f[2]); for (int i = 0; i < 3; i++) f[i] /= l; r[0] = -f[2]; r[1] = 0; r[2] = f[0]; l = sqrtf(r[0] * r[0] + r[2] * r[2]); r[0] /= l; r[2] /= l; u[0] = r[1] * f[2] - r[2] * f[1]; u[1] = r[2] * f[0] - r[0] * f[2]; u[2] = r[0] * f[1] - r[1] * f[0];
  const float k = p.h * .5f / tanf(c.fovY / 2); for (int i = 0; i + 2 < b.n; i += 3) { P4 q[3]; bool ok = true; for (int j = 0; j < 3; j++) { const Vtx& v = b.v[i + j]; float d[3] = {v.x - c.eye[0], v.y - c.eye[1], v.z - c.eye[2]}, z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2]; if (z < .5f) ok = false; q[j].x = p.w * .5f + (d[0] * r[0] + d[2] * r[2]) * k / z; q[j].y = p.h * .5f - (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) * k / z; q[j].z = z; q[j].v = &v; } if (ok) fill(p, q[0], q[1], q[2], true, write, true); }
}
static void d2(Pic& p, const Buf& b) { for (int i = 0; i + 2 < b.n; i += 3) { P4 q[3]; for (int j = 0; j < 3; j++) { q[j].x = b.v[i + j].x; q[j].y = b.v[i + j].y; q[j].z = 1; q[j].v = &b.v[i + j]; } fill(p, q[0], q[1], q[2], false, false, false); } }
static void save(const std::string& n, const Pic& p) { FILE* f = fopen(n.c_str(), "wb"); if (!f) { perror(n.c_str()); exit(2); } fprintf(f, "P6 %d %d 255\n", p.w, p.h); for (float v : p.c) fputc((int)fmaxf(0, fminf(255, v)), f); fclose(f); }
static Buf mk(int n) { Buf b = {(Vtx*)malloc(n * sizeof(Vtx)), 0, n, false}; return b; }
static int bad; static void need(bool ok, const char* s) { printf("%s  %s\n", ok ? "ok  " : "FAIL", s); if (!ok) bad++; }
int main(int n, char** a) {
  const std::string out = n > 1 ? a[1] : "."; scr.topW = n > 5 ? atoi(a[2]) : 400; scr.topH = n > 5 ? atoi(a[3]) : 240; scr.botW = n > 5 ? atoi(a[4]) : 320; scr.botH = n > 5 ? atoi(a[5]) : 240;
  coreInit(7, scr); Buf room = mk(ROOM_VERTS); coreRoom(room); Frame f; f.solid = mk(SOLID_VERTS); f.clear = mk(CLEAR_VERTS); f.top = mk(TOP_VERTS); f.bot = mk(BOT_VERTS); Perf pf = {60, 3.2f, 4.1f};
  bool in = true, finite = true; int most[4] = {0}, idleFalls = 0, shot = 0; float high = 0, far_ = 0;
  auto frame = [&](Input& i, float dt) { coreTick(dt, i); coreDraw(f, pf); Peek p = corePeek(); if (!p.inRoom) in = false; Buf* q[4] = {&f.solid, &f.clear, &f.top, &f.bot}; for (int k = 0; k < 4; k++) { if (q[k]->n > most[k]) most[k] = q[k]->n; for (int j = 0; j < q[k]->n; j++) if (!isfinite(q[k]->v[j].x + q[k]->v[j].y + q[k]->v[j].z)) finite = false; } if (p.py > high) high = p.py; float d = fabsf(p.px); if (d > far_) far_ = d; return p; };
  auto snap = [&]() { Pic t(scr.topW, scr.topH, 7, 18, 24), b(scr.botW, scr.botH, 0, 0, 0); d3(t, room, f.cam, true); d3(t, f.solid, f.cam, true); d3(t, f.clear, f.cam, false); d2(t, f.top); d2(b, f.bot); char s[32]; snprintf(s, sizeof s, "/%02d-top.ppm", shot); save(out + s, t); snprintf(s, sizeof s, "/%02d-bottom.ppm", shot++); save(out + s, b); };
  const float dt = 1 / 30.f; Input none; memset(&none, 0, sizeof none);
  auto fight = [&](int frames, bool turn) { Peek p = corePeek(); for (int k = 0; k < frames; k++) { Input i = none; float dx = p.foeX - p.px, dz = p.foeZ - p.pz, d = sqrtf(dx * dx + dz * dz); if (p.foes && d > 1.3f && !turn) { i.mx = dx / d; i.my = -dz / d; } if (p.foes && d < 1.9f) i.attack = k % 3 == 0; i.roll = k % 97 == 40; i.jump = k % 131 == 60; i.lock = k == 5; if (turn) { i.turn = 1; i.mx = sinf(k * .05f); i.my = cosf(k * .03f); } p = frame(i, dt); } return p; };
  for (int k = 0; k < 30; k++) frame(none, dt); snap();
  { Peek p = corePeek(); int k = 0; for (; k < 400 && corePeek().kills == 0; k++) { Input i = none; float dx = p.foeX - p.px, dz = p.foeZ - p.pz, d = sqrtf(dx * dx + dz * dz); if (d > 1.3f) { i.mx = dx / d; i.my = -dz / d; } else i.attack = k % 3 == 0; const int was = p.foes; (void)was; p = frame(i, dt); if (k == 34) snap(); if (d < 1.4f && shot < 5 && k % 4 == 0) snap(); } need(corePeek().kills > 0, "an enemy can be beaten"); }
  for (int k = 0; k < 40 * 30 && !idleFalls; k++) idleFalls = frame(none, dt).falls; need(idleFalls > 0, "standing still gets you beaten"); for (int k = 0; k < 8; k++) frame(none, dt); snap();
  for (int k = 0; k < 90; k++) frame(none, dt); need(corePeek().hp > 0, "you get back up");
  { Input i = none; i.jump = true; high = 0; frame(i, dt); for (int k = 0; k < 28; k++) frame(none, dt); need(high > .6f && corePeek().py == 0, "jump goes up and lands"); }
  for (int k = 0; k < 11; k++) { Input i = none; i.tap = true; i.tx = scr.botW - 40; i.ty = scr.botH - (scr.botH / 240) * 95; frame(i, dt); } for (int k = 0; k < 25; k++) frame(none, dt); need(corePeek().foes >= 11, "+ Enemy fills the room"); { Input i = none; i.roll = true; i.mx = 1; frame(i, dt); for (int k = 0; k < 5; k++) { i.roll = false; frame(i, dt); } } snap();
  fight(3000, false); snap(); fight(600, true); snap(); { Input i = none; i.mx = 1; for (int k = 0; k < 200; k++) frame(i, k % 7 ? .016f : .2f); }
  need(in, "nobody ever leaves the floor"); need(finite, "no broken numbers in any triangle"); need(!room.full && !f.solid.full && !f.clear.full && !f.top.full && !f.bot.full, "nothing ran out of space");
  printf("room %d/%d  solid %d/%d  clear %d/%d  top %d/%d  bottom %d/%d vertices\nbeaten %d, fell %d\n", room.n, room.cap, most[0], f.solid.cap, most[1], f.clear.cap, most[2], f.top.cap, most[3], f.bot.cap, corePeek().kills, corePeek().falls); return bad;
}
