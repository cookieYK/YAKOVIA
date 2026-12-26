// Playing the sounds and music in the pack that tools/sounds.js makes. The game only leaves notes; coreAudio, on another thread, does the mixing
#include "world.h"
#include "core.h"
struct Head { char name[16]; uint32_t at, samples; uint16_t rate, vol; int16_t first; uint8_t kind, step; };   // kind: 0 a sound, 1 goes on and on, 2 music in stereo
static const int16_t STEP[89] = {7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767};
static const int8_t TURN[8] = {-1, -1, -1, -1, 2, 4, 6, 8};
static int32_t JUMP[89][16]; static uint8_t NEXT[89][16];      // worked out once, so a sample costs next to nothing
static void tables() { for (int i = 0; i < 89; i++) for (int q = 0; q < 16; q++) { const int s = STEP[i]; int d = s >> 3; if (q & 4) d += s; if (q & 2) d += s >> 1; if (q & 1) d += s >> 2; JUMP[i][q] = q & 8 ? -d : d; const int n = i + TURN[q & 7]; NEXT[i][q] = n < 0 ? 0 : n > 88 ? 88 : n; } }
#define X(n) #n,
static const char* const NAMES[] = {SOUND_LIST(X)}; static const char* const HUMN[] = {LOOP_LIST(X)}; static const char* const SONGN[] = {SONG_LIST(X)};
#undef X
struct Ear { int v, i; inline void hear(int q) { v += JUMP[i][q]; if (v != (int16_t)v) v = v < 0 ? -32768 : 32767; i = NEXT[i][q]; } };
struct Voice { const Head* h; const uint8_t* d; Ear e; uint32_t at, part, step; int was, l, r, wait; };
struct Tune { const Head* h; const uint8_t* d; Ear e[2]; uint32_t at, part, step; int was[2]; float vol; bool on; };
enum { VOICES = 12, NOTES = 64, DELAY = 4096 };
struct Note { int16_t what; float l, r, rate, wait; };
static struct { const uint8_t* pack; int n; int16_t first[SOUNDS], takes[SOUNDS]; const Head* hum[HUMS]; const Head* song[SONGS]; float out; } K;
bool coreQuiet = false; static volatile bool ready_; static Note notes[NOTES]; static volatile uint32_t put_, got_; static volatile float songTo[SONGS], humTo[HUMS], fxVol = 1, room_ = .34f; static float lastAt[SOUNDS]; static uint8_t lastTake[SOUNDS];

bool coreSound(const void* pack, int bytes, float rate) {     // checked before anything plays: a cut-off file is just silence
  ready_ = false; const uint8_t* p = (const uint8_t*)pack; uint32_t h[2]; if (!p || bytes < 8) return false; memcpy(h, p, 8); if (h[0] != 0x31534b59 || h[1] > 2000 || 8 + h[1] * sizeof(Head) > (uint32_t)bytes) return false; const Head* e = (const Head*)(p + 8);
  for (uint32_t i = 0; i < h[1]; i++) { const uint64_t need = (uint64_t)e[i].at + (e[i].kind == 2 ? (uint64_t)e[i].samples : ((uint64_t)e[i].samples + 1) / 2); if (need > (uint64_t)bytes || e[i].samples < 2 || !e[i].rate || e[i].step > 88) return false; }
  tables(); memset(&K, 0, sizeof K); K.pack = p; K.n = h[1]; K.out = rate; for (int s = 0; s < SOUNDS; s++) { K.first[s] = -1; lastAt[s] = -9; }
  for (int i = 0; i < K.n; i++) { if (e[i].kind == 0) { for (int s = 0; s < SOUNDS; s++) if (!strncmp(NAMES[s], e[i].name, 16)) { if (K.first[s] < 0) K.first[s] = i; K.takes[s]++; } } else if (e[i].kind == 1) { for (int s = 0; s < HUMS; s++) if (!strncmp(HUMN[s], e[i].name, 16)) K.hum[s] = &e[i]; } else for (int s = 0; s < SONGS; s++) if (!strncmp(SONGN[s], e[i].name, 16)) K.song[s] = &e[i]; }
  put_ = got_ = 0; __sync_synchronize(); ready_ = true; return true;
}
// ---------- the game's side ----------
static void leave(int what, float vol, float side, float rate, float wait) {
  if (!ready_ || fxVol <= 0 || K.first[what] < 0) return; const float now = clock_ + wait; if (now >= lastAt[what] && now - lastAt[what] < .035f) return; const uint32_t p = put_; if (p - got_ >= NOTES) return; lastAt[what] = now;
  const int n = K.takes[what]; int t = (int)(chance() * n) % n; if (n > 1 && t == lastTake[what]) t = (t + 1) % n; lastTake[what] = t; Note& q = notes[p % NOTES]; const float a = (clampf(side, -.8f, .8f) + 1) * PI_ / 4; q.what = K.first[what] + t; q.l = vol * cosf(a) * 1.414f; q.r = vol * sinf(a) * 1.414f; q.rate = rate * (n > 1 ? chance(.95f, 1.05f) : 1); q.wait = wait; __sync_synchronize(); put_ = p + 1;
}
void sfx(int what, float vol, float rate, float wait) { leave(what, vol, 0, rate, wait); }
void sfxAt(int what, float x, float z, float vol, float rate, float wait) { const float dx = x - P.x, dz = z - P.z, d = len2(dx, dz); if (d > 24) return; leave(what, vol / (1 + d * d / 42.25f) * fminf(1, (24 - d) / 5), (dx * cosf(yaw) - dz * sinf(yaw)) / 9, rate, wait); }
void soundTick(float dt) {
  static const float LOUD[4] = {1, .7f, .4f, 0}; const float m = LOUD[me.music & 3]; fxVol = LOUD[me.sound & 3]; float to[SONGS] = {0}; const RoomState& s = st[cur];
  if (over || winT > 0) to[SONG_outside] = .5f; else if (here().type == BOSS && s.live && !s.done) to[SONG_boss] = .52f; else { to[SONG_dungeon] = .62f; if (s.live && !s.done && alive()) to[SONG_fight] = .6f; }
  for (int i = 0; i < SONGS; i++) songTo[i] = to[i] * m; humTo[HUM_cave] = over ? .15f : .34f; room_ = .34f;
  static float odd = 4, heart; if ((odd -= dt) < 0 && !over) { odd = chance(1.6f, 6); const float a = chance(0, 6.28f), d = chance(4, 8); sfxAt(S_drip, P.x + sinf(a) * d, P.z + cosf(a) * d); }
  if (inRun() && P.hp > 0 && P.hp <= 1 && (heart -= dt) < 0) { heart = 1.05f; sfx(S_beat, .8f); }
}
// ---------- the mixing, on its own thread ----------
static Voice voice[VOICES]; static Voice hum_[HUMS]; static float humVol[HUMS]; static Tune tune[SONGS]; static int16_t echoL[DELAY], echoR[DELAY]; static int echoAt, soakL, soakR;
static inline int nib(const uint8_t* d, uint32_t i) { return i & 1 ? d[i >> 1] >> 4 : d[i >> 1] & 15; }
static void begin(Voice& v, const Head* h, float rate) { v.h = h; v.d = K.pack + h->at; v.e.v = v.was = h->first; v.e.i = h->step; v.at = v.part = 0; v.step = (uint32_t)(h->rate * rate / K.out * 65536); v.wait = 0; }
static void begin(Tune& t, const Head* h) { t.h = h; t.d = K.pack + h->at; for (int c = 0; c < 2; c++) { t.e[c].v = t.was[c] = 0; t.e[c].i = h->step; } t.at = t.part = 0; t.step = (uint32_t)(h->rate / K.out * 65536); }
static bool mix(Voice& v, int32_t* o, int32_t* wet, int n, bool loop) {   // false when it has ended
  uint32_t part = v.part, at = v.at; const uint32_t step = v.step, end = v.h->samples; Ear e = v.e; int was = v.was; const int l = v.l, r = v.r; int i = 0; if (v.wait) { i = v.wait < n ? v.wait : n; v.wait -= i; }
  for (; i < n; i++) { part += step; while (part >= 65536) { part -= 65536; was = e.v; if (at >= end) { if (!loop) return false; at = 0; e.v = v.h->first; e.i = v.h->step; } e.hear(nib(v.d, at++)); }
    const int s = was + (int)(((e.v - was) * (int)(part >> 2)) >> 14), a = (s * l) >> 12, b = (s * r) >> 12; o[i * 2] += a; o[i * 2 + 1] += b; wet[i] += (a + b) >> 1; }
  v.part = part; v.at = at; v.e = e; v.was = was; return true;
}
static void mix(Tune& t, int32_t* o, int n, int vol) {
  uint32_t part = t.part, at = t.at; const uint32_t step = t.step, end = t.h->samples; Ear a = t.e[0], b = t.e[1]; int wa = t.was[0], wb = t.was[1];
  if (step == 65536) for (int i = 0; i < n;) {                // made for this very rate: nothing to work out in between
    if (at >= end) { at = 0; a.v = b.v = 0; a.i = b.i = t.h->step; } int m = end - at < (uint32_t)(n - i) ? end - at : n - i; const uint8_t* d = t.d + at; at += m; i += m;
    if (vol) while (m--) { const int q = *d++; a.hear(q & 15); b.hear(q >> 4); *o++ += (a.v * vol) >> 12; *o++ += (b.v * vol) >> 12; } else while (m--) { const int q = *d++; a.hear(q & 15); b.hear(q >> 4); }
  } else for (int i = 0; i < n; i++) { part += step; while (part >= 65536) { part -= 65536; wa = a.v; wb = b.v; if (at >= end) { at = 0; a.v = b.v = 0; a.i = b.i = t.h->step; } const int q = t.d[at++]; a.hear(q & 15); b.hear(q >> 4); }
    if (vol) { const int f = part >> 2; o[i * 2] += ((wa + (((a.v - wa) * f) >> 14)) * vol) >> 12; o[i * 2 + 1] += ((wb + (((b.v - wb) * f) >> 14)) * vol) >> 12; } }
  t.part = part; t.at = at; t.e[0] = a; t.e[1] = b; t.was[0] = wa; t.was[1] = wb;
}
static inline int soft(int x) { const int T = 20000, W = 12000, m = x < 0 ? -x : x; if (m <= T) return x; const int k = m - T > 100000 ? 100000 : m - T, y = T + (int)((int64_t)k * W / (k + W)); return x < 0 ? -y : y; }   // the loudest moments are rounded off instead of crackling
void coreAudio(int16_t* out, int frames) {
  enum { N = 256 }; static int32_t dry[N * 2], wet[N]; if (!ready_) { memset(out, 0, frames * 4); return; }
  while (frames > 0) {
    const int n = frames < N ? frames : N; const float dt = n / K.out; memset(dry, 0, n * 8); memset(wet, 0, n * 4); const Head* H = (const Head*)(K.pack + 8);
    while (got_ != put_) { __sync_synchronize(); const Note q = notes[got_ % NOTES]; __sync_synchronize(); got_ = got_ + 1; int b = 0; uint32_t left = 0xffffffff; for (int i = 0; i < VOICES; i++) { if (!voice[i].h) { b = i; break; } const uint32_t l = voice[i].h->samples - voice[i].at; if (l < left) { left = l; b = i; } }   // no room: the one nearest its end gives way
      Voice& v = voice[b]; const Head* h = H + q.what; begin(v, h, q.rate); const float k = h->vol / 1000.f * .62f * fxVol * 4096; v.l = (int)(q.l * k); v.r = (int)(q.r * k); v.wait = (int)(q.wait * K.out); }
    for (int i = 0; i < VOICES; i++) if (voice[i].h && !mix(voice[i], dry, wet, n, false)) voice[i].h = 0;
    for (int i = 0; i < HUMS; i++) { humVol[i] += (humTo[i] * fxVol - humVol[i]) * (1 - expf(-dt / .7f)); if (!K.hum[i] || humVol[i] < .005f) continue; Voice& v = hum_[i]; if (v.h != K.hum[i]) begin(v, K.hum[i], 1); v.l = v.r = (int)(humVol[i] * v.h->vol / 1000.f * .62f * 4096); static int32_t none[N]; mix(v, dry, none, n, true); }
    { const int k = (int)(room_ * 1.5f * 256); int a = echoAt; for (int i = 0; i < n; i++, a = (a + 1) & (DELAY - 1)) { const int l = echoL[(a - 2351) & (DELAY - 1)], r = echoR[(a - 3083) & (DELAY - 1)], l2 = echoL[(a - 1187) & (DELAY - 1)], r2 = echoR[(a - 1553) & (DELAY - 1)]; soakL += (l - soakL) >> 1; soakR += (r - soakR) >> 1; int x = (wet[i] >> 1) + ((soakR * 118) >> 8), y = (wet[i] >> 1) + ((soakL * 118) >> 8); echoL[a] = x > 32767 ? 32767 : x < -32768 ? -32768 : x; echoR[a] = y > 32767 ? 32767 : y < -32768 ? -32768 : y; dry[i * 2] += ((l + (l2 >> 1)) * k) >> 9; dry[i * 2 + 1] += ((r + (r2 >> 1)) * k) >> 9; } echoAt = a; }
    for (int i = 0; i < SONGS; i++) { Tune& t = tune[i]; if (!K.song[i]) continue; const float to = songTo[i]; const bool with = i == SONG_fight; t.vol += (to - t.vol) * (1 - expf(-dt / (with ? to > 0 ? .25f : .9f : to > 0 ? .35f : .5f))); const bool on = with ? tune[SONG_dungeon].on : t.vol > .004f || to > 0; if (!on) { t.on = false; continue; }   // the drums always run in time with the tune under them, heard or not
      if (!t.on || t.h != K.song[i]) begin(t, K.song[i]); t.on = true; mix(t, dry, n, t.vol > .004f ? (int)(t.vol * 4096) : 0); }
    for (int i = 0; i < n * 2; i++) out[i] = soft(dry[i]); out += n * 2; frames -= n;
  }
}
