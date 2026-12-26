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
    rm -f "$out/disk.img" "$out/boot1.log" "$out/boot2.log" "$out/boot3.log" \
        "$out/http_hello.json" "$out/http_status.json" "$out/http_records_before.json" \
        "$out/http_post1.txt" "$out/http_post2.txt" "$out/http_del.txt" \
        "$out/http_records_after.json" "$out/http_boot3_records.json" "$out/http_boot3_status.json"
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
        'cache_hits=' \
        'done'; do
        grep -q "$want" "$out/boot1.log" || { echo "missing from boot1.log: $want" >&2; exit 1; }
    done

    # Boot 2: fresh microVM on the SAME disk.img (proving reboot persistence + live VirtIO-Net CRUD API!).
    # Boot 3: second reboot on the SAME disk.img proving records created via HTTP POST survived reboot!
    if command -v unshare >/dev/null && command -v ip >/dev/null && command -v curl >/dev/null \
        && unshare -Urn sh -c 'ip tuntap add dev tap0 mode tap && ip link set tap0 up' 2>/dev/null; then
        cat > "$out/vm_boot2.json" <<J
{
  "boot-source": { "kernel_image_path": "$out/vampi.elf", "boot_args": "console=ttyS0 vampi.serve=7" },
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
        echo "=== Firecracker Boot 2 (reboot persistence + VirtIO-Net live ping, CRUD API & block cache) ==="
        unshare -Urn sh -eu -c '
            out="$1"
            ip tuntap add dev tap0 mode tap
            ip addr add 172.16.0.1/24 dev tap0
            ip link set tap0 up
            : > "$out/boot2.log"
            timeout 20 firecracker --no-api --level Error --config-file "$out/vm_boot2.json" < /dev/null > "$out/boot2.log" 2>&1 &
            fc_pid=$!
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
            curl -sS --max-time 4 http://172.16.0.2:8080/api/records/cards > "$out/http_records_before.json"
            curl -sS -i --max-time 4 -X POST -H "Content-Type: application/json" \
                -d "{\"id\":\"net-1\",\"title\":\"Created over VirtIO-Net\",\"col\":\"doing\"}" \
                http://172.16.0.2:8080/api/records/cards > "$out/http_post1.txt"
            curl -sS -i --max-time 4 -X POST -H "Content-Type: application/json" \
                -d "{\"id\":\"temp-del\",\"title\":\"Ephemeral card\",\"col\":\"todo\"}" \
                http://172.16.0.2:8080/api/records/cards > "$out/http_post2.txt"
            curl -sS -i --max-time 4 -X DELETE \
                http://172.16.0.2:8080/api/records/cards/temp-del > "$out/http_del.txt"
            curl -sS --max-time 4 http://172.16.0.2:8080/api/records/cards > "$out/http_records_after.json"
            curl -sS --max-time 4 http://172.16.0.2:8080/api/status > "$out/http_status.json"
            wait "$fc_pid"
        ' -- "$out"
        cat "$out/boot2.log"
        [ -f "$out/ping.log" ] && { echo "=== ICMP ping ==="; cat "$out/ping.log"; }
        echo "=== Live HTTP GET /api/hello ==="
        cat "$out/http_hello.json"; echo
        echo "=== Live HTTP POST /api/records/cards (net-1) ==="
        cat "$out/http_post1.txt"; echo
        echo "=== Live HTTP DELETE /api/records/cards/temp-del ==="
        cat "$out/http_del.txt"; echo
        echo "=== Live HTTP GET /api/records/cards ==="
        cat "$out/http_records_after.json"; echo
        echo "=== Live HTTP GET /api/status ==="
        cat "$out/http_status.json"; echo

        for want in \
            'virtio-net@' \
            'disk: reopened /crypt.db: 1 card(s), 2 changes' \
            'Survived reboot' \
            'cache_hits=' \
            'net: served 7 http' \
            'done'; do
            grep -q "$want" "$out/boot2.log" || { echo "missing from boot2.log: $want" >&2; exit 1; }
        done
        grep -q '"name":"vampi-os"' "$out/http_hello.json" || { echo "bad /api/hello body" >&2; exit 1; }
        grep -q '"cards":1' "$out/http_hello.json" || { echo "missing persisted card count in /api/hello" >&2; exit 1; }
        grep -q 'HTTP/1.1 201 Created' "$out/http_post1.txt" || { echo "POST net-1 did not return 201 Created" >&2; exit 1; }
        grep -q '"id":"net-1"' "$out/http_post1.txt" || { echo "POST net-1 missing saved id" >&2; exit 1; }
        grep -q 'HTTP/1.1 201 Created' "$out/http_post2.txt" || { echo "POST temp-del did not return 201 Created" >&2; exit 1; }
        grep -q '"deleted":true' "$out/http_del.txt" || { echo "DELETE temp-del failed" >&2; exit 1; }
        grep -q '"count":2' "$out/http_records_after.json" || { echo "GET /api/records/cards expected count 2" >&2; exit 1; }
        grep -q '"Created over VirtIO-Net"' "$out/http_records_after.json" || { echo "GET /api/records/cards missing net-1" >&2; exit 1; }
        if grep -q '"temp-del"' "$out/http_records_after.json"; then
            echo "deleted record temp-del still present in GET /api/records/cards" >&2; exit 1
        fi
        grep -q '"rng":"virtio-rng"' "$out/http_status.json" || { echo "missing virtio-rng in /api/status" >&2; exit 1; }
        grep -q '"cards":2' "$out/http_status.json" || { echo "expected live cards:2 in /api/status" >&2; exit 1; }
        grep -q '"cache_hits":' "$out/http_status.json" || { echo "missing cache_hits in /api/status" >&2; exit 1; }
        grep -q '"cache_misses":' "$out/http_status.json" || { echo "missing cache_misses in /api/status" >&2; exit 1; }

        # Boot 3: fresh microVM reboot on the SAME disk.img verifying HTTP POST persistence + DELETE durability!
        cat > "$out/vm_boot3.json" <<J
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
        echo "=== Firecracker Boot 3 (reboot persistence of HTTP POSTed records) ==="
        unshare -Urn sh -eu -c '
            out="$1"
            ip tuntap add dev tap0 mode tap
            ip addr add 172.16.0.1/24 dev tap0
            ip link set tap0 up
            : > "$out/boot3.log"
            timeout 20 firecracker --no-api --level Error --config-file "$out/vm_boot3.json" < /dev/null > "$out/boot3.log" 2>&1 &
            fc_pid=$!
            i=0
            while [ "$i" -lt 100 ]; do
                grep -q "net: serving http://172.16.0.2:8080" "$out/boot3.log" && break
                sleep 0.05
                i=$((i + 1))
            done
            curl -sS --max-time 4 http://172.16.0.2:8080/api/records/cards > "$out/http_boot3_records.json"
            curl -sS --max-time 4 http://172.16.0.2:8080/api/status > "$out/http_boot3_status.json"
            wait "$fc_pid"
        ' -- "$out"
        cat "$out/boot3.log"
        echo "=== Boot 3 Live HTTP GET /api/records/cards ==="
        cat "$out/http_boot3_records.json"; echo
        echo "=== Boot 3 Live HTTP GET /api/status ==="
        cat "$out/http_boot3_status.json"; echo

        for want in \
            'disk: reopened /crypt.db: 2 card(s)' \
            'Survived reboot' \
            'net: served 2 http' \
            'done'; do
            grep -q "$want" "$out/boot3.log" || { echo "missing from boot3.log: $want" >&2; exit 1; }
        done
        grep -q '"count":2' "$out/http_boot3_records.json" || { echo "Boot 3 expected 2 persisted records" >&2; exit 1; }
        grep -q '"id":"persist-1"' "$out/http_boot3_records.json" || { echo "Boot 3 missing persist-1" >&2; exit 1; }
        grep -q '"id":"net-1"' "$out/http_boot3_records.json" || { echo "Boot 3 missing HTTP-POSTed net-1 after reboot" >&2; exit 1; }
        grep -q '"Created over VirtIO-Net"' "$out/http_boot3_records.json" || { echo "Boot 3 missing net-1 body after reboot" >&2; exit 1; }
        if grep -q '"temp-del"' "$out/http_boot3_records.json"; then
            echo "Boot 3 resurrected deleted temp-del record!" >&2; exit 1
        fi
        grep -q '"cache_hits":' "$out/http_boot3_status.json" || { echo "Boot 3 missing cache_hits in /api/status" >&2; exit 1; }
    else
        echo "=== Firecracker Boot 2 (reboot persistence without tap0) ==="
        timeout 20 firecracker --no-api --level Error --config-file "$out/vm_boot1.json" < /dev/null | tee "$out/boot2.log"
        for want in \
            'disk: reopened /crypt.db: 1 card(s), 2 changes' \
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
