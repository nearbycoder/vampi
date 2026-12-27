#!/bin/sh
# Builds the web client into dist/web. `scripts/build-web.sh shell` only copies what is not WebAssembly.
set -eu
cd "$(dirname "$0")/.."
command -v blood >/dev/null 2>&1 || export PATH="$PATH:$HOME/.blood/bin" # workspace.blood says which version
out=dist/web
mkdir -p "$out/fonts"
node scripts/build-core.mjs --check
if [ "${1:-}" != shell ]; then
    blood build vampi_core --emit cdylib --target wasm32-unknown-unknown ${OPT:+--opt "$OPT"} -o "$out/core.wasm"
    gzip -9 -k -f -n "$out/core.wasm"
fi
for f in index.html manifest.json shell.css client.js core.js camera.js view.js sheet.js faces.js audio.js voice.js; do cp "apps/web/shell/$f" "$out/$f"; done
cp assets/icon.svg assets/icon-192.png assets/icon-512.png "$out/"
cp packages/lair/icons.txt "$out/icons.txt"
cp assets/fonts/web/*.woff2 "$out/fonts/"
# The name of a build is the sum of its files.
rm -f "$out/keeper.js"
build=$(cat "$out"/*.js "$out/index.html" "$out/shell.css" "$out/core.wasm" "$out/icons.txt" | cksum | cut -d' ' -f1)
sed "s/= 'BUILD'/= 'vampi-$build'/" apps/web/shell/keeper.js > "$out/keeper.js"
awk 1 third-party/lucide-LICENSE third-party/fonts/*-LICENSE > "$out/fonts/LICENSES.txt"
echo "$out is ready"
