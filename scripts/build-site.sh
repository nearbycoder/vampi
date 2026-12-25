#!/bin/sh
# Builds the public site into dist/site and checks it: its pages, the web client, and the server's core as WebAssembly for the demo, with
# pictures of every app and style taken from that client. `scripts/build-site.sh serve` also shows it on http://127.0.0.1:8080/vampi/.
# It needs Chrome, and playwright-core in lab/ (npm ci in lab). The pictures of README.md: node site/pictures.mjs
#   KEEP_WEB=1    uses the WebAssembly that is there       KEEP_SHOTS=1    leaves the pictures as they are
set -eu
cd "$(dirname "$0")/.."
if [ -x "$HOME/.blood/toolchains/v0.0.19/blood" ]; then export PATH="$HOME/.blood/toolchains/v0.0.19:$PATH"; elif ! command -v blood >/dev/null 2>&1; then export PATH="$PATH:$HOME/.blood/bin"; fi
out=dist/site
[ -n "${KEEP_WEB:-}" ] && [ -f dist/web/core.wasm ] || scripts/build-web.sh
mkdir -p "$out/app" "$out/demo"
# Nobody waits for a frame of this one, so it is made small.
[ -n "${KEEP_WEB:-}" ] && [ -f dist/demo-core.wasm ] || blood build vampi_demo --opt z --emit cdylib --target wasm32-unknown-unknown -o dist/demo-core.wasm
gzip -9 -c -n dist/demo-core.wasm > "$out/demo/core.wasm.gz"
node scripts/pack.mjs --all
node site/split.mjs dist/vampi.pack "$out"
cp -R dist/web/. "$out/app/"
rm -f "$out/app/manifest.json" "$out/app/keeper.js"
cp lab/ref/copy.mjs "$out/copy.js"
cp site/app/net.js site/app/wire.js site/app/page.js site/app/work.js "$out/app/"
# The client as it ships, but its network is the worker next to it, and it draws in a worker of its own, which fetches what it needs.
sed -e 's/src="client.js"/src="net.js"/' -e '/manifest.json/d' -e '/modulepreload/d' -e 's/<title>.*/<title>Vampi, live<\/title>/' apps/web/shell/index.html > "$out/app/index.html"
grep -q 'src="net.js"' "$out/app/index.html"
cp site/demo/*.js site/demo/*.json "$out/demo/"
cp assets/icon.svg assets/icon-192.png assets/og.png "$out/"
node apps/demo/try.mjs "$out/demo"
node site/pages.mjs "$out"
[ -n "${KEEP_SHOTS:-}" ] || node site/shots.mjs "$out"
# Every page, every recorded run, twenty apps and ten designs, wide and on a phone; then what the pages weigh and how fast they are.
# On a machine that others use too, BUDGET=--loose only reports the times and still holds the page to its weight and its shifts.
node site/check.mjs "$out" --tour 20
node site/budget.mjs "$out" ${BUDGET:-}
# How long the page is busy at one go while it changes, is scrolled and runs the app: as wide, as on a phone, and on a phone that is four
# times slower. In processor time, so another user of the machine does not matter much.
node site/smooth.mjs "$out" --wide ${BUDGET:-} & wide=$!
node site/smooth.mjs "$out" --phone ${BUDGET:-} & phone=$!
node site/smooth.mjs "$out" --phone --slow 4 --only change,depth,drops,live ${BUDGET:-} & slow=$!
# What drops down, used with keys, a mouse and a finger, and read in every design.
node site/drops.mjs "$out" & drops=$!
wait $wide; wait $phone; wait $slow; wait $drops
echo "$out is ready"
[ "${1:-}" != serve ] || exec node site/serve.mjs "$out" 8080
