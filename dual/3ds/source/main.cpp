// Nintendo 3DS: hands buttons, touch and time to the shared game in ../core and puts its triangles on the two screens
#include <3ds.h>
#include <citro3d.h>
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/stat.h>
#include "../../core/core.h"
#include "flat_shbin.h"

void audioStart(); void audioStop();                          // audio.cpp

#define CLEAR_TOP 0x071218FF
#define TRANSFER (GX_TRANSFER_FLIP_VERT(0) | GX_TRANSFER_OUT_TILED(0) | GX_TRANSFER_RAW_COPY(0) | GX_TRANSFER_IN_FORMAT(GX_TRANSFER_FMT_RGBA8) | GX_TRANSFER_OUT_FORMAT(GX_TRANSFER_FMT_RGB8) | GX_TRANSFER_SCALING(GX_TRANSFER_SCALE_NO))

static int uProjection;
static C3D_Mtx flatTop, flatBot;
static bool short_ = false;                                   // ran out of memory
static Buf take(int n) { Buf b = {(Vtx*)linearAlloc(n * sizeof(Vtx)), 0, n, false, false}; if (!b.v) short_ = true; return b; }
static void send(const Buf& b) { if (b.n) GSPGPU_FlushDataCache(b.v, b.n * sizeof(Vtx)); }

static void draw(const Buf& b) {
	if (!b.n) return;
	C3D_BufInfo* info = C3D_GetBufInfo();
	BufInfo_Init(info);
	BufInfo_Add(info, b.v, sizeof(Vtx), 2, 0x10);
	C3D_DrawArrays(GPU_TRIANGLES, 0, b.n);
}

// the camera as a matrix: right, up and back
static void view(C3D_Mtx* m, const Camera& c) {
	float f[3], r[3], u[3], l = 0;
	for (int i = 0; i < 3; i++) { f[i] = c.at[i] - c.eye[i]; l += f[i] * f[i]; }
	l = sqrtf(l); for (int i = 0; i < 3; i++) f[i] /= l;
	l = sqrtf(f[0] * f[0] + f[2] * f[2]); r[0] = -f[2] / l; r[1] = 0; r[2] = f[0] / l;
	u[0] = r[1] * f[2] - r[2] * f[1]; u[1] = r[2] * f[0] - r[0] * f[2]; u[2] = r[0] * f[1] - r[1] * f[0];
	const float* e = c.eye;
	m->r[0] = FVec4_New(r[0], r[1], r[2], -(r[0] * e[0] + r[1] * e[1] + r[2] * e[2]));
	m->r[1] = FVec4_New(u[0], u[1], u[2], -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]));
	m->r[2] = FVec4_New(-f[0], -f[1], -f[2], f[0] * e[0] + f[1] * e[1] + f[2] * e[2]);
	m->r[3] = FVec4_New(0, 0, 0, 1);
}

// the same view from a little to the side, slanted so that things at distance `far` stay where they are on the screen.
// (Mtx_PerspStereoTilt is meant for this, but keeps still what is about half as far away)
static void oneEye(C3D_Mtx* out, const C3D_Mtx& lens, const C3D_Mtx& eye, float side, float far) {
	C3D_Mtx slant, m;
	Mtx_Identity(&slant);
	slant.r[0].z = -side / far;
	slant.r[0].w = -side;
	Mtx_Multiply(&m, &slant, &eye);
	Mtx_Multiply(out, &lens, &m);
}

// everything but the writing is drawn as it is; rooms further off are dimmed by the colour given here
static void dim(float k) { const u32 v = (u32)(k < 0 ? 0 : k > 1 ? 255 : k * 255); C3D_TexEnvColor(C3D_GetTexEnv(0), v | v << 8 | v << 16 | 0xFF000000); }

static void scene(C3D_RenderTarget* to, const Frame& f, const Buf* rooms, const C3D_Mtx& world) {
	C3D_RenderTargetClear(to, C3D_CLEAR_ALL, CLEAR_TOP, 0);
	C3D_FrameDrawOn(to);
	C3D_CullFace(GPU_CULL_BACK_CCW);
	C3D_DepthTest(true, GPU_GREATER, GPU_WRITE_ALL);
	for (int i = 0; i < f.roomN; i++) {
		C3D_Mtx m, put;
		Mtx_Identity(&put);
		put.r[0].w = f.rooms[i].x;
		put.r[2].w = f.rooms[i].z;
		Mtx_Multiply(&m, &world, &put);
		C3D_FVUnifMtx4x4(GPU_VERTEX_SHADER, uProjection, &m);
		dim(f.rooms[i].light);
		draw(rooms[f.rooms[i].slot]);
	}
	dim(1);
	C3D_FVUnifMtx4x4(GPU_VERTEX_SHADER, uProjection, &world);
	draw(f.solid);
	C3D_DepthTest(true, GPU_GREATER, GPU_WRITE_COLOR);
	draw(f.clear);
	C3D_CullFace(GPU_CULL_NONE);
	C3D_DepthTest(false, GPU_ALWAYS, GPU_WRITE_COLOR);
	C3D_FVUnifMtx4x4(GPU_VERTEX_SHADER, uProjection, &flatTop);
	draw(f.top);
}

// your save, on the SD card. The new one is written beside the old one first, so losing power never costs both
#define SAVE "sdmc:/3ds/yakovia-save.bin"
#define FRESH "sdmc:/3ds/yakovia-save.new"
static int readAll(const char* path, void* to, int most) { FILE* f = fopen(path, "rb"); if (!f) return 0; const int n = fread(to, 1, most, f); fclose(f); return n; }
static int load(void* to, int most) { int n = readAll(SAVE, to, most); if (!coreSaveOk(to, n)) n = readAll(FRESH, to, most); return n; }
static void keep(bool leaving) {
	int n;
	const void* p = coreSave(&n, leaving);
	if (!p) return;
	FILE* f = fopen(FRESH, "wb");
	if (!f) return;
	const bool ok = fwrite(p, 1, n, f) == (size_t)n;
	if (fclose(f) || !ok) return;
	remove(SAVE);
	rename(FRESH, SAVE);
}

int main() {
	mkdir("sdmc:/3ds", 0777);
	osSetSpeedupEnable(true);                                 // full speed on a New 3DS, nothing on the others
	gfxInitDefault();
	gfxSet3D(true);                                           // the slider on the side; a 2DS just shows the left picture
	C3D_Init(C3D_DEFAULT_CMDBUF_SIZE);
	C3D_RenderTarget* top = C3D_RenderTargetCreate(240, 400, GPU_RB_RGBA8, GPU_RB_DEPTH24_STENCIL8);
	C3D_RenderTarget* topR = C3D_RenderTargetCreate(240, 400, GPU_RB_RGBA8, GPU_RB_DEPTH24_STENCIL8);
	C3D_RenderTarget* bot = C3D_RenderTargetCreate(240, 320, GPU_RB_RGBA8, GPU_RB_DEPTH24_STENCIL8);

	const Screens screens = {400, 240, 320, 240};
	Buf rooms[ROOM_SLOTS];
	for (int i = 0; i < ROOM_SLOTS; i++) rooms[i] = take(ROOM_VERTS);
	Frame frames[2];                                          // one is drawn while the next is written
	for (int i = 0; i < 2; i++) { frames[i].solid = take(SOLID_VERTS); frames[i].clear = take(CLEAR_VERTS); frames[i].top = take(TOP_VERTS); frames[i].bot = take(BOT_VERTS); }

	DVLB_s* code = DVLB_ParseFile((u32*)flat_shbin, flat_shbin_size);
	shaderProgram_s program;
	shaderProgramInit(&program);
	shaderProgramSetVsh(&program, &code->DVLE[0]);

	if (!top || !topR || !bot || short_) {                             // say so instead of crashing
		C3D_Fini();
		gfxSet3D(false);
		consoleInit(GFX_TOP, NULL);
		printf("Yakovia could not get enough memory.\n\nClose other software and try again.\n\nPress START to leave.");
		while (aptMainLoop()) { hidScanInput(); if (hidKeysDown() & KEY_START) break; gfxFlushBuffers(); gfxSwapBuffers(); gspWaitForVBlank(); }
		gfxExit();
		return 1;
	}
	C3D_RenderTargetSetOutput(top, GFX_TOP, GFX_LEFT, TRANSFER);
	C3D_RenderTargetSetOutput(topR, GFX_TOP, GFX_RIGHT, TRANSFER);
	C3D_RenderTargetSetOutput(bot, GFX_BOTTOM, GFX_LEFT, TRANSFER);
	C3D_BindProgram(&program);
	uProjection = shaderInstanceGetUniformLocation(program.vertexShader, "projection");
	C3D_AttrInfo* attr = C3D_GetAttrInfo();
	AttrInfo_Init(attr);
	AttrInfo_AddLoader(attr, 0, GPU_FLOAT, 3);
	AttrInfo_AddLoader(attr, 1, GPU_UNSIGNED_BYTE, 4);
	C3D_TexEnv* env = C3D_GetTexEnv(0);
	C3D_TexEnvInit(env);
	C3D_TexEnvSrc(env, C3D_Both, GPU_PRIMARY_COLOR, GPU_CONSTANT, (GPU_TEVSRC)0);
	C3D_TexEnvFunc(env, C3D_Both, GPU_MODULATE);
	C3D_AlphaBlend(GPU_BLEND_ADD, GPU_BLEND_ADD, GPU_SRC_ALPHA, GPU_ONE_MINUS_SRC_ALPHA, GPU_ONE, GPU_ONE_MINUS_SRC_ALPHA);

	Mtx_OrthoTilt(&flatTop, 0.0f, 400.0f, 240.0f, 0.0f, 0.0f, 1.0f, true);
	Mtx_OrthoTilt(&flatBot, 0.0f, 320.0f, 240.0f, 0.0f, 0.0f, 1.0f, true);

	static u8 saved[8192];
	coreInit((u32)osGetTime(), screens, rooms, saved, load(saved, sizeof saved));

	audioStart();

	Perf perf = {60, 0, 0};
	u64 last = svcGetSystemTick();
	int n = 0;
	while (aptMainLoop()) {
		hidScanInput();
		const u32 down = hidKeysDown(), held = hidKeysHeld();
		if (down & KEY_START) break;
		const u64 now = svcGetSystemTick();
		const float dt = (float)((now - last) / (double)SYSCLOCK_ARM11);
		last = now;
		if (dt > 0.0001f) perf.fps += (1 / dt - perf.fps) * 0.05f;

		Input in = {};
		circlePosition c;
		hidCircleRead(&c);
		in.mx = c.dx / 150.0f;
		in.my = c.dy / 150.0f;
		in.turn = (held & KEY_DRIGHT ? 1.0f : 0.0f) - (held & KEY_DLEFT ? 1.0f : 0.0f);
		in.attack = down & (KEY_Y | KEY_R);
		in.attackHeld = held & (KEY_Y | KEY_R);
		in.spell = down & KEY_X;
		in.drink = down & KEY_DUP;
		in.swap = down & KEY_DDOWN;
		in.roll = down & KEY_B;
		in.jump = down & KEY_A;
		in.lock = down & KEY_L;
		if (down & KEY_TOUCH) { touchPosition t; hidTouchRead(&t); in.tap = true; in.tx = t.px; in.ty = t.py; }

		Frame& f = frames[n];
		n ^= 1;
		coreTick(dt, in);
		coreDraw(f, perf);
		keep(false);
		for (int i = 0; i < ROOM_SLOTS; i++) if (rooms[i].fresh) { send(rooms[i]); rooms[i].fresh = false; }
		send(f.solid); send(f.clear); send(f.top); send(f.bot);
		perf.cpuMs += ((float)((svcGetSystemTick() - now) * 1000.0 / SYSCLOCK_ARM11) - perf.cpuMs) * 0.1f;

		// two eyes when the slider is up. What you are looking at sits at the depth of the screen
		const float apart = osGet3DSliderState() * 0.45f;
		float far = 0;
		for (int i = 0; i < 3; i++) far += (f.cam.at[i] - f.cam.eye[i]) * (f.cam.at[i] - f.cam.eye[i]);
		far = sqrtf(far);
		C3D_Mtx lens, eye, both, world;
		view(&eye, f.cam);
		Mtx_PerspTilt(&lens, f.cam.fovY, C3D_AspectRatioTop, 1.0f, 40.0f, false);
		Mtx_Multiply(&both, &lens, &eye);

		C3D_FrameBegin(C3D_FRAME_SYNCDRAW);
		if (apart > 0) {
			oneEye(&world, lens, eye, -apart / 2, far);
			scene(top, f, rooms, world);
			oneEye(&world, lens, eye, apart / 2, far);
			scene(topR, f, rooms, world);
		} else scene(top, f, rooms, both);
		C3D_RenderTargetClear(bot, C3D_CLEAR_ALL, 0x000000FF, 0);
		C3D_FrameDrawOn(bot);
		C3D_FVUnifMtx4x4(GPU_VERTEX_SHADER, uProjection, &flatBot);
		draw(f.bot);
		C3D_FrameEnd(0);
		perf.gpuMs += (C3D_GetDrawingTime() - perf.gpuMs) * 0.1f;
	}
	keep(true);
	audioStop();
	shaderProgramFree(&program);
	DVLB_Free(code);
	C3D_Fini();
	gfxExit();
	return 0;
}
