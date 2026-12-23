<p align="center">
  <img src="assets/banner.png" alt="Vampi">
</p>

# Vampi

Software you change by asking. **[Try it in your browser](https://nearbycoder.github.io/vampi/)**: the
page runs Vampi itself and replays real agent runs.

Vampi starts with a board, a task list and a chat. Describe what you want to be different, and a
coding agent on your own computer changes it while you keep working. Ask for something new, such as
a live dashboard of your open pull requests, and it becomes another view.

It runs on a machine you own. Everything in it is written in
[Blood](https://github.com/anomalyco/blood), a young programming language.

## How it works

A screen in Vampi is a small program in a database, next to your cards and tasks. Your devices run it.

1. You ask for a change.
2. The agent reads the screen's source and edits it.
3. Vampi checks the edit, and every connected device runs the new version.

Nothing restarts. Your records, filters and unfinished text are kept apart from the screen, so
changing the screen leaves them alone. Any change can be undone.

The agent is a program you already use: Claude Code, Codex, Antigravity or OpenCode. Vampi runs the
vendor's own program and never sees your login.

## Quick start

You need [Blood 0.0.19](https://github.com/anomalyco/blood#install), Node 20 or newer for the web
build, and at least one agent that is already signed in: Claude Code, Codex, Antigravity or OpenCode.

```sh
git clone https://github.com/nearbycoder/vampi && cd vampi
blood pkg fetch                                   # the packages it uses
scripts/build-web.sh                              # the web client, into dist/web
node scripts/pack.mjs                             # the screens and two styles, into dist/vampi.pack
blood build vampi.main -o dist/bin/vampi          # the server
dist/bin/vampi                                    # prints a link that pairs your browser
```

Your data lives in `~/.local/share/vampi`. `dist/bin/vampi --help` lists the options.

**Other devices.** Start the server with `--listen` and its Tailscale or local address, or `--listen
0.0.0.0` for all of them, then open the link it prints there. `--pair` makes a new code later. A
device can hold several servers and switch between them from the name at the top left.

**Live GitHub data** goes through [`gh`](https://cli.github.com), so sign in with `gh auth login`.

### Apps

| | Build it | How far it has been tried |
|---|---|---|
| Web | `scripts/build-web.sh` | In Chrome at desktop and phone sizes, against the real server |
| Linux | `scripts/desktop.sh run`, or `bundle` for an archive (clang 19 or newer) | On one machine |
| Android | `scripts/build-android.sh` (downloads about 5 GB of tools) | On an emulator, not on a phone |
| macOS 15 or newer | `scripts/desktop.sh bundle`, on a Mac: one `.dmg` for Apple silicon and Intel | Built and started on GitHub, up to the connect screen |
| Windows | `.github/workflows/desktop.yml` | Built and started on GitHub, up to the connect screen |
| iOS | `scripts/build-ios.sh`, on a Mac with Xcode | Not yet since it shares its shell with Android: only the Blood half has been compiled |

GitHub builds the Linux, macOS and Windows apps when their code changes on `main`. Signed in to
GitHub, you find them at the end of each [desktop run](https://github.com/nearbycoder/vampi/actions/workflows/desktop.yml?query=branch%3Amain+is%3Asuccess).
The macOS app is signed and checked by Apple, so it opens like any other.

`scripts/test.sh` runs every test.

## Where things are

| Folder | What it holds |
|---|---|
| `packages/crypt` | The database: records, history and undo |
| `kit`, `styles`, `screens` | Everything you see: parts, looks and built-in screens. [docs/PAGES.md](docs/PAGES.md) is their language |
| `library`, `styles` | The mini apps and styles of the website, which are not in the app. Copy one there and paste it into Vampi: [docs/COPY.md](docs/COPY.md) |
| `packages/stage` | Runs pages |
| `packages/pulse` | What changed between two lists, so only that is sent |
| `packages/harness` | Runs the agents |
| `packages/client` | What every app shares: state and drawing |
| `packages/coven` | Pairing, chats, actions and the tools agents use |
| `packages/spell` | Programs that call your connected services, for agents and automations |
| `packages/bond` | Connected services |
| `packages/veins`, `packages/tap` | Live data: GitHub, web feeds, webhooks and schedules |
| `packages/lair` | The mark and the icons |
| `apps/` | The server, and the web, desktop, Android and iOS apps |
| `apps/demo`, `site/` | The public site, with the server's core in it as WebAssembly. `scripts/build-site.sh serve` shows it |
| `assets/` | The logo, app icon and banner. `scripts/build-icons.sh` renders the PNGs |

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how the parts fit together.

## Status

Vampi is early. Expect missing pieces, rough edges and changes that break your data. Keep a copy of
anything you care about.

Blood is pre-alpha, and its cryptography has not been audited. Do not put Vampi on the open
internet. Reach it over [Tailscale](https://tailscale.com) or a local network you trust.

## License

[MIT](LICENSE).
