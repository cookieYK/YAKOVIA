// What the parts of the game share. Numbers (speeds, swings, damage, timings) are the web game's, from index.html and lib/
#pragma once
#include "draw.h"
#include "dungeon.h"
#include "kit.h"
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
enum { MAXFOES = 14 };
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
enum Over { PLAYING, FELL, WON }; extern int over; extern float overT, winT, bossIntro;   // over: the results are showing. winT: dancing before they do
inline bool inRun() { return !over && winT <= 0; }
void hitCrate(int i, float dmg); void hitWall(float x, float z, float r, float dmg);
enum Sound { S_LEVEL, S_RARE, S_NO, S_EQUIP, S_DRINK, S_ICE, S_BOOM, S_ORB, S_CASTBIG, S_BOW, S_XBOW, S_CAST, S_SWING, S_SWINGBIG, S_CRUMBLE, S_ROAR, S_HIT, S_HURT, S_COIN, S_PICK, S_JUMP, S_ROLL, S_CHEST, S_CLEAR, S_TAP, S_WIN, S_FELL, S_GATE, S_FOE, S_SPLAT, SOUNDS };
void sfx(int what);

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
enum Move { FORE, BACK_, SLAM, DASH, JAB, CROSS, UPPER, QUICK, TWIN, RAIN, BOLT, BURST, BLAST, ORB, ORBS, METEOR, MOVES_N };
float moveDur(int m); float moveAt(int m);
struct Hero {
  float x, y, z, vx, vy, vz, ry, faceX, faceZ, aim, hold, t, step, sp, inv, roll, rollCd, wantRoll, wantJump, want, cd, swing, dur, hitT, after, chainT, ready, hurtT, down, mired, safe, floor; int move, chain, hp, max; bool air, hit;
  float cds[10], volleyAt, spin, potT, swift, might, tx, tz; bool rapid, power, triple, boots;   // spells recharging, a shot in the air, potions, and what this run's chests gave
};
extern Hero P; extern int lockI, combo, kills; extern float yaw;
void heroReset();
void heroArm();                                               // what you hold or wear changed
void heroTick(float dt, const Input& in);
void heroHurt(float kx, float kz);
void drawHero(Buf& b);
void drawBlade(Buf& c);
inline bool nearMe(float x, float z, float r) { return len2(P.x - x, P.z - z) < r; }
inline float hover() { return P.y - P.floor; }
struct Climb { bool on, over; float t, x, z; }; extern Climb climb;
int nearest();

// ---------- foes.cpp ----------
enum Does { NOTHING, FLINCH, POUNCE, LOB, SWIPE, SHOT, SWELL, BIRTH, CALL, STOMP, ROCKS_, LEAP, CHARGE, ROAR };
struct Foe {
  bool on, champ, again, called, direct; uint8_t kind, act, name; int n, look; float x, y, z, x0, z0, ry, hp, max, r, t, cd, flash, sp, kx, kz, born, bornIn, dead, side, turnT, grace, hurtFor, chill, frozen, lit, stun, steady; uint8_t last;
  float at, face, ax, az, vx, vz;                             // what it is busy with: how long, which way, and the spot it is aimed at
};
extern Foe foes[MAXFOES];
void foesEnter();                                             // whoever lives in this room
void foesClear();
void foesTick(float dt);
bool foesMore(float dt);                                      // the next wave. true while there is one
int alive();
Foe* foeAdd(int kind, float x, float z, float born);
void strike(Foe& f, float dmg, float kx, float kz, bool big, int style = -1);   // style: yours, and it trains you. -1: not you
void drawFoes(Buf& b, Buf& c);
const char* champName(const Foe& f);

// ---------- boss.cpp ----------
void bossClear(); void bossTick(Foe& f, float dt); void bossAfter(float dt); void bossWon(); void stagger(Foe& f, float secs, const char* s);
void drawFella(Buf& b, Buf& c, const Foe& f, float scale); void drawBossFx(Buf& c);

// ---------- shots.cpp: what you shoot, and spells ----------
void shotsClear(); void shotsTick(float dt); void drawShots(Buf& b, Buf& c);
void fire(int step, float aim, float power, float tx, float tz); bool castSpell(); bool flying();
void cutShots(float x, float z, float r, float a, float arc);
void foeShot(float x, float z, float dx, float dz); void rockThrow(float x0, float z0, float x, float z, float secs);

// ---------- fx.cpp: sparks, numbers, warnings on the floor, and what enemies throw ----------
void fxClear();
void fxTick(float dt, float real);
void bit(float x, float y, float z, float v, uint32_t c, float s = .1f, float up = 2);
void num(float x, float y, float z, const char* s, uint32_t c, int k);
void wave(float x, float z, float r, uint32_t c, float dur = .35f);
void marker(int owner, float x, float z, float r, float dur);
void wedge(int owner, float x, float z, float a, float r, float half, float dur);
void unmark(int owner);
void markerFor(float x, float z, float r, float dur, uint32_t c);   // where something of yours will land
void lobGoo(float x0, float z0, float x, float z, float secs);
void shootArrow(float x, float z, float dx, float dz);
void cutArrows(float x, float z, float r, float a, float arc);
void drop(int item, float x, float z, int n = 1);
void toss(int item, int n, float x0, float z0, float x, float z, float wait);   // flies out of a chest
void gather();                                                // everything on the floor comes with you
bool lying(int item);
void drawFx(Buf& b, Buf& c);
void drawNums(Buf& t, const Camera& cam, int k);

// ---------- hud.cpp ----------
bool project(const Camera& c, V3 p, float& x, float& y);
void centred(Buf& b, float cx, float y, const char* s, int k, uint32_t c, float a = 1);
enum Tap { T_NONE, T_NEW, T_NEXT, T_SPELL }; int hudTap(int x, int y);   // T_NEW: a run at `pick`. T_NEXT: the same, one harder
extern int pick;                                              // the difficulty chosen
void hudReset();
void drawTop(Buf& t, const Camera& cam);
void drawBottom(Buf& b, const Perf& pf, int verts);
extern float msgT, fadeK; extern char msg[48];
