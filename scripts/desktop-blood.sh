#!/usr/bin/env bash
# Unpacks the pinned Blood into the folder DIR, after checking it: scripts/desktop-blood.sh DIR
# Used by .github/workflows/desktop.yml. Put DIR on your PATH.
set -euo pipefail

version=0.0.28 # workspace.blood says the same
case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) name=linux-x86_64 sum=6722f48ec0407017595c0539682077132385607710f1657e3766884a6483365b ;;
    Linux-aarch64) name=linux-arm64 sum=657610f36a2c0b04148a651f2f1308f58ef304e11f2991a4b7e0ad2207db1bce ;;
    Darwin-arm64) name=macos-arm64 sum=67037f4b13d6e8eacfd9f320dac2a02f9f6fe393263bed06d02ba281db2d9ee1 ;;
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
