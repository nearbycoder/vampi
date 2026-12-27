#!/usr/bin/env bash
# Unpacks the pinned Blood into the folder DIR, after checking it: scripts/desktop-blood.sh DIR
# Used by .github/workflows/desktop.yml. Put DIR on your PATH.
set -euo pipefail

version=0.0.24 # workspace.blood says the same
case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) name=linux-x86_64 sum=e17a873659d8efbc8b772a50fdfda5d4caa34918f03d69b7bbc519028aceda94 ;;
    Linux-aarch64) name=linux-arm64 sum=668b100fa33ad18a6ecd06977bf758c0c24eccdcdf2ea8f813d37d83c7f483d9 ;;
    Darwin-arm64) name=macos-arm64 sum=092cfc0b1a1b47b59e237d0ccf419a0c39ccc57e2f88b348fea947490574fac7 ;;
    *) echo "desktop-blood: Blood $version has no archive for this machine" >&2; exit 1 ;;
esac

dir=${1:?usage: scripts/desktop-blood.sh DIR}
mkdir -p "$dir"
archive="$dir/blood.tar.gz"
curl -fsSL --retry 3 -o "$archive" \
    "https://github.com/anomalyco/blood/releases/download/v$version/blood-$version-$name.tar.gz"
if command -v sha256sum >/dev/null; then have=$(sha256sum "$archive"); else have=$(shasum -a 256 "$archive"); fi
if [ "${have%% *}" != "$sum" ]; then
    rm "$archive"
    echo "desktop-blood: the archive does not match its pinned SHA-256" >&2
    exit 1
fi
tar -xzf "$archive" -C "$dir"
rm "$archive"
"$dir/blood" --version
