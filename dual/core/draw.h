// small maths and the shapes everything is made of
#pragma once
#include "core.h"
#include <math.h>
static const float PI_ = 3.14159265f;
struct V3 { float x, y, z; };
inline V3 v3(float x, float y, float z) { V3 v = {x, y, z}; return v; }
inline V3 operator+(V3 a, V3 b) { return v3(a.x + b.x, a.y + b.y, a.z + b.z); }
inline V3 operator-(V3 a, V3 b) { return v3(a.x - b.x, a.y - b.y, a.z - b.z); }
inline V3 operator*(V3 a, float k) { return v3(a.x * k, a.y * k, a.z * k); }
inline float dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline V3 cross(V3 a, V3 b) { return v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
inline V3 unit(V3 a) { float l = sqrtf(dot(a, a)); return l > 1e-6f ? a * (1 / l) : v3(0, 1, 0); }
inline float clampf(float v, float a, float b) { return v < a ? a : v > b ? b : v; }
inline float k01(float v) { return clampf(v, 0, 1); }
inline float turnBy(float a) { return atan2f(sinf(a), cosf(a)); }

struct M { V3 x, y, z, t; };                                  // three axes and a place
inline M mAt(float x, float y, float z) { M m = {v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), v3(x, y, z)}; return m; }
inline V3 mDir(const M& m, V3 v) { return m.x * v.x + m.y * v.y + m.z * v.z; }
inline V3 mPt(const M& m, V3 v) { return mDir(m, v) + m.t; }
inline M operator*(const M& a, const M& b) { M m = {mDir(a, b.x), mDir(a, b.y), mDir(a, b.z), mPt(a, b.t)}; return m; }
inline M rotX(float a) { float c = cosf(a), s = sinf(a); M m = {v3(1, 0, 0), v3(0, c, s), v3(0, -s, c), v3(0, 0, 0)}; return m; }
inline M rotY(float a) { float c = cosf(a), s = sinf(a); M m = {v3(c, 0, -s), v3(0, 1, 0), v3(s, 0, c), v3(0, 0, 0)}; return m; }
inline M rotZ(float a) { float c = cosf(a), s = sinf(a); M m = {v3(c, s, 0), v3(-s, c, 0), v3(0, 0, 1), v3(0, 0, 0)}; return m; }
inline M rotXYZ(float x, float y, float z) { return rotX(x) * rotY(y) * rotZ(z); }   // the same order the web game uses
inline M mScale(float x, float y, float z) { M m = {v3(x, 0, 0), v3(0, y, 0), v3(0, 0, z), v3(0, 0, 0)}; return m; }

struct Col { float r, g, b; };
inline Col hex(uint32_t c) { Col k = {(c >> 16 & 255) / 255.f, (c >> 8 & 255) / 255.f, (c & 255) / 255.f}; return k; }
inline Col operator*(Col a, float k) { Col c = {a.r * k, a.g * k, a.b * k}; return c; }
inline Col mix(Col a, Col b, float k) { Col c = {a.r + (b.r - a.r) * k, a.g + (b.g - a.g) * k, a.b + (b.b - a.b) * k}; return c; }

Col lit(Col c, V3 normal);                                    // sky, ground bounce and moonlight
void tri(Buf& b, V3 p, V3 q, V3 r, Col cp, Col cq, Col cr, float a = 1);
void quad(Buf& b, V3 p, V3 q, V3 r, V3 s, Col c, float a = 1);
void quad4(Buf& b, V3 p, V3 q, V3 r, V3 s, Col cp, Col cq, Col cr, Col cs, float a = 1);
struct Paint { float flash; Col to; float glow, alpha; };     // glow 1: ignores the light
void box(Buf& b, const M& m, V3 size, V3 at, Col c, const Paint& p, bool line = false);
void disc(Buf& b, float x, float y, float z, float r, Col c, float mid, float edge, int sides = 14);
void ringFlat(Buf& b, float x, float y, float z, float r0, float r1, Col c, float a, int sides = 20);

// flat pixels, y down
void rect(Buf& b, float x, float y, float w, float h, uint32_t c, float a = 1);
int textW(const char* s, int k);
void text(Buf& b, float x, float y, const char* s, int k, uint32_t c, bool shadow = false, float a = 1);
void heart(Buf& b, float x, float y, int k, bool full);
