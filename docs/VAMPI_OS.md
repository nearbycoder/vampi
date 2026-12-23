# Vampi OS: what is possible today

Tested on 22 December 2026 with Blood 0.0.19, Clang 23 and an x86-64 KVM host. Run it yourself with
`os/run.sh`. The first build takes about 90 seconds. A boot takes under a second.

## What was proven

QEMU was not installed. The image was booted under **Firecracker 1.17** on real KVM instead. It uses
the PVH boot protocol, which QEMU also accepts, but it has **not been booted in QEMU**, on Limine or
on real hardware.

```
Vampi wakes
heap: 100000 squares sum to 333328333350000
glamour: {"type":"col","key":"root","children":[{"type":"text","text":"Nap",...
crypt: {"title":"Feed","col":"done","id":"a"}
crypt: undid agent at 1797985477601 ms
file: reopened, 1 card, 1 change
tasks: width 1, 4 results, last 8
timer: 200 ticks across 1115 rounds of work, 0 wrong
paging: 285287083876 read back through a new mapping
trap: trapped, kernel still up: ... index 9 out of bounds for len 3
```

(Shortened. The script prints every line and checks the important ones.)

- `packages/crypt` and `packages/glamour` run **unchanged** with no operating system. That includes
  Blood's own SQLite, in memory and in a database file on an in-memory file system.
- The kernel supplies `std.sys.Clock` as an ordinary Blood layer. The packages cannot tell.
- Blood drives the serial port, edits the live page tables and handles a timer interrupt.
- A Blood trap is caught at the `@export` boundary. The kernel reports it and carries on.

**How it is built.** `--target x86_64-unknown-none` is refused. `--emit staticlib` for Linux works,
because its libc calls are plain undefined symbols that we can supply. `ld.lld` links it at 1 MiB.
`--emit ir` also works and also booted, but it needs a `main` and seven more symbols.

**What is not Blood:** 334 lines, none of them product logic.

| File | Lines | Job |
|---|---|---|
| `os/boot.S` | 131 | Enter 64-bit mode, page tables, AVX, thread-local block, `setjmp`, interrupt stubs |
| `os/shims.c` | 177 | 53 libc symbols, 10 CPU helpers, interrupt tables, a simple heap |
| `os/main.c` | 26 | Call each step and report traps |

Printing one line needs far less. The first image used no libc symbol at all: only a thread-local
block, `setjmp`, `longjmp` and one port write. The rest arrives with the heap, SQLite and tasks.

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
| Volatile access | **Lacks.** Two writes to one address became one. A loop polling a register became an endless jump |
| Port I/O, inline assembly | **Lacks.** Each needs a C or assembly helper |
| Linker sections | **Lacks.** The linker script can only sort by file and symbol name |
| Custom allocator | **Lacks** a Blood interface. Replacing the `malloc` symbols works |
| Turning off the red zone | No flag. The static library uses it, so interrupts need their own stack. With `--emit ir`, LLVM's `forceattrs` pass removes it |

None of these stops the work. Volatile access matters most, because every device driver needs it.

## What the OS must supply

| Service | Used by | State |
|---|---|---|
| `Clock` | crypt, server | Done, from KVM's clock |
| `Fs` | SQLite, settings | Proven with `MemFs`. Needs a disk driver, a file system and an honest `sync` |
| `Net`, `Poll` | `pkg/http` | Missing: a network driver and TCP/IP. `pkg/http` says it supports virtual layers; read, not run |
| `Random` | pairing codes, tokens | Missing. One operation, but it must be good |
| `Tasks` | server, harness | One core works. Real threads need a scheduler and futexes |
| `Env`, `Stdio` | start-up, logs | Small |
| `Dns`, `TlsRoots` | outgoing HTTPS | Only if the kernel itself calls out |
| `Process` | harness | **Blocked**, see below |

**Two real blockers, both in the harness.**

1. Streaming child processes are sealed to the host. `Process` has a private token that only
   `SystemProcess` can return. We wrote a custom `Process` layer, and `spawn_stdin` was refused with
   `Denied`. An OS cannot supply this service from Blood without a change to `std`.
2. `claude`, `codex`, `agy` and `opencode` are Linux programs. Running them here needs Linux's
   binary interface, not just a process service.

Nothing in `crypt`, `glamour` or the view protocol blocks the plan. Three changes would help now:

1. **Make the harness a service of Vampi's own**, with start, events, answer and stop. The first
   layer uses host processes. A later one speaks to a Linux machine or VM over the network. This also
   means `/mcp` cannot stay loopback-only for ever, and `Job.cwd` names a folder on the agent's side.
2. **Keep `apps/server` a function that lists its `needs`**, and let a thin `main` provide
   `std.sys.Host`. Avoid `std.os.*` and `extern service` in the server. The kernel is then another `main`.
3. **Do not let a run block the server.** `harness.run` blocks until a turn ends. With one core and
   no threads, one chat would freeze every screen. Give runs their own threads and say how many.

One smaller point: `crypt.commit` writes the record and its journal row as separate statements.
Unless the caller opens a transaction, a power cut between them loses the undo step.

## The path

Each stage boots and is useful alone.

| Stage | Adds | Useful as |
|---|---|---|
| 0. Done | Boot, heap, clock, paging, timer, crypt, glamour | Proof, and a fast check that packages stay pure |
| 1. Vampi appliance | virtio network, disk and random; TCP/IP; a small file system | A Vampi server in one small VM. The web client connects. Agents run in a Linux VM beside it |
| 2. A real kernel | Threads, preemption, more cores, memory protection, guard pages | The same appliance under load, safe from its own bugs |
| 3. Native programs | User mode, and an interface shaped like Blood services | Vampi tools written in Blood, isolated from each other |
| 4. Agents at home | Linux VMs managed by Vampi OS, or the subset of Linux calls one vendor program needs | Agents without a second machine |
| 5. Real machines | PCI, NVMe, network cards, USB, display | A device that boots into Vampi |

Stage 1 is the next step. Its largest part is TCP/IP, which Blood does not ship. Start with the disk:
it is smaller, and it makes the crypt survive a restart.

## The size of "rewrite Linux"

What exists here is an application with a few hundred lines under it. It has no user mode, no
drivers beyond a serial port and a timer, no file system on disk, no network and one core.

Linux is roughly 40 million lines, mostly drivers, with more than 350 system calls on x86-64 (known
figures, not measured here). Matching it is not a goal one team can finish. Two smaller goals are
realistic: a kernel that runs Vampi on virtual hardware, and later enough of Linux's interface for a
few named programs. Even that second goal means threads, `epoll`, signals, pipes, `/proc` and
the oddities each program relies on. Letting Linux run the agents in a VM is far cheaper.

Blood is pre-alpha. Its cryptography and TLS are unaudited, and compiler updates can change the list of
symbols above. Expect to repair the shims with each release.
