#!/usr/bin/env bash
# Opens the built app and disk image on a Mac's own screen, presses and drags with a real pointer, and takes pictures. For a machine
# nobody uses, such as GitHub's: it moves the pointer and changes light and dark.
#   lab/ref/native/mac/look.sh window APP OUT     lab/ref/native/mac/look.sh image DMG OUT
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd) what=$1 thing=$2 out=$3 bad=0
mkdir -p "$out"
swiftc -O -o "$out/hands" "$here/hands.swift" || exit 1
hands=$out/hands
so() { if [ "$1" = 0 ]; then echo "ok      $2"; else echo "NOT SO  $2"; bad=1; fi; }
shot() { screencapture -x "$out/$1.png"; }
if [ "$what" = image ]; then
    for look in false true; do
        osascript -e "tell application \"System Events\" to tell appearance preferences to set dark mode to $look"
        open "$thing"; sleep 7; shot "image-dark-$look"
        ls -la /Volumes/Vampi; hdiutil detach /Volumes/Vampi >/dev/null; sleep 2
    done
    exit $bad
fi
lab=$(mktemp -d) keep=$(mktemp -d)
export VAMPI_CONFIG_DIR=$keep/config VAMPI_LAB=$lab LOCALAPPDATA= XDG_DATA_HOME=$keep/data # HOME stays: the keychain is found by it
"$thing/Contents/MacOS/vampi" >"$out/app.log" 2>&1 &
app=$!
trap 'kill $app 2>/dev/null' EXIT
for _ in $(seq 60); do [ -s "$lab/port" ] && break; sleep 0.5; done
ask() { echo "$1" | nc -w 3 127.0.0.1 "$(cat "$lab/port")"; }
# at NAME: the middle of what has that name, on the screen.
at() { ask names | python3 -c "import json,sys; l=[n for n in json.load(sys.stdin) if n['name'].startswith(sys.argv[1]) and n['at'][2]>0]; x,y,w,h=l[0]['at']; print(int(x+w/2+$X), int(y+h/2+$Y))" "$1"; }
where() { read -r X Y W H < <($hands bounds $app); }
says() { for _ in $(seq 60); do ask names | grep -q "$1" && return 0; sleep 0.25; done; return 1; }
sleep 3; where; echo "window $X $Y $W $H"; shot 1-first
says 'Use this computer'; so $? 'it asks for a first press'
$hands click $(at 'Use this computer'); says 'Hide the sidebar'; so $? 'one press and it runs'
sleep 2; where; shot 2-home
ask names > "$out/names.json"
was="$X $Y"; $hands drag $((X + 150)) $((Y + 22)) $((X + 210)) $((Y + 62)); sleep 1; where
[ "$was" != "$X $Y" ]; so $? "the empty part of the bar moves the window: $was, then $X $Y"
was="$X $Y"; $hands click $(at 'Home: page menu'); says 'Duplicate'; so $? 'the name of the page takes a press, though it is in the bar'; sleep 0.5; shot 3-menu
$hands click $((X + W / 2)) $((Y + H - 40)); sleep 0.5
$hands click $(at 'Hide the sidebar'); says 'Show the sidebar'; so $? 'the sidebar folds'; sleep 1; where; shot 4-folded
[ "$was" = "$X $Y" ]; so $? 'presses do not move the window'
size="$W $H"; $hands click $((X + W / 2)) $((Y + 22)) 2; sleep 2; where; [ "$size" != "$W $H" ]; so $? "two clicks make it large: $size, then $W $H"; shot 5-large
$hands click $((X + W / 2)) $((Y + 22)) 2; sleep 2; where
$hands click $((X + 66)) $((Y + 22)); sleep 4; where; shot 6-full; echo "after the green button $X $Y $W $H"
osascript -e 'tell application "System Events" to keystroke "f" using {command down, control down}'; sleep 4; where; shot 7-back
$hands click $(at 'Show the sidebar'); sleep 1; where; shot 8-open
$hands click $((X + 25)) $((Y + 22)); sleep 2; ! kill -0 $app 2>/dev/null; so $? 'the red button closes it'
kill $app 2>/dev/null
cat "$out/app.log"
exit $bad
