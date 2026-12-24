#!/usr/bin/env bash
# Builds what lab/updates.mjs walks through, into dist/updates: this Vampi as version 0.2.0, one that is newer (9.9.9), and one that ends
# at each start (9.9.10). They know a key made here and look for releases on this machine, so the real ones are not touched.
#   lab/updates.sh && node lab/updates.mjs
set -euo pipefail
cd "$(dirname "$0")/.."
here=$PWD/dist/updates copy=$PWD/dist/updates/copy
mkdir -p "$here"
mkdir -p "$copy"
tar --exclude=./dist --exclude=./lab/out --exclude=./.git --exclude=./.blood -cf - . | tar -C "$copy" -xf -
# What was built before, so that this takes seconds. It takes no room where the disk can share it.
[ ! -d .blood ] || [ -d "$copy/.blood/ready" ] || { cp -R --reflink=auto .blood "$copy/" && mkdir -p "$copy/.blood/ready"; }
mkdir -p "$copy/dist"
cp -R dist/web "$copy/dist/"
"$copy/lab/ref/native/update-here.sh" key "$here/key.pem"
one() {
    "$copy/lab/ref/native/update-here.sh" version "$1"
    (cd "$copy" && scripts/desktop.sh build && KEEP_WEB=1 scripts/desktop.sh bundle)
    mkdir -p "$here/v$1"
    cp "$copy"/dist/Vampi-linux-*.tar.gz "$here/v$1/"
    for other in Vampi-macos.dmg Vampi-windows-x86_64.zip; do echo none > "$here/v$1/$other"; done
    VAMPI_UPDATE_KEY=$(cat "$here/key.pem") node "$copy/scripts/update-note.mjs" "$here/v$1"
}
one 0.2.0
one 9.9.9
# Ends after it was started, but says its version.
python3 - "$copy/apps/desktop/main.blood" <<'P'
import sys
p = sys.argv[1]; s = open(p).read(); a = "    // Asked before there is a window:"
assert s.count(a) == 1
open(p, "w").write(s.replace(a, "    if !word.starts_with(\"--headless\") { std.sys.Process.exit(3) }\n" + a))
P
one 9.9.10
