#!/bin/sh
# Builds the public site into dist/site: the page, the web client, and the server's core as
# WebAssembly for the demo. `scripts/build-site.sh serve` also shows it on http://127.0.0.1:8080.
set -eu
cd "$(dirname "$0")/.."
export PATH="$HOME/.blood/bin:$PATH"
out=dist/site
[ -n "${KEEP_WEB:-}" ] && [ -f dist/web/core.wasm ] || scripts/build-web.sh
mkdir -p "$out/app" "$out/demo"
[ -n "${KEEP_WEB:-}" ] && [ -f "$out/demo/core.wasm" ] || blood build vampi_demo --emit cdylib --target wasm32-unknown-unknown -o "$out/demo/core.wasm"
node scripts/pack.mjs --all --out "$out/demo/vampi.pack"
cp -R dist/web/. "$out/app/"
rm -f "$out/app/manifest.json" "$out/app/keeper.js"
cp site/app/net.js "$out/app/"
# The client as it ships, but its network is the worker next to it.
sed -e 's/src="client.js"/src="net.js"/' -e '/manifest.json/d' -e 's/<title>.*/<title>Vampi, live<\/title>/' apps/web/shell/index.html > "$out/app/index.html"
grep -q 'src="net.js"' "$out/app/index.html"
cp site/demo/* "$out/demo/"
cp -R site/page/. "$out/"
# The numbers on the page are this checkout's own.
lines() { git ls-files -z "$@" | xargs -0 cat | wc -l | awk '{ printf "%d,%03d", $1 / 1000, $1 % 1000 }' | sed 's/^0,0*//'; }
sed -i.old -e "s/@BLOOD@/$(lines '*.blood' ':!*_tests.blood')/" -e "s/@TESTS@/$(lines '*_tests.blood')/" -e "s/@JS@/$(lines apps/web/shell/client.js apps/web/shell/core.js apps/web/shell/view.js apps/web/shell/sheet.js apps/web/shell/faces.js apps/web/shell/keeper.js packages/stage/stage.js)/" "$out/index.html"
rm "$out/index.html.old"
cp assets/icon.svg assets/icon-192.png "$out/"
node site/check.mjs "$out"
echo "$out is ready"
[ "${1:-}" != serve ] || exec python3 -m http.server -b 127.0.0.1 -d "$out" 8080
