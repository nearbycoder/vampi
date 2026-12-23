#!/usr/bin/env bash
# Builds the iOS app on a Mac with Xcode.
#
#   scripts/build-ios.sh            dist/Vampi-simulator.app, signed only to run in a local simulator
#   scripts/build-ios.sh device     the library for a phone; then open apps/ios/Vampi.xcodeproj,
#                                   pick your team and run
#   scripts/build-ios.sh sources    only collects the dependency's native sources (any system)
set -euo pipefail
cd "$(dirname "$0")/.."

kind=${1:-simulator}
app=apps/ios
out=$app/build
export PATH=$HOME/.blood/bin:$PATH

# The folder of the locked `ui` package. Blood fetches it when the lock is checked.
find_ui() {
    local hash
    hash=$(awk '$1 == "name:" { hit = $2 == "\"ui\"" } hit && $1 == "hash:" { gsub(/"|blake3:/, "", $2); print $2; exit }' package.lock)
    for dir in ".blood/pkgs/$hash" "$HOME/.cache/blood/pkgs/$hash"; do
        [ -n "$hash" ] && [ -d "$dir" ] && { echo "$dir"; return; }
    done
    echo "Blood has not fetched ui" >&2
    return 1
}
# A library has only what its own package exports, so the calls for the glue are there twice.
diff <(sed 's/^namespace vampi_phone$/namespace vampi_iphone/' apps/android/src/app.blood) $app/src/app.blood ||
    { echo "$app/src/app.blood has to have what apps/android/src/app.blood has." >&2; exit 1; }

if ! find_ui >/dev/null 2>&1; then blood pkg fetch; fi
ui=$(find_ui)

mkdir -p "$out" dist
rm -rf "$out/ui"
cp -R "$ui" "$out/ui"
# The fonts of pages, by the number of their face.
rm -rf "$out/fonts"
mkdir "$out/fonts"
awk 1 third-party/lucide-LICENSE third-party/fonts/*-LICENSE > "$out/fonts/LICENSES.txt"
awk -F"[:' ]+" '/^  [0-9]/ { print $2, $3 }' apps/web/shell/faces.js | while read -r face file; do
    cp "assets/fonts/native/$file.ttf" "$out/fonts/$face.ttf"
done
if [ -e assets/icon-1024.png ]; then cp assets/icon-1024.png $app/Assets.xcassets/AppIcon.appiconset/; fi
if [ "$kind" = sources ]; then exit; fi

[ "$(uname -s)" = Darwin ] || { echo "Building for iOS needs a Mac with Xcode." >&2; exit 1; }
case $kind in
    simulator) target=ios-sim-arm64 ;;
    device) target=ios-arm64 ;;
    *) echo "Say simulator, device or sources, not $kind." >&2; exit 1 ;;
esac
mkdir -p "$out/$kind"
blood build $app --release --emit staticlib --target $target --emit-header "$out/BloodApp.h" -o "$out/$kind/libvampi.a"
if [ "$kind" = device ]; then
    echo "Built $out/device/libvampi.a. Open $app/Vampi.xcodeproj to sign and run."
    exit
fi

xcodebuild -project $app/Vampi.xcodeproj -target Vampi -configuration Release -sdk iphonesimulator \
    -arch arm64 SYMROOT="$PWD/$out/xcode" OBJROOT="$PWD/$out/xcode" CODE_SIGN_IDENTITY=- build
rm -rf dist/Vampi-simulator.app
cp -R "$out/xcode/Release-iphonesimulator/Vampi.app" dist/Vampi-simulator.app
echo "Built dist/Vampi-simulator.app"
