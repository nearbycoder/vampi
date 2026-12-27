#!/usr/bin/env bash
# Builds the desktop client for the machine it runs on.
#   scripts/desktop.sh build     dist/desktop/bin/vampi (and lib/ on Linux), ready to run
#   scripts/desktop.sh run       build, then open it
#   scripts/desktop.sh test      run the tests
#   scripts/desktop.sh bundle    Linux: dist/Vampi-linux-ARCH.tar.gz. macOS: dist/Vampi.app and a .dmg of it
#   scripts/desktop.sh smoke     build, then open it on a hidden KWin screen and save dist/smoke.png
# The server comes with it, as vampi-server beside the program, with the web client and all that ships in share/vampi: the app starts it.
# Windows is built by .github/workflows/desktop.yml, from LLVM IR made on Linux.
set -euo pipefail
cd "$(dirname "$0")/.."
command -v blood >/dev/null 2>&1 || export PATH="$PATH:$HOME/.blood/bin" # workspace.blood says which version
version=$(git describe --tags --always 2>/dev/null || echo dev)
out=dist/desktop

# blood_here WGPU_DIR ARGS... runs Blood so that it can build `ui` here. WGPU_DIR is where the program
# will look for wgpu when it runs.
blood_here() {
    local look=$1
    shift
    if [ "$(uname)" = Linux ]; then
        local shim
        shim=$(scripts/desktop-cc.sh "$look")
        # With DIRECT_LD off Blood links through clang too.
        BLOOD_DIRECT_LD=0 BLOOD_CC=$shim blood "$@"
    else
        blood "$@"
    fi
}

build() {
    mkdir -p "$out/bin" "$out/lib"
    blood_here '$ORIGIN/../lib' build vampi_desktop.main --release -o "$out/bin/vampi"
    # The fonts of pages, where apps/desktop/fonts.blood looks for them.
    mkdir -p "$out/share/vampi/fonts"
    cp assets/fonts/native/*.ttf "$out/share/vampi/fonts/"
    awk 1 third-party/lucide-LICENSE third-party/fonts/*-LICENSE > "$out/share/vampi/fonts/LICENSES.txt"
    if [ "$(uname)" = Linux ]; then
        cp "$(scripts/desktop-wgpu.sh)/lib/libwgpu_native.so" "$out/lib/"
    fi
}

# What the server needs beside it, into $1: the web client for browsers, and the kit, screens, styles and library.
ship() {
    [ -f dist/web/core.wasm ] && [ -n "${KEEP_WEB:-}" ] || scripts/build-web.sh
    mkdir -p "$1"
    node scripts/pack.mjs --out "$1/vampi.pack"
    rm -rf "$1/web"
    cp -R dist/web "$1/web"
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
    ship "$stage/share/vampi"
    blood build vampi.main --release -o "$stage/bin/vampi-server"
    cp assets/icon.svg "$stage/share/icons/hicolor/scalable/apps/vampi.svg"
    cat > "$stage/share/applications/vampi.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Application
Name=Vampi
Comment=Software you change by asking
Exec=vampi %u
Icon=vampi
StartupWMClass=vampi
StartupNotify=true
Categories=Utility;
MimeType=x-scheme-handler/vampi;
Actions=safe;

[Desktop Action safe]
Name=Safe mode
Exec=vampi --safe
DESKTOP
    # Unpack it over ~/.local and the menu entry, the icon and the program are all in place.
    tar -C "$out" --owner=0 --group=0 -czf "dist/$name.tar.gz" "$name"
    echo "dist/$name.tar.gz"
}

# What writes the look of the disk image, in a folder of its own.
dmg_tool() {
    [ -x "$out/dmg-tool/bin/dmgbuild" ] && return
    python3 -m venv "$out/dmg-tool"
    "$out/dmg-tool/bin/pip" install --quiet --disable-pip-version-check --only-binary :all: --require-hashes -r scripts/dmg-requirements.txt
}

bundle_macos() {
    local app=dist/Vampi.app icons="$out/Vampi.iconset" size number=0.0.0 dmg=dist/Vampi-macos.dmg sign
    # Apple takes only digits and dots here. A build without a version tag is 0.0.0.
    if [[ $version =~ ^v?([0-9]+\.[0-9]+(\.[0-9]+)?) ]]; then number=${BASH_REMATCH[1]}; fi
    rm -rf "$app" "$icons"
    mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources" "$icons"
    # One app for both kinds of Mac. Blood splits the program into parts, and for Intel each
    # then named functions of the others in a way Apple's object files cannot hold. Optimising at
    # link time puts the parts together first.
    # ONE_KIND leaves the other one out, for tests.
    if [ -n "${ONE_KIND:-}" ]; then cp "$out/bin/vampi" "$app/Contents/MacOS/vampi"; else
        blood build vampi_desktop.main --target x86_64-apple-darwin --lto full -o "$out/bin/vampi-x86_64"
        lipo -create "$out/bin/vampi" "$out/bin/vampi-x86_64" -output "$app/Contents/MacOS/vampi"
    fi
    cp -R "$out/share/vampi/fonts" "$app/Contents/Resources/fonts"
    ship "$app/Contents/Resources"
    blood build vampi.main --release -o "$out/bin/server-here"
    if [ -n "${ONE_KIND:-}" ]; then cp "$out/bin/server-here" "$app/Contents/MacOS/vampi-server"; else
        blood build vampi.main --target x86_64-apple-darwin --lto full -o "$out/bin/server-x86_64"
        lipo -create "$out/bin/server-here" "$out/bin/server-x86_64" -output "$app/Contents/MacOS/vampi-server"
    fi
    # macOS has no certain way to draw an SVG: `brew install librsvg` gives one.
    if rsvg-convert -w 1024 -h 1024 assets/icon-mac.svg -o "$out/icon.png" ||
        sips -s format png -z 1024 1024 assets/icon-mac.svg --out "$out/icon.png" >/dev/null; then
        for size in 16 32 128 256 512; do
            sips -z $size $size "$out/icon.png" --out "$icons/icon_${size}x$size.png" >/dev/null
            sips -z $((size * 2)) $((size * 2)) "$out/icon.png" --out "$icons/icon_${size}x$size@2x.png" >/dev/null
        done
        iconutil -c icns "$icons" -o "$app/Contents/Resources/Vampi.icns"
    else
        echo "desktop: no icon, because nothing here can draw assets/icon-mac.svg" >&2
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
    <key>CFBundleURLTypes</key><array><dict>
        <key>CFBundleURLName</key><string>dev.vampi.desktop</string>
        <key>CFBundleURLSchemes</key><array><string>vampi</string></array>
    </dict></array>
    <key>NSLocalNetworkUsageDescription</key><string>Vampi connects to the servers you pair it with on your network.</string>
</dict></plist>
PLIST
    plutil -lint "$app/Contents/Info.plist"
    # With VAMPI_SIGN_ID, a "Developer ID Application" certificate in the keychain, the app is signed
    # for others to open. Without it the signature is ad hoc: a Mac that downloaded the app refuses
    # it until its owner allows it in System Settings, Privacy & Security.
    sign=(codesign --force --sign "${VAMPI_SIGN_ID:--}")
    if [ -n "${VAMPI_SIGN_ID:-}" ]; then sign+=(--timestamp); fi
    "${sign[@]}" --options runtime --identifier dev.vampi.server "$app/Contents/MacOS/vampi-server"
    "${sign[@]}" --options runtime "$app"
    codesign --verify --strict "$app"
    dmg_tool
    rm -f "$dmg"
    # Something on the machine now and then still holds the volume.
    for size in 1 2 3; do
        "$out/dmg-tool/bin/dmgbuild" -s scripts/dmg-settings.py -D "app=$app" Vampi "$dmg" && break
        [ $size -lt 3 ] || exit 1
        sleep 5
    done
    # What people drag out of it is still what was signed.
    local at="$out/dmg-at" held=0
    mkdir -p "$at"
    hdiutil attach -quiet -nobrowse -readonly -mountpoint "$at" "$dmg"
    codesign --verify --strict "$at/Vampi.app" || held=$?
    hdiutil detach -quiet "$at" || hdiutil detach -quiet -force "$at"
    [ $held = 0 ] || exit 1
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

# Opens the real window on a desktop nobody sees, so it proves Wayland and Vulkan work, and takes the picture there. The desktop, its
# message bus and all folders are made for it: nothing of your own session is seen or started.
smoke() {
    rm -f dist/smoke.png
    timeout -k 5 60 node lab/ref/native/smoke.mjs dist/smoke.png
}

case "${1:-build}" in
    build) build ;;
    run) build; exec "$out/bin/vampi" ;;
    test) shift; test_it "$@" ;;
    bundle) build; if [ "$(uname)" = Darwin ]; then bundle_macos; else bundle_linux; fi ;;
    smoke) build; smoke ;;
    dmg-tool) dmg_tool ;;
    *) sed -n '2,10s/^# \{0,1\}//p' "$0"; exit 2 ;;
esac
