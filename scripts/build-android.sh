#!/usr/bin/env bash
# Builds the Android app: dist/vampi-android-arm64-debug.apk, signed with a local debug key.
#
#   scripts/build-android.sh [--check]
#
# --check stops after compiling, before packaging.
# The first run downloads a pinned NDK, SDK and JDK into $VAMPI_ANDROID_HOME (about 5 GB once
# unpacked). Nothing outside that folder and this checkout changes. Using Google's packages means
# accepting the licence at https://developer.android.com/studio/terms.
# Blood 0.0.19 has no x86_64 Android target, so the app is arm64-v8a only.
set -euo pipefail
cd "$(dirname "$0")/.."

home=${VAMPI_ANDROID_HOME:-$HOME/.cache/vampi-android}
app=apps/android
out=$app/build
apk=dist/vampi-android-arm64-debug.apk
min_api=28
target_api=35

[ "$(uname -s)-$(uname -m)" = Linux-x86_64 ] || { echo "This script needs 64-bit x86 Linux." >&2; exit 1; }

# fetch FOLDER URL SHA: downloads one archive and puts its only top folder at $home/FOLDER.
fetch() {
    local to=$home/$1 url=$2 sum=$3 tmp
    [ -e "$to/.vampi-$sum" ] && return
    echo "Downloading $1"
    tmp=$(mktemp -d "$home/fetch.XXXXXX")
    curl -fL --retry 3 --no-progress-meter -o "$tmp/archive" "$url"
    case ${#sum} in
        40) echo "$sum  $tmp/archive" | sha1sum -c --quiet ;;
        64) echo "$sum  $tmp/archive" | sha256sum -c --quiet ;;
        *) echo "bad checksum for $1" >&2; exit 1 ;;
    esac
    mkdir "$tmp/files"
    case $url in
        *.zip) unzip -q "$tmp/archive" -d "$tmp/files" ;;
        *) tar -xzf "$tmp/archive" -C "$tmp/files" ;;
    esac
    local top=("$tmp"/files/*)
    [ ${#top[@]} -eq 1 ] || { echo "$1 has an unexpected layout" >&2; exit 1; }
    mkdir -p "$(dirname "$to")"
    rm -rf "$to"
    mv "${top[0]}" "$to"
    touch "$to/.vampi-$sum"
    rm -rf "$tmp"
}

mkdir -p "$home"
google=https://dl.google.com/android/repository
# SHA-1 is what Google's repository2-3.xml publishes. The JDK is the Azul build Bazel's rules_java
# pins, from Google's Bazel mirror.
fetch sdk/ndk/29.0.14206865 $google/android-ndk-r29-linux.zip 87e2bb7e9be5d6a1c6cdf5ec40dd4e0c6d07c30b &
fetch sdk/build-tools/36.0.0 $google/build-tools_r36_linux.zip b0b6376977657e8ad9b969bacf4093601da2c6fb &
fetch sdk/platforms/android-36 $google/platform-36_r02.zip 2c1a80dd4d9f7d0e6dd336ec603d9b5c55a6f576 &
fetch jdk https://mirror.bazel.build/cdn.azul.com/zulu/bin/zulu21.54.201-ca-jdk21.0.13.1-linux_x64.tar.gz \
    510696f7da795e08b48432268173b060a49a6a3b05430690e776b5f3ddecac5e &
for job in $(jobs -p); do wait "$job"; done

export ANDROID_NDK_HOME=$home/sdk/ndk/29.0.14206865
export JAVA_HOME=$home/jdk
export PATH=$JAVA_HOME/bin:$HOME/.blood/bin:$PATH
llvm=$ANDROID_NDK_HOME/toolchains/llvm/prebuilt/linux-x86_64/bin
tools=$home/sdk/build-tools/36.0.0
platform=$home/sdk/platforms/android-36/android.jar

# package NAME: the folder of a locked dependency. Blood fetches it when the lock is checked.
package() {
    local hash
    hash=$(awk -v want="\"$1\"" '$1 == "name:" { hit = $2 == want } hit && $1 == "hash:" { gsub(/"|blake3:/, "", $2); print $2; exit }' package.lock)
    for dir in ".blood/pkgs/$hash" "$HOME/.cache/blood/pkgs/$hash"; do
        [ -n "$hash" ] && [ -d "$dir" ] && { echo "$dir"; return; }
    done
    echo "Blood has not fetched $1" >&2
    return 1
}
if ! package ui.android >/dev/null 2>&1; then blood pkg fetch; fi
ui=$(package ui)
host=$(package ui.android)

rm -rf "$out"
mkdir -p "$out/obj" "$out/apk/lib/arm64-v8a" "$out/classes" "$out/gen" dist

# The dependency's native host and our glue become one archive member, so its self-registering
# renderer is linked too.
echo "Compiling the native host"
cc=$llvm/aarch64-linux-android$min_api-clang
# The host includes headers from its parent package by relative path, so put the two back together.
cp -r "$ui" "$out/ui"
rm -rf "$out/ui/android"
cp -r "$host" "$out/ui/android"
chmod -R u+w "$out/ui/android"
for change in $app/host/*.patch; do patch -s -p1 -d "$out/ui/android" < "$change"; done
for stage in frag vert; do
    "$ANDROID_NDK_HOME/shader-tools/linux-x86_64/glslc" --target-env=vulkan1.1 -O -mfmt=c \
        -o "$out/ui/android/host/quad_$stage.spv.inc" "$out/ui/android/host/shaders/quad.$stage"
done
flags=(-std=c23 -O2 -Wall -Wextra -Werror -fPIC -fvisibility=hidden -I "$out/ui" -I "$out/ui/android")
for src in "$out"/ui/android/host/{native_activity,vulkan_android,vulkan_text_android,text_android,text_atlas_android,bootstrap_android}.c $app/host/{glue,text}.c; do
    name=$(basename "$src" .c)
    rename=()
    # Our text.c stands in front of two of the host's own functions.
    if [ "$name" = native_activity ]; then
        rename=(-Dblood_ui_present_frame=vampi_present_lines -Dblood_ui_measure_text=vampi_measure_points)
    fi
    "$cc" "${flags[@]}" "${rename[@]}" -c "$src" -o "$out/obj/$name.o" &
done
for job in $(jobs -p); do wait "$job"; done
"$llvm/ld.lld" -r -o "$out/host.o" "$out"/obj/*.o
"$llvm/llvm-ar" rcs "$out/libvampi_host.a" "$out/host.o"

compile_blood() {
    echo "Compiling Blood"
    blood build $app --release --emit cdylib --target android-arm64 -o "$out/libvampi.so"
    "$llvm/llvm-strip" --strip-unneeded -o "$out/apk/lib/arm64-v8a/libvampi.so" "$out/libvampi.so"
}

compile_java() {
    echo "Compiling Java"
    "$tools/aapt2" compile --dir $app/res -o "$out/res.zip"
    version=$(awk -F'"' '/version:/ { print $2; exit }' $app/package.blood)
    "$tools/aapt2" link -o "$out/base.apk" -I "$platform" --manifest $app/AndroidManifest.xml --java "$out/gen" \
        --min-sdk-version $min_api --target-sdk-version $target_api \
        --version-code "${VAMPI_VERSION_CODE:-1}" --version-name "${version:-0.1.0}" --debug-mode "$out/res.zip"
    javac -Xlint:all -Xlint:-this-escape -Werror --release 17 -cp "$platform" -d "$out/classes" \
        $app/java/dev/vampi/app/*.java "$out"/gen/dev/vampi/app/R.java
    "$tools/d8" --min-api $min_api --lib "$platform" --output "$out/apk" $(find "$out/classes" -name '*.class')
}

(compile_java) & java=$!
(compile_blood) & blood=$!
wait "$java"
wait "$blood"
[ "${1:-}" = --check ] && exit

echo "Packaging"
cp "$out/base.apk" "$out/unaligned.apk"
# The library stays uncompressed so Android can map it straight from the APK.
jar --update --file "$out/unaligned.apk" --no-compress -C "$out/apk" lib/arm64-v8a/libvampi.so
jar --update --file "$out/unaligned.apk" -C "$out/apk" classes.dex
# The fonts of pages, by the number of their face.
mkdir -p "$out/apk/assets/fonts"
awk 1 third-party/lucide-LICENSE third-party/fonts/*-LICENSE > "$out/apk/assets/fonts/LICENSES.txt"
awk -F"[:' ]+" '/^  [0-9]/ { print $2, $3 }' apps/web/shell/faces.js | while read -r face file; do
    cp "assets/fonts/native/$file.ttf" "$out/apk/assets/fonts/$face.ttf"
done
jar --update --file "$out/unaligned.apk" -C "$out/apk" assets
"$tools/zipalign" -f -P 16 4 "$out/unaligned.apk" "$out/aligned.apk"
key=$home/debug.keystore
[ -e "$key" ] || keytool -genkeypair -keystore "$key" -storepass android -keypass android -alias vampi-debug \
    -keyalg EC -groupname secp256r1 -validity 10000 -dname "CN=Vampi Debug" 2>/dev/null
"$tools/apksigner" sign --ks "$key" --ks-pass pass:android --key-pass pass:android --out "$apk" "$out/aligned.apk"
"$tools/apksigner" verify --min-sdk-version $min_api "$apk"
rm -f "$apk.idsig"
echo "Built $apk"
