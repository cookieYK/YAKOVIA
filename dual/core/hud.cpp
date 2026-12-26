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
// ---------- the lower screen: four pages, and what you use in a fight always along the bottom ----------
struct Btn { float x, y, w, h; bool in(float X, float Y) const { return X >= x && X < x + w && Y >= y && Y < y + h; } };
static Btn B4(float x, float y, float w, float h) { const float u = ui(), ox = (float)(int)((scr.botW - 320 * u) / 2), oy = (float)(int)((scr.botH - 240 * u) / 2); const Btn b = {ox + x * u, oy + y * u, w * u, h * u}; return b; }   // laid out for 320 by 240, whatever the screen
enum Page { P_MAP, P_BAG, P_SKILLS, P_RUN, PAGES }; static int page, sel; static bool selWorn; static float sure; int pick = 1;
void hudReset() { sel = 0; selWorn = false; sure = -9; if (pick > me.tier[0]) pick = me.tier[0]; if (pick < 1) pick = 1; }
static Btn tabAt(int i) { return B4(2 + i * 79, 2, 77, 20); } static Btn barAt(int i) { return B4(4 + i * 42, 199, 40, 38); } static Btn spellAt() { return B4(174, 199, 142, 38); }
static Btn wornAt(int i) { return B4(6 + (i % 2) * 31, 29 + (i / 2) * 31, 29, 29); } static Btn packAt(int i) { return B4(76 + (i % 5) * 31, 29 + (i / 5) * 31, 29, 29); } static const uint8_t PLACE[WORN] = {HAT, WEAPON, CHEST_, CAPE, PANTS, BOOTS};
static Btn useAt() { return B4(236, 116, 80, 22); } static Btn quickAt() { return B4(236, 91, 80, 22); }
static Btn lessAt() { return B4(170, 46, 30, 26); } static Btn moreAt() { return B4(284, 46, 30, 26); } static Btn newAt() { return B4(170, 78, 144, 28); } static Btn nextAt(int i) { return B4(20 + i * 144, 158, 136, 32); }
static int selNow() { if (sel && isGear(sel) && !selWorn && !me.bag[sel]) sel = 0; if (sel && !isGear(sel) && !me.pack[sel]) sel = 0; if (selWorn && sel && me.worn[slotOf(sel)] != sel) sel = 0; return sel; }
static bool quickable(int i) { return isWeapon(i) || (i >= POTION && i <= MIGHT) || (i >= MINNOW && i <= RAINEEL); }
int hudTap(int X, int Y) {
  if (over) { if (overT < .6f) return T_NONE; if (over == WON && nextAt(1).in(X, Y)) return T_NEXT; if (nextAt(0).in(X, Y)) return T_NEW; return T_NONE; }
  for (int i = 0; i < PAGES; i++) if (tabAt(i).in(X, Y)) { page = i; sfx(S_TAP); return T_NONE; }
  for (int i = 0; i < 4; i++) if (barAt(i).in(X, Y)) { if (page == P_BAG && selNow() && !selWorn && quickable(sel) && me.bar[i] != sel) { for (int k = 0; k < 4; k++) if (me.bar[k] == sel) me.bar[k] = me.bar[i]; me.bar[i] = sel; sel = 0; saveSoon = true; sfx(S_TAP); } else useItem(me.bar[i]); return T_NONE; }
  if (spellAt().in(X, Y)) return T_SPELL;
  if (page == P_BAG) {
    for (int i = 0; i < WORN; i++) if (wornAt(i).in(X, Y)) { const int w = me.worn[PLACE[i]]; if (w && selWorn && sel == w) { unwear(PLACE[i]); sel = 0; } else { sel = w; selWorn = true; sfx(S_TAP); } return T_NONE; }
    int id[PACK], n[PACK]; const int k = packList(id, n); for (int i = 0; i < PACK; i++) if (packAt(i).in(X, Y)) { if (i >= k) { sel = 0; return T_NONE; } if (!selWorn && sel == id[i]) { useItem(sel); selNow(); } else { sel = id[i]; selWorn = false; sfx(S_TAP); } return T_NONE; }
    if (selNow() && useAt().in(X, Y)) { if (selWorn) unwear(slotOf(sel)); else useItem(sel); sel = 0; return T_NONE; } if (selNow() && !selWorn && quickable(sel) && quickAt().in(X, Y)) { say("Now touch a place below"); return T_NONE; }
  }
  if (page == P_RUN) { if (lessAt().in(X, Y) && pick > 1) { pick--; sure = -9; sfx(S_TAP); } if (moreAt().in(X, Y) && pick < me.tier[0]) { pick++; sure = -9; sfx(S_TAP); } if (newAt().in(X, Y)) { if (clock_ - sure < 3 && clock_ >= sure) return T_NEW; sure = clock_; sfx(S_TAP); } }
  return T_NONE;
}

static void results(Buf& T, int k) {
  const float a = k01(overT * 3), cx = scr.topW * .5f; char s[48]; const bool won = over == WON; rect(T, 0, 0, scr.topW, 62 * k, 0x0b0714, .72f * a); if (won && D.tier > 1) snprintf(s, sizeof s, "Difficulty %d cleared", D.tier); else snprintf(s, sizeof s, "%s", won ? "Dungeon cleared" : "You fell"); centred(T, cx, 12 * k, s, 3 * k, won ? 0xffc857 : 0xff5d7a, a);
  centred(T, cx, 42 * k, won ? "Everything you found is yours." : "The materials are lost. You keep your gear and levels.", k, 0xffffff, a); snprintf(s, sizeof s, "%d enemies beaten. Your level is %d", kills, totalLevel()); rect(T, 0, scr.topH - 18 * k, scr.topW, 18 * k, 0x0b0714, .72f * a); centred(T, cx, scr.topH - 13 * k, s, k, 0xe6def8, a);
}
void drawTop(Buf& T, const Camera& cam) {
  const int k = scr.topH >= 480 ? scr.topH / 240 : 1; float x, y; char s[24]; const Foe* boss = 0;
  for (int i = 0; i < MAXFOES; i++) { const Foe& q = foes[i]; const bool fella = q.kind == FELLA; if (q.on && (q.champ || fella) && q.hp > 0 && st[cur].live) boss = &q; if (q.on && !q.champ && !fella && q.hp > 0 && q.hp < q.max && project(cam, v3(q.x, q.y + SPEC[q.kind].top + .2f, q.z), x, y)) { const float w = 24 * k; x = (float)(int)(x - w / 2); y = (float)(int)y; rect(T, x - k, y - k, w + 2 * k, 5 * k, 0x0b0714); rect(T, x, y, w * k01(q.hp / q.max), 3 * k, 0xff5d7a); } }
  drawNums(T, cam, k); if (over) { results(T, k); return; } for (int i = 0; i < P.max; i++) heart(T, (8 + i * 12) * k, 8 * k, k, i < P.hp);
  { float X = scr.topW - 8 * k; for (int i = 0; i < 5; i++) { const bool on[5] = {P.rapid, P.power, P.triple, P.boots, P.might > 0}; if (on[i]) { X -= 14 * k; icon(T, X, 7 * k, i < 4 ? RAPID + i : MIGHT, k); } } if (P.swift > 0) icon(T, X - 14 * k, 7 * k, SWIFT, k); }
  if (xpShown > 0) { const float a = k01(xpShown * 2), w = 74 * k, X = scr.topW - w - 8 * k, Y = 24 * k; snprintf(s, sizeof s, "%s %d", SKILL[xpSkill], levelOf(me.xp[xpSkill])); text(T, X, Y, s, k, TINT[xpSkill], true, a); rect(T, X - k, Y + 9 * k, w + 2 * k, 5 * k, 0x0b0714, a); rect(T, X, Y + 10 * k, w * toNext(me.xp[xpSkill]), 3 * k, TINT[xpSkill], a); snprintf(s, sizeof s, "+%d", xpSum); text(T, scr.topW - 8 * k - textW(s, k), Y + 16 * k, s, k, 0xffffff, true, a); }
  if (combo > 1) { snprintf(s, sizeof s, "%d hits", combo); text(T, 8 * k, 22 * k, s, k, 0xffc857, true); }
  if (boss) { const float w = 160 * k, X = (scr.topW - w) / 2, Y = scr.topH - 18 * k; centred(T, scr.topW * .5f, Y - 12 * k, boss->kind == FELLA ? "The Big Fella" : champName(*boss), k, 0xffc857); rect(T, X - 2 * k, Y - 2 * k, w + 4 * k, 9 * k, 0x0b0714); rect(T, X, Y, w * k01(boss->hp / boss->max), 5 * k, 0xff5d7a); }
  if (bossIntro > 0) { const float a = k01(bossIntro * 3) * k01((2.1f - bossIntro) * 4), h = 26 * k * a; rect(T, 0, 0, scr.topW, h, 0x0b0714); rect(T, 0, scr.topH - h, scr.topW, h, 0x0b0714); centred(T, scr.topW * .5f, scr.topH * .66f, "The Big Fella", 3 * k, 0xffc857, a); centred(T, scr.topW * .5f, scr.topH * .66f + 27 * k, "Boss fight", k, 0xffffff, a); }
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
static void button(Buf& b, const Btn& t, float u, uint32_t c, const char* s, uint32_t ink = 0xffffff) { panel(b, t.x, t.y, t.w, t.h, u, c); centred(b, t.x + t.w * .5f, (float)(int)(t.y + (t.h - 7 * u) * .5f), s, (int)u, ink); }
static void cell(Buf& b, const Btn& t, float u, int item, int n, bool on, bool dull = false) {
  rect(b, t.x, t.y, t.w, t.h, on ? 0xffc857 : 0x0b0714); rect(b, t.x + u, t.y + u, t.w - 2 * u, t.h - 2 * u, on ? 0x4a3d7a : 0x2a2148); if (!item) return; const float p = 2 * u; icon(b, t.x + (float)(int)((t.w - 12 * p) / 2), t.y + (float)(int)((t.h - 12 * p) / 2), item, p); if (dull) rect(b, t.x + u, t.y + u, t.w - 2 * u, t.h - 2 * u, 0x0b0714, .6f);
  if (n > 1) { char s[12]; snprintf(s, sizeof s, "%d", n); text(b, t.x + t.w - textW(s, (int)u) - 2 * u, t.y + t.h - 9 * u, s, (int)u, 0xffffff, true); } if (rankOf(item)) { char s[8]; snprintf(s, sizeof s, "+%d", rankOf(item)); text(b, t.x + 2 * u, t.y + 2 * u, s, (int)u, 0xffc857, true); }
}
static void wrap(Buf& b, float x, float y, float w, const char* s, float u, uint32_t c) { char l[64]; const int most = (int)(w / (6 * u)); while (*s) { int n = strlen(s); if (n > most) { n = most; while (n > 1 && s[n] != ' ') n--; } if (n > 63) n = 63; memcpy(l, s, n); l[n] = 0; text(b, x, y, l, (int)u, c); y += 10 * u; s += n; while (*s == ' ') s++; } }
static void drawBag(Buf& b, float u) {
  static const char* const E[WORN] = {"Hat", "Arms", "Chest", "Cape", "Pants", "Boots"}; const int k = (int)u; char s[160]; const int now = selNow(); for (int i = 0; i < WORN; i++) { const Btn t = wornAt(i); const int w = me.worn[PLACE[i]]; cell(b, t, u, w, 1, w && selWorn && now == w); if (!w) centred(b, t.x + t.w * .5f, t.y + 11 * u, E[i], k, 0x6a5f8c); }
  int id[PACK], n[PACK]; const int m = packList(id, n); for (int i = 0; i < PACK; i++) { const Btn t = packAt(i); cell(b, t, u, i < m ? id[i] : 0, i < m ? n[i] : 0, i < m && !selWorn && now == id[i], i < m && isGear(id[i]) && !canWear(id[i])); if (i < m && betterThanWorn(id[i])) { rect(b, t.x + t.w - 9 * u, t.y + 2 * u, 7 * u, 7 * u, 0x3f8f5a); text(b, t.x + t.w - 8 * u, t.y + 2 * u, "+", k, 0xffffff); } }
  const Btn q = B4(236, 29, 80, 60); const int st = weapon() ? styleOf(weapon()) : MELEE; snprintf(s, sizeof s, "Health %d", P.max * 20); text(b, q.x, q.y, s, k, 0xff8fa0); snprintf(s, sizeof s, "Damage +%d%%", (int)((boost(st) - 1) * 100 + .5f)); text(b, q.x, q.y + 12 * u, s, k, 0xffc857); snprintf(s, sizeof s, "%s %d", SKILL[st], levelOf(me.xp[st])); text(b, q.x, q.y + 24 * u, s, k, TINT[st]); snprintf(s, sizeof s, "Coins %u", (unsigned)(me.bank[COIN] + (over ? 0 : haul.mat[COIN]))); text(b, q.x, q.y + 36 * u, s, k, 0xffe9a0);
  const Btn t = B4(8, 157, 304, 38); if (!now) { wrap(b, t.x, t.y, t.w, m || armorPieces() || weapon() ? "Touch something to see what it does. Touch it again to use it or put it on." : "Nothing here yet. Clear a room and open chests.", u, 0xa79fc4); return; }
  text(b, t.x, t.y, nameOf(now), k, isGear(now) ? hueOf(now) : 0xffffff); about(now, s, sizeof s); wrap(b, t.x, t.y + 11 * u, t.w, s, u, 0xc9c0e8); const bool drink = !isGear(now) && quickable(now); if (selWorn || isGear(now) || drink) button(b, useAt(), u, selWorn ? 0x5a4a9c : canWear(now) ? 0x3f8f5a : 0x4a3a5c, selWorn ? "Take off" : drink ? "Use" : "Put on"); if (!selWorn && quickable(now)) button(b, quickAt(), u, 0x5a4a9c, "Quick bar");
}
static void drawSkills(Buf& b, float u) {
  char s[48]; const int k = (int)u; for (int i = 0; i < SKILLS; i++) { const Btn t = B4(8, 30 + i * 21, 304, 18); const int l = levelOf(me.xp[i]); rect(b, t.x, t.y, t.w, t.h, 0x120c22); rect(b, t.x, t.y, 3 * u, t.h, TINT[i]); text(b, t.x + 9 * u, t.y + 6 * u, SKILL[i], k, 0xffffff); snprintf(s, sizeof s, "%d", l); text(b, t.x + 88 * u, t.y + 6 * u, s, k, 0xffc857); const float x = t.x + 108 * u, w = 110 * u; rect(b, x, t.y + 6 * u, w, 6 * u, 0x2a2148); rect(b, x, t.y + 6 * u, w * toNext(me.xp[i]), 6 * u, TINT[i]); if (l < CAP) snprintf(s, sizeof s, "%d to go", need(l + 1) - (int)me.xp[i]); else snprintf(s, sizeof s, "Highest"); text(b, x + w + 6 * u, t.y + 6 * u, s, k, 0xa79fc4); }
  const Btn t = B4(8, 181, 304, 12); snprintf(s, sizeof s, "Your level: %d", totalLevel()); text(b, t.x, t.y, s, k, 0xffc857); text(b, t.x + 110 * u, t.y, "Hit things to get stronger", k, 0xa79fc4);
}
static void drawRun(Buf& b, const Perf& pf, int verts, float u) {
  char s[64]; const int k = (int)u; const Btn l = B4(8, 30, 150, 160), r = B4(170, 30, 144, 160); text(b, l.x, l.y, "Found this run", k, 0xffc857); int y = 0; for (int i = COIN; i <= CORE; i++) if (haul.mat[i] || i == COIN) { icon(b, l.x, l.y + (13 + y * 15) * u, i, u); snprintf(s, sizeof s, "%u %s", (unsigned)haul.mat[i], nameOf(i)); text(b, l.x + 17 * u, l.y + (16 + y++ * 15) * u, s, k, 0xe6def8); }
  snprintf(s, sizeof s, "Runs %u  Cleared %u", (unsigned)me.stat[0], (unsigned)me.stat[1]); text(b, l.x, l.y + 96 * u, s, k, 0xa79fc4); snprintf(s, sizeof s, "Beaten %u  Bosses %u", (unsigned)me.stat[2], (unsigned)me.stat[3]); text(b, l.x, l.y + 108 * u, s, k, 0xa79fc4); snprintf(s, sizeof s, "Dungeon no. %u", (unsigned)D.seed); text(b, l.x, l.y + 120 * u, s, k, 0xa79fc4);
  snprintf(s, sizeof s, "%d FPS  Game %d.%d  Draw %d.%d ms", (int)(pf.fps + .5f), (int)pf.cpuMs, (int)(pf.cpuMs * 10) % 10, (int)pf.gpuMs, (int)(pf.gpuMs * 10) % 10); text(b, l.x, l.y + 138 * u, s, k, pf.fps >= 55 ? 0x8dff7a : 0xffc857); snprintf(s, sizeof s, "Triangles %d", verts / 3); text(b, l.x, l.y + 150 * u, s, k, 0x6a5f8c);
  text(b, r.x, r.y + 4 * u, "Next difficulty", k, 0xffc857); button(b, lessAt(), u, pick > 1 ? 0x5a4a9c : 0x2a2148, "-"); button(b, moreAt(), u, pick < me.tier[0] ? 0x5a4a9c : 0x2a2148, "+"); snprintf(s, sizeof s, "%d", pick); centred(b, r.x + 72 * u, r.y + 22 * u, s, 2 * k, 0xffffff); const bool ask = clock_ - sure < 3 && clock_ >= sure; button(b, newAt(), u, ask ? 0xa8405a : 0x3f8f5a, ask ? "Lose this run?" : "New dungeon"); wrap(b, r.x, r.y + 82 * u, 144 * u, me.tier[0] > 1 ? "Harder runs pay better." : "Beat the boss to open the next.", u, 0xa79fc4);
}
static void drawEnd(Buf& b, float u) {
  char s[48]; const int k = (int)u; const bool won = over == WON; const Btn l = B4(20, 14, 280, 130); text(b, l.x, l.y, won ? "You brought back" : "You lost", k, 0xffc857); int n = 0; for (int i = COIN; i <= CORE; i++) if (haul.mat[i]) { const float x = l.x + (n % 3) * 95 * u, y = l.y + (13 + n / 3 * 18) * u; icon(b, x, y, i, u); snprintf(s, sizeof s, "%u %s", (unsigned)haul.mat[i], nameOf(i)); text(b, x + 15 * u, y + 3 * u, s, k, won ? 0xffffff : 0x8a80a8); n++; } if (!n) text(b, l.x, l.y + 15 * u, "Nothing", k, 0x8a80a8);
  text(b, l.x, l.y + 52 * u, "New things", k, 0xffc857); for (int i = 0; i < haul.foundN && i < 9; i++) { Btn t = B4(20 + i * 31, 78, 29, 29); cell(b, t, u, haul.found[i], 1, false); } if (!haul.foundN) text(b, l.x, l.y + 66 * u, "None this time", k, 0x8a80a8);
  int at = 0; for (int i = 0; i < SKILLS; i++) if (haul.xp[i] && at < 3) { snprintf(s, sizeof s, "%s +%u", SKILL[i], (unsigned)haul.xp[i]); text(b, l.x + at++ * 95 * u, l.y + 102 * u, s, k, TINT[i]); }
  if (won && D.tier < MAXTIER) { snprintf(s, sizeof s, "Difficulty %d", D.tier + 1); button(b, nextAt(1), u, 0x3f8f5a, s); snprintf(s, sizeof s, "Difficulty %d again", pick); } else snprintf(s, sizeof s, "%s", won ? "Again" : "Drop back in"); button(b, nextAt(0), u, won ? 0x5a4a9c : 0x3f8f5a, s); centred(b, scr.botW * .5f, nextAt(0).y + 44 * u, won ? "or press A to go on" : "or press A", k, 0xa79fc4);
}
void drawBottom(Buf& b, const Perf& pf, int verts) {
  const float u = ui(); const int k = (int)u, W = scr.botW, H = scr.botH; char s[48]; rect(b, 0, 0, W, H, 0x1a1230); for (int i = 0; i < W; i += 32 * k) rect(b, i, 0, u, H, 0x231a3e); if (over) { drawEnd(b, u); return; }
  static const char* const N[PAGES] = {"Map", "Bag", "Skills", "Run"}; for (int i = 0; i < PAGES; i++) { const Btn t = tabAt(i); button(b, t, u, i == page ? 0x5a4a9c : 0x2a2148, N[i], i == page ? 0xffffff : 0xa79fc4); if (i == P_BAG) for (int g = SWORD; g < ITEMS; g++) if (me.bag[g] && betterThanWorn(g)) { rect(b, t.x + t.w - 11 * u, t.y + 4 * u, 6 * u, 6 * u, 0x8dff7a); break; } }
  if (page == P_MAP) {
    const Btn m = B4(4, 26, 230, 169), q = B4(240, 28, 76, 165); X0 = m.x + 3 * u; Y0 = m.y + 3 * u; X1 = m.x + m.w - 3 * u; Y1 = m.y + m.h - 3 * u; panel(b, m.x, m.y, m.w, m.h, u, 0x120c22); drawMap(b, u); static const char* const F[3] = {"Lower floor", "Ground floor", "Upper floor"}; text(b, q.x, q.y, F[here().floor + 1], k, 0xffc857); int left = 0, all = 0; for (int i = 0; i < D.n; i++) if (isFight(D.rooms[i])) { all++; if (st[i].done) left++; }
    snprintf(s, sizeof s, "Rooms %d/%d", left, all); text(b, q.x, q.y + 14 * u, s, k, 0xe6def8); snprintf(s, sizeof s, "Beaten %d", kills); text(b, q.x, q.y + 26 * u, s, k, 0xe6def8); snprintf(s, sizeof s, "Coins %u", (unsigned)haul.mat[COIN]); text(b, q.x, q.y + 38 * u, s, k, 0xe6def8); snprintf(s, sizeof s, "Difficulty %d", D.tier); text(b, q.x, q.y + 50 * u, s, k, 0xa79fc4); snprintf(s, sizeof s, "Level %d", totalLevel()); text(b, q.x, q.y + 62 * u, s, k, 0xa79fc4); snprintf(s, sizeof s, "%d FPS", (int)(pf.fps + .5f)); text(b, q.x, q.y + 156 * u, s, k, pf.fps >= 55 ? 0x8dff7a : pf.fps >= 28 ? 0xffc857 : 0xff5d7a);
    const float hp = k01((float)P.hp / P.max); snprintf(s, sizeof s, "%d/%d", (P.hp > 0 ? P.hp : 0) * 20, P.max * 20); text(b, q.x, q.y + 82 * u, "Health", k, 0xff8fa0); rect(b, q.x, q.y + 93 * u, 72 * u, 12 * u, 0x0b0714); rect(b, q.x + u, q.y + 94 * u, 70 * u * hp, 10 * u, hp > .35f ? 0xd0405c : 0xff5d7a); centred(b, q.x + 36 * u, q.y + 96 * u, s, k, 0xffffff);
  } else if (page == P_BAG) drawBag(b, u); else if (page == P_SKILLS) drawSkills(b, u); else drawRun(b, pf, verts, u);
  for (int i = 0; i < 4; i++) { const Btn t = barAt(i); const int q = me.bar[i]; const bool have = q && (isGear(q) ? me.bag[q] || me.worn[WEAPON] == q : me.pack[q] > 0); cell(b, t, u, q, q && !isGear(q) ? me.pack[q] : 1, q && me.worn[WEAPON] == q, q && !have); if (q && !isGear(q) && P.potT > 0) rect(b, t.x + u, t.y + u, t.w - 2 * u, (t.h - 2 * u) * k01(P.potT / 4), 0x0b0714, .6f); }
  const Btn t = spellAt(); const Spell* p = spellOf(weapon()); if (!p) { button(b, t, u, 0x2a2148, "No spell yet", 0x6a5f8c); return; } const float cd = P.cds[weapon() - SWORD], full = p->cd * (1 - .08f * (spellRank(weapon()) - 1)); panel(b, t.x, t.y, t.w, t.h, u, cd > 0 ? 0x2a2148 : 0x5a4a9c); if (cd > 0) rect(b, t.x + 2 * u, t.y + t.h - 6 * u, (t.w - 4 * u) * k01(1 - cd / full), 4 * u, p->hue); centred(b, t.x + t.w * .5f, t.y + 9 * u, p->name, k, cd > 0 ? 0x8a80a8 : p->hue); if (cd > 0) snprintf(s, sizeof s, "%d", (int)cd + 1); else snprintf(s, sizeof s, "Ready: X"); centred(b, t.x + t.w * .5f, t.y + 21 * u, s, k, 0xffffff);
}
