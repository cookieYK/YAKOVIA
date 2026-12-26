// Sound on the 3DS: a thread of its own keeps a few short stretches ready for the sound chip
#include <3ds.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "../../core/core.h"

enum { STRETCHES = 4, LONG = 384, RATE = 24000 };             // 16 ms each. The music is made for this rate, and the chip does the rest
static Thread thread_;
static LightEvent more;
static volatile bool stop_;
static ndspWaveBuf waves[STRETCHES];
static s16* mem;
static void* pack;

static void chip(void*) { LightEvent_Signal(&more); }

static void run(void*) {
	FILE* f = fopen("romfs:/sounds.bin", "rb");               // read here, so the game does not wait for it
	if (f) {
		fseek(f, 0, SEEK_END);
		const long n = ftell(f);
		fseek(f, 0, SEEK_SET);
		pack = n > 0 ? malloc(n) : NULL;
		if (pack && fread(pack, 1, n, f) == (size_t)n) coreSound(pack, n, RATE);
		fclose(f);
	}
	while (!stop_) {
		for (int i = 0; i < STRETCHES; i++) {
			ndspWaveBuf& w = waves[i];
			if (w.status != NDSP_WBUF_FREE && w.status != NDSP_WBUF_DONE) continue;
			coreAudio(w.data_pcm16, LONG);
			DSP_FlushDataCache(w.data_pcm16, LONG * 4);
			ndspChnWaveBufAdd(0, &w);
		}
		LightEvent_WaitTimeout(&more, 20000000);
	}
}

void audioStart() {
	romfsInit();
	if (R_FAILED(ndspInit())) { coreQuiet = true; return; }   // the console's own sound program was never copied to the card
	mem = (s16*)linearAlloc(STRETCHES * LONG * 4);
	if (!mem) { ndspExit(); return; }
	memset(mem, 0, STRETCHES * LONG * 4);
	ndspSetOutputMode(NDSP_OUTPUT_STEREO);
	ndspChnReset(0);
	ndspChnSetInterp(0, NDSP_INTERP_POLYPHASE);
	ndspChnSetRate(0, RATE);
	ndspChnSetFormat(0, NDSP_FORMAT_STEREO_PCM16);
	float mix[12] = {1, 1};
	ndspChnSetMix(0, mix);
	memset(waves, 0, sizeof waves);
	for (int i = 0; i < STRETCHES; i++) { waves[i].data_pcm16 = mem + i * LONG * 2; waves[i].nsamples = LONG; }
	LightEvent_Init(&more, RESET_ONESHOT);
	ndspSetCallback(chip, NULL);
	s32 mine = 0x30;
	svcGetThreadPriority(&mine, CUR_THREAD_HANDLE);
	thread_ = threadCreate(run, NULL, 32 * 1024, mine - 1, -2, false);   // ahead of the game: it needs little, but on time
}

void audioStop() {
	if (thread_) {
		stop_ = true;
		LightEvent_Signal(&more);
		threadJoin(thread_, U64_MAX);
		threadFree(thread_);
		ndspSetCallback(NULL, NULL);
		ndspChnWaveBufClear(0);
	}
	if (mem) { ndspExit(); linearFree(mem); }
	free(pack);
	romfsExit();
}
