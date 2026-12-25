#!/bin/sh
# Builds what draws pages in a browser into dist/sheet: a page of its own for lab/ref/client.mjs and
# for looking at trees, and the files the web client loads.
set -eu
cd "$(dirname "$0")/.."
if [ -x "$HOME/.blood/toolchains/v0.0.19/blood" ]; then export PATH="$HOME/.blood/toolchains/v0.0.19:$PATH"; elif ! command -v blood >/dev/null 2>&1; then export PATH="$PATH:$HOME/.blood/bin"; fi
out=dist/sheet
mkdir -p "$out/fonts"
blood build vampi_sheet --emit cdylib --target wasm32-unknown-unknown -o "$out/sheet.wasm"
cp apps/web/shell/sheet.js apps/web/shell/view.js apps/web/shell/faces.js "$out/"
cp packages/lair/icons.txt "$out/icons.txt"
cp assets/fonts/web/*.woff2 "$out/fonts/"
awk 1 third-party/lucide-LICENSE third-party/fonts/*-LICENSE > "$out/fonts/LICENSES.txt"
echo "$out is ready"
