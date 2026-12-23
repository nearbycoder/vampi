#!/usr/bin/env bash
# Unpacks the pinned Blood into the folder DIR, after checking it: scripts/desktop-blood.sh DIR
# Used by .github/workflows/desktop.yml. Put DIR on your PATH.
set -euo pipefail

version=0.0.19
case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) name=linux-x86_64 sum=1ed9c1a22f26a5de04901a0cd2ac4e5dc86fc74dc1151231d30cc01f88a1b9c8 ;;
    Linux-aarch64) name=linux-arm64 sum=248d179c4d42c238a05ab8508b5de2c9ee32782290532274e8056393e46d1e90 ;;
    Darwin-arm64) name=macos-arm64 sum=7cbb55dae59d7224e2d1fb1c6a204a4d360105c258f7a8a0e463637ced922128 ;;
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
