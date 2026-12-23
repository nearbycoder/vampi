#!/bin/sh
# Renders the PNGs in assets/ from the SVGs beside them. Needs rsvg-convert.
set -eu
cd "$(dirname "$0")/../assets"
for size in 192 512 1024; do rsvg-convert -w "$size" -h "$size" icon.svg -o "icon-$size.png"; done
rsvg-convert -w 2560 banner.svg -o banner.png
