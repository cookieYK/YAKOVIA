// Yakovia for two screens. Everything in core/ is plain C++: no console, window or graphics library.
// A device gives it buttons and time, and gets back lists of coloured triangles for each screen.
#pragma once
#include <stdint.h>

struct Vtx { float x, y, z; uint8_t r, g, b, a; };           // 16 bytes, colour already lit
struct Buf { Vtx* v; int n, cap; bool full; };                // triangles, counter-clockwise from the front

struct Input {
  float mx, my;                                               // stick, -1 to 1, up is +my
  float turn;                                                 // camera, -1 to 1
  bool attack, roll, jump, lock;                              // true on the frame it goes down
  bool attackHeld;
  bool tap; int tx, ty;                                       // new touch on the lower screen, in its pixels
};
struct Perf { float fps, cpuMs, gpuMs; };                     // measured by the device, shown on the lower screen
struct Screens { int topW, topH, botW, botH; };
struct Camera { float eye[3], at[3]; float fovY; };           // fovY in radians, up is +y
struct Frame {                                                // where to draw this frame. The caller owns the memory
  Buf solid, clear, top, bot;                                 // 3D, 3D see-through (no depth writes), and flat pixels for each screen
  Camera cam;
};

enum { ROOM_VERTS = 24000, SOLID_VERTS = 30000, CLEAR_VERTS = 6000, TOP_VERTS = 9000, BOT_VERTS = 18000 };

void coreInit(uint32_t seed, Screens s);
void coreRoom(Buf& b);                                        // the room never changes: build it once
void coreTick(float dt, const Input& in);
void coreDraw(Frame& f, const Perf& p);

// for the checks in host/
struct Peek { float px, pz, py; int hp, foes, kills, falls; float foeX, foeZ; bool inRoom; };
Peek corePeek();
