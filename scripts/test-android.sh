#!/usr/bin/env bash
# Runs apps/android/test against dist/vampi-android-arm64-debug.apk on one emulator and saves its
# screenshots in apps/android/build/shots. It reinstalls the app, so it refuses real phones.
#
#   scripts/build-android.sh && scripts/test-android.sh emulator-5554 [pair again write stranger]
#
# The parts build on each other. Only `pair` installs the app afresh.
#
# Two parts only take pictures. `show` draws the screens saved in a folder of the emulator, and
# `real` pairs with a server that runs: VAMPI_FROM names the folder or the pairing link.
#
# With --host it runs the Blood tests of the shell both phones share instead, on this machine.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ "${1:-}" = --host ]; then
    # Blood 0.0.19 refuses the inline assembly `ui` compiles when desktop headers are installed.
    # Hiding them selects its headless code.
    hide=()
    for dir in /usr/include/xcb /usr/include/fontconfig /usr/include/webgpu; do
        [ -d "$dir" ] && hide+=(--tmpfs "$dir")
    done
    export PATH=$HOME/.blood/bin:$PATH
    if [ ${#hide[@]} -eq 0 ]; then exec blood test apps/android/shell; fi
    exec bwrap --dev-bind / / "${hide[@]}" blood test apps/android/shell
fi

serial=${1:?give an emulator, such as emulator-5554}
[[ $serial == emulator-* ]] || { echo "Only emulators: $serial may hold someone's data." >&2; exit 1; }
home=${VAMPI_ANDROID_HOME:-$HOME/.cache/vampi-android}
tools=$home/sdk/build-tools/36.0.0
platform=$home/sdk/platforms/android-36/android.jar
app=apps/android
out=$app/build/test
export JAVA_HOME=$home/jdk
export PATH=$JAVA_HOME/bin:$PATH

rm -rf "$out" $app/build/shots
mkdir -p "$out/classes" $app/build/shots
"$tools/aapt2" link -o "$out/raw.apk" -I "$platform" --manifest $app/test/AndroidManifest.xml \
    --min-sdk-version 30 --target-sdk-version 35 --debug-mode
javac -nowarn --release 17 -cp "$platform" -d "$out/classes" $app/test/java/dev/vampi/app/test/*.java
"$tools/d8" --min-api 30 --lib "$platform" --output "$out" $(find "$out/classes" -name '*.class')
(cd "$out" && "$tools/aapt" add raw.apk classes.dex >/dev/null)
"$tools/zipalign" -f 4 "$out/raw.apk" "$out/aligned.apk"
"$tools/apksigner" sign --ks "$home/debug.keystore" --ks-pass pass:android --out "$out/test.apk" "$out/aligned.apk"

device=(adb -s "$serial")
shift
parts=("$@")
[ ${#parts[@]} -gt 0 ] || parts=(pair again write stranger)
if [ "${parts[0]}" = pair ]; then
    "${device[@]}" uninstall dev.vampi.app >/dev/null 2>&1 || true
    "${device[@]}" install -r dist/vampi-android-arm64-debug.apk
fi
"${device[@]}" install -r "$out/test.apk"
# A busy machine makes the emulator's own apps slow; their "isn't responding" dialogs would cover ours.
"${device[@]}" shell settings put global hide_error_dialogs 1
# Pictures of an earlier run are not this one's.
"${device[@]}" shell "run-as dev.vampi.app sh -c 'rm -f files/test-*'" >/dev/null 2>&1 || true
failed=0
for part in "${parts[@]}"; do
    said=$("${device[@]}" shell am instrument -w -e part $part ${VAMPI_FROM:+-e from "'$VAMPI_FROM'"} dev.vampi.app.test/.PhoneTest)
    echo "$said"
    grep -q "PASSED $part" <<<"$said" || { failed=1; break; }
done
for shot in $("${device[@]}" shell run-as dev.vampi.app ls files | tr -d '\r' | grep '^test-'); do
    "${device[@]}" exec-out run-as dev.vampi.app cat "files/$shot" >"$app/build/shots/${shot#test-}"
done
exit $failed
