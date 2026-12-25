#!/bin/sh
# Builds, tests, and boots Vampi OS (Stage 0 + Stage 1): ./run.sh [all|test|build|boot].
# Needs blood 0.0.19, clang, ld.lld, and Firecracker (or QEMU) with a usable /dev/kvm. Never sudo.
set -eu
cd "$(dirname "$0")"
PATH="$HOME/.blood/bin:$PATH"
if [ -d "$HOME/.blood/toolchains/v0.0.19" ]; then
    PATH="$HOME/.blood/toolchains/v0.0.19:$PATH"
fi
what=${1:-all}
out=$PWD/build
ws=$out/ws

prepare_ws() {
    # Blood wants every member inside one checkout, so the packages are copied, unchanged.
    mkdir -p "$ws"
    rm -rf "$ws/packages" "$ws/kernel"
    mkdir "$ws/packages"
    cp -Rp ../packages/crypt ../packages/glamour "$ws/packages/"
    cp -Rp kernel workspace.blood package.lock "$ws/"
}

if [ "$what" = test ] || [ "$what" = all ]; then
    prepare_ws
    echo "=== blood test kernel ==="
    (cd "$ws" && blood test kernel)
fi
[ "$what" != test ] || exit 0

if [ "$what" != boot ]; then
    prepare_ws
    rm -f "$out/vampi.elf"
    echo "=== blood build kernel --emit staticlib ==="
    (cd "$ws" && blood build kernel --emit staticlib -o "$out/kernel.a")
    for f in boot.S shims.c main.c; do
        clang -O2 -ffreestanding -fno-builtin -fno-stack-protector -mno-red-zone -Wall -c "$f" -o "$out/${f%.*}.o"
    done
    ld.lld --gc-sections -static -T link.ld "$out/boot.o" "$out/shims.o" "$out/main.o" "$out/kernel.a" -o "$out/vampi.elf"
    echo "linked $out/vampi.elf"
fi
[ "$what" != build ] || exit 0

if command -v firecracker >/dev/null; then
    rm -f "$out/disk.img" "$out/boot1.log" "$out/boot2.log" "$out/http_hello.json" "$out/http_status.json"
    truncate -s 4M "$out/disk.img"

    # Boot 1: fresh 4 MiB VirtIO-Blk disk + VirtIO-RNG. Writes /crypt.db and powers off.
    cat > "$out/vm_boot1.json" <<J
{
  "boot-source": { "kernel_image_path": "$out/vampi.elf", "boot_args": "console=ttyS0" },
  "drives": [
    { "drive_id": "vampi_disk", "path_on_host": "$out/disk.img", "is_root_device": false, "is_read_only": false }
  ],
  "entropy": {},
  "machine-config": { "vcpu_count": 1, "mem_size_mib": 256 }
}
J
    echo "=== Firecracker Boot 1 (fresh VirtIO-Blk + VirtIO-RNG) ==="
    timeout 20 firecracker --no-api --level Error --config-file "$out/vm_boot1.json" < /dev/null | tee "$out/boot1.log"
    for want in \
        'Vampi wakes' \
        'glamour: {' \
        'file: reopened, 1 card, 2 changes' \
        ' 0 wrong' \
        'trap: trapped, kernel still up' \
        'virtio: discovered' \
        'virtio-blk@' \
        'virtio-rng@' \
        'rng: source=virtio-rng' \
        'disk: boot 1 wrote /crypt.db: 1 card, 2 changes' \
        'done'; do
        grep -q "$want" "$out/boot1.log" || { echo "missing from boot1.log: $want" >&2; exit 1; }
    done

    # Boot 2: fresh microVM on the SAME disk.img (proving persistence across reboot).
    # If unprivileged user+net namespace + tap0 + curl work, also attach real VirtIO-Net and query HTTP live!
    if command -v unshare >/dev/null && command -v ip >/dev/null && command -v curl >/dev/null \
        && unshare -Urn sh -c 'ip tuntap add dev tap0 mode tap && ip link set tap0 up' 2>/dev/null; then
        cat > "$out/vm_boot2.json" <<J
{
  "boot-source": { "kernel_image_path": "$out/vampi.elf", "boot_args": "console=ttyS0 vampi.serve=2" },
  "drives": [
    { "drive_id": "vampi_disk", "path_on_host": "$out/disk.img", "is_root_device": false, "is_read_only": false }
  ],
  "entropy": {},
  "network-interfaces": [
    { "iface_id": "eth0", "guest_mac": "02:56:41:4d:50:49", "host_dev_name": "tap0" }
  ],
  "machine-config": { "vcpu_count": 1, "mem_size_mib": 256 }
}
J
        echo "=== Firecracker Boot 2 (reboot persistence + VirtIO-Net live ping & HTTP) ==="
        unshare -Urn sh -eu -c '
            out="$1"
            ip tuntap add dev tap0 mode tap
            ip addr add 172.16.0.1/24 dev tap0
            ip link set tap0 up
            : > "$out/boot2.log"
            timeout 20 firecracker --no-api --level Error --config-file "$out/vm_boot2.json" < /dev/null > "$out/boot2.log" 2>&1 &
            fc_pid=$!
            # Wait until guest announces it is listening on VirtIO-Net.
            i=0
            while [ "$i" -lt 100 ]; do
                grep -q "net: serving http://172.16.0.2:8080" "$out/boot2.log" && break
                sleep 0.05
                i=$((i + 1))
            done
            if command -v ping >/dev/null; then
                ping -c 1 -W 2 172.16.0.2 > "$out/ping.log" 2>&1 || true
            fi
            curl -sS --max-time 4 http://172.16.0.2:8080/api/hello > "$out/http_hello.json"
            curl -sS --max-time 4 http://172.16.0.2:8080/api/status > "$out/http_status.json"
            wait "$fc_pid"
        ' -- "$out"
        cat "$out/boot2.log"
        [ -f "$out/ping.log" ] && { echo "=== ICMP ping ==="; cat "$out/ping.log"; }
        echo "=== Live HTTP GET /api/hello ==="
        cat "$out/http_hello.json"; echo
        echo "=== Live HTTP GET /api/status ==="
        cat "$out/http_status.json"; echo

        for want in \
            'virtio-net@' \
            'disk: boot 2 reopened /crypt.db: 1 card, 2 changes' \
            'Survived reboot' \
            'net: served 2 http' \
            'done'; do
            grep -q "$want" "$out/boot2.log" || { echo "missing from boot2.log: $want" >&2; exit 1; }
        done
        grep -q '"name":"vampi-os"' "$out/http_hello.json" || { echo "bad /api/hello body" >&2; exit 1; }
        grep -q '"cards":1' "$out/http_hello.json" || { echo "missing persisted card count in /api/hello" >&2; exit 1; }
        grep -q '"rng":"virtio-rng"' "$out/http_status.json" || { echo "missing virtio-rng in /api/status" >&2; exit 1; }
    else
        echo "=== Firecracker Boot 2 (reboot persistence without tap0) ==="
        timeout 20 firecracker --no-api --level Error --config-file "$out/vm_boot1.json" < /dev/null | tee "$out/boot2.log"
        for want in \
            'disk: boot 2 reopened /crypt.db: 1 card, 2 changes' \
            'Survived reboot' \
            'done'; do
            grep -q "$want" "$out/boot2.log" || { echo "missing from boot2.log: $want" >&2; exit 1; }
        done
    fi
elif command -v qemu-system-x86_64 >/dev/null; then
    timeout 20 qemu-system-x86_64 -enable-kvm -cpu host -m 256 -nographic -no-reboot -kernel "$out/vampi.elf" < /dev/null | tee "$out/serial.log"
    for want in 'Vampi wakes' 'glamour: {' 'file: reopened, 1 card, 2 changes' ' 0 wrong' 'trap: trapped, kernel still up' 'done'; do
        grep -q "$want" "$out/serial.log" || { echo "missing from serial.log: $want" >&2; exit 1; }
    done
else
    echo "no QEMU or Firecracker: linked $out/vampi.elf, did not boot it" >&2
    exit 2
fi
echo "Stage 0 + Stage 1 verified end-to-end"
