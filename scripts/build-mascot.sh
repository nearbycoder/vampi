#!/bin/sh
# Redraws assets/ from packages/lair/mascot.blood. Needs blood and rsvg-convert.
set -eu
cd "$(dirname "$0")/.."
mkdir -p dist
umask 022
blood run --dev build_mascot.main -- assets dist
for size in 192 512 1024; do
    rsvg-convert -w "$size" -h "$size" dist/icon-square.svg -o "assets/icon-$size.png" &
done
rsvg-convert -w 2560 assets/banner.svg -o assets/banner.png &
wait
chmod 644 assets/*
