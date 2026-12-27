#!/usr/bin/env bash
# Writes LLVM IR of both programs for Windows into the folder $1, with all that ships beside them. scripts/desktop-windows.ps1 makes a zip of it.
set -euo pipefail
cd "$(dirname "$0")/.."
out=$1
blood pkg fetch
blood build vampi_desktop.main --emit-ir --target x86_64-pc-windows-msvc -o "$out"
# The window has room for as many shapes as the pages need: the same numbers as in packages/client/shapes/bake.blood.
sed -i -E 's/^(#define MAX_TRIS +)[0-9]+u/\165536u/; s/^(#define MAX_(QUADS|STROKES) +)[0-9]+u/\116384u/' "$out"/native/*/win/d3d12_win.c
[ "$(grep -cE '^#define MAX_(TRIS +65536u|(QUADS|STROKES) +16384u)' "$out"/native/*/win/d3d12_win.c)" = 3 ]
blood build vampi.main --emit-ir --target x86_64-pc-windows-msvc -o "$out/server"
node scripts/pack.mjs --out "$out/vampi.pack"
# The fonts of pages go beside the program.
cp -r assets/fonts/native "$out/fonts"
awk 1 third-party/lucide-LICENSE third-party/fonts/*-LICENSE > "$out/fonts/LICENSES.txt"
