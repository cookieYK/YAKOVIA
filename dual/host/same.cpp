// Prints dungeons as text, one a line, so host/same.js can compare them with the web game's
#include "../core/dungeon.h"
#include <stdio.h>
#include <stdlib.h>
static Dungeon d;
int main(int n, char** a) {
  static const char* T[] = {"start", "landing", "boss", "chest", "path", "slime", "slime2", "zombie", "zombie2"};
  for (int s = 1; s < n; s++) { planDungeon(d, (uint32_t)strtoul(a[s], 0, 10), 1 + (s - 1) % 9); printf("%u", d.seed);
    for (int i = 0; i < d.n; i++) { const Room& r = d.rooms[i]; printf("|%s,%d,%d,%d,%d,%d,%d%d|", T[r.type], r.x, r.y, r.floor, r.deep, r.type == CHEST ? r.grade : 0, r.secret, r.hideD); for (int k = 0; k < 4; k++) printf("%d,", r.doors[k]); if (r.stairs) printf("%d,%d,%d,%d", r.stairTo, r.stairDir, r.stairS, r.stairRoom); printf("|"); for (int k = 0; k < CELLS; k++) putchar('0' + r.cells[k]); printf("|%d,%d,%d,%d|", r.mouth[0], r.mouth[1], r.mouth[2], r.mouth[3]);
      for (int k = 0; k < r.edgeN; k++) printf("%d,%d,%d;", r.edges[k].x, r.edges[k].z, r.edges[k].n); printf("|"); for (int k = 0; k < r.bigN; k++) printf("%.1f,%.1f;", r.big[k].x + 0., r.big[k].z + 0.); printf("|"); for (int k = 0; k < r.crateN; k++) printf("%d,%d;", (int)r.crates[k].x, (int)r.crates[k].z);
      printf("|%s/%s|", r.waves[0], r.waves[1]); for (int k = 0; k < r.foeN; k++) { const Born& f = r.foes[k]; printf("%d,%d,%d,%d,%.0f,%.3f,%.3f,%.3f,%d;", f.kind, f.champ, (int)f.x, (int)f.z, f.hp, f.cd, f.ry, f.t, f.side); } }
    printf("\n"); }
}
