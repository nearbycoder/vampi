#!/bin/sh
# Runs every test, in groups side by side. The groups that draw need scripts of their own; see those.
set -u
cd "$(dirname "$0")/.."
if [ -x "$HOME/.blood/toolchains/v0.0.19/blood" ]; then export PATH="$HOME/.blood/toolchains/v0.0.19:$PATH"; elif ! command -v blood >/dev/null 2>&1; then export PATH="$PATH:$HOME/.blood/bin"; fi
logs=$(mktemp -d)
trap 'rm -rf "$logs"' EXIT
start() { name=$1; shift; { "$@" >"$logs/$name" 2>&1; echo $? >"$logs/$name.code"; } & }
start core blood test apps/server packages/crypt packages/audio packages/pulse packages/veins packages/spell packages/tap packages/harness packages/bond packages/renew
start coven blood test packages/coven
start stage blood test packages/stage
start client scripts/test-client.sh
[ "$(uname)" = Linux ] && command -v bwrap >/dev/null && start phones scripts/test-client.sh apps/android/shell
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
