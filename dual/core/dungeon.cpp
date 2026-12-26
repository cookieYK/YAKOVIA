#include "dungeon.h"
#include <math.h>
#include <string.h>
#ifdef __FAST_MATH__
#error "dungeon.cpp needs exact numbers: build it with -fno-fast-math"
#endif
const Spec SPEC[KINDS] = {{5, .36f, 1.35f, .7f, .8f, 1.2f, 1, 0, false}, {13, .62f, .95f, 1.05, 2, 1.4f, .5f, 6, false}, {13, .36f, 1.3f, 1.5f, .8f, .9f, 1, 0, true}, {9, .36f, 1.6f, 1.5f, 1.2f, 1.2f, 1, 0, true}, {5, .38f, 2.5f, .95f, .2f, .3f, 1, 0, false}, {20, .66f, 0, 1.35f, 2.6f, 1, 0, 99, false}, {190, .85f, .9f, 3.2f, 1.1f, 0, 0, 99, true}};
static const double CD0[KINDS] = {.8, 2, .8, 1.2, .2, 2.6, 0};
double Dice::operator()() { a += 0x6D2B79F5u; uint32_t t = (a ^ a >> 15) * (1 | a); t = (t + (t ^ t >> 7) * (61 | t)) ^ t; return (t ^ t >> 14) / 4294967296.; }
static Dice rnd;
static int rand_(int n) { return rnd.n(n); }
static int iabs(int v) { return v < 0 ? -v : v; }

// ---------- one floor: a branching map ----------
static int ways(const Room& r) { int n = 0; for (int i = 0; i < 4; i++) if (r.doors[i] >= 0) n++; return n; }
static int add(Room* l, int& n, int x, int y, int floor, int from) {
  Room& r = l[n]; memset(&r, 0, sizeof r); r.x = x; r.y = y; r.floor = floor; r.type = PATH; for (int i = 0; i < 4; i++) r.doors[i] = -1; r.hideD = r.hideRoom = r.stairRoom = -1; r.deep = from >= 0 ? l[from].deep + 1 : 0;
  if (from >= 0) for (int d = 0; d < 4; d++) if (l[from].x + DIRS[d][0] == x && l[from].y + DIRS[d][1] == y) { l[from].doors[d] = n; r.doors[(d + 2) % 4] = from; }
  return n++;
}
static bool taken(const Room* l, int n, int x, int y) { for (int i = 0; i < n; i++) if (l[i].x == x && l[i].y == y) return true; return false; }
// rooms are numbered within the floor here; generate() moves them along
static int floorPlan(Room* l, int level, int at, int low, int high, bool hasExit, int exitTo, bool boss, int chests) {
  for (;;) {
    int n = 0; const int size = low + rand_(high - low + 1); add(l, n, 0, 0, level, -1);
    for (int i = 0; n < size && i < 400; i++) {
      const int h = rnd() < .6 ? n - 1 : rand_(n); int f[4], k = 0;
      if (ways(l[h]) < 3) for (int d = 0; d < 4; d++) { const int x = l[h].x + DIRS[d][0], y = l[h].y + DIRS[d][1]; if (iabs(x) < 4 && iabs(y) < 4 && !taken(l, n, x, y)) f[k++] = d; }
      if (k) { const int d = f[rand_(k)]; add(l, n, l[h].x + DIRS[d][0], l[h].y + DIRS[d][1], level, h); }
    }
    int ends[MAXROOMS], e = 0; for (int i = 1; i < n; i++) if (ways(l[i]) == 1) { int j = e++; while (j > 0 && l[ends[j - 1]].deep < l[i].deep) { ends[j] = ends[j - 1]; j--; } ends[j] = i; }
    if (n < size || e < (hasExit ? 1 : 0) + chests + (boss ? 1 : 0) || l[ends[0]].deep < 4) continue;
    int first = 0; l[0].type = level ? LANDING : START; if (boss) l[ends[first++]].type = BOSS;
    int deepest = 0; for (int i = 0; i < n; i++) if (l[i].deep > deepest) deepest = l[i].deep;
    for (int i = 0; i < n; i++) if (l[i].type == PATH) {
      const double k = (double)l[i].deep / deepest + at * .22; bool byStart = false; for (int d = 0; d < 4; d++) if (l[i].doors[d] >= 0 && l[l[i].doors[d]].type == START) byStart = true;
      if (rnd() > .2 || (!byStart && l[i].deep < 2)) l[i].type = k < .34 ? SLIME : k < .62 ? SLIME2 : k < .88 ? ZOMBIE : ZOMBIE2;
    }
    if (hasExit) { Room& r = l[ends[first++]]; if (r.type == PATH) r.type = SLIME2; r.stairs = true; r.stairTo = exitTo; r.stairDir = exitTo > level ? 1 : -1; r.stairS = rand_(2) ? 1 : -1; }
    for (int i = 0; i < chests; i++) { const int j = first + rand_(e - first); l[ends[j]].type = CHEST; for (int q = j; q + 1 < e; q++) ends[q] = ends[q + 1]; e--; }
    for (int i = 0; i < n; i++) l[i].y += at * 40;
    return n;
  }
}
static void generate(Dungeon& d) {
  const int flip = rand_(2) ? 1 : -1; Room* l = d.rooms;
  const int a = floorPlan(l, 0, 0, 8, 10, true, flip, false, 1), b = floorPlan(l + a, flip, 1, 8, 10, false, 0, true, 1); d.n = a + b;
  for (int i = a; i < d.n; i++) for (int k = 0; k < 4; k++) if (l[i].doors[k] >= 0) l[i].doors[k] += a;
  for (int i = 0; i < a; i++) if (l[i].stairs) { l[i].stairRoom = a; Room& f = l[a]; f.stairs = true; f.stairTo = 0; f.stairDir = -l[i].stairDir; f.stairS = l[i].stairS; f.stairRoom = i; break; }
}
// ---------- the room nobody tells you about ----------
static void hide(Dungeon& d) {
  Dice R(d.seed ^ 0x5ec3e7u); int floors[2] = {d.rooms[0].floor, 0}, fn = 1; for (int i = 0; i < d.n && fn < 2; i++) if (d.rooms[i].floor != floors[0]) floors[fn++] = d.rooms[i].floor;
  for (int q = 0; q < fn; q++) {
    if (R() > .72) continue; const int f = floors[q]; static struct { int8_t r, d; int x, y; } all[MAXROOMS * 4]; int n = 0; static const int WAYS[4] = {0, 0, 1, 3};
    for (int i = 0; i < d.n; i++) { const Room& r = d.rooms[i]; if (r.floor != f || r.secret || r.type == BOSS || r.type == CHEST) continue;
      for (int k = 0; k < 4; k++) { const int w = WAYS[k], x = r.x + DIRS[w][0], y = r.y + DIRS[w][1]; bool used = r.doors[w] >= 0; for (int j = 0; j < d.n && !used; j++) if (d.rooms[j].floor == f && d.rooms[j].x == x && d.rooms[j].y == y) used = true; if (!used) { all[n].r = i; all[n].d = w; all[n].x = x; all[n].y = y; n++; } } }
    if (!n) continue; const int i = R.n(n), from = all[i].r, w = all[i].d; int m = d.n; add(d.rooms, m, all[i].x, all[i].y, f, -1);
    Room& s = d.rooms[d.n]; s.type = CHEST; s.secret = true; s.deep = d.rooms[from].deep + 1; s.doors[(w + 2) % 4] = from; d.rooms[from].hideD = w; d.rooms[from].hideRoom = d.n; d.n = m;
  }
}
// ---------- what each room looks like ----------
enum Shape { CAVE, HALL, ELL, CROSS, TEE, OCTAGON, TWIN, RING, PILLARS, RUIN, BEND, ARENA };
static const uint8_t BAG[12] = {CAVE, HALL, ELL, CROSS, TEE, OCTAGON, TWIN, RING, PILLARS, RUIN, CAVE, BEND};
struct Carver {
  Room& r; Dice R; int flip;
  Carver(Room& q, uint32_t s) : r(q), R(s), flip(0) {}
  int get(int x, int z) const { return cellOf(r, x, z); }
  void set(int x, int z, int v = 1) { if (iabs(x) < 8 && iabs(z) < 8) r.cells[cellI(x, z)] = v; }
  void box(int x0, int x1, int z0, int z1, int v = 1) { if (x0 > x1) { int t = x0; x0 = x1; x1 = t; } if (z0 > z1) { int t = z0; z0 = z1; z1 = t; } for (int x = x0; x <= x1; x++) for (int z = z0; z <= z1; z++) set(x, z, v); }
  void turn(int x0, int x1, int z0, int z1) { if (flip) box(z0, z1, x0, x1); else box(x0, x1, z0, z1); }
  int sg() { return R.n(2) ? 1 : -1; }
  void oct(int a, int b, int cut) { for (int x = -a; x <= a; x++) for (int z = -b; z <= b; z++) if (iabs(x) + iabs(z) <= a + b - cut) set(x, z); }
  void carve(int kind);
};
void Carver::carve(int kind) {
  memset(r.cells, 0, sizeof r.cells); int8_t post[32][3]; int posts = 0; flip = R.n(2);
#define POST(X, Z, V) { post[posts][0] = X; post[posts][1] = Z; post[posts++][2] = V; }
  if (kind == CAVE) { double w[3][2]; for (int i = 0; i < 3; i++) { w[i][0] = .55 + R() * .75; w[i][1] = R() * 6.28; } const double sx = .85 + R() * .3, sz = .85 + R() * .3;
    for (int x = -7; x <= 7; x++) for (int z = -7; z <= 7; z++) { const double a = atan2((double)z, (double)x); double t = 0; for (int i = 0; i < 3; i++) t += sin(a * (2 + i) + w[i][1]) * w[i][0]; if (hypot(x / sx, z / sz) < 5.9 + t) set(x, z); } }
  if (kind == HALL) { const int w = 2 + R.n(2), e = R.n(3); turn(-7, 7, -w, w); if (e) turn(e > 1 ? 4 : -7, e > 1 ? 7 : -4, -w - 2, w + 2); }
  if (kind == ELL || kind == BEND) { const int X = sg(), Z = sg(), w = 2; box(-w * X, 7 * X, -w, w); box(-w, w, -w * Z, 7 * Z); if (kind == BEND) box(2 * X, 7 * X, 2 * Z, 7 * Z); else if (R.n(2)) box(4 * X, 7 * X, -4, 4); else box(-4, 4, 4 * Z, 7 * Z); }
  if (kind == CROSS) { box(-7, 7, -2, 2); box(-2, 2, -7, 7); if (R.n(2)) oct(4, 4, 2); }
  if (kind == TEE) { const int s = sg(); turn(-7, 7, s * 2, s * 7); turn(-2, 2, -s * 7, s * 7); }
  if (kind == OCTAGON) { const int a = 5 + R.n(3), b = 5 + R.n(3), c = 3 + R.n(2); oct(a, b, c); }
  if (kind == TWIN) { const int s = sg(); turn(-7, 1, s * -7, s * 1); turn(-1, 7, s * -1, s * 7); }
  if (kind == RING) { oct(7, 7, 4); if (R.n(2)) { for (int x = -2; x <= 2; x++) for (int z = -2; z <= 2; z++) if (iabs(x) + iabs(z) < 4) POST(x, z, POOL) } else for (int x = -1; x < 2; x++) for (int z = -1; z < 2; z++) POST(x, z, PILLAR) }
  if (kind == PILLARS) { const int a = 6 + R.n(2), b = 5 + R.n(2); turn(-a, a, -b, b); const bool three = R.n(2); static const int A[3] = {-4, 0, 4}, B[2] = {-3, 3}; for (int i = 0; i < (three ? 3 : 2); i++) for (int z = -3; z <= 3; z += 6) { const int x = three ? A[i] : B[i]; if (flip) POST(z, x, PILLAR) else POST(x, z, PILLAR) } }
  if (kind == RUIN) { box(-6, 6, -6, 6); for (int i = 0; i < 5; i++) { const int s = sg(), x = s * (5 + R.n(3)), z = R.n(9) - 4, v = R.n(2), k = 1 + R.n(2); if (v) box(x - k, x + k, z - k, z + k, 0); else box(z - k, z + k, x - k, x + k, 0); } }
  if (kind == ARENA) { oct(7, 7, 3 + R.n(2)); if (R.n(2)) for (int x = -1; x <= 1; x += 2) for (int z = -1; z <= 1; z += 2) { const int k = R.n(2) ? 3 : 4; POST(x * 6, z * k, PILLAR) } }
#undef POST
  box(-1, 1, -1, 1); if (r.type == CHEST) oct(4, 4, 2);
  // the corner where stairs or a ladder stand: floor in front, rock behind
  const int side[2] = {r.stairs ? r.stairS : 0, ladderAt(r)}; for (int i = 0; i < 2; i++) if (side[i]) { const int s = side[i]; box(2 * s, 5 * s, -5, -1); box(0, 5 * s, -1, 1); box(2 * s, 7 * s, -7, -6, 0); }
  // nothing narrower than three squares, and nothing cut off
  { static uint8_t keep[CELLS]; memset(keep, 0, sizeof keep);
    for (int x = -7; x <= 7; x++) for (int z = -7; z <= 7; z++) { bool all = true; for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) if (!get(x + a, z + b)) all = false; if (all) for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) keep[cellI(x + a, z + b)] = 1; }
    memset(r.cells, 0, sizeof r.cells); static Spot todo[CELLS]; int n = 0; const Spot o = {0, 0}; todo[n++] = o; r.cells[cellI(0, 0)] = 1;
    while (n) { const Spot p = todo[--n]; for (int d = 0; d < 4; d++) { const int x = p.x + DIRS[d][0], z = p.z + DIRS[d][1]; if (iabs(x) < 8 && iabs(z) < 8 && keep[cellI(x, z)] && !get(x, z)) { set(x, z); const Spot q = {(int8_t)x, (int8_t)z}; todo[n++] = q; } } } }
  // a passage from each door to where the room begins
  for (int d = 0; d < 4; d++) {
    r.mouth[d] = 0; const int dx = DIRS[d][0], dz = DIRS[d][1]; const bool hid = r.hideD == d; if (r.doors[d] < 0 && !hid) continue;
#define AT(k, s) (dz ? (s) : dx * (k)), (dz ? dz * (k) : (s))
    int k = 7; for (; k > 1; k--) { bool any = false; for (int s = -2; s <= 2; s++) if (get(AT(k, s)) == 1) any = true; if (any) break; } r.mouth[d] = k;
    if (!hid) for (int j = k + 1; j <= SIDE; j++) for (int s = -1; s < 2; s++) r.cells[cellI(AT(j, s))] = PASSAGE;
    for (int j = k; j > 1; j--) { bool full = true; for (int s = -1; s < 2; s++) if (get(AT(j, s)) != 1) full = false; for (int s = -1; s < 2; s++) set(AT(j, s)); if (full) break; }
  }
  for (int i = 0; i < posts; i++) if (get(post[i][0], post[i][1]) == 1) set(post[i][0], post[i][1], post[i][2]);
  // where crates, enemies and lamps may stand
  r.spotN = r.edgeN = 0;
  for (int x = -7; x <= 7; x++) for (int z = -7; z <= 7; z++) {
    if (get(x, z) != 1 || inStairs(r, x, z)) continue; int solid = 0; for (int d = 0; d < 4; d++) if (!get(x + DIRS[d][0], z + DIRS[d][1])) solid++;
    if (solid) { const Edge e = {(int8_t)x, (int8_t)z, (int8_t)solid}; r.edges[r.edgeN++] = e; }
    bool far = true; for (int d = 0; d < 4; d++) if (r.mouth[d] && hypot((double)(x - DIRS[d][0] * (r.mouth[d] + 1)), (double)(z - DIRS[d][1] * (r.mouth[d] + 1))) <= 2.8) far = false;
    if (far && (!solid || R() < .4)) { const Spot s = {(int8_t)x, (int8_t)z}; r.spots[r.spotN++] = s; }
  }
}
static int roll(int floor, int tier) {                                            // what grade of chest
  const double l = (tier - 1) * .5 + floor * 1.6, w[4] = {40 / (1 + .3 * l), 34, 19 * (1 + .22 * l), 7 * (1 + .36 * l)}; double k = rand_(10000) / 10000. * (((w[0] + w[1]) + w[2]) + w[3]); for (int i = 0; i < 4; i++) if ((k -= w[i]) < 0) return i; return 0;
}
static void shapeAll(Dungeon& d) {
  uint8_t bag[12]; int n = 0;
  for (int i = 0; i < d.n; i++) {
    Room& r = d.rooms[i]; const bool corner = r.stairs || r.type == START, tight = r.type == CHEST; int k = ARENA;
    if (tight) { const int g = roll(r.floor, d.tier); r.grade = r.secret && g < 1 ? 1 : g; }
    if (r.type != BOSS) for (;;) {
      if (!n) { memcpy(bag, BAG, 12); n = 12; for (int q = n; q-- > 1;) { const int j = rand_(q + 1); const uint8_t t = bag[q]; bag[q] = bag[j]; bag[j] = t; } }
      int q = 0; for (; q < n; q++) { const int s = bag[q]; if (corner ? s == CAVE || s == OCTAGON || s == RUIN || s == TWIN : tight ? s == CAVE || s == OCTAGON || s == CROSS || s == RUIN : true) break; }
      if (q == n) { n = 0; continue; } k = bag[q]; for (n--; q < n; q++) bag[q] = bag[q + 1]; break;
    }
    Carver(r, (uint32_t)rand_(1 << 30)).carve(k);
  }
}
// ---------- what stands in each room ----------
static void solid(Room& r, double x0, double x1, double z0, double z1, double h) { const Solid s = {x0, x1, z0, z1, h}; r.solids[r.solidN++] = s; }
static void big(Room& r) {
  if (r.type == BOSS) return; Seeded R(7 + (uint32_t)(r.x * 71 + r.y * 131 + r.floor * 917 + 50021) % 2147483000u); R(); R(); R(); const int want = r.type == PATH ? 1 : 2; const bool left = R() < .5; int which = (int)(R() * 2);
  const int S[3][2] = {{0, -1}, {left ? -1 : 1, 0}, {left ? 1 : -1, 0}};
  struct { const Room& r; bool wall(int x, int z) const { return !cellOf(r, x, z); } bool ok(int x, int z) const { if (cellOf(r, x, z) != 1 || inStairs(r, x, z)) return false; for (int d = 0; d < 4; d++) if (r.mouth[d] && hypot((double)(x - DIRS[d][0] * r.mouth[d]), (double)(z - DIRS[d][1] * r.mouth[d])) <= 2.6) return false; return true; } } T = {r};
  for (int i = 0; i < 3; i++) {
    if (r.bigN >= want) break; const int a = S[i][0], b = S[i][1]; static float c[225][2]; int n = 0;
    for (int x = -7; x <= 7; x++) for (int z = -7; z <= 7; z++) { const int px = x + (b ? 1 : 0), pz = z + (a ? 1 : 0);
      if (!(T.ok(x, z) && T.ok(px, pz) && T.wall(x + a, z + b) && T.wall(px + a, pz + b) && T.ok(x - a, z - b) && T.ok(px - a, pz - b) && T.ok(x - 2 * a, z - 2 * b) && (!a || z < 4) && hypot((double)x, (double)z) > 3.4)) continue;
      bool free = true; for (int s = 0; s < r.solidN; s++) { const Solid& q = r.solids[s]; if (x + 1.4 > q.x0 && x - .9 < q.x1 && z + 1.4 > q.z0 && z - .9 < q.z1) free = false; } if (free) { c[n][0] = x + (b ? .5f : 0); c[n++][1] = z + (a ? .5f : 0); } }
    const int j = (int)(R() * n); if (!n) continue; bool near = false; for (int q = 0; q < r.bigN; q++) if (hypot(r.big[q].x - (double)c[j][0], r.big[q].z - (double)c[j][1]) < 4.5) near = true; if (near) continue;
    const Big g = {c[j][0], c[j][1], (int8_t)a, (int8_t)b, (int8_t)(which % 2), R.n}; r.big[r.bigN++] = g; if (which++ % 2) for (int q = 0; q < 18; q++) R();   // the arch rolls for its stones
    const double hw = b ? .9 : .5, hd = b ? .5 : .9, x = c[j][0] + a * .1, z = c[j][1] + b * .1; solid(r, x - hw, x + hw, z - hd, z + hd, 2);
    int m = 0; for (int q = 0; q < r.spotN; q++) if (fabs(r.spots[q].x - x) > hw + .75 || fabs(r.spots[q].z - z) > hd + .75) r.spots[m++] = r.spots[q]; r.spotN = m;
  }
}
static const char* const SQUADS[4][4][2] = {{{"sss", 0}, {"sso", 0}, {"ss", "sss"}, {"so", "sss"}}, {{"ssb", 0}, {"bao", 0}, {"ssa", "bo"}, {"sb", "ssa"}}, {{"zza", 0}, {"zbo", 0}, {"za", "zs"}, {"zs", "oo"}}, {{"zzab", 0}, {"zzoa", 0}, {"zza", "zb"}, {"bo", "zza"}}};
static int kindOf(char c) { return c == 's' ? JELLY : c == 'b' ? BIGJELLY : c == 'z' ? SHAMBLER : c == 'a' ? GOBLIN : c == 'o' ? BOMB : NEST; }
static void people(Room& r, Dice& luck, int tier) {
  for (const char* c = r.waves[0]; *c; c++) {
    Born f; memset(&f, 0, sizeof f); f.kind = kindOf(*c); f.cd = .5 + luck() * CD0[f.kind] * 1.2; f.side = luck() < .5 ? -1 : 1; f.hp = floor(SPEC[f.kind].hp * (1 + .25 * (tier - 1)) + .5); f.r = SPEC[f.kind].r; int x, z, tries = 0; bool again;
    do { x = z = 1; const int i = luck.n(r.spotN); if (r.spotN) { x = r.spots[i].x; z = r.spots[i].z; } again = false; if (tries++ < 60) {
      if (tries < 30) for (int j = 0; j < r.foeN; j++) if (hypot((double)r.foes[j].x - x, (double)r.foes[j].z - z) < 2) again = true;
      if (inStairs(r, x, z)) again = true; for (int j = 0; j < r.crateN; j++) if (r.crates[j].x == x && r.crates[j].z == z) again = true; for (int j = 0; j < r.foeN; j++) if (r.foes[j].x == x && r.foes[j].z == z) again = true; } } while (again);
    f.x = x; f.z = z; f.ry = luck() * 6.3; f.t = luck() * 3; r.foes[r.foeN++] = f;
  }
}
static void fill(Dungeon& d, int i, Dice& luck) {
  Room& r = d.rooms[i]; if (!isFight(r)) return; int l[MAXROOMS], n = 0;
  for (int q = 0; q < d.n; q++) if (d.rooms[q].floor == r.floor && isFight(d.rooms[q])) { int j = n++; while (j > 0 && d.rooms[l[j - 1]].deep < d.rooms[q].deep) { l[j] = l[j - 1]; j--; } l[j] = q; }
  r.champ = n > 2 && l[0] == i; r.nest = !r.champ && n > 3 && l[n >> 1] == i; r.waveN = 1;
  if (r.champ) { r.waves[0][0] = "zbo"[luck.n(2)]; strcpy(r.waves[0] + 1, luck.n(2) ? "sa" : "ss"); }
  else if (r.nest) { static const char* const N[3] = {"sz", "sa", "sso"}; r.waves[0][0] = 'n'; strcpy(r.waves[0] + 1, N[luck.n(3)]); }
  else { const char* const* q = SQUADS[r.type - SLIME][luck.n(4)]; strcpy(r.waves[0], q[0]); if (q[1]) { strcpy(r.waves[1], q[1]); r.waveN = 2; } }
  { const int more = (d.tier - 1) / 2; for (int k = 0; k < (more < 3 ? more : 3); k++) { char* w = r.waves[k % r.waveN]; const int e = strlen(w); w[e] = "zao"[k % 3]; w[e + 1] = 0; } }   // harder runs have more in each room
  r.planned = strlen(r.waves[0]) + strlen(r.waves[1]); people(r, luck, d.tier);
  if (r.champ) { Born& f = r.foes[0]; f.champ = true; f.name = luck.n(4); f.hp = floor(f.hp * 2.6 + .5); f.r *= 1.2f; }
}
static void furnish(Dungeon& d, int i) {
  Room& r = d.rooms[i]; Dice luck(d.seed + 7919u * (i + 1));
  if (r.stairs) solid(r, r.stairS * 3.95 - 1.05, r.stairS * 3.95 + 1.05, -5.7, -2.6, 99); if (ladderAt(r)) solid(r, ladderAt(r) * 3.95 - .55, ladderAt(r) * 3.95 + .55, -5.7, -5.05, 99);
  big(r); const int n = r.type == PATH ? 3 + luck.n(3) : r.type <= CHEST ? 0 : 1 + luck.n(2);
  for (int t = 0; r.crateN < n && t < 200; t++) { int x = 0, z = 0; const int k = luck.n(r.spotN); if (r.spotN) { x = r.spots[k].x; z = r.spots[k].z; } bool bad = inStairs(r, x, z) || (iabs(x) < 2 && iabs(z) < 2) || !x || !z; for (int j = 0; j < r.crateN; j++) if (r.crates[j].x == x && r.crates[j].z == z) bad = true; if (bad) continue; const Crate c = {(float)x, (float)z, 2, 0, true}; r.crates[r.crateN++] = c; }
  fill(d, i, luck);
}
void planDungeon(Dungeon& d, uint32_t seed, int tier) { memset(&d, 0, sizeof d); d.seed = seed; d.tier = tier; rnd = Dice(seed); generate(d); hide(d); shapeAll(d); for (int i = 0; i < d.n; i++) furnish(d, i); }
void openHidden(Dungeon& d, int i) {
  Room& r = d.rooms[i]; const int w = r.hideD; if (w < 0 || r.doors[w] >= 0) return; r.doors[w] = r.hideRoom; d.rooms[(int)r.hideRoom].found = true; const int dx = DIRS[w][0], dz = DIRS[w][1]; for (int k = r.mouth[w] + 1; k <= SIDE; k++) for (int s = -1; s < 2; s++) r.cells[cellI(AT(k, s))] = PASSAGE;
}
