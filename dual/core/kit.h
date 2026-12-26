// What you own: things, gear, levels, and the save. Names, prices and numbers are the web game's
#pragma once
#include "draw.h"
#include <string.h>
#include <stdio.h>
enum Style { MELEE, RANGE, MAGIC, STYLES };
enum Skill { SK_MELEE, SK_RANGE, SK_MAGIC, SK_WOOD, SK_MINE, SK_FISH, SK_CRAFT, SKILLS };
// These numbers are in people's saves: add new ones at the end of each group, never move one
enum Item {
  NONE, COIN, GEL, CLOTH, IRON, CORE, POTION, GREATER, SWIFT, MIGHT, WOOD, ROCKS, AMBER, CRYSTAL, BAR, REDBERRY, FROSTMINT, EMBERROOT, MOONPETAL, S_REDBERRY, S_FROSTMINT, S_EMBERROOT, S_MOONPETAL, MINNOW, PERCH, KOI, EEL, PIKE, MOONFIN, RAINEEL, SOULDUST,
  HEART = 58, RAPID, POWER, TRIPLE, BOOTS_, MAXHP,             // only ever lie on the ground
  SWORD = 64, BOW, CROSSBOW, STAFF, SWORD2, BOW2, CROSSBOW2, STAFF2, SWORD3, BOW3,
  GEAR0 = 80,                                                  // + set * 4 + slot
  CAPE_MIRE = 112, CAPE_KEEP, CAPE_PEAK, ITEMS = 128
};
enum Slot { HAT, CHEST_, PANTS, BOOTS, CAPE, WEAPON, WORN };
enum Set { BRONZE, LEATHER, WIZARD, IRONSET, CRYSTALSET, ASH, SANTA, SETS };
enum Base { FISTS, SWORDS, BOWS, CROSSBOWS, STAVES, BASES };
enum { PACK = 20, STACK = 99, CAP = 40, MAXTIER = 99, MAXRANK = 10 };

struct Save {                                                 // grows only at the end; an older, shorter one loads with the rest empty
  uint32_t magic, size, sum;
  uint32_t bank[64], xp[8], stat[16]; uint16_t pack[64];
  uint8_t owned[ITEMS], bag[ITEMS];                           // gear: yours at all, and with you
  uint8_t up[16], worn[8], bar[4], tier[8]; char name[16];
  uint8_t music, sound, spare[2];                             // how quiet: 0 full, 3 off
};
extern Save me; extern bool saveSoon;
struct Haul { uint32_t mat[8], xp[SKILLS]; uint8_t found[24]; int foundN; };   // what this run has brought so far
extern Haul haul;
void kitNew(); bool kitLoad(const void* p, int n); void kitSeal();

inline bool isWeapon(int i) { return i >= SWORD && i <= BOW3; }
inline bool isGear(int i) { return i >= SWORD; }
inline int gearId(int set, int slot) { return GEAR0 + set * 4 + slot; }
inline int setOf(int i) { return (i - GEAR0) / 4; }
inline bool isMetal(int i) { if (isWeapon(i)) return i == SWORD || i == SWORD2; const int s = setOf(i); return i >= GEAR0 && i < CAPE_MIRE && (s == BRONZE || s == IRONSET || s == CRYSTALSET); }
int slotOf(int i); int tierOf(int i); int styleOf(int i);     // -1: any
int baseOf(int i);
inline int weapon() { return me.worn[WEAPON]; }
const char* nameOf(int i); void about(int i, char* out, int n); uint32_t hueOf(int i); extern const char* const SKILL[SKILLS]; extern const uint32_t TINT[SKILLS];
int need(int level); int levelOf(uint32_t xp); float toNext(uint32_t xp); int totalLevel();
void gainXp(int skill, float amount);
extern float xpShown; extern int xpSkill, xpSum;              // the bar that shows for a moment
int levelFor(int i); bool canWear(int i); bool betterThanWorn(int i);
int heartsMax(); float paceOf(); float gearDamage(int style); int armorPieces(); float boost(int style);   // boost: levels and gear together
int packList(int* id, int* n);                                // what is in the bag, place by place. Up to PACK of them
bool room(int i); void put(int i, int n = 1); void keepGear(int i);
void wear(int i); void unwear(int slot);
bool useItem(int i);                                          // drink it, eat it or put it on
int findWeapon(bool first); int findGear();                   // something you do not have yet, or NONE
inline float tierLoot(int t) { return 1 + .25f * (t - 1); } inline float tierOdds(int t) { return fminf(3, 1 + .2f * (t - 1)); } inline float tierHp(int t, bool boss) { return 1 + (boss ? .2f : .25f) * (t - 1); } inline float tierSpeed(int t) { return fminf(1.35f, 1 + .03f * (t - 1)); } inline int tierHurt(int t) { return t >= 10 ? 2 : t >= 5 ? 1 : 0; }
struct Spell { const char* name; float cd; uint32_t hue; const char* desc; }; extern const Spell SPELLS[10];
inline const Spell* spellOf(int w) { return isWeapon(w) ? &SPELLS[w - SWORD] : 0; }
inline int rankOf(int w) { return isWeapon(w) ? me.up[w - SWORD] : 0; } inline int spellRank(int w) { return 1 + rankOf(w) / 3; }

void icon(Buf& b, float x, float y, int i, float px);         // 12 by 12 little squares
void iconSolid(Buf& b, float x, float y, float z, float turn, int i, float px);   // the same, standing in the world, turned a little from the camera
void drawWeapon(Buf& b, const M& w, int i, const Paint& n, float pull = 0, bool nocked = false);
