#!/bin/sh
# Builds what draws pages in a browser into dist/sheet: a page of its own for lab/ref/client.mjs and
# for looking at trees, and the files the web client loads.
set -eu
cd "$(dirname "$0")/.."
export PATH="$HOME/.blood/bin:$PATH"
out=dist/sheet
mkdir -p "$out/fonts"
blood build vampi_sheet --emit cdylib --target wasm32-unknown-unknown -o "$out/sheet.wasm"
cp apps/web/shell/sheet.js apps/web/shell/view.js apps/web/shell/faces.js "$out/"
cp packages/lair/icons.txt "$out/icons.txt"
cp -u assets/fonts/web/*.woff2 "$out/fonts/"
echo "$out is ready"
