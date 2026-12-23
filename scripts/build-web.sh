#!/bin/sh
# Builds the web client into dist/web. In its folder `draw` is what draws the pages of the rewrite:
# `View.open(element, { base: "draw/", … })` of draw/view.js, which shell.js does not use yet.
#
# There is no quick build: Blood 0.0.19 with --dev makes a WebAssembly module that no browser
# accepts. host.mjs checks for that.
set -eu
cd "$(dirname "$0")/.."
export PATH="$HOME/.blood/bin:$PATH"
out=dist/web
mkdir -p "$out"
blood build vampi_web --emit cdylib --target wasm32-unknown-unknown -o "$out/surface.wasm"
cp apps/web/shell/index.html apps/web/shell/manifest.json apps/web/shell/shell.css apps/web/shell/shell.js apps/web/shell/paint.js "$out/"
cp assets/icon.svg assets/icon-192.png assets/icon-512.png "$out/"
node apps/web/shell/host.mjs "$out"
scripts/build-sheet.sh
mkdir -p "$out/draw"
cp -Ru dist/sheet/. "$out/draw/"
echo "$out is ready"
