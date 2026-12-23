#!/bin/sh
# Builds the kernel and boots it: ./run.sh [build|boot]. No argument does both.
# Needs blood 0.0.19, clang, ld.lld, and QEMU or Firecracker with a usable /dev/kvm. Never sudo.
# The first build takes about two minutes. The machine is stopped after 20 seconds at most.
set -eu
cd "$(dirname "$0")"
PATH="$HOME/.blood/bin:$PATH"
what=${1:-all}
out=$PWD/build
ws=$out/ws

if [ "$what" != boot ]; then
    # Blood wants every member inside one checkout, so the packages are copied, unchanged.
    mkdir -p "$ws"
    rm -rf "$ws/packages" "$ws/kernel"
    mkdir "$ws/packages"
    cp -Rp ../packages/crypt ../packages/glamour "$ws/packages/"
    cp -Rp kernel workspace.blood package.lock "$ws/"
    rm -f "$out/vampi.elf"
    (cd "$ws" && blood build kernel --emit staticlib -o "$out/kernel.a")
    for f in boot.S shims.c main.c; do
        clang -O2 -ffreestanding -fno-builtin -fno-stack-protector -mno-red-zone -Wall -c "$f" -o "$out/${f%.*}.o"
    done
    ld.lld --gc-sections -static -T link.ld "$out/boot.o" "$out/shims.o" "$out/main.o" "$out/kernel.a" -o "$out/vampi.elf"
fi
[ "$what" != build ] || exit 0

if command -v qemu-system-x86_64 >/dev/null; then        # written from the QEMU manual, not yet run
    set -- qemu-system-x86_64 -enable-kvm -cpu host -m 256 -nographic -no-reboot -kernel "$out/vampi.elf"
elif command -v firecracker >/dev/null; then
    cat > "$out/vm.json" <<J
{"boot-source": {"kernel_image_path": "$out/vampi.elf"}, "drives": [], "machine-config": {"vcpu_count": 1, "mem_size_mib": 256}}
J
    set -- firecracker --no-api --level Error --config-file "$out/vm.json"
else
    echo "no QEMU or Firecracker: linked $out/vampi.elf, did not boot it" >&2
    exit 2
fi
timeout 20 "$@" < /dev/null | tee "$out/serial.log"
for want in 'Vampi wakes' 'glamour: {' 'file: reopened, 1 card, 2 changes' ' 0 wrong' 'trap: trapped, kernel still up' 'done'; do
    grep -q "$want" "$out/serial.log" || { echo "missing from the serial log: $want" >&2; exit 1; }
done
echo "booted, every step passed"
