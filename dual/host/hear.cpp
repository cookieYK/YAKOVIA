// Listens to the sound of the two-screen game on this computer: hear.sh <folder>. Says what is wrong and leaves a recording
#include "../core/world.h"
#include "../core/core.h"
#include <stdio.h>
#include <stdlib.h>
#include <vector>
static int bad; static void ok(bool good, const char* what) { printf("%s  %s\n", good ? "ok  " : "FAIL", what); if (!good) bad++; }
enum { RATE = 24000, STEP = 400 };
static Buf rooms[ROOM_SLOTS]; static std::vector<int16_t> tape;
struct Ear { double sum; int top, n; double sharp; double rms() const { return n ? sqrt(sum / n) : 0; } };
static Ear listen(float secs, const Input& in = Input(), bool keep = true) { Ear e = {0, 0, 0, 0}; static int16_t b[STEP * 2]; for (float t = 0; t < secs; t += 1 / 60.f) { coreTick(1 / 60.f, in); coreAudio(b, STEP); for (int i = 0; i < STEP * 2; i++) { const int v = abs(b[i]); e.sum += (double)v * v; e.n++; if (v > e.top) e.top = v; if (keep) tape.push_back(b[i]); } } return e; }
static Ear alone(int secs10) { Ear e = {0, 0, 0, 0}; int16_t b[STEP * 2]; int was = 0; for (int k = 0; k < secs10 * 6; k++) { coreAudio(b, STEP); for (int i = 0; i < STEP * 2; i++) { const int v = abs(b[i]); e.sum += (double)v * v; e.n++; if (v > e.top) e.top = v; if (!(i & 1)) { e.sharp += (b[i] - was) * (double)(b[i] - was); was = b[i]; } } } return e; }
#define X(n) #n,
static const char* const N[] = {SOUND_LIST(X)};
int main(int, char** a) {
  FILE* f = fopen(a[1], "rb"); if (!f) return 2; fseek(f, 0, SEEK_END); const int n = ftell(f); rewind(f); uint32_t* mem = (uint32_t*)malloc(n + 4); if (fread(mem, 1, n, f) != (size_t)n) return 2; fclose(f);
  for (int i = 0; i < ROOM_SLOTS; i++) { rooms[i].v = (Vtx*)malloc(ROOM_VERTS * sizeof(Vtx)); rooms[i].cap = ROOM_VERTS; } const Screens s = {400, 240, 320, 240};
  coreInit(5, s, rooms); ok(alone(5).top == 0, "silent before there is a pack"); ok(!coreSound(mem, n / 2, RATE), "half a pack is refused"); ok(!coreSound(mem, 6, RATE), "so is a scrap of one"); { uint32_t was = mem[0]; mem[0] = 1; ok(!coreSound(mem, n, RATE), "and something else"); mem[0] = was; } ok(alone(5).top == 0, "and still silent"); ok(coreSound(mem, n, RATE), "the whole pack is taken");
  // every sound on its own
  me.music = 3; soundTick(.1f); bool all = true; double lo = 1e9, hi = 0; for (int i = 0; i < SOUNDS; i++) { alone(14); clock_ += 1; const Ear base = alone(5); sfx(i); const Ear e = alone(5); if (e.top < 500 || (e.rms() < base.rms() * 1.1 && e.sharp < base.sharp * 2)) { all = false; printf("      cannot hear %s: loudest %d, %.0f against %.0f\n", N[i], e.top, e.rms(), base.rms()); } if (e.top < lo) lo = e.top; if (e.top > hi) hi = e.top; } ok(all, "every sound can be heard"); printf("      loudest moment of each: %.0f to %.0f of 32767\n", lo, hi);
  clock_ += 1; { sfxAt(S_boom, P.x + 5, P.z); int16_t b[2 * STEP]; double l = 0, r = 0; for (int k = 0; k < 20; k++) { coreAudio(b, STEP); for (int i = 0; i < STEP; i++) { l += abs(b[i * 2]); r += abs(b[i * 2 + 1]); } } ok(r > l * 1.3, "something on the right is louder on the right"); } alone(20); clock_ += 1; sfxAt(S_boom, 90, 90); { const Ear q = alone(5); ok(q.top < 6000, "something far away is not heard"); }
  me.sound = 3; soundTick(.1f); alone(30); clock_ += 1; sfx(S_boom); ok(alone(5).top < 60, "sound off is off"); me.sound = 0;
  // the music
  me.music = 0; soundTick(.1f); alone(30); me.sound = 3; soundTick(.1f); alone(30); bool steady = true; double low = 1e9; for (int k = 0; k < 90; k++) { const double r = alone(5).rms(); if (r < low) low = r; if (r < 150) steady = false; } ok(steady, "the music goes round without stopping"); printf("      quietest half second of music: %.0f\n", low); me.sound = 0;
  // and playing
  coreInit(5, s, rooms); me.music = 0; Input in = Input(); Ear e = {0, 0, 0, 0}; int loud = 0; for (int k = 0; k < 90 * 60; k++) { in = Input(); if (P.hp < P.max) P.hp = P.max; if (k % 600 == 60) wear(SWORD + k / 600 % 10); in.attackHeld = k % 400 > 100; in.spell = k % 300 == 200; in.roll = k % 170 == 90; in.jump = k % 130 == 50; in.mx = sinf(k * .01f); in.my = cosf(k * .013f); if (k % 500 == 120) foeAdd(k / 500 % 4, P.x + 1, P.z, .3f); const Ear q = listen(1 / 60.f - .001f, in); e.sum += q.sum; e.n += q.n; if (q.top > e.top) e.top = q.top; if (q.top > 30000) loud++; } printf("      a minute and a half of play: loudest %d, usual %.0f, %d of 5400 frames near the limit\n", e.top, e.rms(), loud); ok(e.top <= 32767 && loud < 54, "a fight is not squashed flat"); ok(e.rms() > 500, "and can be heard");
  f = fopen(a[2], "wb"); uint32_t z = tape.size() * 2, h[11] = {0x46464952, 36 + z, 0x45564157, 0x20746d66, 16, 0x20001, RATE, RATE * 4, 0x100004, 0x61746164, z}; fwrite(h, 1, 44, f); fwrite(tape.data(), 1, z, f); fclose(f); return bad ? 1 : 0;
}
