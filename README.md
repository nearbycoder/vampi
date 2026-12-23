<p align="center">
  <img src="assets/banner.png" alt="Vampi, a small pixel-art vampire in front of a full moon. Software you change by asking.">
</p>

# Vampi

Vampi is software you change by asking.

It starts as a small set of screens: a board, a to-do list and a chat. Open the chat, say what you
want to be different, and a coding agent on your own machine changes it. You can keep using the
screen while that happens.

Vampi is written in [Blood](https://github.com/anomalyco/blood), a young programming language. The
mascot is a vampire who lives on it.

## How changing it live works

A screen in Vampi is not compiled code. It is a record in a database, next to your cards and notes.

1. You ask for something, such as "add a filter for who owns each card".
2. The agent reads the screen's record and edits it.
3. Vampi checks the edit, then every connected device redraws.

Nothing restarts. Your records, your filters and the words you were halfway through typing are kept
apart from the screen, so changing the screen leaves them alone. If you do not like the result,
press Undo.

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

Then open Home and tap one of the suggestions. "Add filters to the board" is a good first one.

## Where things are

| Folder | What it holds |
|---|---|
| `packages/crypt` | The database: records, history and undo |
| `packages/glamour` | The language screens are written in. `guide.blood` is its reference |
| `packages/harness` | Runs the agents |
| `packages/client` | What every app shares: state and drawing |
| `packages/lair` | The mascot, the theme and the screens you start with |
| `apps/` | The server, and the web, desktop, Android and iOS apps |
| `assets/` | Pictures, drawn from `packages/lair/mascot.blood` by `scripts/build-mascot.sh` |

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how the parts fit together.

## Status

Vampi is early. Expect missing pieces, rough edges and changes that break your data. Keep a copy of
anything you care about.

Blood is pre-alpha, and its cryptography has not been audited. Do not put Vampi on the open
internet. Reach it over [Tailscale](https://tailscale.com) or a local network you trust.
