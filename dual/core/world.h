// What the parts of the game share. Numbers (speeds, swings, damage, timings) are the web game's, from index.html and lib/
#pragma once
#include "draw.h"
#include "dungeon.h"
#include <stdio.h>
#include <string.h>

// ---------- small things ----------
float chance();                                               // 0 to 1, for what does not have to match other players
float chance(float a, float b);
inline float smooth(float k) { k = k01(k); return k * k * (3 - 2 * k); }
inline float arch(float k) { return sinf(k01(k) * PI_); }
inline float lerp(float a, float b, float k) { return a + (b - a) * k01(k); }
inline float len2(float x, float z) { return sqrtf(x * x + z * z); }
float ez(char e, float t);                                    // easing: o out, x sharper, l straight, s smooth
extern Screens scr; extern float clock_, shake, stop_;

// ---------- the dungeon ----------
enum { MAXFOES = 14, HEARTS = 5 };
struct RoomState { bool seen, live, done, opened; float light, waveT; int last, kids, crack; };   // crack: blows the hidden wall has taken
extern Dungeon D; extern RoomState st[MAXROOMS]; extern int cur;
extern const uint32_t STONE[4], MOSS;
inline Room& here() { return D.rooms[cur]; }
inline int cellAt(const Room& r, float x, float z) { return cellOf(r, (int)floorf(x + .5f), (int)floorf(z + .5f)); }
bool fits(float x, float z, float r, bool out);               // out: may it stand in a passage
bool blocked(float x, float z, float r, float y = 0, float e = .08f);
float floorAt(float x, float z, float y, float e);
bool openAir(float x, float z);
bool sees(float x, float z, float tx, float tz);
bool inWay(float x, float z, float r);
void tuck(float& x, float& z, float r);                       // the nearest spot where it fits
void walkFoe(float& x, float& z, float dx, float dz, float r);
void say(const char* s, float t = 2.4f);
struct Obstacle { float x0, x1, z0, z1, h; }; int obstacles(Obstacle* o);

// ---------- stage.cpp: what never moves ----------
struct Lamp { float x, z; };
void stageInit(Buf* slots);
void stageTick();                                             // build a little more of what is next
void stageNeed(int room);                                     // has to be ready now
void stageAgain(int room);                                    // it changed shape
int stageSlot(int room);                                      // -1 while it is not ready
void stageDrawn(int slot);
void drawMoving(Buf& b, Buf& c);                              // gates, crates, the arrow over the stairs, the chest's lid
extern float gateK;

// ---------- hero.cpp ----------
enum Move { FORE, BACK_, SLAM, DASH };
struct Hero {
  float x, y, z, vx, vy, vz, ry, faceX, faceZ, aim, hold, t, step, sp, inv, roll, rollCd, wantRoll, wantJump, want, cd, swing, dur, hitT, after, chainT, ready, hurtT, down, mired, safe, floor; int move, chain, hp; bool air, hit;
};
extern Hero P; extern int lockI, combo, coins, kills; extern float yaw;
void heroReset();
void heroTick(float dt, const Input& in);
void heroHurt(float kx, float kz);
void drawHero(Buf& b);
void drawBlade(Buf& c);
inline bool nearMe(float x, float z, float r) { return len2(P.x - x, P.z - z) < r; }
inline float hover() { return P.y - P.floor; }
struct Climb { bool on, over; float t, x, z; }; extern Climb climb;
int nearest();

// ---------- foes.cpp ----------
enum Does { NOTHING, FLINCH, POUNCE, LOB, SWIPE, SHOT, SWELL, BIRTH, CALL };
struct Foe {
  bool on, champ, again, called, direct; uint8_t kind, act, name; int n, look; float x, y, z, x0, z0, ry, hp, max, r, t, cd, flash, sp, kx, kz, born, bornIn, dead, side, turnT, grace, hurtFor;
  float at, face, ax, az, vx, vz;                             // what it is busy with: how long, which way, and the spot it is aimed at
};
extern Foe foes[MAXFOES];
void foesEnter();                                             // whoever lives in this room
void foesClear();
void foesTick(float dt);
bool foesMore(float dt);                                      // the next wave. true while there is one
int alive();
Foe* foeAdd(int kind, float x, float z, float born);
void strike(Foe& f, float dmg, float kx, float kz, bool big);
void drawFoes(Buf& b, Buf& c);
const char* champName(const Foe& f);

// ---------- fx.cpp: sparks, numbers, warnings on the floor, and what enemies throw ----------
void fxClear();
void fxTick(float dt, float real);
void bit(float x, float y, float z, float v, uint32_t c, float s = .1f, float up = 2);
void num(float x, float y, float z, const char* s, uint32_t c, int k);
void wave(float x, float z, float r, uint32_t c, float dur = .35f);
void marker(int owner, float x, float z, float r, float dur);
void wedge(int owner, float x, float z, float a, float r, float half, float dur);
void unmark(int owner);
void lobGoo(float x0, float z0, float x, float z, float secs);
void shootArrow(float x, float z, float dx, float dz);
void drop(int what, float x, float z);                        // 0 a coin, 1 a heart
void drawFx(Buf& b, Buf& c);
void drawNums(Buf& t, const Camera& cam, int k);

// ---------- hud.cpp ----------
bool project(const Camera& c, V3 p, float& x, float& y);
void centred(Buf& b, float cx, float y, const char* s, int k, uint32_t c, float a = 1);
int hudTap(int x, int y);                                     // which button, or -1
void drawTop(Buf& t, const Camera& cam);
void drawBottom(Buf& b, const Perf& pf, int verts);
extern float msgT, fadeK; extern char msg[48];
