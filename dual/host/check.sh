#!/bin/bash
# Builds the shared game for this computer, plays it and saves pictures: check.sh <folder> [topW topH bottomW bottomH]
set -e
here="$(cd "$(dirname "$0")" && pwd)"; out="${1:?give a folder for the pictures}"; mkdir -p "$out"; bin="$(mktemp)"
g++ -std=gnu++11 -O2 -Wall -Wextra -Wno-misleading-indentation -fsanitize=address,undefined "$here"/check.cpp "$here"/../core/*.cpp -o "$bin"
# the pictures and lists live until the program ends, so leaks say nothing here
ASAN_OPTIONS=detect_leaks=0 "$bin" "$@"; rm "$bin"
