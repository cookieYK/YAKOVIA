// The Stairwell from its number. Every dice roll happens in the web game's order (floorPlan, generate, shapeAll, carveRoom and buildRoom in
// index.html, hide in lib/smash.js, big in lib/deco.js, fill in lib/rooms.js), so the same number gives the same dungeon on every version.
// host/same.sh compares the two. This file must not be built with -ffast-math
#pragma once
#include <stdint.h>
enum { SIDE = 9, GRID = 19, CELLS = GRID * GRID, MAXROOMS = 28, NORTH = 0, EAST = 1, SOUTH = 2, WEST = 3 };
static const int DIRS[4][2] = {{0, -1}, {1, 0}, {0, 1}, {-1, 0}};
static const float STAIR_X = 3.95f, STAIR_Z = -2.6f, SPAN = 18;
enum Type { START, LANDING, BOSS, CHEST, PATH, SLIME, SLIME2, ZOMBIE, ZOMBIE2 };
enum Kind { JELLY, BIGJELLY, SHAMBLER, GOBLIN, BOMB, NEST, FELLA, KINDS };
enum Cell { ROCK, FLOOR, POOL, PILLAR, PASSAGE };
struct Spec { float hp, r, sp, top, cd0, cd1, mass, poise; bool human; };
extern const Spec SPEC[KINDS];
struct Spot { int8_t x, z; };
struct Edge { int8_t x, z, n; };
struct Solid { double x0, x1, z0, z1, h; };                              // double: some of these edges line up exactly
struct Big { float x, z; int8_t a, b, which; uint32_t seed; };           // a statue or a broken arch against a wall
struct Crate { float x, z, hp, wob; bool on; };
struct Born { uint8_t kind; bool champ; uint8_t name; float x, z, cd, ry, t, hp, r; int8_t side; };
struct Room {
  int x, y, floor, deep; uint8_t type, grade; int8_t doors[4];           // the room behind each side, or -1
  bool secret, stairs, found; int8_t stairTo, stairDir, stairS, stairRoom, hideD, hideRoom;
  uint8_t cells[CELLS]; int8_t mouth[4];
  Spot spots[225]; int spotN; Edge edges[225]; int edgeN;
  Solid solids[6]; int solidN; Big big[2]; int bigN; Crate crates[6]; int crateN;
  Born foes[8]; int foeN; char waves[2][8]; int waveN, planned; bool champ, nest;
};
struct Dungeon { uint32_t seed; int tier; Room rooms[MAXROOMS]; int n; };
inline int cellI(int x, int z) { return (x + SIDE) * GRID + z + SIDE; }
inline int cellOf(const Room& r, int x, int z) { return x < -SIDE || x > SIDE || z < -SIDE || z > SIDE ? 0 : r.cells[cellI(x, z)]; }
inline bool isFight(const Room& r) { return r.type >= SLIME; }
inline int ladderAt(const Room& r) { return r.type == START ? r.stairs ? -r.stairS : -1 : 0; }
inline bool inStairs(const Room& r, float x, float z) { return z < -.5f && ((r.stairs && x * r.stairS > 2) || x * ladderAt(r) > 2); }
struct Dice { uint32_t a; explicit Dice(uint32_t n = 0) : a(n) {} double operator()(); int n(int k) { return (int)((*this)() * k); } };
struct Seeded { uint32_t n; explicit Seeded(uint32_t s = 1) : n(s) {} double operator()() { n = (uint32_t)((uint64_t)n * 16807 % 2147483647); return n / 2147483647.; } };
void planDungeon(Dungeon& d, uint32_t seed, int tier = 1);             // tier: the difficulty, from 1
void openHidden(Dungeon& d, int room);                                  // the cracked wall came down
