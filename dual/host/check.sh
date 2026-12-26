#!/bin/bash
# Builds the shared game for this computer, plays it and saves pictures: check.sh <folder> [topW topH bottomW bottomH] [first dungeon]
set -e
here="$(cd "$(dirname "$0")" && pwd)"; out="${1:?give a folder for the pictures}"; mkdir -p "$out"; made="$(mktemp -d)"; trap 'rm -r "$made"' EXIT
one() { g++ -std=gnu++11 -O2 -Wall -Wextra -Wno-misleading-indentation -fsanitize=address,undefined -c "$2" -o "$1/$(basename "$2").o"; }; export -f one
printf '%s\0' "$here"/check.cpp "$here"/../core/*.cpp | xargs -0 -P 4 -I{} bash -c 'one "$0" "{}"' "$made"
g++ -fsanitize=address,undefined "$made"/*.o -o "$made/check"
# the pictures and lists live until the program ends, so leaks say nothing here
ASAN_OPTIONS=detect_leaks=0 "$made/check" "$@"
