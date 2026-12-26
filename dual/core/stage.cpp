// The rooms themselves: floor, broken walls, pillars, pools, lamps, stairs. Built once per room with its light baked in, a little each frame.
// The stones land where the web game puts them: same numbers, same order (shapedWalls, masonry, cornerStairs in index.html, big in lib/deco.js, wall in lib/smash.js)
#include "world.h"
const uint32_t STONE[4] = {0x35505a, 0x2e4650, 0x3d5862, 0x2a404b}, MOSS = 0x2f5853;
float gateK;
static const V3 UP = {0, 1, 0};
static Buf* slots; static int holds[ROOM_SLOTS], drawnAt[ROOM_SLOTS], frame;
static struct Job { int room, slot, part, i; Seeded R; Dice paint; Lamp lamps[6]; int lampN; } job;
static Buf* B; static const Room* Q; static M at_; static bool turned;

static Col bake(Col c, V3 p, V3 n) {                          // moonlight plus every lamp that reaches this spot
  Col k = lit(c * .86f, n);
  for (int i = 0; i < job.lampN; i++) { const V3 d = v3(job.lamps[i].x, .95f, job.lamps[i].z) - p; const float l2 = dot(d, d); if (l2 > 30) continue; const float w = 2.1f * (1 - l2 / 30) * (.35f + .65f * k01(dot(d, n) / sqrtf(l2 + .01f))) / (1.2f + l2); k.r += c.r * w * 2.3f + w * .05f; k.g += c.g * w * 1.35f + w * .02f; k.b += c.b * w * .6f; }
  return k;
}
static void face(V3 p, V3 q, V3 r, V3 s, Col c, V3 n, float low = 1) { quad4(*B, p, q, r, s, bake(c, p, n) * low, bake(c, q, n) * low, bake(c, r, n), bake(c, s, n)); }
static const uint8_t SIDES[6][4] = {{6, 7, 3, 2}, {4, 5, 7, 6}, {5, 1, 3, 7}, {0, 4, 6, 2}, {1, 0, 2, 3}, {0, 1, 5, 4}};
// one block. glow: a light of its own. Flat things only show their top, and nothing standing on the floor shows its underside
static void bulk(float w, float h, float d, float x, float y, float z, Col c, float rx = 0, float ry = 0, float rz = 0, bool glow = false) {
  M m = mAt(x, y, z); const bool tilt = rx || rz; if (tilt || ry) m = m * rotXYZ(rx, ry, rz); if (turned) m = at_ * m; V3 v[8];
  for (int i = 0; i < 8; i++) v[i] = m.t + m.x * (i & 1 ? w * .5f : -w * .5f) + m.y * (i & 2 ? h * .5f : -h * .5f) + m.z * (i & 4 ? d * .5f : -d * .5f);
  const V3 n[6] = {m.y, m.z, m.x, m.x * -1, m.z * -1, m.y * -1}; const float low = m.t.y - h * .5f < .06f ? .62f : .92f; const int faces = h < .045f && !tilt ? 1 : tilt ? 6 : 5;
  for (int f = 0; f < faces; f++) { const uint8_t* F = SIDES[f]; if (glow) quad(*B, v[F[0]], v[F[1]], v[F[2]], v[F[3]], c * (f ? .9f : 1.05f)); else face(v[F[0]], v[F[1]], v[F[2]], v[F[3]], f ? c : c * 1.12f, n[f], f && !tilt ? low : 1); }
}
static void bulk(float w, float h, float d, float x, float y, float z, uint32_t c, float rx = 0, float ry = 0, float rz = 0) { bulk(w, h, d, x, y, z, hex(c) * 1.12f, rx, ry, rz); }
static void glow(float w, float h, float d, float x, float y, float z, uint32_t c, float rx = 0, float ry = 0, float rz = 0) { bulk(w, h, d, x, y, z, hex(c), rx, ry, rz, true); }
static int v_(int x, int z) { return cellOf(*Q, x, z); }

static void slabs(float x0, float x1, float z0, float z1, const float sh[2][2], int X, int Z) {   // one piece of floor, darker toward the walls
  Dice& R = job.paint; const Col mortar = hex(Q->type == BOSS ? 0x1a1016 : Q->type == CHEST ? 0x1d1912 : 0x10191e); const float ox = X - .5f, oz = Z - .5f;
  face(v3(x0, 0, z1), v3(x1, 0, z1), v3(x1, 0, z0), v3(x0, 0, z0), mortar, UP); if (x1 - x0 < .2f || z1 - z0 < .2f) return;
  const bool split = R() < .45, up = R() < .5; const float cut = .35f + .3f * (float)R();
  for (int k = 0; k < (split ? 2 : 1); k++) {
    float a = x0 + .035f, b = x1 - .035f, c = z0 + .035f, d = z1 - .035f; if (split) { float& lo = up ? c : a; float& hi = up ? d : b; const float m = lo + (hi - lo) * cut; if (k) lo = m + .03f; else hi = m - .03f; }
    const Col lo = hex(Q->type == BOSS ? 0x462c3a : Q->type == CHEST ? 0x4d4431 : 0x36474c), hi = hex(Q->type == BOSS ? 0x553746 : Q->type == CHEST ? 0x5f543d : 0x465c60), s = mix(lo, hi, (float)R()) * (.86f + .24f * (float)R());
    const float p[4][2] = {{a, d}, {b, d}, {b, c}, {a, c}}; Col q[4]; V3 v[4];
    for (int i = 0; i < 4; i++) { const float u = p[i][0] - ox, w = p[i][1] - oz, dim = (sh[0][0] * (1 - u) + sh[1][0] * u) * (1 - w) + (sh[0][1] * (1 - u) + sh[1][1] * u) * w; v[i] = v3(p[i][0], .012f, p[i][1]); q[i] = bake(s, v[i], UP) * dim; }
    quad4(*B, v[0], v[1], v[2], v[3], q[0], q[1], q[2], q[3]);
  }
  if (R() < .12) for (int k = 0; k < 2; k++) { const float s = .07f + .13f * (float)R(), u = x0 + (x1 - x0 - s) * (float)R(), w = z0 + (z1 - z0 - s) * (float)R(); face(v3(u, .02f, w + s), v3(u + s, .02f, w + s), v3(u + s, .02f, w), v3(u, .02f, w), hex(MOSS) * 1.2f, UP); }
}
static void floorRow(int x) {
  const Room& r = *Q; const float s = r.stairs && r.stairDir < 0 ? r.stairS : 0, l = s * STAIR_X - .86f, h = s * STAIR_X + .86f;
  for (int z = -SIDE; z <= SIDE; z++) {
    const int c = v_(x, z); if (!c || c == PILLAR) continue; const float x0 = fmaxf(-9, x - .5f), x1 = fminf(9, x + .5f), z0 = fmaxf(-9, z - .5f), z1 = fminf(9, z + .5f);
    if (c == POOL) { const Col g = mix(hex(0x12352c), hex(0x46c46a), .72f); face(v3(x0, -.16f, z1), v3(x1, -.16f, z1), v3(x1, -.16f, z0), v3(x0, -.16f, z0), g, UP); continue; }
    float sh[2][2]; for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) { int n = 0; for (int a = -1; a < 1; a++) for (int b = -1; b < 1; b++) { const int o = v_(x + i + a, z + j + b); if (!o || o == PILLAR) if (x + i + a <= SIDE && x + i + a >= -SIDE && z + j + b <= SIDE && z + j + b >= -SIDE) n++; } sh[i][j] = 1 - .17f * n; }
    if (s && z >= -5 && z <= -3 && x1 > l && x0 < h) {        // leave the stairwell open
      if (x0 < l) slabs(x0, l, z0, z1, sh, x, z); if (x1 > h) slabs(h, x1, z0, z1, sh, x, z); const float a = fmaxf(x0, l), b = fminf(x1, h); if (z == -5) slabs(a, b, z0, -5.3f, sh, x, z); if (z == -3) slabs(a, b, STAIR_Z, z1, sh, x, z); continue;
    }
    slabs(x0, x1, z0, z1, sh, x, z);
  }
}
static void masonry(float ax, float az, float bx, float bz, float height, int seed) {
  Seeded R(seed + 7); const double len = hypot(bx - ax, bz - az); const float ux = (bx - ax) / len, uz = (bz - az) / len; int rows = (int)(height / .48f + .5f); if (rows < 1) rows = 1; const float h = height / rows, U = fabsf(ux), W = fabsf(uz);
  for (int row = 0; row < rows; row++) for (double t = 0; t < len - .05;) {
    const bool top = row == rows - 1; double w = fmin(len - t, .55 + R() * .75); if (len - t - w < .3) w = len - t;
    if (!(top && rows > 1 && R() < .28)) { const uint32_t c = STONE[(int)(R() * 4)]; const float j = R() * .08, m = t + w / 2, L = w; bulk(U * (L - .05f) + W * (.46f + j), h - .04f, W * (L - .05f) + U * (.46f + j), ax + ux * m, h * row + h / 2, az + uz * m, c); if (top && R() < .3) bulk(U * (L - .1f) + W * .56f, .035f, W * (L - .1f) + U * .56f, ax + ux * m, h * (row + 1) - .015f, az + uz * m, MOSS); }
    t += w;
  }
}
static bool edgeOn(int d, int a, int k) { const int dx = DIRS[d][0], dz = DIRS[d][1], x = dz ? k : a, z = dz ? a : k, c = v_(x, z), out = dz ? z + dz : x + dx; return k >= -SIDE && k <= SIDE && (c == FLOOR || c == POOL || c == PASSAGE) && !v_(x + dx, z + dz) && out <= SIDE && out >= -SIDE; }
static void wallRow(int d, int a) {
  static const float H[4] = {1.25f, .62f, .34f, .62f}; const Room& r = *Q; const int dx = DIRS[d][0], dz = DIRS[d][1], s = dz ? dz : dx; const bool hid = r.hideD == d && r.doors[d] < 0;
  for (int b = -SIDE; b <= SIDE; b++) {
    if (!edgeOn(d, a, b)) continue; int e = b; while (edgeOn(d, a, e + 1)) e++; const bool cl = dz ? !v_(b - 1, a) : !v_(a, b - 1), cr = dz ? !v_(e + 1, a) : !v_(a, e + 1);
    const float l = fmaxf(-9, b - .5f - (cl ? .46f : 0)), m = fminf(9, e + .5f + (cr ? .46f : 0)), w = a + s * .74f; const int seed = r.x * 31 + r.y * 17 + d * 7 + a * 3 + b * 5 + 2900; const bool gap = hid && a == s * r.mouth[d] && b <= -1 && e >= 1;
    for (int k = 0; k < (gap ? 2 : 1); k++) { const float p = gap && k ? 1.5f : l, q = gap && !k ? -1.5f : m; if (q - p > .12f) { if (dz) masonry(p, w, q, w, H[d], seed); else masonry(w, p, w, q, H[d], seed); } }
    b = e;
  }
}
static void postsRow(int x) {
  Seeded& R = job.R; const uint32_t A = STONE[0], B_ = STONE[1], C = STONE[2], D_ = STONE[3];
  for (int z = -7; z <= 7; z++) {
    if (v_(x, z) == PILLAR) { const float h = 1.5f + (float)R() * .5f; bulk(1, .3f, 1, x, .15f, z, B_); bulk(.8f, h, .8f, x, h / 2, z, A); bulk(.86f, .16f, .86f, x, h * .55f, z, C); if (R() < .7) { bulk(.96f, .22f, .96f, x, h + .05f, z, D_); bulk(.7f, .06f, .7f, x + .08f, h + .18f, z, MOSS); } else bulk(.6f, .3f, .5f, x - .1f, h + .1f, z + .1f, C, .2f, .4f, .15f); }
    if (v_(x, z) == POOL) { for (int d = 0; d < 4; d++) { const int a = DIRS[d][0], b = DIRS[d][1]; if (v_(x + a, z + b) == POOL) continue; const float h = .2f + (float)R() * .05f, t = ((float)R() - .5f) * .06f; bulk(a ? .26f : 1.1f, h, b ? .26f : 1.1f, x + a * .56f, .06f, z + b * .56f, C, 0, t); } if (R() < .4) { const float p = (float)R() * .6f - .3f, q = (float)R() * .6f - .3f; glow(.1f, .1f, .1f, x + p, -.12f, z + q, 0xb6ffb0); } }
  }
}
static bool behind(int x, int z) { const Room& r = *Q; if (r.hideD < 0) return false; const int d = r.hideD, a = DIRS[d][0], b = DIRS[d][1], k = r.mouth[d]; return b ? z == b * k && x > -3 && x < 3 : x == a * k && z > -3 && z < 3; }
static void edge(const Edge& e) {                              // moss, rubble and mushrooms, out of the way
  if (behind(e.x, e.z)) return; Seeded& R = job.R; const float k = R(); int d = 0; while (d < 3 && v_(e.x + DIRS[d][0], e.z + DIRS[d][1])) d++; const int a = DIRS[d][0], b = DIRS[d][1]; const float X = e.x + a * .3f, Z = e.z + b * .3f, t = ((float)R() - .5f) * .6f, x = X + (b ? t : 0), z = Z + (a ? t : 0); 
#define R1 ((float)R())
  if (k < .13f) { static const float S[3][3] = {{0, 0, .3f}, {.17f, .08f, .2f}, {-.14f, .1f, .16f}}; for (int i = 0; i < 3; i++) { const float p = x + S[i][0], q = z + S[i][1], h = S[i][2]; bulk(.07f, h, .07f, p, h / 2, q, 0xd8e6d0); glow(.22f, .08f, .22f, p, h + .02f, q, e.n > 1 ? 0x7dff9a : 0x5ff5e0); bulk(.12f, .05f, .12f, p, h + .08f, q, 0x2f8a6a); } }
  else if (k < .3f) for (int i = 0; i < 4; i++) { const float s = .12f + R1 * .2f, p = (R1 - .5f) * .5f, q = (R1 - .5f) * .4f, rx = R1, ry = R1 * 3, rz = R1; bulk(s, s * .7f, s, x + p, s * .3f, z + q, STONE[i], rx, ry, rz); }
  else if (k < .42f) { const float w = .5f + R1 * .4f, h = .4f + R1 * .3f, ry = R1 * 3; bulk(w, .03f, h, x, .025f, z, MOSS, 0, ry); }
  else if (k < .5f) { const float p = R1, q = R1; bulk(.5f, .035f, .42f, x, .018f, z, 0x3f9a50, 0, p); bulk(.24f, .04f, .2f, x + .05f, .035f, z, 0x6fdc6a, 0, q); }
  else if (k < .55f) { const float p = R1 * 3, q = R1 * 3; bulk(.26f, .05f, .06f, x, .03f, z, 0xd9d0bd, 0, p); bulk(.16f, .15f, .17f, x + .2f, .08f, z - .05f, 0xd9d0bd, 0, q); }
  if (b == -1 && k > .6f && !inStairs(*Q, e.x, e.z) && k < .84f) { static const uint32_t C[3] = {0x2f5853, 0x3f7a5a, 0x4f9a62}; const float h = .3f + R1 * .5f; for (int i = 0; i < 3; i++) { const float g = h * (.5f + R1 * .5f); bulk(.09f, g, .05f, e.x - .25f + i * .24f, 1.2f - g / 2, e.z - .47f, C[i]); } }
}
static void findLamps() {
  const Room& r = *Q; int gx[8], gz[8], n = 0; job.lampN = 0;
  for (int pass = 0; pass < 2; pass++) for (int i = 0; i < r.edgeN && n < 6; i++) {
    const Edge& e = r.edges[i]; if (!pass && e.n < 2) continue; bool bad = false; for (int j = 0; j < n; j++) if (hypot((double)gx[j] - e.x, (double)gz[j] - e.z) < 5) bad = true;
    for (int d = 0; d < 4; d++) if (r.mouth[d] && hypot((double)e.x - DIRS[d][0] * r.mouth[d], (double)e.z - DIRS[d][1] * r.mouth[d]) < 2) bad = true; if (bad) continue;
    gx[n] = e.x; gz[n++] = e.z; Lamp l = {(float)e.x, (float)e.z}; for (int d = 0; d < 4; d++) if (!v_(e.x + DIRS[d][0], e.z + DIRS[d][1])) { l.x += DIRS[d][0] * .24f; l.z += DIRS[d][1] * .24f; } job.lamps[job.lampN++] = l;
  }
}
static void shade(float w, float h, float d, float x, float y, float z, uint32_t c, float k) { bulk(w, h, d, x, y, z, hex(c) * (k * 1.05f)); }
static void stairs() {
  const Room& r = *Q; const float x = r.stairS * STAIR_X; const int dir = r.stairDir; const uint32_t hue = dir > 0 ? 0xffd98a : 0x5ff5e0, a = STONE[0], b = STONE[1], c = STONE[2];
  if (dir > 0) {
    for (int i = 0; i < 7; i++) { const float h = .21f * (i + 1); shade(1.66f, h, .42f, x, h / 2, -2.8f - i * .4f, i % 2 ? a : c, 1.25f + i * .07f); shade(1.68f, .035f, .06f, x, h + .01f, -2.61f - i * .4f, c, 1.9f); }
    for (int k = -1; k < 2; k += 2) { bulk(.2f, .62f, 1.3f, x + k * .94f, .31f, -3.2f, b); bulk(.2f, 1.2f, 1.5f, x + k * .94f, .6f, -4.6f, b); bulk(.3f, 2.9f, .34f, x + k * .92f, 1.45f, -5.5f, a); bulk(.36f, .16f, .4f, x + k * .92f, .7f, -2.62f, c); glow(.2f, .24f, .2f, x + k * .94f, .9f, -2.62f, hue); }
    glow(1.56f, 1.5f, .08f, x, 2.2f, -5.6f, hue); bulk(2.2f, .34f, .4f, x, 3.05f, -5.5f, c);
  } else {
    for (int i = 0; i < 6; i++) { const float y = -.24f * (i + 1); shade(1.66f, .12f, .44f, x, y, -2.86f - i * .42f, i % 2 ? a : c, 1.5f - i * .16f); shade(1.68f, .03f, .05f, x, y + .07f, -2.66f - i * .42f, c, 2.1f - i * .2f); }
    glow(1.7f, .06f, .5f, x, -1.6f, -5.15f, hue); for (int k = -1; k < 2; k += 2) { shade(.1f, 1.7f, 2.7f, x + k * .88f, -.86f, -4, b, .6f); bulk(.24f, .3f, 2.8f, x + k * .98f, .15f, -4, c); bulk(.32f, .62f, .32f, x + k * .98f, .31f, -2.62f, a); glow(.2f, .2f, .2f, x + k * .98f, .74f, -2.62f, hue); }
    shade(1.8f, 1.7f, .1f, x, -.86f, -5.35f, b, .5f); bulk(2.2f, .3f, .24f, x, .15f, -5.38f, c);
  }
}
static void ladder() {
  const float x = ladderAt(*Q) * STAIR_X; for (int k = -1; k < 2; k += 2) { bulk(.13f, 3.3f, .13f, x + k * .42f, 1.62f, -5.2f, 0x8a5a33); bulk(.2f, .2f, .2f, x + k * .8f, .1f, -4.9f, STONE[2]); } for (int i = 0; i < 8; i++) bulk(.84f, .09f, .12f, x, .3f + i * .4f, -5.16f, i % 2 ? 0xb07a48 : 0x9a6a3c); bulk(1.5f, .2f, .7f, x, 3.3f, -5.3f, 0x5b5470); glow(1.1f, .08f, .52f, x, 3.2f, -5.2f, 0xffd98a);
}
static void bigThing(const Big& g) {
  at_ = mAt(g.x + g.a * .12f, 0, g.z + g.b * .12f) * rotY(g.b ? 0 : g.a < 0 ? PI_ / 2 : -PI_ / 2); turned = true; const uint32_t A = STONE[0], B_ = STONE[1], C = STONE[2], D_ = STONE[3];
  if (!g.which) {                                             // a hooded guard, sword down, grown over
    bulk(1.7f, .26f, 1.05f, 0, .13f, 0, A); bulk(1.4f, .2f, .86f, 0, .34f, 0, B_); bulk(.86f, 1, .6f, 0, .92f, 0, C); bulk(.98f, .4f, .66f, 0, .62f, 0, B_); bulk(1.16f, .34f, .62f, 0, 1.5f, 0, D_); for (int s = -1; s < 2; s += 2) { bulk(.26f, .72f, .3f, s * .5f, 1.2f, .1f, C, -.3f, 0, s * .06f); bulk(.24f, .2f, .3f, s * .22f, 1, .34f, D_); glow(.08f, .07f, .03f, s * .09f, 1.92f, .31f, 0x7dffb0); }
    bulk(.56f, .56f, .54f, 0, 1.92f, .02f, C); bulk(.64f, .18f, .62f, 0, 2.22f, 0, D_); bulk(.36f, .34f, .06f, 0, 1.88f, .28f, 0x101a20); bulk(.14f, 1.1f, .07f, 0, .88f, .46f, 0x9aa3b8); bulk(.44f, .09f, .12f, 0, 1.24f, .46f, 0x8a7a4a); bulk(.66f, .06f, .4f, -.4f, 1.7f, .06f, MOSS, 0, .3f, .12f); bulk(.5f, .05f, .4f, .5f, .46f, .2f, MOSS, 0, .8f); for (int i = 0; i < 3; i++) bulk(.07f, .4f + .14f * i, .05f, .3f + i * .12f, 1.36f - .1f * i, .33f, MOSS);
  } else {                                                    // what is left of an arch
    Seeded R(g.seed); const uint32_t K[3] = {B_, C, D_}; for (int s = -1; s < 2; s += 2) { bulk(.5f, .2f, .62f, s * .66f, .1f, 0, A); for (int i = 0; i < (s < 0 ? 5 : 3); i++) bulk(.4f + .05f * (i % 2), .36f, .5f, s * .66f, .36f + i * .36f, 0, K[i % 3], 0, (R1 - .5f) * .2f); }
    bulk(.46f, .36f, .5f, -.5f, 2.16f, 0, C, 0, 0, -.4f); bulk(.44f, .34f, .5f, -.14f, 2.34f, 0, D_, 0, 0, -.16f); bulk(.4f, .32f, .48f, .12f, .2f, .34f, C, .4f, .7f, .2f); bulk(.3f, .24f, .32f, .5f, .13f, .5f, B_, .2f, 1.3f, 0); bulk(.9f, 1.6f, .08f, 0, .84f, -.3f, A);
    for (int i = 0; i < 5; i++) { const float h = .5f + R1 * .8f, y = 1.9f - R1 * .3f; bulk(.07f, h, .05f, -.6f + i * .24f, y, .05f, i % 2 ? MOSS : 0x3f7a5a); } bulk(.6f, .06f, .46f, -.5f, 2.38f, 0, MOSS, 0, .2f, -.3f); glow(.24f, .24f, .05f, 0, 1.1f, -.22f, 0x5ff5e0, 0, 0, PI_ / 4);
  }
  turned = false;
}
static void doors() {
  const Room& r = *Q;
  for (int d = 0; d < 4; d++) {
    if (r.doors[d] < 0) continue; const int dx = DIRS[d][0], dz = DIRS[d][1]; const float k = r.mouth[d] + .72f;
    if (D.rooms[(int)r.doors[d]].type == BOSS) {              // the way to the boss looks like trouble
      at_ = mAt(dx * k, 0, dz * k) * rotY(dx ? PI_ / 2 : 0); turned = true; const float h = d == NORTH ? 1.9f : 1.05f;
      for (int e = -1; e < 2; e += 2) { bulk(.52f, h, .52f, e * 1.68f, h / 2, 0, 0x3a1f2c); bulk(.64f, .16f, .64f, e * 1.68f, h, 0, 0x5c2a38); bulk(.64f, .18f, .64f, e * 1.68f, .09f, 0, 0x5c2a38); bulk(.16f, .5f, .16f, e * 1.98f, h + .22f, 0, 0xe8e2d2, 0, 0, -e * .55f); glow(.22f, .36f, .22f, e * 1.68f, h + .26f, 0, 0xff3b55, 0, .78f); glow(.12f, .24f, .24f, e * 1.68f, h + .22f, .02f, 0xffb35a); }
      if (d == NORTH) { bulk(3.3f, .34f, .4f, 0, h + .02f, 0, 0x3a1f2c); bulk(.5f, .38f, .4f, 0, h + .32f, .18f, 0xe8e2d2); bulk(.32f, .16f, .32f, 0, h + .08f, .2f, 0xe8e2d2); for (int e = -1; e < 2; e += 2) glow(.13f, .13f, .03f, e * .12f, h + .3f, .385f, 0xff3b55); }
      turned = false;
    } else for (int q = -1; q < 2; q += 2) { const float h = d == NORTH ? 1.5f : .85f; bulk(.3f, h, .3f, dz ? q * 1.6f : dx * k, h / 2, dz ? dz * k : q * 1.6f, 0x8d7bb8); }
  }
}
static void cracked() {                                       // the wall that can come down
  const Room& r = *Q; const int d = r.hideD; if (d < 0 || r.doors[d] >= 0) return; static const float H[4] = {1.25f, .78f, .5f, .78f}, T[4] = {0, -PI_ / 2, PI_, PI_ / 2}; const float h = H[d], w = r.mouth[d] + .74f, rows[4] = {0, .34f * h, .67f * h, h};
  Seeded R(77 + (uint32_t)(r.x * 41 + r.y * 67 + r.floor * 211 + 30011) % 2147483000u); for (int i = 0; i < 4; i++) R(); at_ = mAt(DIRS[d][0] * w, 0, DIRS[d][1] * w) * rotY(T[d]); turned = true; bulk(2.9f, h * .72f, .3f, 0, h * .36f, -.04f, hex(STONE[1]) * .42f);
  for (int y = 0; y < 3; y++) { const float t = rows[y + 1] - rows[y]; for (float x = -1.5f; x < 1.46f;) { float q = fminf(1.5f - x, .36f + R1 * .42f); if (1.5f - x - q < .2f) q = 1.5f - x; const float mid = x + q / 2, e = 1 - fminf(1, fabsf(mid) / 1.1f), tilt = e * (R1 - .5f) * .3f, push = e * (R1 * .05f - .02f);
    if (!(y == 2 && e > .55f && R() < .5)) { const float dd = .44f + R1 * .06f, xx = mid + e * (R1 - .5f) * .04f; const uint32_t c = STONE[(int)(R() * 4)]; const float rx = e * (R1 - .5f) * .16f, ry = e * (R1 - .5f) * .14f; bulk(q - .05f - e * .045f, t - .035f - e * .04f, dd, xx, rows[y] + t / 2 - e * .012f, push, c, rx, ry, tilt); } x += q; } }
  for (int i = 0; i < 9; i++) { const float s = .08f + R1 * .13f, x = (R1 - .5f) * 1.7f, z = .34f + R1 * .42f; const uint32_t c = STONE[(int)(R() * 4)]; const float a = R1, b = R1 * 3, e = R1; bulk(s, s * .7f, s, x, s * .3f, z, c, a, b, e); }
  float px = -.1f, py = h * .97f; for (int i = 1; i <= 7; i++) { const float x = (i % 2 ? .13f : -.1f) + (i - 3.5f) * .045f, y = h * .97f - i * h * .93f / 7, l = len2(x - px, y - py), a = atan2f(x - px, py - y), t = .03f + .05f * sinf(i / 7.f * PI_); bulk(t * 2, l + .03f, .02f, (x + px) / 2, (y + py) / 2, .29f, hex(0x0d0a14), 0, 0, a, true); bulk(t * .8f, l, .02f, (x + px) / 2, (y + py) / 2, .3f, hex(0xffe3a8), 0, 0, a, true); px = x; py = y; }
  turned = false;
}
#undef R1
// ---------- a little at a time ----------
static void start(int room, int slot) {
  const Room& r = D.rooms[room]; job.room = room; job.slot = slot; job.part = job.i = 0; job.R = Seeded(1 + (uint32_t)(r.x * 53 + r.y * 97 + r.floor * 311 + 90001) % 2147483000u); for (int i = 0; i < 4; i++) job.R(); job.paint = Dice(room * 7919 + 4711); holds[slot] = -1; slots[slot].n = 0; slots[slot].full = false; Q = &r; findLamps();
}
static bool step(int budget) {                                // true when the room is finished
  B = &slots[job.slot]; Q = &D.rooms[job.room]; const Room& r = *Q; const int from = B->n;
  while (B->n - from < budget) {
    const int i = job.i++;
    if (job.part == 0) { floorRow(i - SIDE); if (i == GRID - 1) { job.part++; job.i = 0; } }
    else if (job.part == 1) { wallRow(i / GRID, i % GRID - SIDE); if (i == GRID * 4 - 1) { job.part++; job.i = 0; } }
    else if (job.part == 2) { postsRow(i - 7); if (i == 14) { job.part++; job.i = 0; } }
    else if (job.part == 3) { if (i < r.edgeN) edge(r.edges[i]); else { job.part++; job.i = 0; } }
    else {
      if (i == 0) { doors(); cracked(); } else if (i == 1) { if (r.stairs) stairs(); if (ladderAt(r)) ladder(); } else if (i < 4) { if (i - 2 < r.bigN) bigThing(r.big[i - 2]); }
      else { for (int k = 0; k < job.lampN; k++) { bulk(.14f, .7f, .14f, job.lamps[k].x, .35f, job.lamps[k].z, 0x4a3428); glow(.3f, .3f, .3f, job.lamps[k].x, .85f, job.lamps[k].z, 0xffb347); } holds[job.slot] = job.room; B->fresh = true; job.room = -1; return true; }
    }
  }
  return false;
}
static bool wanted(int room) { if (room == cur || here().stairRoom == room) return true; for (int d = 0; d < 4; d++) if (here().doors[d] == room) return true; return false; }
static int freeSlot(bool must) {
  int best = -1; for (int i = 0; i < ROOM_SLOTS; i++) { if (job.room >= 0 && job.slot == i) continue; if (holds[i] >= 0 && (must ? holds[i] == cur : wanted(holds[i]))) continue; if (frame - drawnAt[i] <= 2) continue; if (best < 0 || holds[i] < 0 || drawnAt[i] < drawnAt[best]) best = i; if (holds[i] < 0) break; } return best;
}
int stageSlot(int room) { for (int i = 0; i < ROOM_SLOTS; i++) if (holds[i] == room && room >= 0) return i; return -1; }
void stageDrawn(int s) { drawnAt[s] = frame; }
void stageInit(Buf* s) { if (s) { slots = s; frame += 3; } job.room = -1; for (int i = 0; i < ROOM_SLOTS; i++) holds[i] = -1; }
void stageNeed(int room) {
  if (stageSlot(room) >= 0) return; if (job.room != room) { if (job.room >= 0) job.room = -1; const int s = freeSlot(true); if (s < 0) return; start(room, s); } while (!step(1 << 30)) {}
}
void stageAgain(int room) { const int old = stageSlot(room); if (job.room == room) job.room = -1; if (old >= 0) holds[old] = -1; stageNeed(room); }
void stageTick() {
  frame++; if (job.room >= 0 && !wanted(job.room)) job.room = -1;
  if (job.room < 0) { int next = -1; if (stageSlot(cur) < 0) next = cur; for (int d = 0; d < 4 && next < 0; d++) if (here().doors[d] >= 0 && stageSlot(here().doors[d]) < 0) next = here().doors[d]; if (next < 0 && here().stairs && stageSlot(here().stairRoom) < 0) next = here().stairRoom; if (next < 0) return; const int s = freeSlot(false); if (s < 0) return; start(next, s); }
  step(350);
}
// ---------- what moves, but belongs to the room ----------
static void gate(Buf& b, const M& m, float w, float h) {
  const Paint n = {0, {0, 0, 0}, 0, 1}, g = {0, {0, 0, 0}, 1, 1}; for (int i = 0; i < 7; i++) { const float x = (i / 6.f - .5f) * w * .92f; box(b, m, v3(.12f, h, .12f), v3(x, h / 2, 0), hex(0x4a5464), n); box(b, m, v3(.09f, .16f, .09f), v3(x, h + .06f, 0), hex(0x8d99b3), n); } box(b, m, v3(w, .1f, .17f), v3(0, .18f, 0), hex(0x353f4e), n); box(b, m, v3(w, .1f, .17f), v3(0, h * .72f, 0), hex(0x353f4e), n); box(b, m, v3(w * .94f, .045f, .19f), v3(0, h * .45f, 0), hex(0xff5d7a), g);
}
void drawMoving(Buf& b, Buf& c) {
  Room& r = here(); const Paint n = {0, {0, 0, 0}, 0, 1}, g = {0, {0, 0, 0}, 1, 1}; (void)c;
  if (gateK > 0) { const float y = -(1 - smooth(gateK)) * 1.15f; for (int d = 0; d < 4; d++) if (r.doors[d] >= 0) { const float k = r.mouth[d] + .72f; gate(b, mAt(DIRS[d][0] * k, y, DIRS[d][1] * k) * rotY(DIRS[d][0] ? PI_ / 2 : 0), 2.95f, d == NORTH ? .95f : .56f); } if (r.stairs) gate(b, mAt(r.stairS * STAIR_X, y, STAIR_Z + .05f), 1.7f, .56f); }
  if (r.stairs) { const int dir = r.stairDir; const Col hue = hex(dir > 0 ? 0xffd98a : 0x5ff5e0); const M m = mAt(r.stairS * STAIR_X, (dir > 0 ? 2.5f : 1.25f) + sinf(clock_ * 3) * .09f, dir > 0 ? -3.2f : -3.4f); static const float A[5][3] = {{.17f, .3f, -.24f}, {.62f, .11f, -.04f}, {.44f, .11f, .07f}, {.26f, .11f, .18f}, {.1f, .11f, .29f}}; for (int i = 0; i < 5; i++) box(b, m, v3(A[i][0], A[i][1], .12f), v3(0, dir * A[i][2], 0), hue, g); }
  for (int i = 0; i < r.crateN; i++) {
    Crate& q = r.crates[i]; if (!q.on) continue; const float k = q.wob > 0 ? q.wob / .3f : 0; const M m = mAt(q.x, 0, q.z) * rotZ(sinf(q.wob * 55) * .16f * k) * mScale(1 + k * .12f, 1 - k * .14f, 1 + k * .12f); const Col A = hex(0x8a664c), E = hex(0x54403a), I = hex(0x7a8698);
    box(b, m, v3(.74f, .7f, .74f), v3(0, .37f, 0), A, n, true); for (int s = -1; s < 2; s += 2) { box(b, m, v3(.84f, .12f, .84f), v3(0, s < 0 ? .07f : .68f, 0), E, n); for (int z = -1; z < 2; z += 2) { box(b, m, v3(.12f, .5f, .12f), v3(s * .36f, .375f, z * .36f), E, n); box(b, m, v3(.15f, .05f, .15f), v3(s * .355f, .755f, z * .355f), I, n); } } box(b, m, v3(.6f, .02f, .6f), v3(0, .745f, 0), A * 1.1f, n);
  }
  if (r.type == CHEST) {
    static const uint32_t G[4] = {0xc98a48, 0xa9c6e6, 0xffd45e, 0xff7ab8}; const Col hue = hex(G[r.grade & 3]), wood = r.grade == 0 ? hex(0x7a5436) : hue * .55f; const bool open = st[cur].opened; const M m = mAt(0, 0, 0);
    box(b, m, v3(1.9f, .08f, 1.5f), v3(0, .04f, 0), hex(STONE[2]) * 1.2f, n); box(b, m, v3(1.5f, .08f, 1.1f), v3(0, .12f, 0), hex(STONE[0]) * 1.3f, n); box(b, m, v3(.96f, .42f, .62f), v3(0, .37f, 0), wood, n, true); const M l = mAt(0, .58f, -.31f) * rotX(open ? -1.9f : 0); box(b, l, v3(1, .22f, .66f), v3(0, .11f, .32f), wood * 1.15f, n, true); for (int s = -1; s < 2; s += 2) { box(b, m, v3(.1f, .44f, .66f), v3(s * .36f, .37f, 0), hue, n); box(b, l, v3(.1f, .24f, .68f), v3(s * .36f, .12f, .32f), hue, n); }
    if (open) box(b, m, v3(.8f, .02f, .48f), v3(0, .585f, 0), hex(0xffe9a8), g); else box(b, m, v3(.16f, .18f, .06f), v3(0, .54f, .34f), hex(0xffe9a8), g);
  }
}
