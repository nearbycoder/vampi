#!/bin/sh
# Runs every test, in groups side by side. The groups that draw need scripts of their own; see those.
set -u
cd "$(dirname "$0")/.."
export PATH="$HOME/.blood/bin:$PATH"
logs=$(mktemp -d)
trap 'rm -rf "$logs"' EXIT
start() { name=$1; shift; { "$@" >"$logs/$name" 2>&1; echo $? >"$logs/$name.code"; } & }
# Two tests let a page use up its 50 million steps in the slowest ways there are. A test build, which is not optimised, needs over 30 seconds for that on a busy machine.
start core blood test apps/server packages/stage packages/crypt packages/pulse packages/veins packages/spell packages/tap packages/harness packages/bond \
    --timeout='stage.long work inside what the language brings is stopped: splitting a long text again and again=120' \
    --timeout='stage.patterns that try everything are stopped=120'
start coven blood test packages/coven
start stage blood test packages/stage
start client scripts/test-client.sh
[ "$(uname)" = Linux ] && command -v bwrap >/dev/null && start phones scripts/test-client.sh apps/android/shell
start desktop scripts/desktop.sh test
command -v wasm-ld >/dev/null && start hostile sh -c 'sh packages/stage_lab/build.sh && node packages/stage_lab/hostile.mjs'
start pack node scripts/pack.mjs --out "$logs/vampi.pack"
wait
bad=0
for code in "$logs"/*.code; do
    name=$(basename "$code" .code)
    if [ "$(cat "$code")" = 0 ]; then echo "ok    $name  $(grep -o 'picked=[0-9]*' "$logs/$name" | tail -1)"; else bad=1; echo "FAIL  $name"; tail -40 "$logs/$name"; fi
done
exit $bad
