#!/usr/bin/env bash
# Puts wgpu-native, which Blood's `ui` needs on Linux, in a folder you own. No root needed.
# Prints that folder. `ui` looks in /usr/local, so scripts/desktop.sh points clang here.
set -euo pipefail

version=v29.0.1.1
case "$(uname -m)" in
    x86_64) arch=x86_64 sum=95a4d90c071005a98d03eab348beaa6b07e16eb00d1dcdb9f8348f75eb97ec5a ;;
    *) echo "desktop-wgpu: no pinned wgpu-native for $(uname -m)" >&2; exit 1 ;;
esac

dir="${VAMPI_WGPU_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/vampi/wgpu-native-$version-$arch}"
if [ ! -f "$dir/lib/libwgpu_native.so" ] || [ ! -f "$dir/include/webgpu/webgpu.h" ]; then
    mkdir -p "$(dirname "$dir")"
    tmp=$(mktemp -d "$(dirname "$dir")/wgpu.XXXXXX")
    trap 'rm -rf "$tmp"' EXIT
    curl -fsSL --retry 3 -o "$tmp/wgpu.zip" \
        "https://github.com/gfx-rs/wgpu-native/releases/download/$version/wgpu-linux-$arch-release.zip"
    echo "$sum  $tmp/wgpu.zip" | sha256sum --check --quiet >&2
    unzip -q "$tmp/wgpu.zip" -d "$tmp/out"
    rm -f "$tmp/out/lib/libwgpu_native.a" # with it here, the linker could pick the 50 MB archive
    rm -rf "$dir"
    mv "$tmp/out" "$dir"
fi
echo "$dir"
