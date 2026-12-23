#!/usr/bin/env bash
# Builds the page drawer of lab/ref/client.mjs --native into dist/native. Linux only.
# With --dev it builds faster and draws slower.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export PATH="$HOME/.blood/bin:$PATH"
wgpu=$(scripts/desktop-wgpu.sh)
# scripts/desktop.sh explains this compiler.
shim="$PWD/dist/cc/lab/bin/clang"
mkdir -p "${shim%/*}" dist/native
ln -sfn "$wgpu/include" "$PWD/dist/cc/lab/include"
cat > "$shim" <<SHIM
#!/bin/sh
n=\$# elf=
while [ \$n -gt 0 ]; do
    a=\$1; shift; n=\$((n - 1))
    case \$a in
        -Wl,-rpath,/usr/local/lib) set -- "\$@" '-Wl,-rpath,$wgpu/lib' ;;
        */linux/*_linux.c) elf=-U__ELF__; set -- "\$@" "\$a" ;;
        *) set -- "\$@" "\$a" ;;
    esac
done
exec "$(command -v clang)" \$elf "-I$wgpu/include" "-L$wgpu/lib" "\$@"
SHIM
chmod +x "$shim"
BLOOD_DIRECT_LD=0 BLOOD_CC=$shim blood build vampi_lab.main "${1:---release}" -o dist/native/vampi_lab
