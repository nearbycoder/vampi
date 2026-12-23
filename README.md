<p align="center">
  <img src="assets/banner.png" alt="Vampi">
</p>

# Vampi

Software you change by asking.

Vampi starts with a board, a task list and a chat. Describe what you want to be different, and a
coding agent on your own computer changes it while you keep working. Ask for something new, such as
a live dashboard of your open pull requests, and it becomes another view.

It runs on a machine you own. Everything in it is written in
[Blood](https://github.com/anomalyco/blood), a young programming language.

## How it works

A screen in Vampi is not compiled code. It is a record in a database, next to your cards and tasks.

1. You ask for a change.
2. The agent reads the screen's record and edits it.
3. Vampi checks the edit, and every connected device redraws.

Nothing restarts. Your records, filters and unfinished text are kept apart from the screen, so
changing the screen leaves them alone. Any change can be undone.

The agent is a program you already use: Claude Code, Codex, Antigravity or OpenCode. Vampi runs the
vendor's own program and never sees your login.

## Quick start

<!-- INTEGRATOR: replace this whole block with exact, tested commands. -->

> **Placeholder.** The exact commands go here once the server and clients are joined up:
>
> 1. Install Blood 0.0.19.
> 2. Install at least one agent and sign in to it.
> 3. Start the Vampi server.
> 4. Open the address it prints and enter the pairing code.

<!-- END INTEGRATOR -->

Then open Home and choose a suggestion. Filters on the board is a good first one.

## Where things are

| Folder | What it holds |
|---|---|
| `packages/crypt` | The database: records, history and undo |
| `packages/glamour` | The language screens are written in. `guide.blood` is its reference |
| `packages/harness` | Runs the agents |
| `packages/client` | What every app shares: state and drawing |
| `packages/coven` | Pairing, chats, actions and the tools agents use |
| `packages/veins`, `packages/tap` | Live data: GitHub, web feeds, webhooks and schedules |
| `packages/lair` | The mark, the icons, the theme and the screens you start with |
| `apps/` | The server, and the web, desktop, Android and iOS apps |
| `assets/` | The logo, app icon and banner. `scripts/build-icons.sh` renders the PNGs |

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how the parts fit together.

## Status

Vampi is early. Expect missing pieces, rough edges and changes that break your data. Keep a copy of
anything you care about.

Blood is pre-alpha, and its cryptography has not been audited. Do not put Vampi on the open
internet. Reach it over [Tailscale](https://tailscale.com) or a local network you trust.
