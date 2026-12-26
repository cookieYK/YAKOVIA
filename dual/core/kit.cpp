#include "world.h"
Save me; bool saveSoon; Haul haul; float xpShown; int xpSkill, xpSum;
const char* const SKILL[SKILLS] = {"Strength", "Range", "Magic", "Woodcutting", "Mining", "Fishing", "Crafting"};
const uint32_t TINT[SKILLS] = {0xff6a4d, 0x8dff7a, 0x8aa0ff, 0xf0b068, 0x9fc8f0, 0x5fd8ff, 0xffc857};
static const uint32_t MAGIC_ = 0x31564b59;                     // "YKV1"
static uint32_t sumOf(const uint8_t* p, uint32_t n) { uint32_t h = 2166136261u; for (uint32_t i = 12; i < n; i++) h = (h ^ p[i]) * 16777619u; return h; }
void kitNew() { memset(&me, 0, sizeof me); me.pack[POTION] = 3; me.bar[0] = POTION; snprintf(me.name, sizeof me.name, "Adventurer"); }
void kitSeal() { me.magic = MAGIC_; me.size = sizeof me; me.sum = sumOf((const uint8_t*)&me, sizeof me); }
bool coreSaveOk(const void* p, int n) { uint32_t h[3]; if (!p || n < 12) return false; memcpy(h, p, 12); return h[0] == MAGIC_ && h[1] == (uint32_t)n && n <= (int)sizeof me && h[2] == sumOf((const uint8_t*)p, n); }
bool kitLoad(const void* p, int n) {
  if (!coreSaveOk(p, n)) return false; memset(&me, 0, sizeof me); memcpy(&me, p, n); me.name[15] = 0;
  for (int s = 0; s < WORN; s++) if (me.worn[s] && (me.worn[s] >= ITEMS || slotOf(me.worn[s]) != s)) me.worn[s] = NONE; for (int i = 0; i < 4; i++) if (me.bar[i] >= ITEMS) me.bar[i] = NONE; for (int i = 0; i < 16; i++) if (me.up[i] > MAXRANK) me.up[i] = MAXRANK; for (int i = 0; i < SKILLS; i++) if (me.xp[i] > (uint32_t)need(CAP)) me.xp[i] = need(CAP); return true;
}
// ---------- what things are ----------
static const char* const ARMS[10] = {"Sword", "Bow", "Crossbow", "Staff", "Iron sword", "War bow", "Siege crossbow", "Crystal staff", "Warden's Edge", "The Howler"};
static const char* const THINGS[SOULDUST + 1] = {"", "Coins", "Slime gel", "Cloth", "Iron ore", "Boss core", "Health potion", "Greater potion", "Swift potion", "Might potion", "Wood", "Stone", "Amber", "Crystal", "Iron bar", "Redberry", "Frostmint", "Emberroot", "Moonpetal", "Redberry seeds", "Frostmint seeds", "Emberroot seeds", "Moonpetal seeds", "Minnow", "Perch", "Koi", "Eel", "Pike", "Moonfin", "Rain eel", "Soul dust"};
static const uint32_t HUES[SOULDUST + 1] = {0xffffff, 0xffc857, 0x6fdc6a, 0xd8bd8c, 0xaab8d6, 0xff9a3c, 0xff5d7a, 0xff5dd0, 0x5fd8ff, 0xff9a3c, 0xc08a55, 0x9a94bc, 0xffa63c, 0xc77dff, 0xc6d0e2, 0xff4f6d, 0x8fe8ff, 0xff9a3c, 0xd8b0ff, 0xff4f6d, 0x8fe8ff, 0xff9a3c, 0xd8b0ff, 0x9fd8e8, 0x7fc06a, 0xff8a4a, 0x6a5ac0, 0x4f9a86, 0xbfd4ff, 0x3f8ae0, 0xb78bff};
static const struct { const char* name; int style, tier; uint32_t hue; } SET_[SETS] = {{"Bronze", MELEE, 1, 0xc98a48}, {"Leather", RANGE, 1, 0xa9764a}, {"Wizard", MAGIC, 1, 0x8d6cf0}, {"Iron", MELEE, 2, 0xaab8d6}, {"Crystal", MELEE, 3, 0x8fe4f4}, {"Ashen", MAGIC, 2, 0xe4e0e8}, {"Santa", -1, 1, 0xd8323f}};
static const struct { const char* name; int hearts; float dmg; uint32_t hue; } CAPE_[3] = {{"Lilypad Cape", 1, 0, 0x7fd66a}, {"Scowl's Mantle", 1, .05f, 0xa06be0}, {"Frostfire Wings", 2, .1f, 0x8fdcff}};
static const uint8_t WSTYLE[10] = {MELEE, RANGE, RANGE, MAGIC, MELEE, RANGE, RANGE, MAGIC, MELEE, RANGE}, WBASE[10] = {SWORDS, BOWS, CROSSBOWS, STAVES, SWORDS, BOWS, CROSSBOWS, STAVES, SWORDS, BOWS}, WTIER[10] = {1, 1, 1, 1, 2, 2, 2, 2, 3, 3};
const Spell SPELLS[10] = {{"Whirlwind", 8, 0xffc857, "Spin and cut everything around you."}, {"Piercing shot", 7, 0x8dff7a, "One huge arrow that goes through every enemy."}, {"Scattershot", 7, 0xffc857, "Fire a fan of bolts all at once."}, {"Arcane nova", 8, 0xb78bff, "Orbs burst out in every direction."}, {"Iron wave", 8, 0xbfd8ff, "Throw a blade of light that cuts through everything."}, {"Blizzard", 10, 0x8fe8ff, "An arrow that bursts into ice and freezes enemies."}, {"Powder bolt", 10, 0xff8a3c, "A heavy bolt that explodes, then explodes again."}, {"Crystal storm", 10, 0x5ff5e0, "Crystals gather around you, then hunt enemies."}, {"Grave line", 10, 0xc77dff, "Split the floor: dark spikes burst up in a line."}, {"Loose the hounds", 10, 0xff8a3a, "Hounds of fire run down enemy after enemy."}};
int slotOf(int i) { return isWeapon(i) ? (int)WEAPON : i >= CAPE_MIRE ? (int)CAPE : i >= GEAR0 ? (i - GEAR0) % 4 : -1; }
int tierOf(int i) { return isWeapon(i) ? WTIER[i - SWORD] : i >= CAPE_MIRE || i < GEAR0 ? 1 : SET_[setOf(i)].tier; }
int styleOf(int i) { return isWeapon(i) ? WSTYLE[i - SWORD] : i >= CAPE_MIRE || i < GEAR0 ? -1 : SET_[setOf(i)].style; }
int baseOf(int i) { return isWeapon(i) ? WBASE[i - SWORD] : (int)FISTS; }
const char* nameOf(int i) {
  static char s[2][32]; static int n; char* o = s[n ^= 1]; if (isWeapon(i)) { if (rankOf(i)) snprintf(o, 32, "%s +%d", ARMS[i - SWORD], rankOf(i)); else snprintf(o, 32, "%s", ARMS[i - SWORD]); return o; }
  if (i >= CAPE_MIRE) return i <= CAPE_PEAK ? CAPE_[i - CAPE_MIRE].name : ""; if (i >= GEAR0) { static const char* const P[4] = {"hat", "chest", "pants", "boots"}; static const char* const A[4] = {"hood", "robe", "skirts", "boots"}; const int t = setOf(i), k = slotOf(i); if (t >= SETS) return ""; snprintf(o, 32, "%s %s", SET_[t].name, t == ASH ? A[k] : k == HAT && (t == BRONZE || t == IRONSET || t == CRYSTALSET) ? "helm" : P[k]); return o; }
  static const char* const B[6] = {"Heart", "Faster attacks", "Double damage", "Wider attack", "Fast boots", "More health"}; return i >= HEART && i <= MAXHP ? B[i - HEART] : i <= SOULDUST ? THINGS[i] : "";
}
uint32_t hueOf(int i) { static const uint32_t B[6] = {0xff5d7a, 0x5ff5e0, 0xb78bff, 0x7ab8ff, 0x8dff7a, 0xff8fd0}; return isWeapon(i) ? 0xffc857 : i >= CAPE_MIRE && i <= CAPE_PEAK ? CAPE_[i - CAPE_MIRE].hue : i >= GEAR0 && setOf(i) < SETS ? SET_[setOf(i)].hue : i >= HEART && i <= MAXHP ? B[i - HEART] : i <= SOULDUST ? HUES[i] : 0xffffff; }
void about(int i, char* o, int n) {
  static const char* const S[3][4] = {{"+8% damage", "+20 health, +4% damage", "+20 health", "+6% speed"}, {"+12% damage", "+40 health, +6% damage", "+40 health", "+9% speed"}, {"+16% damage", "+60 health, +8% damage", "+60 health", "+12% speed"}}; char lock[40] = "";
  if (isGear(i) && !canWear(i)) snprintf(lock, sizeof lock, "Needs %s %d. ", SKILL[styleOf(i) & 3], levelFor(i));
  if (isWeapon(i)) { static const char* const T[10] = {"", "", "", "", "", "Frost arrows slow enemies. ", "Bolts burst when they hit. ", "Crystals shatter into shards. ", "", "Burning arrows keep hurting. "}; const int b = (int)((tierOf(i) == 3 ? .6f : tierOf(i) == 2 ? .35f : 0) * 100 + 6 * rankOf(i) + .5f); char d[24] = ""; if (b) snprintf(d, sizeof d, "+%d%% damage. ", b); snprintf(o, n, "%s%sTrains %s. %s%s: %s", lock, d, SKILL[styleOf(i)], T[i - SWORD], spellOf(i)->name, spellOf(i)->desc); return; }
  if (i >= CAPE_MIRE) { const int k = (i - CAPE_MIRE) % 3; if (CAPE_[k].dmg > 0) snprintf(o, n, "+%d health, +%d%% damage", CAPE_[k].hearts * 20, (int)(CAPE_[k].dmg * 100 + .5f)); else snprintf(o, n, "+%d health", CAPE_[k].hearts * 20); return; }
  if (i >= GEAR0) { static const char* const F[3] = {"melee", "ranged", "magic"}; const int st = styleOf(i), k = slotOf(i); const bool d = k == HAT || k == CHEST_; snprintf(o, n, "%s%s%s%s", lock, S[tierOf(i) - 1][k], d ? " with " : "", d ? st < 0 ? "any weapon" : F[st] : ""); return; }
  static const char* const F[RAINEEL + 1] = {0, "What everyone trades in.", "From slimes. Used for crafting.", "Used for crafting.", "Smelt it into bars.", "Only bosses have these.", "Heals 40 health in a dungeon.", "Heals 100 health in a dungeon.", "Move 25% faster for 45 seconds.", "Hit 30% harder for 45 seconds.", 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, "Heals 20 health.", "Heals 20 health.", "Heals 40 health.", "Heals 60 health.", "Heals 80 health.", "Heals 80 health.", "Heals 100 health."}; snprintf(o, n, "%s", i <= RAINEEL && F[i] ? F[i] : "Used for crafting.");
}
// ---------- levels ----------
int need(int l) { return 50 * l * (l - 1); }
int levelOf(uint32_t v) { const int l = (int)((1 + sqrtf(1 + v * .08f)) / 2 + 1e-4f); return l > CAP ? CAP : l; }
float toNext(uint32_t v) { const int l = levelOf(v); return l >= CAP ? 1 : (float)((int)v - need(l)) / (need(l + 1) - need(l)); }
int totalLevel() { return (int)((levelOf(me.xp[0]) + levelOf(me.xp[1]) + levelOf(me.xp[2])) / 1.2f); }
void gainXp(int k, float a) {
  int n = (int)(a + .5f); if (n < 1) n = 1; const int top = need(CAP) - (int)me.xp[k]; if (n > top) n = top; if (n <= 0) return; const int was = levelOf(me.xp[k]); me.xp[k] += n; haul.xp[k] += n; if (xpShown <= 0 || xpSkill != k) xpSum = 0; xpSkill = k; xpSum += n; xpShown = 3.2f;
  const int now = levelOf(me.xp[k]); if (now > was) { char s[48]; snprintf(s, sizeof s, "%s level %d", SKILL[k], now); say(s, 3); wave(P.x, P.z, 1.4f, TINT[k], .7f); for (int i = 0; i < 16; i++) bit(P.x, .6f, P.z, 2, TINT[k], .1f, 5); sfx(S_level); saveSoon = true; }
}
int levelFor(int i) { static const int L[4] = {0, 1, 15, 30}; return isGear(i) ? L[tierOf(i)] : 1; }
bool canWear(int i) { const int s = styleOf(i); return levelFor(i) < 2 || s < 0 || levelOf(me.xp[s]) >= levelFor(i); }
// ---------- what your gear does ----------
static bool matches(int slot, int style) { const int w = me.worn[slot], s = styleOf(w); return w && (s < 0 || s == style); }
static int wornTier(int slot) { return me.worn[slot] ? tierOf(me.worn[slot]) : 0; }
static int cape() { return me.worn[CAPE] >= CAPE_MIRE && me.worn[CAPE] <= CAPE_PEAK ? me.worn[CAPE] - CAPE_MIRE : -1; }
int armorPieces() { int n = 0; for (int i = 0; i < 4; i++) if (me.worn[i]) n++; return n; }
int heartsMax() { return 5 + wornTier(CHEST_) + wornTier(PANTS) + (cape() >= 0 ? CAPE_[cape()].hearts : 0); }
float paceOf() { static const float S[4] = {1, 1.06f, 1.09f, 1.12f}; return S[wornTier(BOOTS)]; }
float gearDamage(int s) { static const float H[4] = {0, .08f, .12f, .16f}, C[4] = {0, .04f, .06f, .08f}; const int w = weapon(); return (matches(HAT, s) ? H[wornTier(HAT)] : 0) + (matches(CHEST_, s) ? C[wornTier(CHEST_)] : 0) + (w && styleOf(w) == s ? (tierOf(w) == 3 ? .6f : tierOf(w) == 2 ? .35f : 0) + .06f * rankOf(w) : 0) + (cape() >= 0 ? CAPE_[cape()].dmg : 0); }
float boost(int s) { return (1 + .05f * (levelOf(me.xp[s]) - 1)) * (1 + gearDamage(s)); }
bool betterThanWorn(int i) {
  if (!isGear(i) || !me.bag[i] || !canWear(i)) return false; const int k = slotOf(i) & 7, w = me.worn[k]; if (k == CAPE) return !w; if (!w) return true;
  if (k == WEAPON) return baseOf(w) == baseOf(i) && tierOf(i) * 100 + rankOf(i) > tierOf(w) * 100 + rankOf(w); return tierOf(i) > tierOf(w) && (styleOf(i) == styleOf(w) || tierOf(i) > tierOf(w) + 1);
}
// ---------- your bag ----------
int packList(int* id, int* n) { int k = 0; for (int i = 1; i < 64; i++) for (int q = me.pack[i]; q > 0 && k < PACK; q -= STACK) { id[k] = i; n[k++] = q < STACK ? q : STACK; } for (int i = SWORD; i < ITEMS && k < PACK; i++) if (me.bag[i]) { id[k] = i; n[k++] = 1; } return k; }
static int spare(int i) { int a[PACK], b[PACK]; const int fr = PACK - packList(a, b); if (isGear(i)) return me.bag[i] || fr ? 1 : 0; const int n = me.pack[i]; return fr * STACK + (n + STACK - 1) / STACK * STACK - n; }
bool room(int i) { return spare(i) > 0; }
static void autobind(int i) { for (int k = 0; k < 4; k++) if (me.bar[k] == i) return; for (int k = 0; k < 4; k++) if (!me.bar[k]) { me.bar[k] = i; return; } if (isWeapon(i)) for (int k = 0; k < 4; k++) if (isWeapon(me.bar[k]) && baseOf(me.bar[k]) == baseOf(i) && tierOf(me.bar[k]) < tierOf(i)) { me.bar[k] = i; return; } }
void put(int i, int n) { if (i < 1 || i >= 64) return; const int m = n < spare(i) ? n : spare(i); me.pack[i] += m; me.bank[i] += n - m; if (i == POTION || i == GREATER || i == SWIFT || i == MIGHT) autobind(i); saveSoon = true; }
static void changed(int before) { const int more = heartsMax() - before; P.max += more; P.hp = P.hp < 1 ? P.hp : P.hp > P.max ? P.max : P.hp; heroArm(); saveSoon = true; }
void keepGear(int i) {                                        // yours for good. On at once if that place is empty
  me.owned[i] = 1; if (haul.foundN < 24) haul.found[haul.foundN++] = i; const int k = slotOf(i); const bool on = !me.worn[k] && canWear(i); char s[80]; if (on) { const int before = heartsMax(); me.worn[k] = i; const int more = heartsMax() - before; changed(before); P.hp += more; } else if (room(i)) me.bag[i] = 1;
  if (isWeapon(i)) autobind(i); snprintf(s, sizeof s, "%s %s", nameOf(i), on ? "equipped" : me.bag[i] ? "found" : "went to your bank"); say(s, 3); sfx(S_gear); saveSoon = true;
}
void wear(int i) { if (!canWear(i)) { char s[48]; snprintf(s, sizeof s, "Needs %s %d", SKILL[styleOf(i) & 3], levelFor(i)); say(s); sfx(S_no); return; } const int k = slotOf(i), old = me.worn[k], before = heartsMax(); me.bag[i] = 0; me.worn[k] = i; if (old) me.bag[old] = 1; changed(before); sfx(isMetal(i) ? S_wear_metal : S_wear_cloth); }
void unwear(int k) { const int i = me.worn[k]; if (!i) return; if (!room(i)) { say("Your bag is full"); sfx(S_no); return; } const int before = heartsMax(); me.worn[k] = 0; me.bag[i] = 1; changed(before); sfx(isMetal(i) ? S_wear_metal : S_wear_cloth); }
static int heals(int i) { switch (i) { case MINNOW: case PERCH: return 1; case POTION: case KOI: return 2; case EEL: return 3; case PIKE: case MOONFIN: return 4; case GREATER: case RAINEEL: return 5; } return 0; }
bool useItem(int i) {
  if (!i) return false; if (isGear(i)) { if (me.worn[slotOf(i)] == i) return false; if (!me.bag[i]) { say("That is in your bank"); return false; } wear(i); return true; }
  const int h = heals(i); if (!h && i != SWIFT && i != MIGHT) { say("Used for crafting"); return false; } if (!me.pack[i]) { say("None left"); sfx(S_no); return false; } if (!inRun()) { say("Save it for a run"); return false; } if (P.down > 0 || P.potT > 0) return false;
  if (h && P.hp >= P.max) { say("Health is full"); return false; } if ((i == SWIFT && P.swift > 0) || (i == MIGHT && P.might > 0)) { say("Already working"); return false; }
  me.pack[i]--; P.potT = h ? 4 : .8f; saveSoon = true; sfx(h ? S_drink : S_buff); if (!h) sfx(S_drink, .7f); if (h) { const int g = h < P.max - P.hp ? h : P.max - P.hp; P.hp += g; char s[16]; snprintf(s, sizeof s, "+%d", g * 20); num(P.x, 1.3f + P.y, P.z, s, 0x8dff7a, 2); } else { (i == SWIFT ? P.swift : P.might) = 45; say(i == SWIFT ? "Faster feet for 45 seconds" : "Harder hits for 45 seconds"); wave(P.x, P.z, .9f, hueOf(i)); } return true;
}
// ---------- what turns up ----------
int findWeapon(bool first) { (void)first; int l[4], n = 0; for (int i = SWORD; i <= STAFF; i++) if (!me.owned[i] && !lying(i)) l[n++] = i; return n ? l[(int)(chance() * n) % n] : NONE; }
int findGear() {
  int all[16], mine[16], n = 0, m = 0; const int s = weapon() ? styleOf(weapon()) : MELEE; for (int t = BRONZE; t <= WIZARD; t++) for (int k = 0; k < 4; k++) { const int i = gearId(t, k); if (me.owned[i] || lying(i)) continue; all[n++] = i; if (SET_[t].style == s) mine[m++] = i; }
  if (!n) return NONE; return m && chance() < .6f ? mine[(int)(chance() * m) % m] : all[(int)(chance() * n) % n];
}
