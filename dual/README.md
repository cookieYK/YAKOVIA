# Yakovia for two screens

A native version for devices with two screens, starting with the Nintendo 3DS. The web game needs a modern
browser, so this one is written again in C++.

**This is a test build:** one room of The Stairwell, one kind of enemy, no sound and no saving. It is here to find out how
much an original 3DS can draw.

- `core/`: the game, both screens included. It knows nothing about any device: it takes buttons and time, and gives back coloured triangles
- `3ds/`: the thin layer that puts those triangles on a 3DS
- `host/check.sh <folder>`: plays the game on a computer, checks it and saves pictures of both screens
- `download/yakovia.3dsx`: the build the QR code points to

**The goal is to play online with everyone else**, in the same worlds as the web, Android and desktop versions. So speeds, damage,
timings and room shapes are kept the same as the web game's, and online play will use the messages `server/` already passes on.

## Playing it on a 3DS

It needs custom firmware. In FBI (2.4.13 or newer) choose Remote Install, Scan QR Code, then open Yakovia from the
Homebrew Launcher. Or copy `yakovia.3dsx` into the `3ds` folder of the SD card.

| Button | Does |
|---|---|
| Circle Pad | Move |
| Y, X or R | Attack. Three in a row ends in a slam, and right after a roll it is a dash |
| B | Roll |
| A | Jump |
| L | Lock on |
| D-pad left and right | Turn the camera |
| Touch screen | Add or remove enemies, restart |
| START | Leave |

## Building

With devkitPro's `3ds-dev` packages (or its `devkitpro/devkitarm` Docker image), run `make` in `3ds/`, then copy
`yakovia.3dsx` to `download/`.

## Bringing it to another device

Write a layer like `3ds/source/main.cpp`: call `coreInit` with the size of both screens, `coreRoom` once, then `coreTick`
and `coreDraw` every frame, and draw the four lists it fills. `core/core.h` is the whole interface.
