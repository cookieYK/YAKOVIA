// Yakovia for two screens. Everything in core/ is plain C++: no console, window or graphics library.
// A device gives it buttons and time, and gets back lists of coloured triangles for each screen.
#pragma once
#include <stdint.h>

struct Vtx { float x, y, z; uint8_t r, g, b, a; };           // 16 bytes, colour already lit
struct Buf { Vtx* v; int n, cap; bool full, fresh; };         // triangles, counter-clockwise from the front. fresh: written since the device last looked

struct Input {
  float mx, my;                                               // stick, -1 to 1, up is +my
  float turn;                                                 // camera, -1 to 1
  bool attack, roll, jump, lock;                              // true on the frame it goes down
  bool attackHeld;
  bool tap; int tx, ty;                                       // new touch on the lower screen, in its pixels
};
struct Perf { float fps, cpuMs, gpuMs; };                     // measured by the device, shown on the lower screen
struct Screens { int topW, topH, botW, botH; };
struct Camera { float eye[3], at[3]; float fovY; };           // fovY in radians, up is +y. For a 3D screen, put the glass at the distance from eye to at
struct RoomDraw { int slot; float x, z, light; };             // draw rooms[slot] moved by x and z, with its colours times light
struct Frame {                                                // where to draw this frame. The caller owns the memory
  Buf solid, clear, top, bot;                                 // 3D, 3D see-through (no depth writes), and flat pixels for each screen
  RoomDraw rooms[3]; int roomN;
  Camera cam;
};

enum { ROOM_SLOTS = 6, ROOM_VERTS = 26000, SOLID_VERTS = 42000, CLEAR_VERTS = 12000, TOP_VERTS = 9000, BOT_VERTS = 18000 };

// Rooms are built ahead of you, a little each frame, into these six buffers. One is never rewritten within two frames of being drawn
void coreInit(uint32_t seed, Screens s, Buf rooms[ROOM_SLOTS]);
void coreTick(float dt, const Input& in);
void coreDraw(Frame& f, const Perf& p);
