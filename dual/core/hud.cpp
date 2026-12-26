// What is written over the picture, and the whole lower screen: the map, your health and how the game is running
#include "world.h"
float msgT, fadeK; char msg[48];
void say(const char* s, float t) { snprintf(msg, sizeof msg, "%s", s); msgT = t; }
bool project(const Camera& c, V3 p, float& x, float& y) {
  const V3 e = v3(c.eye[0], c.eye[1], c.eye[2]), f = unit(v3(c.at[0], c.at[1], c.at[2]) - e), r = unit(cross(f, v3(0, 1, 0))), u = cross(r, f), d = p - e; const float z = dot(d, f); if (z < .1f) return false;
  const float k = scr.topH * .5f / tanf(c.fovY * .5f) / z; x = scr.topW * .5f + dot(d, r) * k; y = scr.topH * .5f - dot(d, u) * k; return true;
}
static float ui() { const float k = scr.botH / 240.f; return k < 1 ? 1 : (float)(int)k; }
static void panel(Buf& b, float x, float y, float w, float h, float u, uint32_t c) { rect(b, x, y, w, h, 0x0b0714); rect(b, x + 2 * u, y + 2 * u, w - 4 * u, h - 4 * u, c); rect(b, x + 2 * u, y + 2 * u, w - 4 * u, 2 * u, 0xffffff, .16f); rect(b, x + 2 * u, y + h - 4 * u, w - 4 * u, 2 * u, 0, .25f); }
void centred(Buf& b, float cx, float y, const char* s, int k, uint32_t c, float a) { text(b, (float)(int)(cx - textW(s, k) * .5f), y, s, k, c, true, a); }
struct Btn { float x, y, w, h; const char* s; };
static void buttons(Btn* o) { const float u = ui(), w = 98 * u, x = scr.botW - w - 8 * u, h = 30 * u; static const char* const s[2] = {"New dungeon", "Start over"}; for (int i = 0; i < 2; i++) { const Btn b = {x, scr.botH - (2 - i) * (h + 6 * u) - 2 * u, w, h, s[i]}; o[i] = b; } }
int hudTap(int x, int y) { Btn b[2]; buttons(b); for (int i = 0; i < 2; i++) if (x >= b[i].x && x < b[i].x + b[i].w && y >= b[i].y && y < b[i].y + b[i].h) return i; return -1; }

void drawTop(Buf& T, const Camera& cam) {
  const int k = scr.topH >= 480 ? scr.topH / 240 : 1; float x, y; char s[24]; const Foe* boss = 0;
  for (int i = 0; i < MAXFOES; i++) { const Foe& q = foes[i]; if (q.on && q.champ && q.hp > 0 && st[cur].live) boss = &q; if (q.on && !q.champ && q.hp > 0 && q.hp < q.max && project(cam, v3(q.x, q.y + SPEC[q.kind].top + .2f, q.z), x, y)) { const float w = 24 * k; x = (float)(int)(x - w / 2); y = (float)(int)y; rect(T, x - k, y - k, w + 2 * k, 5 * k, 0x0b0714); rect(T, x, y, w * k01(q.hp / q.max), 3 * k, 0xff5d7a); } }
  drawNums(T, cam, k); for (int i = 0; i < HEARTS; i++) heart(T, (8 + i * 12) * k, 8 * k, k, i < P.hp);
  if (combo > 1) { snprintf(s, sizeof s, "%d hits", combo); text(T, 8 * k, 22 * k, s, k, 0xffc857, true); }
  if (boss) { const float w = 160 * k, X = (scr.topW - w) / 2, Y = scr.topH - 18 * k; centred(T, scr.topW * .5f, Y - 11 * k, champName(*boss), k, 0xffc857); rect(T, X - 2 * k, Y - 2 * k, w + 4 * k, 9 * k, 0x0b0714); rect(T, X, Y, w * k01(boss->hp / boss->max), 5 * k, 0xff5d7a); }
  if (msgT > 0) centred(T, scr.topW * .5f, 26 * k, msg, textW(msg, 2 * k) < scr.topW - 8 * k ? 2 * k : k, P.down > 0 ? 0xff5d7a : 0xffffff, k01(msgT * 3));
  if (fadeK > 0) rect(T, 0, 0, scr.topW, scr.topH, 0x071218, k01(fadeK));
}
// ---------- the map: rooms you have been in, and a question mark for where you have not ----------
static float X0, Y0, X1, Y1;
static void in(Buf& b, float x, float y, float w, float h, uint32_t c, float a = 1) { const float p = fmaxf(x, X0), q = fmaxf(y, Y0), r = fminf(x + w, X1), s = fminf(y + h, Y1); if (r > p && s > q) rect(b, p, q, r - p, s - q, c, a); }
static void dot_(Buf& b, float x, float y, float r, float u, uint32_t c) { in(b, x - r - u, y - r - u, 2 * r + 2 * u, 2 * r + 2 * u, 0x0b0714); in(b, x - r, y - r, 2 * r, 2 * r, c); }
static void drawMap(Buf& b, float u) {
  const float q = 4 * u; const Room& me = here(); const float cx = (float)(int)((X0 + X1) / 2 - P.x * q), cy = (float)(int)((Y0 + Y1) / 2 - P.z * q); const bool shut = st[cur].live && !st[cur].done;
  for (int i = 0; i < D.n; i++) {
    const Room& r = D.rooms[i]; if (r.floor != me.floor || !st[i].seen) continue; const float ox = cx + (r.x - me.x) * SPAN * q, oy = cy + (r.y - me.y) * SPAN * q; if (ox + 10 * q < X0 || ox - 10 * q > X1 || oy + 10 * q < Y0 || oy - 10 * q > Y1) continue;
    const uint32_t c = i == cur ? 0x5b7b86 : st[i].done ? 0x3c4f66 : 0x5c4a3c; for (int z = -9; z <= 9; z++) for (int x = -9; x <= 9;) { const int v = cellOf(r, x, z); int e = x; while (e < 9 && cellOf(r, e + 1, z) == v) e++; if (v) { const float l = fmaxf(-9, x - .5f), m = fminf(9, e + .5f), t = fmaxf(-9, z - .5f), w = fminf(9, z + .5f); in(b, ox + l * q, oy + t * q, (m - l) * q, (w - t) * q, v == PILLAR ? 0x2a404b : v == POOL ? 0x3fa060 : c); } x = e + 1; }
    for (int d = 0; d < 4; d++) { const int n = r.doors[d]; if (n < 0) continue; const float dx = DIRS[d][0], dz = DIRS[d][1]; if (i == cur && shut) { const float k = r.mouth[d] + .72f; in(b, ox + (dz ? -1.5f : dx * k - .3f) * q, oy + (dx ? -1.5f : dz * k - .3f) * q, (dz ? 3 : .6f) * q, (dx ? 3 : .6f) * q, 0xff5d7a); }
      if (!st[n].seen) { const float x = ox + dx * 9 * q, y = oy + dz * 9 * q; const bool bad = D.rooms[n].type == BOSS; dot_(b, x, y, 6 * u, u, bad ? 0xff5d7a : 0x7a68b8); if (x > X0 + 4 * u && x < X1 - 4 * u && y > Y0 + 5 * u && y < Y1 - 5 * u) text(b, x - 2 * u, y - 3 * u, bad ? "!" : "?", (int)u, 0xffffff); } }
    if (r.stairs) { const float x = ox + r.stairS * 3.95f * q, y = oy - 3.6f * q; dot_(b, x, y, 6 * u, u, 0xffc857); for (int k = 0; k < 4; k++) in(b, x - (k + 1) * u, y + (r.stairDir > 0 ? k - 2 : 1 - k) * u, 2 * (k + 1) * u, u, 0x3a2a10); }
    if (r.type == CHEST) dot_(b, ox, oy, 4 * u, u, st[i].opened ? 0x6a5f8c : 0xffc857);
  }
  for (int i = 0; i < me.crateN; i++) if (me.crates[i].on) dot_(b, cx + me.crates[i].x * q, cy + me.crates[i].z * q, 1.5f * u, u, 0xd69a55);
  { const float x = cx + P.x * q, y = cy + P.z * q; dot_(b, x, y, 3 * u, u, 0x5ff5e0); in(b, x + sinf(P.ry) * 6 * u - u, y + cosf(P.ry) * 6 * u - u, 2 * u, 2 * u, 0xffffff); }
  for (int i = 0; i < MAXFOES; i++) { const Foe& f = foes[i]; if (f.on && f.hp > 0) dot_(b, cx + f.x * q, cy + f.z * q, (f.champ || f.kind == NEST ? 3 : 2) * u, u, i == lockI ? 0xffffff : f.champ ? 0xffb03d : 0xff5d7a); }   // last, so you never hide them
}
void drawBottom(Buf& b, const Perf& pf, int verts) {
  const float u = ui(); const int k = (int)u, W = scr.botW, H = scr.botH; char s[48]; rect(b, 0, 0, W, H, 0x1a1230); for (int i = 0; i < W; i += 32 * k) rect(b, i, 0, u, H, 0x231a3e);
  X0 = 8 * u; Y0 = 44 * u; X1 = W - 116 * u; Y1 = H - 8 * u; panel(b, X0 - 4 * u, Y0 - 4 * u, X1 - X0 + 8 * u, Y1 - Y0 + 8 * u, u, 0x120c22); drawMap(b, u);
  for (int i = 0; i < HEARTS; i++) heart(b, 10 * u + i * 21 * u, 8 * u, 2 * k, i < P.hp); static const char* const F[3] = {"Lower floor", "Ground floor", "Upper floor"}; snprintf(s, sizeof s, "The Stairwell, %s", F[here().floor + 1]); text(b, 8 * u, 29 * u, s, k, 0xa79fc4);
  const float x = W - 106 * u; snprintf(s, sizeof s, "%d FPS", (int)(pf.fps + .5f)); text(b, x, 10 * u, s, 2 * k, pf.fps >= 55 ? 0x8dff7a : pf.fps >= 28 ? 0xffc857 : 0xff5d7a); int left = 0, all = 0; for (int i = 0; i < D.n; i++) if (isFight(D.rooms[i])) { all++; if (st[i].done) left++; }
  const struct { const char* n; int v, of; } L[] = {{"Rooms", left, all}, {"Beaten", kills, 0}, {"Coins", coins, 0}, {"Enemies", alive(), 0}}; for (int i = 0; i < 4; i++) { if (L[i].of) snprintf(s, sizeof s, "%s  %d/%d", L[i].n, L[i].v, L[i].of); else snprintf(s, sizeof s, "%s  %d", L[i].n, L[i].v); text(b, x, (34 + i * 12) * u, s, k, 0xe6def8); }
  snprintf(s, sizeof s, "Game  %d.%d ms", (int)pf.cpuMs, (int)(pf.cpuMs * 10) % 10); text(b, x, 90 * u, s, k, 0xa79fc4); snprintf(s, sizeof s, "Draw  %d.%d ms", (int)pf.gpuMs, (int)(pf.gpuMs * 10) % 10); text(b, x, 102 * u, s, k, 0xa79fc4); snprintf(s, sizeof s, "Tris  %d", verts / 3); text(b, x, 114 * u, s, k, 0xa79fc4); snprintf(s, sizeof s, "No. %u", (unsigned)D.seed); text(b, x, 132 * u, s, k, 0xffc857);
  Btn t[2]; buttons(t); static const uint32_t C[2] = {0x3f8f5a, 0x5a4a9c}; for (int i = 0; i < 2; i++) { panel(b, t[i].x, t[i].y, t[i].w, t[i].h, u, C[i]); centred(b, t[i].x + t[i].w * .5f, t[i].y + (t[i].h - 7 * u) * .5f, t[i].s, k, 0xffffff); }
}
