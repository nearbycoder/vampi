#!/bin/sh
# Runs every test, in groups side by side. The window needs a script of its own; see that.
set -u
cd "$(dirname "$0")/.."
command -v blood >/dev/null 2>&1 || export PATH="$PATH:$HOME/.blood/bin" # workspace.blood says which version
logs=$(mktemp -d)
trap 'rm -rf "$logs"' EXIT
start() { name=$1; shift; { "$@" >"$logs/$name" 2>&1; echo $? >"$logs/$name.code"; } & }
start core blood test apps/server packages/crypt packages/audio packages/pulse packages/veins packages/spell packages/tap packages/harness packages/bond packages/renew
start coven blood test packages/coven
start stage blood test packages/stage
start client blood test packages/client
start phones blood test packages/client apps/android/shell
start desktop scripts/desktop.sh test
command -v wasm-ld >/dev/null && start wasm sh packages/stage_lab/build.sh
start version node scripts/update-note.mjs --check
start pack node scripts/pack.mjs --out "$logs/vampi.pack"
wait
# It takes times, so nothing else of ours runs beside it.
[ "$(cat "$logs/wasm.code" 2>/dev/null)" = 0 ] && start hostile node packages/stage_lab/hostile.mjs && wait
bad=0
for code in "$logs"/*.code; do
    name=$(basename "$code" .code)
    if [ "$(cat "$code")" = 0 ]; then echo "ok    $name  $(grep -o 'picked=[0-9]*' "$logs/$name" | tail -1)"; else bad=1; echo "FAIL  $name"; tail -40 "$logs/$name"; fi
done
exit $bad
