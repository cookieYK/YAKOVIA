// Every sound the game can make. The names are the ones in ../lib/sound.js, which works them out; tools/sounds.js reads this list and packs them
#pragma once
#define SOUND_LIST(X) X(step_stone) X(step_wood) X(armor) X(jump) X(roll) X(land) X(swing) X(swing_big) X(swing_dash) X(punch) X(steel) X(draw) X(loose) X(crossbow) X(cast) X(cast_big) X(arc_hit) X(arc_big) X(arc_call) X(arc_charge) X(gem_hit) X(gem_go) X(gem_big) \
  X(hit_soft) X(hit_body) X(hit_hide) X(crit) X(arrow_hit) X(zap) X(die_soft) X(die_body) X(hurt) X(beat) X(fell) X(crumble) X(crate) X(crate_break) X(boom) X(fire) X(ice) X(rain) X(fall) X(hop) X(slurp) X(growl_low) X(roar_dog) X(howl) X(bark) X(paw) \
  X(gate) X(gate_up) X(chest) X(coin) X(gel) X(metal) X(cloth) X(core) X(heart) X(gear) X(rare) X(potion) X(drink) X(buff) X(tap) X(book) X(page) X(wear_metal) X(wear_cloth) X(no) X(level) X(victory) X(lock) X(unlock) X(ready) X(rumble) X(drip)
#define LOOP_LIST(X) X(cave)
#define SONG_LIST(X) X(dungeon) X(fight) X(boss) X(outside)
#define S_(n) S_##n,
#define L_(n) HUM_##n,
#define M_(n) SONG_##n,
enum Sound { SOUND_LIST(S_) SOUNDS }; enum Hum { LOOP_LIST(L_) HUMS }; enum Song { SONG_LIST(M_) SONGS };
#undef S_
#undef L_
#undef M_

void sfx(int what, float vol = 1, float rate = 1, float wait = 0);                              // right here
void sfxAt(int what, float x, float z, float vol = 1, float rate = 1, float wait = 0);          // over there: quieter and to one side
void soundTick(float dt);                                     // the music and what goes on under everything
