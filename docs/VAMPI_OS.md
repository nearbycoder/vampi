# Vampi OS: what is possible today

Tested on 26 December 2026 with Blood 0.0.19, Clang, `ld.lld`, and an x86-64 KVM host running
**Firecracker 1.17**. Run it yourself with `os/run.sh` (`all`, `test`, `build`, or `boot`).
Host unit tests take a few seconds; a full build takes under a minute; three microVM boots with
live VirtIO-Net CRUD and reboot persistence take under a second.

## What is proven (Stage 0 + Stage 1)

QEMU was not installed. The image was booted under **Firecracker 1.17** on real KVM instead. It
uses the PVH boot protocol (reading `hvm_start_info` from `%ebx` to parse Firecracker's
`virtio_mmio.device=` command line), which QEMU also accepts, though it has **not been booted in
QEMU**, on Limine, or on real hardware.

### Host unit tests (`./os/run.sh test`)

```
=== blood test kernel ===
ok listed=0 picked=11 executed=7 passed=11 failed=0 skipped=0 refused=0 cached=4
```

Covers VirtIO-MMIO cmdline parsing, feature negotiation & split virtqueue ring lifecycle,
`BlockDevice` bounds/alignment checks, `DiskFs` cross-remount persistence + simulated torn
superblock crash recovery, `DiskFs` 64-entry (256 KiB) 4 KiB LRU read/write-through block cache
hit rate, LRU eviction, and reboot durability, `packages/crypt` + SQLite (`bsqlite`) persisting
`/crypt.db` over `DiskFs`, `KernelRandom` (`std.sys.Random`) pairing codes & bearer tokens, and
`NetStack` ARP, ICMP echo, TCP 3-way handshake, `/api/hello`, `/api/status` (with block cache
metrics), and split-segment HTTP `POST` / `GET` / `DELETE` `/api/records/{kind}` over persistent
`DiskFs`.

### Firecracker Boot 1 (fresh 4 MiB VirtIO-Blk disk + VirtIO-RNG)

```
Vampi wakes
heap: 100000 squares sum to 333328333350000
glamour: {"type":"col","key":"root","children":[{"type":"text","text":"Nap","key":"root/c/0"},{"type":"text","text":"Sip","key":"root/a/0"}]}
crypt: {"title":"Feed","col":"done","id":"a"}
crypt: undid agent at 1798265953126 ms
crypt: {"title":"Feed","col":"todo","id":"a"}
crypt: took 2058 us
file: reopened, 1 card, 2 changes
tasks: width 1, 4 results, last 8
timer: 200 ticks across 2945 rounds of work, 0 wrong
paging: 285287083876 read back through a new mapping
trap: trapped, kernel still up: trap: bounds_check in kernel:kernel.trap at kernel/kernel.blood:218: index 9 out of bounds for len 3
virtio: discovered 2 device(s): virtio-blk@0xc0001000, virtio-rng@0xc0002000
rng: source=virtio-rng pairing=BEK65C token_len=64 unique=true
disk: boot 1 wrote /crypt.db: 1 card, 2 changes, fs_gen=13, cache_hits=378, cache_misses=0, sectors=8192
net: loopback self-check /api/hello={"ok":true,"name":"vampi-os","stage":1,"arch":"x86_64","uptime_ms":96,"ip":"172.16.0.2","mac":"02:56:41:4d:50:49","rng":"virtio-rng","cards":1,"fs_gen":14} (no virtio-net device)
done
```

### Firecracker Boot 2 (reboot persistence + VirtIO-Net live ping, `crypt` CRUD API & LRU block cache)

Run inside an unprivileged user+network namespace (`unshare -Urn`) with a real Linux `tap0`
(`172.16.0.1/24` host <-> `172.16.0.2:8080` microVM):

```
virtio: discovered 3 device(s): virtio-blk@0xc0001000, virtio-net@0xc0002000, virtio-rng@0xc0003000
rng: source=virtio-rng pairing=QJTNJE token_len=64 unique=true
disk: reopened /crypt.db: 1 card(s), 2 changes, card={"title":"Survived reboot","col":"done","id":"persist-1"}, fs_gen=16, cache_hits=183, cache_misses=12, sectors=8192
net: virtio-net ready mac=02:56:41:4d:50:49 ip=172.16.0.2:8080 /api/hello={"ok":true,"name":"vampi-os","stage":1,"arch":"x86_64","uptime_ms":90,"ip":"172.16.0.2","mac":"02:56:41:4d:50:49","rng":"virtio-rng","cards":1,"fs_gen":17}
net: serving http://172.16.0.2:8080 (target=7, features=0x100000020, garp_tx=1)
net: served 7 http, 1 arp, 1 icmp (rx=39, tx=32)
done
```

Live Linux host probes against the running microVM:

```
=== ICMP ping ===
PING 172.16.0.2 (172.16.0.2) 56(84) bytes of data.
64 bytes from 172.16.0.2: icmp_seq=1 ttl=64 time=0.176 ms
1 packets transmitted, 1 received, 0% packet loss, time 0ms

=== Live HTTP GET /api/hello ===
{"ok":true,"name":"vampi-os","stage":1,"arch":"x86_64","uptime_ms":111,"ip":"172.16.0.2","mac":"02:56:41:4d:50:49","rng":"virtio-rng","cards":1,"fs_gen":19}

=== Live HTTP POST /api/records/cards (net-1) ===
HTTP/1.1 201 Created
Content-Type: application/json
Content-Length: 111
Connection: close
Access-Control-Allow-Origin: *

{"ok":true,"kind":"cards","id":"net-1","record":{"title":"Created over VirtIO-Net","col":"doing","id":"net-1"}}

=== Live HTTP DELETE /api/records/cards/temp-del ===
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 57
Connection: close
Access-Control-Allow-Origin: *

{"ok":true,"deleted":true,"kind":"cards","id":"temp-del"}

=== Live HTTP GET /api/records/cards ===
{"ok":true,"kind":"cards","count":2,"records":[{"title":"Survived reboot","col":"done","id":"persist-1"},{"title":"Created over VirtIO-Net","col":"doing","id":"net-1"}]}

=== Live HTTP GET /api/status ===
{"ok":true,"name":"vampi-os","stage":1,"uptime_ms":151,"devices":3,"blk_sectors":8192,"fs_gen":22,"fs_files":3,"cache_hits":795,"cache_misses":12,"cache_entries":35,"cache_capacity":64,"rng":"virtio-rng","pairing_code":"QJTNJE","cards":2,"history":5,"net":{"ip":"172.16.0.2","mac":"02:56:41:4d:50:49","rx_packets":37,"tx_packets":28,"http_requests":7}}
```

### Firecracker Boot 3 (reboot persistence of HTTP-POSTed records)

A third fresh microVM boots on the exact same `disk.img` and verifies that `net-1` (written over
VirtIO-Net HTTP `POST` in Boot 2 and flushed to VirtIO-Blk) survived reboot and `temp-del` stayed
deleted:

```
virtio: discovered 3 device(s): virtio-blk@0xc0001000, virtio-net@0xc0002000, virtio-rng@0xc0003000
rng: source=virtio-rng pairing=RQ9D5V token_len=64 unique=true
disk: reopened /crypt.db: 2 card(s), 5 changes, card={"title":"Survived reboot","col":"done","id":"persist-1"}, fs_gen=25, cache_hits=213, cache_misses=18, sectors=8192
net: virtio-net ready mac=02:56:41:4d:50:49 ip=172.16.0.2:8080 /api/hello={"ok":true,"name":"vampi-os","stage":1,"arch":"x86_64","uptime_ms":87,"ip":"172.16.0.2","mac":"02:56:41:4d:50:49","rng":"virtio-rng","cards":2,"fs_gen":26}
net: serving http://172.16.0.2:8080 (target=2, features=0x100000020, garp_tx=1)
net: served 2 http, 1 arp, 0 icmp (rx=13, tx=10)
done

=== Boot 3 Live HTTP GET /api/records/cards ===
{"ok":true,"kind":"cards","count":2,"records":[{"title":"Survived reboot","col":"done","id":"persist-1"},{"title":"Created over VirtIO-Net","col":"doing","id":"net-1"}]}

=== Boot 3 Live HTTP GET /api/status ===
{"ok":true,"name":"vampi-os","stage":1,"uptime_ms":115,"devices":3,"blk_sectors":8192,"fs_gen":28,"fs_files":3,"cache_hits":372,"cache_misses":18,"cache_entries":18,"cache_capacity":64,"rng":"virtio-rng","pairing_code":"RQ9D5V","cards":2,"history":5,"net":{"ip":"172.16.0.2","mac":"02:56:41:4d:50:49","rx_packets":10,"tx_packets":6,"http_requests":2}}
```

### Live HTTP API & Block Cache Metrics

| Endpoint | Method | Behavior |
|---|---|---|
| `/api/hello` | `GET`, `HEAD` | Appliance identity, uptime, IP/MAC, RNG source, persisted card count, `fs_gen` |
| `/api/status`, `/api/environment`, `/health` | `GET`, `HEAD` | Device & disk stats, live LRU block cache counters (`cache_hits`, `cache_misses`, `cache_entries`, `cache_capacity`), RNG pairing code, `cards`/`history` counts, and VirtIO-Net packet/request counters |
| `/api/records/{kind}` | `GET`, `HEAD` | Lists all records of `kind` directly from persistent `/crypt.db` (`{"ok":true,"kind":...,"count":N,"records":[...]}`) |
| `/api/records/{kind}` | `POST` | Parses JSON body (`Content-Length`, supporting multi-segment TCP reassembly & `100-continue`), writes record into persistent `/crypt.db` (flushed write-through via `DiskFs` + `VIRTIO_BLK_T_FLUSH`), returns `201 Created` with the saved record |
| `/api/records/{kind}/{id}` | `GET`, `HEAD` | Fetches a single record from persistent `/crypt.db` (`200 OK` or `404 Not Found`) |
| `/api/records/{kind}/{id}` | `DELETE` | Deletes record from persistent `/crypt.db`, flushes to VirtIO-Blk, and returns `200 OK` (`{"ok":true,"deleted":true,...}`) or `404 Not Found` |

### Stage 1 components implemented

- **Volatile MMIO & VirtIO-MMIO v2 transport (`os/shims.c`, `os/boot.S`, `os/kernel/virtio.blood`):**
  - C/asm volatile 8/16/32/64-bit MMIO helpers (`vampi_mmio_read*`, `vampi_mmio_write*`),
    `mfence`/`lfence`/`sfence`/`pause`, aligned zeroed DMA allocator (`vampi_dma_alloc`),
    hardware `RDRAND`, and PVH `hvm_start_info` command-line reader.
  - Pure-Blood VirtIO-MMIO v2 device discovery, 64-bit feature negotiation (`VIRTIO_F_VERSION_1`),
    and split virtqueue ring management behind a testable `kernel.virtio.Mmio` service.
- **VirtIO-Blk, crash-safe persistent `DiskFs` & 256 KiB LRU Block Cache (`os/kernel/blk.blood`, `os/kernel/diskfs.blood`):**
  - `VirtioBlk` sector read, write, and `VIRTIO_BLK_T_FLUSH` over VirtIO-MMIO v2, behind a
    `kernel.blk.BlockDevice` service.
  - `DiskFs` (`VAMPIFS1`): a 4 KiB block copy-on-write filesystem with dual A/B CRC32-checked
    superblocks (blocks 0 and 1), CRC32-checked metadata tables, block-granular dirty tracking,
    and two-barrier ordered flushes (flush dirty data + metadata -> flip inactive superblock ->
    flush superblock). Implements `std.sys.Fs` so `sql.sqlite` (`bsqlite`) and `packages/crypt`
    run unchanged and survive microVM reboots and torn superblock writes.
  - **64-entry (256 KiB) 4 KiB LRU read/write-through block cache (`BlockCache`):** serves
    repeated SQLite B-tree page reads directly from RAM without issuing VirtIO-Blk MMIO sector
    reads (achieving 98.5% hit rate across live Boot 2 HTTP CRUD traffic: 795 hits / 12 misses,
    and 95.4% on cold Boot 3: 372 hits / 18 misses), populates freshly committed CoW blocks
    write-through on `commit()`/`fsync`, and tracks `cache_hits`, `cache_misses`, `cache_entries`,
    and `cache_capacity` in `/api/status`.
- **VirtIO-RNG hardware entropy (`os/kernel/rng.blood`):**
  - `VirtioRng` (VirtIO device ID 4) with automatic x86 `RDRAND` and TSC-mix fallback, exposed
    as a real `std.sys.Random` layer (`KernelRandom`) for pairing codes and bearer tokens.
- **VirtIO-Net + ARP/IPv4/ICMP/TCP/HTTP stack & live `crypt` CRUD API (`os/kernel/net.blood`, `os/kernel/kernel.blood`):**
  - `VirtioNet` RX/TX driver with 65,600-byte single-descriptor RX buffers (VirtIO 1.1 §5.1.6.3.1)
    and 12-byte `virtio_net_hdr_v1` framing.
  - Pure-Blood Ethernet II, ARP (including Gratuitous ARP), IPv4, ICMP Echo, TCP state machine
    (3-way handshake, multi-segment request reassembly, MSS segmentation, RFC 1071 & pseudo-header
    checksums, FIN/RST teardown), and HTTP/1.1 responder with `Content-Length` `POST` body parsing
    serving `/api/hello`, `/api/status`, `/api/environment`, `/health`, `/`, and live persistent
    `GET/POST/DELETE /api/records/{kind}` backed by `/crypt.db` on `DiskFs`.

### What is not Blood

401 lines of assembly and C, none of them product logic:

| File | Lines | Job |
|---|---|---|
| `os/boot.S` | 133 | PVH `%ebx` save, 64-bit transition, 4 GiB identity map, AVX, TLS block, `setjmp`, interrupt stubs |
| `os/shims.c` | 237 | Libc symbols, volatile MMIO/barriers, DMA allocator, RDRAND, PVH cmdline, KVM clock, IDT/TSS, heap |
| `os/main.c` | 31 | Call each Stage 0 and Stage 1 step and report traps |

The Blood kernel itself (`os/kernel/*.blood`) is 4,976 lines across `kernel.blood`, `virtio.blood`,
`blk.blood`, `diskfs.blood`, `rng.blood`, and `net.blood`.

**How it is built.** `--target x86_64-unknown-none` is refused by Blood 0.0.19. `--emit staticlib`
for Linux works, because its libc calls are plain undefined symbols that `os/shims.c` supplies.
`ld.lld` links it at 1 MiB.

**What the runtime demands**

| Need | Today's answer |
|---|---|
| Allocator | `malloc`, `posix_memalign`, `realloc`, `calloc`, `free`, `mmap`. Ours never returns mappings |
| Thread-local storage | One static block and the FS register. One per thread later |
| Threads | `pthread_create` may fail. `PoolTasks` then runs everything on one core |
| Traps | `setjmp` and `longjmp`. A trap skips `defer`, so it leaks what it held |
| SIMD | AVX2 by default, so the kernel enables AVX and saves it on interrupts |
| System calls | `syscall` (futex) may say "not supported" while there is one thread |

## What Blood has and lacks for a kernel

| Construct | State in 0.0.19 |
|---|---|
| Raw pointers, `std.Unsafe` | Has. Only a local package that declares `ffi` may hold it, which suits a kernel |
| Page tables | Has enough. `MutPtr.from_raw`, `write_at` and `@align(4096)` work. `cr3` and `invlpg` need a shim |
| Interrupt handlers | Partly. A `@c_fn(signal_safe: true)` body works behind an assembly stub. No interrupt calling convention |
| Volatile access | **Lacks.** Worked around via `vampi_mmio_read*` / `vampi_mmio_write*` and fences in `os/shims.c` |
| Port I/O, inline assembly | **Lacks.** Each needs a C or assembly helper |
| Linker sections | **Lacks.** The linker script can only sort by file and symbol name |
| Custom allocator | **Lacks** a Blood interface. Replacing the `malloc` symbols works |
| Turning off the red zone | No flag. The static library uses it, so interrupts need their own stack. With `--emit ir`, LLVM's `forceattrs` pass removes it |

## What the OS supplies now

| Service | Used by | State |
|---|---|---|
| `Clock` | crypt, server | **Done** (`KernelClock` from KVM clock) |
| `Fs` | SQLite, settings | **Done for Stage 1** (`DiskFs` CoW dual-superblock filesystem over VirtIO-Blk with 64-entry / 256 KiB LRU read/write-through block cache and honest `VIRTIO_BLK_T_FLUSH`) |
| `Random` | pairing codes, tokens | **Done** (`KernelRandom` over VirtIO-RNG with RDRAND fallback) |
| `Net` / HTTP | appliance endpoints | **Stage 1 done** (VirtIO-Net + ARP/IPv4/ICMP/TCP/HTTP serving `/api/hello`, `/api/status`, and live persistent `GET/POST/DELETE /api/records/{kind}` over `/crypt.db`; full `std.sys.Net`/`Poll` + TCP retransmission/window scaling and TLS remain for full `apps/server` wiring) |
| `Tasks` | server, harness | One core works. Real threads need a scheduler and futexes (Stage 2) |
| `Env`, `Stdio` | start-up, logs | Small |
| `Dns`, `TlsRoots` | outgoing HTTPS | Only if the kernel itself calls out |
| `Process` | harness | **Blocked**, see below |

**Two real blockers, both in the harness.**

1. Streaming child processes are sealed to the host. `Process` has a private token that only
   `SystemProcess` can return. A custom `Process` layer's `spawn_stdin` is refused with `Denied`.
2. `claude`, `codex`, `agy` and `opencode` are Linux programs. Running them here needs Linux's
   binary interface or running them in a peer Linux VM over the network.

## Honest limitations of Stage 1

- **Single-core polled I/O:** VirtIO-Blk, VirtIO-RNG, and VirtIO-Net poll their used rings rather
  than sleeping on IRQs, and the TCP stack is minimal (single-MSS-per-write HTTP/1.1 with
  `Connection: close`, no retransmission timer, no SACK/congestion control, no TLS, no DHCP).
  That is enough for local host-to-microVM LAN traffic and Firecracker `tap0`, not public-internet
  exposure without a reverse proxy in front.
- **`DiskFs` cache & scale:** `DiskFs` bounds its in-memory clean block cache to 64 × 4 KiB
  (256 KiB) with LRU eviction and writes modified 4 KiB CoW blocks + metadata snapshots on commit
  (`sync`/`close`/`write`). It is crash-safe and fast for Vampi's SQLite databases (tens of KiB
  to a few MiB), not tuned for multi-gigabyte volumes.
- **No full `apps/server` yet:** `/api/hello`, `/api/status`, `/api/environment`, `/health`, and
  live persistent `GET/POST/DELETE /api/records/{kind}` are served natively by `os/kernel/net.blood`.
  Wiring full `apps/server` (`pkg/http`, SSE `/api/live`, `/api/act`, static web assets) requires
  bridging `std.sys.Net` + `std.sys.Poll` and multi-threaded task scheduling (Stage 2).

## The path

| Stage | Adds | State |
|---|---|---|
| 0. Proof | Boot, heap, clock, paging, timer, crypt, glamour | **Done** |
| 1. Vampi appliance | VirtIO-MMIO v2, VirtIO-Blk + crash-safe `DiskFs`, VirtIO-RNG `std.sys.Random`, VirtIO-Net + ARP/IPv4/ICMP/TCP/HTTP | **Done** (verified end-to-end on Firecracker 1.17 + KVM) |
| 2. A real kernel | Threads, preemption, more cores, memory protection, guard pages, full `std.sys.Net`/`Poll` for `apps/server` | Next |
| 3. Native programs | User mode, and an interface shaped like Blood services | Planned |
| 4. Agents at home | Linux VMs managed by Vampi OS, or the subset of Linux calls one vendor program needs | Planned |
| 5. Real machines | PCI, NVMe, network cards, USB, display | Planned |

Blood is pre-alpha. Its cryptography and TLS are unaudited, and compiler updates can change the list
of symbols in `os/shims.c`. Expect to repair the shims with each release.
