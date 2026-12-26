#!/bin/bash
# Makes the pack of sounds, plays the game with its sound on and leaves a recording: hear.sh <folder>
set -e
here="$(cd "$(dirname "$0")" && pwd)"; out="${1:?give a folder for the recording}"; mkdir -p "$out"; made="$(mktemp -d)"; trap 'rm -r "$made"' EXIT
node "$here/../tools/sounds.js" "$out/sounds.bin"
one() { g++ -std=gnu++11 -O2 -Wall -Wextra -Wno-misleading-indentation -fsanitize=address,undefined -c "$2" -o "$1/$(basename "$2").o"; }; export -f one
printf '%s\0' "$here"/hear.cpp "$here"/../core/*.cpp | xargs -0 -P 4 -I{} bash -c 'one "$0" "{}"' "$made"
g++ -fsanitize=address,undefined "$made"/*.o -o "$made/hear"
ASAN_OPTIONS=detect_leaks=0 "$made/hear" "$out/sounds.bin" "$out/play.wav"
