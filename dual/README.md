# Yakovia for two screens

A native version for devices with two screens, starting with the Nintendo 3DS. The web game needs a modern
browser, so this one is written again in C++.

**This is a test build:** all of The Stairwell with its boss, every weapon and its spell, armor, chests, levels, potions, your bag,
harder difficulties, saving, sound and music. No towns, other dungeons or online play yet.

- `core/`: the game, both screens included. It knows nothing about any device: it takes buttons and time, and gives back coloured triangles.
  `dungeon` plans the floors, `stage` builds the rooms, `hero`, `foes`, `boss`, `shots` and `fx` are what moves in them,
  `kit` is what you own (gear, levels, loot, the save), `art` is how things look, `sound` plays the sounds and music, `hud` is the writing and the lower screen, and `game` ties them together
- `3ds/`: the thin layer that puts those triangles on a 3DS
- `host/check.sh <folder>`: plays six whole dungeons on a computer, checks them and saves pictures of both screens
- `host/same.js`: opens the web game and checks that a dungeon number gives exactly the same dungeon in both
- `download/yakovia.3dsx`: the build the QR code points to

**The goal is to play online with everyone else**, in the same worlds as the web, Android and desktop versions. So speeds, damage,
timings and dungeons are kept the same as the web game's (don't build `dungeon.cpp` with `-ffast-math`, or they drift apart), and online play will use the messages `server/` already passes on.

## Playing it on a 3DS

It needs custom firmware. In FBI (2.4.13 or newer) choose Remote Install, Scan QR Code, then open Yakovia from the
Homebrew Launcher. Or copy `yakovia.3dsx` into the `3ds` folder of the SD card.

| Button | Does |
|---|---|
| Circle Pad | Move |
| Y or R | Attack. Three in a row ends in a big one, and right after a roll the sword dashes |
| X | The spell of the weapon you hold |
| B | Roll |
| A | Jump |
| L | Lock on |
| D-pad left and right | Turn the camera |
| D-pad up | Drink a potion |
| D-pad down | Switch to the next weapon you carry |
| 3D slider | Depth |
| Touch screen | Map, bag, skills and this run. Quick items and the spell are always along the bottom |
| START | Leave |

Your save is `3ds/yakovia-save.bin` on the SD card. It is only on this console: it is not the one from the web game.

**No sound?** The 3DS needs a copy of its own sound program on the SD card. Run the DSP1 homebrew app once, then start Yakovia again. The Run page says so when it is missing.

## Building

With devkitPro's `3ds-dev` packages (or its `devkitpro/devkitarm` Docker image), run `make` in `3ds/`, then copy
`yakovia.3dsx` to `download/`. It also needs Node.js and ffmpeg, to pack the sounds and music (`tools/sounds.js`).

## Bringing it to another device

Write a layer like `3ds/source/main.cpp`: call `coreInit` with the size of both screens and room for six built rooms, then
`coreTick` and `coreDraw` every frame, and write what `coreSave` gives you to storage. Draw the rooms it names, each at its own place and brightness, then the four lists it fills. `core/core.h` is the whole interface.
