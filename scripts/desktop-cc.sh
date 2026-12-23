#!/usr/bin/env bash
# Writes a clang that can build the toolkit's window for Linux, and says where it is.
#   scripts/desktop-cc.sh WGPU_DIR     WGPU_DIR is where the program looks for wgpu when it runs
# It differs from the one in use in these ways:
# - `ui` looks for wgpu in /usr/local. This finds the copy of scripts/desktop-wgpu.sh, and WGPU_DIR at run time.
# - `ui` names its libraries in inline assembly, which Blood 0.0.19 refuses in a fetched package, but only for ELF: without that macro it
#   leaves them to package.blood, which names the same ones. The refusal itself stays on.
# - The window has room for 4,096 boxes, lines and triangles, and leaves out the rest. A quarter of the pages in library/ has more
#   triangles, so this gives it as much room as `ROOM_*` say. packages/client/shapes/bake.blood knows the same numbers.
# - The input method and what a pointer needs come from third-party/wayland, as not every system has their headers, and
#   apps/desktop/os/linux_window.h adds what the window does not do with them.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOM_TRIS=65536 ROOM_QUADS=16384 ROOM_STROKES=16384
wgpu=$(scripts/desktop-wgpu.sh)
clang=$(command -v clang)
body=$(cat <<SHIM
#!/bin/sh
here=\${0%/bin/clang}
n=\$# elf= more= deps= made=
while [ \$n -gt 0 ]; do
    a=\$1; shift; n=\$((n - 1))
    case \$a in
        -MF) deps=\$1; set -- "\$@" "\$a" ;;
        -Wl,-rpath,/usr/local/lib) set -- "\$@" '-Wl,-rpath,$1' ;;
        */linux/wgpu_linux.c|*/linux/shell_linux.c)
            elf=-U__ELF__ more="-I\${a%/*}"
            real=\$a made=\$here/\${a##*/}.\$\$.c
            sed -e 's/^#define MAX_QUADS .*/#define MAX_QUADS ${ROOM_QUADS}u/' -e 's/^#define MAX_TRIS .*/#define MAX_TRIS ${ROOM_TRIS}u/' \\
                -e 's/^#define MAX_STROKES .*/#define MAX_STROKES ${ROOM_STROKES}u/' \\
                -e 's/^#include "wayland_linux.c"/#include "linux_window.h"\\n&/' -e '1,/^uint64_t blood_ui_set_cursor(/s/^uint64_t blood_ui_set_cursor(/uint64_t blood_ui_set_cursor_plain(/' "\$a" > "\$made"
            set -- "\$@" "\$made" ;;
        */linux/*_linux.c) elf=-U__ELF__; set -- "\$@" "\$a" ;;
        *) set -- "\$@" "\$a" ;;
    esac
done
"$clang" \$elf \${more:+"\$more"} "-I\$here/include" "-L$wgpu/lib" "\$@"
code=\$?
if [ -n "\$made" ]; then
    # Blood checks that what was read is what it knows.
    [ -z "\$deps" ] || [ ! -f "\$deps" ] || sed -i "s#\$made#\$real#g" "\$deps"
    rm -f "\$made"
fi
exit \$code
SHIM
)
# Blood keeps what it compiled by the name of the compiler, so another one gets another name.
name=$({ printf %s "$body"; cat apps/desktop/os/linux_window.h third-party/wayland/*; } | sha256sum | cut -c1-12)
shim="$PWD/dist/cc/$name/bin/clang"
if [ ! -x "$shim" ]; then
    mkdir -p "${shim%/*}"
    # Blood lets a fetched package read headers only from the system and from the prefix of the clang in use, so all go beside this one.
    include="$PWD/dist/cc/$name/include"
    mkdir -p "$include/third_party"
    cp -r "$wgpu/include/." "$include/"
    cp third-party/wayland/* apps/desktop/os/linux_window.h "$include/"
    mv "$include"/text-input-unstable-v3-* "$include/third_party/"
    printf '%s\n' "$body" > "$shim.$$"
    chmod +x "$shim.$$"
    mv "$shim.$$" "$shim"
fi
echo "$shim"
