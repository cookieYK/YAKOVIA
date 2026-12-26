#include "draw.h"
static uint8_t u8(float v) { return (uint8_t)(clampf(v, 0, 1) * 255 + .5f); }
static bool room(Buf& b, int n) { if (b.n + n > b.cap) { b.full = true; return false; } return true; }
static inline void put(Buf& b, V3 p, const uint8_t* c) { Vtx& v = b.v[b.n++]; v.x = p.x; v.y = p.y; v.z = p.z; v.r = c[0]; v.g = c[1]; v.b = c[2]; v.a = c[3]; }

Col lit(Col c, V3 n) {
  static const V3 sun = unit(v3(-4, 11, 5));
  const float up = n.y * .5f + .5f, d = dot(n, sun), s = d > 0 ? d * .78f : 0;
  Col k = {c.r * ((.30f + .42f * up) * 1.05f + s * .95f), c.g * ((.27f + .52f * up) * 1.05f + s), c.b * ((.34f + .56f * up) * 1.05f + s * 1.08f)};
  return k;
}
void tri(Buf& b, V3 p, V3 q, V3 r, Col cp, Col cq, Col cr, float a) {
  if (!room(b, 3)) return;
  const uint8_t A = u8(a), x[4] = {u8(cp.r), u8(cp.g), u8(cp.b), A}, y[4] = {u8(cq.r), u8(cq.g), u8(cq.b), A}, z[4] = {u8(cr.r), u8(cr.g), u8(cr.b), A};
  put(b, p, x); put(b, q, y); put(b, r, z);
}
void quad4(Buf& b, V3 p, V3 q, V3 r, V3 s, Col cp, Col cq, Col cr, Col cs, float a) { tri(b, p, q, r, cp, cq, cr, a); tri(b, r, s, p, cr, cs, cp, a); }
void quad(Buf& b, V3 p, V3 q, V3 r, V3 s, Col c, float a) { quad4(b, p, q, r, s, c, c, c, c, a); }

// corners are numbered by their signs: bit 0 x, bit 1 y, bit 2 z
static const uint8_t FACE[6][4] = {{5, 1, 3, 7}, {0, 4, 6, 2}, {6, 7, 3, 2}, {0, 1, 5, 4}, {4, 5, 7, 6}, {1, 0, 2, 3}};
static void corners(V3* o, const M& m, V3 s, V3 at) {
  const V3 c = mPt(m, at), x = m.x * (s.x * .5f), y = m.y * (s.y * .5f), z = m.z * (s.z * .5f);
  for (int i = 0; i < 8; i++) o[i] = c + x * (i & 1 ? 1.f : -1.f) + y * (i & 2 ? 1.f : -1.f) + z * (i & 4 ? 1.f : -1.f);
}
void box(Buf& b, const M& m, V3 s, V3 at, Col c, const Paint& p, bool line) {
  if (!room(b, line ? 72 : 36)) return;
  V3 v[8]; corners(v, m, s, at);
  const V3 n[3] = {unit(m.x), unit(m.y), unit(m.z)};
  for (int f = 0; f < 6; f++) {
    const V3 d = f & 1 ? n[f / 2] * -1 : n[f / 2];
    Col k = mix(lit(c, d), c, p.glow); k = mix(k, p.to, p.flash);
    const uint8_t q[4] = {u8(k.r), u8(k.g), u8(k.b), u8(p.alpha)};
    const uint8_t* F = FACE[f];
    put(b, v[F[0]], q); put(b, v[F[1]], q); put(b, v[F[2]], q); put(b, v[F[2]], q); put(b, v[F[3]], q); put(b, v[F[0]], q);
  }
  if (!line) return;
  // the ink outline: the same box a little bigger, seen from the inside
  corners(v, m, v3(s.x + .034f, s.y + .034f, s.z + .034f), at);
  const uint8_t ink[4] = {0x1d, 0x16, 0x26, 255};
  for (int f = 0; f < 6; f++) { const uint8_t* F = FACE[f]; put(b, v[F[2]], ink); put(b, v[F[1]], ink); put(b, v[F[0]], ink); put(b, v[F[0]], ink); put(b, v[F[3]], ink); put(b, v[F[2]], ink); }
}
void disc(Buf& b, float x, float y, float z, float r, Col c, float mid, float edge, int sides) {
  if (!room(b, sides * 3)) return;
  const uint8_t m[4] = {u8(c.r), u8(c.g), u8(c.b), u8(mid)}, e[4] = {m[0], m[1], m[2], u8(edge)};
  for (int i = 0; i < sides; i++) {
    const float a = i * 2 * PI_ / sides, q = (i + 1) * 2 * PI_ / sides;
    put(b, v3(x, y, z), m); put(b, v3(x + sinf(a) * r, y, z + cosf(a) * r), e); put(b, v3(x + sinf(q) * r, y, z + cosf(q) * r), e);
  }
}
void ringFlat(Buf& b, float x, float y, float z, float r0, float r1, Col c, float a, int sides) {
  for (int i = 0; i < sides; i++) {
    const float p = i * 2 * PI_ / sides, q = (i + 1) * 2 * PI_ / sides, sp = sinf(p), cp = cosf(p), sq = sinf(q), cq = cosf(q);
    quad(b, v3(x + sp * r0, y, z + cp * r0), v3(x + sp * r1, y, z + cp * r1), v3(x + sq * r1, y, z + cq * r1), v3(x + sq * r0, y, z + cq * r0), c, a);
  }
}

// ---------- flat ----------
void rect(Buf& b, float x, float y, float w, float h, uint32_t c, float a) {
  if (!room(b, 6)) return;
  const uint8_t k[4] = {(uint8_t)(c >> 16), (uint8_t)(c >> 8), (uint8_t)c, u8(a)};
  const V3 p = v3(x, y, .5f), q = v3(x + w, y, .5f), r = v3(x + w, y + h, .5f), s = v3(x, y + h, .5f);
  put(b, p, k); put(b, s, k); put(b, r, k); put(b, r, k); put(b, q, k); put(b, p, k);
}
// five columns a letter, lowest bit at the top
static const uint8_t FONT[59][5] = {
  {0,0,0,0,0},{0,0,0x5F,0,0},{0,7,0,7,0},{0x14,0x7F,0x14,0x7F,0x14},{0x24,0x2A,0x7F,0x2A,0x12},{0x23,0x13,8,0x64,0x62},{0x36,0x49,0x56,0x20,0x50},{0,0,7,0,0},
  {0,0x1C,0x22,0x41,0},{0,0x41,0x22,0x1C,0},{0x2A,0x1C,0x7F,0x1C,0x2A},{8,8,0x3E,8,8},{0,0x40,0x30,0,0},{8,8,8,8,8},{0,0x60,0x60,0,0},{0x20,0x10,8,4,2},
  {0x3E,0x51,0x49,0x45,0x3E},{0,0x42,0x7F,0x40,0},{0x72,0x49,0x49,0x49,0x46},{0x21,0x41,0x49,0x4D,0x33},{0x18,0x14,0x12,0x7F,0x10},{0x27,0x45,0x45,0x45,0x39},{0x3C,0x4A,0x49,0x49,0x31},{0x41,0x21,0x11,9,7},
  {0x36,0x49,0x49,0x49,0x36},{0x46,0x49,0x49,0x29,0x1E},{0,0,0x14,0,0},{0,0x40,0x34,0,0},{0,8,0x14,0x22,0x41},{0x14,0x14,0x14,0x14,0x14},{0,0x41,0x22,0x14,8},{2,1,0x59,9,6},
  {0x3E,0x41,0x5D,0x59,0x4E},{0x7C,0x12,0x11,0x12,0x7C},{0x7F,0x49,0x49,0x49,0x36},{0x3E,0x41,0x41,0x41,0x22},{0x7F,0x41,0x41,0x41,0x3E},{0x7F,0x49,0x49,0x49,0x41},{0x7F,9,9,9,1},{0x3E,0x41,0x41,0x51,0x73},
  {0x7F,8,8,8,0x7F},{0,0x41,0x7F,0x41,0},{0x20,0x40,0x41,0x3F,1},{0x7F,8,0x14,0x22,0x41},{0x7F,0x40,0x40,0x40,0x40},{0x7F,2,0x1C,2,0x7F},{0x7F,4,8,0x10,0x7F},{0x3E,0x41,0x41,0x41,0x3E},
  {0x7F,9,9,9,6},{0x3E,0x41,0x51,0x21,0x5E},{0x7F,9,0x19,0x29,0x46},{0x26,0x49,0x49,0x49,0x32},{1,1,0x7F,1,1},{0x3F,0x40,0x40,0x40,0x3F},{0x1F,0x20,0x40,0x20,0x1F},{0x3F,0x40,0x38,0x40,0x3F},
  {0x63,0x14,8,0x14,0x63},{3,4,0x78,4,3},{0x61,0x59,0x49,0x4D,0x43}};
int textW(const char* s, int k) { int n = 0; while (s[n]) n++; return n ? (n * 6 - 1) * k : 0; }
void text(Buf& b, float x, float y, const char* s, int k, uint32_t c, bool shadow, float a) {
  if (shadow) { text(b, x + k, y + k, s, k, 0x0b0714, false, a * .85f); }
  for (; *s; s++, x += 6 * k) {
    int i = *s; if (i >= 'a' && i <= 'z') i -= 32; i -= 32; if (i < 0 || i > 58) continue;
    for (int cx = 0; cx < 5; cx++) { const int bits = FONT[i][cx]; for (int y0 = 0; y0 < 7;) { if (!(bits >> y0 & 1)) { y0++; continue; } int y1 = y0; while (y1 < 7 && bits >> y1 & 1) y1++; rect(b, x + cx * k, y + y0 * k, k, (y1 - y0) * k, c, a); y0 = y1; } }
  }
}
void heart(Buf& b, float x, float y, int k, bool on) {
  static const int8_t R[8][4] = {{1, 0, 3, 1}, {5, 0, 3, 1}, {0, 1, 9, 3}, {1, 4, 7, 1}, {2, 5, 5, 1}, {3, 6, 3, 1}, {4, 7, 1, 1}, {0, 0, 0, 0}};
  for (int i = 0; i < 7; i++) rect(b, x + (R[i][0] + 1) * k, y + (R[i][1] + 1) * k, R[i][2] * k, R[i][3] * k, 0x0b0714, .8f);
  for (int i = 0; i < 7; i++) rect(b, x + R[i][0] * k, y + R[i][1] * k, R[i][2] * k, R[i][3] * k, on ? 0xff5d7a : 0x4a3a5c);
  if (on) rect(b, x + 1 * k, y + 1 * k, 2 * k, k, 0xffc4d0);
}
