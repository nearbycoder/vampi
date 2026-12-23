# The rewrite: pages as programs

Decided on 2026-12-23. The JSON view language, screens built on the server and all JSON screens go away. Nothing stays for
compatibility: no old records, routes or views are read. `docs/PAGES.md` is the language, as agents and people read it.

```
 every client (web, desktop, Android, iOS)                       the server
 packages/client  draws nodes, sends what people do   ◄── SSE ── packages/coven    decides, checks, keeps
   packages/stage   runs pages: psychoscript + stage.js ── POST ─► packages/crypt    records, journal, undo
     vendor/psychoscript                                          packages/harness  vendor agents
```

1. **A page runs on the device.** The server sends modules (source, by path and hash), rows of records, and settings. A press runs at
   once, on the device; changes of records show at once and go to the server as actions, which it may refuse.
2. **`packages/stage/stage.js` is the only place that knows how pages become nodes.** It is plain JavaScript inside psychoscript, on every
   client and on the server (to check pages). The lab runs the same file on Node. Hot parts may move to Blood when a measurement says so.
3. **Everything on screen is a module**: `kit/*` (parts), `styles/*`, `screens/*` (shell, home, chat, settings, search, page bar, pairing),
   `pages/<id>` (the person's), `parts/*` (shared), `apps/<id>` (the library). Those that ship follow new versions until a person or an agent changes them. All can
   be changed by asking, and every change can be undone.
4. **A broken change never reaches the screen.** The server parses and runs a module at two sizes before it is saved, and answers the agent
   with the line and the reason. If a page still fails on a device, the last version that worked stays up, with the reason and Undo.
5. **State outlives edits.** `useState` is kept by component path and variable name.

## Nodes

`stage.draw()` gives `{ style: { bg, text, accent, font, size }, kids: [NODE] }`. A NODE is `{ t, k, …, on, kids }`: `t` the kind in small letters, `k` a key that is
the same in the next tree, `on` what it answers to (`press drag hover change enter close size` → a number for `fire(number, …args)`).
Everything is resolved: colours are `#rrggbb` or `#rrggbbaa` or `{ from, via?, to, angle }`, sizes are points, fonts one of the sixteen names. `lab/ref/html.mjs`
shows what each property means; where it and the guide differ, the guide wins. A client ignores what it does not know.

## Safety

- psychoscript gives a page nothing: no network, files, clock or randomness beyond what the stage hands in. Limits: 50 ms for a draw or a press
  (1 s for the first), 64 MB. A page over a limit is stopped and says so.
- **What only a person may do** (allow a question, sign in, install, pair, remove a device, restore, change a schedule's permission) is one node:
  `<Trusted do={…} />`. The client draws it itself, in Blood, with words the server wrote for exactly that action, readable against what is behind it, never
  covered, too small or see-through, and only a real press sends it. No page code can send such an action. `honest.blood` goes away.
- **Permission questions** are drawn by the client over everything, from server data. A page may also show them, with `Trusted` inside.
- **Agents call tools through psychoscript.** Besides single tools, an agent has `run`: a program that may call Vampi's and the connected services' tools as functions.
  Values carry labels saying which service they came from. A call that changes something outside, or that would send labelled data to another service, suspends the
  program and asks the person; the answer resumes it, also after a restart. Automations are such programs too.
- Nothing here changes the rules for vendors in `docs/ARCHITECTURE.md`, "Provider boundaries".

## Speed

Budgets, on a mid-range laptop in Chrome and on a phone: a press shows within one frame (16 ms) all in; redrawing a page of 100 nodes under 4 ms in Wasm and 2 ms native; opening a page
under 50 ms when its code is there; a list of 50,000 rows scrolls at full rate; 50,000 library entries cost a prompt nothing and a search under 50 ms.

## Working rules

Branch `pages`. Each agent has its own checkout and owns the folders its task names; it changes nothing else without saying so. Commit small, often, with plain messages.
Blood: `export PATH=$HOME/.blood/bin:$PATH`; `blood check` before `blood test`; one Blood command at a time in a checkout. The machine is shared: never touch the
`bloodcraft` project, never stop processes you did not start. Never sign the owner's agents in or out, install, update or remove them.
