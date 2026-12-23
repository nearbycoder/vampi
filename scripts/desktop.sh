#!/usr/bin/env bash
# Builds the desktop client for the machine it runs on.
#   scripts/desktop.sh build     dist/desktop/bin/vampi (and lib/ on Linux), ready to run
#   scripts/desktop.sh run       build, then open it
#   scripts/desktop.sh test      run the tests
#   scripts/desktop.sh bundle    Linux: dist/Vampi-linux-ARCH.tar.gz. macOS: dist/Vampi.app and a .dmg of it
#   scripts/desktop.sh picture TREE.json OUT.png   draw a page's tree with the toolkit, to compare with lab/ref/html.mjs
#   scripts/desktop.sh smoke     build, then open it on a hidden KWin screen and save dist/smoke.png
# Windows is built by .github/workflows/desktop.yml, from LLVM IR made on Linux.
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(git describe --tags --always 2>/dev/null || echo dev)
out=dist/desktop

# blood_here WGPU_DIR ARGS... runs Blood so that it can build `ui` here. WGPU_DIR is where the program
# will look for wgpu when it runs.
blood_here() {
    local look=$1
    shift
    if [ "$(uname)" = Linux ]; then
        local wgpu clang shim
        wgpu=$(scripts/desktop-wgpu.sh)
        clang=$(command -v clang)
        # Blood lets a fetched package read headers only from the system and from the prefix of the
        # clang in use, so wgpu's go beside this one.
        shim="$PWD/dist/cc/$1/bin/clang"
        mkdir -p "${shim%/*}"
        ln -sfn "$wgpu/include" "$PWD/dist/cc/$1/include"
        # A clang that differs in two ways. `ui` looks for wgpu in /usr/local, and this finds the copy
        # of scripts/desktop-wgpu.sh, and WGPU_DIR at run time. And `ui` names its libraries in inline assembly, which Blood 0.0.19 refuses in a
        # fetched package, but only for ELF: without that macro it leaves them to package.blood,
        # which names the same ones. The refusal itself stays on.
        cat > "$shim.$$" <<SHIM
#!/bin/sh
n=\$# elf=
while [ \$n -gt 0 ]; do
    a=\$1; shift; n=\$((n - 1))
    case \$a in
        -Wl,-rpath,/usr/local/lib) set -- "\$@" '-Wl,-rpath,$look' ;;
        */linux/*_linux.c) elf=-U__ELF__; set -- "\$@" "\$a" ;;
        *) set -- "\$@" "\$a" ;;
    esac
done
exec "$clang" \$elf "-I$wgpu/include" "-L$wgpu/lib" "\$@"
SHIM
        chmod +x "$shim.$$"
        mv "$shim.$$" "$shim"
        # With DIRECT_LD off Blood links through clang too.
        BLOOD_DIRECT_LD=0 BLOOD_CC=$shim blood "$@"
    else
        blood "$@"
    fi
}

build() {
    mkdir -p "$out/bin" "$out/lib"
    blood_here '$ORIGIN/../lib' build vampi_desktop.main -o "$out/bin/vampi"
    # The fonts of pages, where apps/desktop/fonts.blood looks for them.
    mkdir -p "$out/share/vampi/fonts"
    cp -u assets/fonts/native/*.ttf "$out/share/vampi/fonts/"
    awk 1 third-party/lucide-LICENSE third-party/fonts/*-LICENSE > "$out/share/vampi/fonts/LICENSES.txt"
    if [ "$(uname)" = Linux ]; then
        cp "$(scripts/desktop-wgpu.sh)/lib/libwgpu_native.so" "$out/lib/"
    fi
}

# Draws the tree in a file with the toolkit, for comparing with lab/ref/html.mjs. VAMPI_FRAMES=100 measures.
picture() {
    [ $# -eq 2 ] || { echo "usage: scripts/desktop.sh picture TREE.json OUT.png" >&2; exit 2; }
    local look=
    if [ "$(uname)" = Linux ]; then look="$(scripts/desktop-wgpu.sh)/lib"; fi
    blood_here "$look" build vampi_picture.main -o "$out/tools/picture"
    VAMPI_TREE=$1 VAMPI_FONTS="$PWD/assets/fonts/native" "$out/tools/picture" --headless-render "$2"
}

test_it() {
    local look=
    if [ "$(uname)" = Linux ]; then look="$(scripts/desktop-wgpu.sh)/lib"; fi
    blood_here "$look" test "${@:-apps/desktop}"
}

bundle_linux() {
    local name="Vampi-linux-$(uname -m)" stage
    stage="$out/$name"
    rm -rf "$stage"
    mkdir -p "$stage/share/applications" "$stage/share/icons/hicolor/scalable/apps"
    cp -r "$out/bin" "$out/lib" "$stage/"
    cp -r "$out/share/vampi" "$stage/share/"
    cp assets/icon.svg "$stage/share/icons/hicolor/scalable/apps/vampi.svg"
    cat > "$stage/share/applications/vampi.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Application
Name=Vampi
Comment=Software you change by asking
Exec=vampi
Icon=vampi
StartupWMClass=vampi
Categories=Utility;
DESKTOP
    # Unpack it over ~/.local and the menu entry, the icon and the program are all in place.
    tar -C "$out" --owner=0 --group=0 -czf "dist/$name.tar.gz" "$name"
    echo "dist/$name.tar.gz"
}

bundle_macos() {
    local app=dist/Vampi.app icons="$out/Vampi.iconset" size number=0.0.0 dmg=dist/Vampi-macos.dmg sign
    # Apple takes only digits and dots here. A build without a version tag is 0.0.0.
    if [[ $version =~ ^v?([0-9]+\.[0-9]+(\.[0-9]+)?) ]]; then number=${BASH_REMATCH[1]}; fi
    rm -rf "$app" "$icons"
    mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources" "$icons"
    # One app for both kinds of Mac. Blood 0.0.19 splits the program into parts, and for Intel each
    # then names functions of the others in a way Apple's object files cannot hold. Optimising at
    # link time puts the parts together first.
    blood build vampi_desktop.main --target x86_64-apple-darwin --lto full -o "$out/bin/vampi-x86_64"
    lipo -create "$out/bin/vampi" "$out/bin/vampi-x86_64" -output "$app/Contents/MacOS/vampi"
    cp -R "$out/share/vampi/fonts" "$app/Contents/Resources/fonts"
    # macOS has no certain way to draw an SVG: `brew install librsvg` gives one.
    if rsvg-convert -w 1024 -h 1024 assets/icon.svg -o "$out/icon.png" ||
        sips -s format png -z 1024 1024 assets/icon.svg --out "$out/icon.png" >/dev/null; then
        for size in 16 32 128 256 512; do
            sips -z $size $size "$out/icon.png" --out "$icons/icon_${size}x$size.png" >/dev/null
            sips -z $((size * 2)) $((size * 2)) "$out/icon.png" --out "$icons/icon_${size}x$size@2x.png" >/dev/null
        done
        iconutil -c icns "$icons" -o "$app/Contents/Resources/Vampi.icns"
    else
        echo "desktop: no icon, because nothing here can draw assets/icon.svg" >&2
    fi
    cat > "$app/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
    <key>CFBundleName</key><string>Vampi</string>
    <key>CFBundleIdentifier</key><string>dev.vampi.desktop</string>
    <key>CFBundleExecutable</key><string>vampi</string>
    <key>CFBundleIconFile</key><string>Vampi</string>
    <key>CFBundlePackageType</key><string>APPL</string>
    <key>CFBundleShortVersionString</key><string>$number</string>
    <key>CFBundleVersion</key><string>$number</string>
    <key>LSMinimumSystemVersion</key><string>15.0</string>
    <key>NSHighResolutionCapable</key><true/>
    <key>NSLocalNetworkUsageDescription</key><string>Vampi connects to the servers you pair it with on your network.</string>
</dict></plist>
PLIST
    plutil -lint "$app/Contents/Info.plist"
    # With VAMPI_SIGN_ID, a "Developer ID Application" certificate in the keychain, the app is signed
    # for others to open. Without it the signature is ad hoc: a Mac that downloaded the app refuses
    # it until its owner allows it in System Settings, Privacy & Security.
    sign=(codesign --force --sign "${VAMPI_SIGN_ID:--}")
    if [ -n "${VAMPI_SIGN_ID:-}" ]; then sign+=(--timestamp); fi
    "${sign[@]}" --options runtime "$app"
    codesign --verify --strict "$app"
    rm -rf "$dmg" "$out/dmg"
    mkdir "$out/dmg"
    cp -R "$app" "$out/dmg/"
    ln -s /Applications "$out/dmg/Applications"
    # Something on the machine now and then still holds the volume.
    for size in 1 2 3; do
        hdiutil create -quiet -ov -volname Vampi -srcfolder "$out/dmg" -format UDZO "$dmg" && break
        [ $size -lt 3 ] || exit 1
        sleep 5
    done
    "${sign[@]}" "$dmg"
    # Apple looks at it and gives a ticket, which goes into the file. VAMPI_NOTARY_KEY is the path of
    # an App Store Connect API key.
    if [ -n "${VAMPI_SIGN_ID:-}" ] && [ -n "${VAMPI_NOTARY_KEY:-}" ]; then
        xcrun notarytool submit "$dmg" --key "$VAMPI_NOTARY_KEY" --key-id "$VAMPI_NOTARY_KEY_ID" \
            --issuer "$VAMPI_NOTARY_ISSUER" --wait --timeout 20m
        xcrun stapler staple "$dmg"
        spctl --assess --type open --context context:primary-signature --verbose "$dmg"
    fi
    echo "$dmg"
}

# Opens the real window on a desktop nobody sees, so it proves Wayland and Vulkan work, and takes
# the picture there. A private D-Bus keeps KWin and Spectacle away from your own session.
smoke() {
    [ "${1:-}" = inside ] || { exec timeout -k 5 60 dbus-run-session -- "$PWD/scripts/desktop.sh" smoke-inside; }
    local socket
    tmp=$(mktemp -d) vampi= # not local: the trap reads these when the script ends
    socket="vampi-smoke-$$"
    rm -f dist/smoke.png
    KWIN_SCREENSHOT_NO_PERMISSION_CHECKS=1 kwin_wayland --virtual --no-lockscreen --width 1280 --height 860 \
        --socket "$socket" >"$tmp/log" 2>&1 &
    kwin=$!
    trap 'kill $vampi $kwin 2>/dev/null; wait; rm -rf "$tmp"' EXIT
    for _ in $(seq 200); do [ -S "$XDG_RUNTIME_DIR/$socket" ] && break; sleep 0.1; done
    unset DISPLAY
    export WAYLAND_DISPLAY="$socket" VAMPI_CONFIG_DIR="$tmp/config"
    "$out/bin/vampi" >>"$tmp/log" 2>&1 &
    vampi=$!
    # A desktop with nothing on it yet is one flat color, which packs into a few KB.
    for _ in $(seq 8); do
        sleep 2
        QT_QPA_PLATFORM=wayland timeout 20 spectacle --background --nonotify --fullscreen \
            --output "$PWD/dist/smoke.png" >>"$tmp/log" 2>&1 || true
        [ "$(stat -c %s dist/smoke.png 2>/dev/null || echo 0)" -gt 8000 ] && break
        rm -f dist/smoke.png
    done
    if ! kill -0 "$vampi" 2>/dev/null || ! kill -0 "$kwin" 2>/dev/null || [ ! -s dist/smoke.png ]; then
        cat "$tmp/log" >&2
        exit 1
    fi
    echo dist/smoke.png
}

case "${1:-build}" in
    build) build ;;
    run) build; exec "$out/bin/vampi" ;;
    test) shift; test_it "$@" ;;
    bundle) build; if [ "$(uname)" = Darwin ]; then bundle_macos; else bundle_linux; fi ;;
    picture) shift; mkdir -p "$out/tools"; picture "$@" ;;
    smoke) build; smoke ;;
    smoke-inside) smoke inside ;;
    *) sed -n '2,10s/^# \{0,1\}//p' "$0"; exit 2 ;;
esac
