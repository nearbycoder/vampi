# How Vampi fits together

Vampi is software you change by asking. Every screen is a small program in a database. An agent edits its source, the server checks it, and
every connected device runs the new version. Nothing is compiled or restarted, and no state is lost.

```
 every client (web, desktop, Android, iOS)                          a machine you own ("environment")
┌────────────────────────────────────────┐                   ┌───────────────────────────────────────────┐
│ packages/client   draws, sends what    │  SSE: modules,    │ apps/server                               │
│                   people do            │  rows, questions  │  packages/coven    decides, checks, keeps │
│  packages/stage   runs pages           │◄──────────────────│  packages/spell    programs of agents     │
│   vendor/psychoscript  the engine      │  POST: what a     │  packages/crypt    records, journal, undo │
│                                        │──────────────────►│  packages/harness  claude codex agy …     │
└────────────────────────────────────────┘  person did       │  packages/bond     other people's tools   │
      can hold many environments                             └─────────────▲─────────────────────────────┘
                                                                           │ MCP: agents read and write
```

| Document | |
|---|---|
| [PAGES.md](PAGES.md) | The language of pages, as people and agents read it. It is in every agent's prompt |
| [SCREENS.md](SCREENS.md) | Every kind and action that the built-in screens use |
| [WIRE.md](WIRE.md) | Between server and client: the live connection and what a client posts |
| [LIBRARY.md](LIBRARY.md) | How the mini apps are written |

| Part | Job | May touch |
|---|---|---|
| `packages/crypt` | Records, journal, undo, orders and the word index | `sql.Db`, the clock |
| `packages/pulse` | What changed between two lists of rows, and applying it | nothing |
| `packages/coven` | Every decision: pairing, modules, actions, chats, agent tools, permission, feeds and crons | `sql.Db`, the clock, randomness, the pack |
| `packages/spell` | Runs programs that call tools, and says what a person has to be asked | the clock |
| `packages/veins` | Checks feeds, turns answers into records, works out schedules | nothing |
| `packages/bond` | Talks to other people's MCP servers, and to services with an HTTP API and a key | network, processes |
| `packages/tap` | Reads feeds through the `gh` and `curl` programs | processes, DNS, the clock |
| `packages/harness` | Runs vendor agents and normalises their events | processes, the clock |
| `packages/stage` | Runs pages and gives what they draw as nodes | nothing |
| `packages/client` | Client state, drawing, environment list | nothing |
| `packages/lair` | The mark and the icons | nothing |
| `apps/server` | HTTP, SSE and threads around `coven` | everything the machine offers |
| `apps/demo` | `coven` as WebAssembly, for the public site | nothing: the page hands in time, chance and the pack |

## Modules

Everything on screen is a module: `kit/*` (parts), `styles/*`, `screens/*`, `pages/<id>` (the person's), `parts/*` (shared by pages) and `apps/<id>`
(the library). Its hash is the first 16 hex digits of the SHA-256 of its source.

- **What ships** comes from `kit/`, `styles/`, `screens/` and `library/` in this repository. `scripts/pack.mjs` puts them into one file, `vampi.pack`, which stands
  beside the server. The server keeps its index in memory and reads a source when it is asked for one, so a library of 50,000 costs a prompt nothing. Shipped modules are not
  stored in the database, so they follow new versions of Vampi until somebody changes them here. `docs/PAGES.md` and the guide for programs
  (`packages/spell/guide.md`) are in the pack too.
- **What was changed here** is a record of the kind `kit`, `styles`, `screens`, `parts` or `pages`, and a source by its hash. So every version stays, undo works on
  modules as on records, and equal sources are kept once.
- **Keeping an app** makes a record `pages/<id>` that names the app. It has no source of its own until it is changed.
- **A change is checked before it is saved.** A source that does not parse, or names what is not there, is refused with the line, the reason and what would be right. The
  screen never shows a broken version. When a page still fails on a device, the client keeps the last that ran and says so (`failed`), and the agent that wrote it is told.
- **Drafts.** A person can choose in Settings that agents' changes to pages, screens or styles wait. They are then seen as a preview at `pages/ID@draft` and go live
  with a press.

`packages/coven/engine.blood` is the only place that knows how a source is read and tried out. For now it looks at brackets, imports and exports
without running anything (`Glance`). `stage.check`, which runs a page at two sizes and tries every button, takes its place there.

## Records

`packages/crypt` keeps JSON records by kind and id in SQLite (`crypt.db`, readable by its owner alone). Writes to most kinds also go to a journal, so any change can be
undone alone while nothing later touched the same field. Kinds that Vampi writes all the time (messages, chats, what a feed brings) stay out of it.

**Queries** go through orders kept in memory: which records of a kind have some values, sorted by a field. One is made the first time a query needs it and follows every change
after that, so a query costs what it gives back and not what there is. Words are found through an index that is learnt in the quiet after start.

**Watchers.** `packages/coven/live.blood` holds each query that some client watches, once, however many watch it. A change reaches those whose kind changed, each works out what is
different for it from the record that changed, and `packages/coven/seat.blood` sends each client the news since it was last told. A slow line gets less at a time and skips states.

Kinds made by the server (`runs`, `automations`, `connections`, … see [SCREENS.md](SCREENS.md)) are put together from others when somebody watches them, and again when one of
those changes. They hold no secrets. Tokens, pairing codes, keys of services, what a person allowed and the bytes of waiting programs live in the table `meta`, which no query and no tool reaches.

## What only a person may do

Pages are code that agents write, so a page is never trusted to ask for something on a person's behalf. Answering a question, signing in, installing, pairing, connecting, removing
a device, allowing an automation and the like come only as **trusted steps** ([WIRE.md](WIRE.md)): the client asks the server for the words of exactly that action, draws them itself, and sends
a `proof` that stands for both. If the words or the action are others by the time the press arrives, nothing happens. An action of that sort without a proof is refused, whoever sends it.
`packages/coven/trusted.blood` has them all. Agents have no tool for any of them, and cannot answer a question.

## Agents and their tools

An agent talks to Vampi's own MCP server at `/mcp`, with a token that works only while a turn of its chat runs. The list of tools is the same always, however many services are connected, so vendors
can keep it in their cache:

| Tool | |
|---|---|
| `find` `read` | Modules by words, the library included; their source |
| `edit` `write` `check` | Exact replacements, all or none; a whole module, or one made `from` another with edits; a check without saving |
| `records` `put_records` `remove` | Records, read as a page does and written many at once |
| `open` | Shows the person a page or style |
| `history` `undo` | Versions, and taking back |
| `suggest_bond` | Asks the person to connect a service |
| `run` | Runs a program that calls all of these and the tools of connected services as functions |

The system prompt is the rules, [PAGES.md](PAGES.md) and the guide for feeds and crons. It is the same for every chat. What is about this turn comes with the person's words: the
source of the page in view and of what it imports, unless the agent has it already, a few of its records, what was selected, and one line about connected services.

## Programs

`run` takes the body of an async function in JavaScript. In it `linear.list_issues({ … })` calls a tool of a connected service, `vampi.records('cards')` one of Vampi's own, and
`find('create issue')` looks tools up. What tools answer stays in the program and only what it returns goes to the agent. `packages/spell/guide.md` is what agents read about it.
`packages/spell` decides; `packages/coven/spells.blood` gives it the tools, keeps runs, sends calls and shows questions.

- **A tool that changes something asks**, unless the person said otherwise for that tool. Calls that are ready together are one question, with all they would send.
- **Every value knows which services it came from**, through any computation and also when an `if` depended on it. A call that would send what one service said to another, or to the web, asks and says
  so. "Always" covers that tool and those sources, and the kind `flows` lists what may pass, to be taken back.
- **Saving in Vampi does not wash that off.** A record written by a program or a feed keeps the services its content came from in the hidden field `_from`, and a program that reads it gets them back. The same goes for modules.
  Services an agent has read from in a chat count for everything it does there afterwards, since it may repeat what it saw.
- **A run outlives a restart.** It is saved as bytes before anything it wants is sent. After a restart a waiting question is still there and its answer still counts. A call that was on its way may have happened: if it changes something, the person is asked
  whether to do it again. An agent's own runs end with its turn; those of automations wait as long as it takes.
- A tool whose schema says nothing about what it takes asks each time, unless the person chose otherwise, because Vampi cannot tell a right call from a wrong one.
- A program computes for at most two seconds in all (waiting is free) in 64 MB, and has no network, files or modules.

## Feeds and crons

A **feed** (`feeds/<id>`) keeps records up to date from GitHub, a web address, a bond's tool or signed webhooks. A **cron** (`crons/<id>`) does something on a schedule. Pages show
records, so a page over a feed's records is live without knowing about the feed. `packages/veins/guide.blood` is the reference.

- An agent may write either. A feed reads nothing, and a cron that starts agents or runs a program does nothing, until a person allows it. The answer covers exactly what was shown, a program in
  full: changing the source, schedule, actions or code asks again.
- `code` is a program as above, with nobody at a screen: what asks still asks, under Permissions, and the run waits. A feed hands it what was added, changed and removed, marked with where it came from.
- `do` and `then` are lists of plain actions. There, only tools that never ask may be used.
- GitHub is read through the person's own signed-in `gh`. Vampi never sees that login. It polls, 30 seconds at the fastest, and slows down when GitHub asks.
- Web feeds are HTTPS only and never reach private addresses.
- A feed over a bond (`{"bond","tool","args","items"}`) may only use a tool that reads and whose mode is `auto`. While the service is away the feed waits, says so in `why`, and goes on by itself. An agent has to call the tool with the same
  arguments before it may write such a feed, and the feed is checked against that answer.
- What a feed writes stays out of undo, which is for what people and agents did.
- A cron that came due while the server was off runs once at start.

## Provider boundaries

We follow the line T3 Code draws, so accounts stay in good standing.

- Run the vendor's own installed program (`claude`, `codex`, `agy`, `opencode`) through its
  documented headless interface. Never call a vendor's private API.
- Never read, copy, store or forward a vendor's login, token or cookies. Sign-in happens in the
  vendor's program.
- Never pose as another client. Where a protocol asks who we are, say `vampi`.
- No account pooling, rotation or limit evasion. Show the vendor's limit errors as they are.
- Offer only permission modes the vendor enforces. Permission questions go to the person; never
  answer them in code. The one exception is T3 Code's too: a vendor that asks before each of Vampi's
  own tools can be told "always" by the person, for those tools only. Connected services still ask,
  because Vampi asks for them itself.
- Health checks are passive: `--version`, never a session.

## The server

[WIRE.md](WIRE.md) has the routes. `/api/*` answers any origin, because it trusts only bearer tokens, never cookies. The default address is `127.0.0.1:1897`.

`packages/coven` runs on one thread and does no I/O of its own: what it wants done outside comes back as a list of `Effect`s, which `apps/server` does and `apps/demo` hands to the page. Agents, services, feeds and sign-ins have
threads of their own and send news back. A step of a program (`Effect.Cast`) is the exception: `coven.cast_all` does those before anything goes out.

`lab/stress.mjs` starts a server with 50,000 library entries, 200,000 records and 50 devices and measures what docs/REWRITE.md promises. It also compares every followed answer with a fresh one:

```sh
blood build vampi.main --release -o dist/bin/vampi && node lab/stress.mjs
```

## Harness

The types are in `packages/harness/harness.blood` and `setup.blood`.

- `run(job, events, control)` does one turn and blocks until it ends, in exactly one `Done` or
  `Failed`. An agent's program may stay open between the turns of a chat, so a second prompt starts
  at once. It is closed after a few idle minutes, and when the server stops.
- `Tool` events come again with the same `id` as more is known: `input` is JSON, `output` is text.
- `chore(c, news, control)` does everything outside a chat: look, models, account, usage, install,
  update, sign in, sign out. What it finds arrives as `News`: fields to lay over `agents/<id>`.
- `Control.stop(chat)`, `Control.answer(ask_id, option_id)`. A chore answers to `chore_name(agent)`:
  `stop` cancels it, and `answer` hands a sign-in its one-time code.

Runs get only Vampi's MCP tools, not files or a shell. The MCP token goes through the environment or
stdin, never an argument other users can see. It works only while a turn of its chat runs.

## Bonds: other software

A bond connects an MCP server, or a service that has an HTTP API and a key. Its record is `bonds/<id>`, which pages see as `connections` and `tools`; keys and tokens never are in either.

- Only a person adds a bond, stores a key or loosens a tool's mode (`auto`, `ask`, `off`). An agent may ask for one with `suggest_bond`, and the question shows exactly what would be added.
- One of the person's own has `title`, then `url`, or `command` with `args`, and `needs`, the names of its keys. `"via":"api"` says that `url` is the base address of an API. What a server's page says to paste is
  understood too. A bond cannot be called `vampi` or `web`.
- Agents reach a bond's tools through programs, or one at a time as `linear__create_issue`, always through Vampi's own MCP server. So every agent has the same tools, and none ever sees a key.
- Tools that write ask first unless the person says otherwise. The call waits for the answer. Should the agent's program give up before that, the same call or program made again in that turn picks up where it was.
- What a tool returns is passed on as content and marked as such. A server's word that a tool only reads is taken as it is.
- Keys and tokens live in `meta`. They never appear in a record, a page, a log, the journal or an
  argument other users can see. `meta` is in the database file, `crypt.db`, as plain text: anyone who can
  read that file has the keys. Vampi makes it and its folder readable by the owner alone (`0600`, `0700`), and
  a copy or backup of it needs the same care.
- Removing a bond deletes its keys, but their bytes can stay in the free space of the file until Vampi
  writes over them. To be sure an old key is worthless, revoke it at the service.

**Signing in** follows the MCP authorization spec of 2026-07-28. `packages/bond/oauth.blood` talks to the
servers and `packages/coven/bond_signin.blood` decides.

- It starts only after a person adds or connects the bond, and the page is good once, for ten minutes.
  Agents never see its address (`link`).
- Vampi registers itself as `Vampi`, or uses the person's own `client_id` and `client_secret`. Those go
  only to the authorization server they were first used with.
- The browser returns to `http://127.0.0.1:PORT/bond/back`, or to `--url` when that is https. Settings
  shows it. On another device the loopback page does not open, so the person
  pastes its address.
- Addresses named by a server must be https and public, and no redirect is followed. A bond on
  loopback may also use loopback. A bond on a private network therefore cannot sign in this way.
- Tokens are renewed a minute before they end, and once after the server turns one away. A call that
  was turned away is then made again; another that writes and may have been done is not. When renewing
  fails for good, the bond goes back to `sign_in`.
- An `Authorization` key the person entered is used in place of a sign-in.
- Removing a bond revokes its tokens where the server offers that.

### In pages

`app.do({ call: 'linear/create_issue', args: { … }, then: [ACTION] })` uses a tool from a button. `then` runs once it worked. Page code chose the words on that button, so a press is not enough for a tool that asks: the client asks above
the page, with the service, the tool and all it would be sent. A tool that is `auto` runs at once, and one that is `off` is refused.

### Services with an API and a key

`"via":"api"` is for services without an MCP server. Vampi itself gives each two tools:

| Tool | Arguments |
|---|---|
| `read` | `path`, `query`: a GET. Or, where the address ends in `/graphql`, `graphql` and `variables` |
| `change` | `method` (`POST`, `PUT`, `PATCH`, `DELETE`), `path`, `query`, `body` as JSON |

- A path never leaves the base address, however it is written. A redirect is followed only for `read` and
  only below that address, so the key goes nowhere else.
- HTTPS only, and only public addresses. This machine itself (`localhost`, `127.0.0.1`, `[::1]`) is the
  exception to both. The name is looked up first and the request is held to the addresses that were checked.
- `read` takes a GraphQL document only when every operation in it is a query. Anything else is a change.
- Answers stop at 2 MB, and agents see 60 kB of one. Keys are taken out of them.
- There is no browser sign-in. Without a good key the bond is at `sign_in` and `why` says so.
- A catalog entry may have `check`: a path only a good key can read, tried when it connects.
