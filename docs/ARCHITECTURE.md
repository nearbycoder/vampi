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
| [COPY.md](COPY.md) | The text by which pages and styles are copied and pasted |
| [LIBRARY.md](LIBRARY.md) | How the mini apps of the website are written |

| Part | Job | May touch |
|---|---|---|
| `packages/crypt` | Records, journal, undo, orders, word index, binary blobs (`blobs`), cross-kind joins/aggregations (`agg`) and CSV/JSON/Markdown/ICS/HTML import/export (`io`) | `sql.Db`, the clock, blob storage |
| `packages/audio` | Pure Blood PCM/WAV synthesizer (`synth`), local NeuTTS Mini 1 TTS & voice cloning (`neutts`), and local whisper.cpp STT bridge (`stt`) | files, processes, env, the clock |
| `packages/pulse` | What changed between two lists of rows, and applying it | nothing |
| `packages/coven` | Every decision: pairing, modules, actions, chats, agent tools, permission, feeds, crons, reactive triggers (`triggers`), off-site encrypted backups (`offsite`), gallery (`gallery`), scoped sharing (`share`), A/B/C variants & diffs (`variants`), DevTools (`devtools`), multi-agent council (`council`), agent memory (`memory`), and headless layout/visual checks (`screenshot`) | `sql.Db`, the clock, randomness, the pack |
| `packages/spell` | Runs programs that call tools, and says what a person has to be asked | the clock |
| `packages/veins` | Checks feeds and triggers, turns answers into records, works out schedules | nothing |
| `packages/bond` | Talks to other people's MCP servers and HTTP APIs (with transient HTTP backoff & `Retry-After` respect), plus E2E-encrypted relay tunnels (`relay`) | network, processes, the clock |
| `packages/tap` | Reads feeds through the `gh` and `curl` programs | processes, DNS, the clock |
| `packages/harness` | Runs vendor agents and normalises their events | processes, the clock |
| `packages/stage` | Runs pages and gives what they draw as nodes | nothing |
| `packages/client` | Client state, drawing, environment list, offline outbox & 3-way conflict resolution (`core/offline`), actionable OS notifications (`core/notify`) | nothing |
| `packages/lair` | The mark and the icons | nothing |
| `packages/renew` | New versions of the desktop app and server: finds one, proves that it is ours, puts it in place or back, plus cross-platform background daemon management (`daemon`) | files, processes, the environment |
| `apps/desktop` | Native desktop shell with system tray / global Quick-Capture hotkey (`tray`), multi-window & floating mini-app manager (`windows`), and auto-updater | everything the desktop offers |
| `apps/server` | HTTP, SSE, audio/blob/export endpoints, off-site backup transports, Tailscale/relay remote access, and threads around `coven` | everything the machine offers |
| `apps/demo` | `coven` as WebAssembly, for the public site | nothing: the page hands in time, chance and the pack |

## Modules

Everything on screen is a module: `kit/*` (parts), `styles/*`, `screens/*`, `pages/<id>` (the person's), `parts/*` (shared by pages) and `apps/<id>`
(only in the demo on the website). Its hash is the first 16 hex digits of the SHA-256 of its source.

- **What ships** comes from `kit/`, `screens/` and the styles Night and Day in this repository. `scripts/pack.mjs` puts them into one file, `vampi.pack`, which stands
  beside the server. The other styles and the mini apps of `library/` are for the website; `--all` packs them too, for the demo there. Shipped modules are not
  stored in the database, so they follow new versions of Vampi until somebody changes them here. `docs/PAGES.md` and the guide for programs
  (`packages/spell/guide.md`) are in the pack too.
- **What was changed here** is a record of the kind `kit`, `styles`, `screens`, `parts` or `pages`, and a source by its hash. So every version stays, undo works on
  modules as on records, and equal sources are kept once.
- **What is pasted** (docs/COPY.md) is code of a stranger. The client reads the text and shows it as a picture in which code sees no record and can do nothing. The person adds it with a trusted button; the
  server then tries it as below, with the limits of an agent's page, and adds all of it or nothing (`packages/coven/pasted.blood`). It is marked as from the web, and one undo takes all of it back.
- **Keeping an app**, in the demo of the website, makes a record `pages/<id>` that names the app. It has no source of its own until it is changed.
- **A change is tried before it is saved.** The server runs it as a client would, with the modules it would really have and the style in force: at two sizes, pressing and typing into everything once. What does not
  parse, names what is not there, fails or takes too long is refused with the line, the reason and what would be right, so that an agent can repair it at once. A changed part or part of the kit is
  also tried with up to 6 pages that use it, those opened last first, and a style with home, settings and chat; only what went well before counts against the change. The
  screen never shows a broken version. When a page still fails on a device, the client keeps the last that ran and says so (`failed`), and the agent that wrote it is told.
- **Drafts.** A person can choose in Settings that agents' changes to pages, screens or styles wait. They are then seen as a preview at `pages/ID@draft` and go live
  with a press.

`packages/coven/engine.blood` is the only place that knows how a source is tried and a program computed. `coven.Aside` hands both to other threads and is what the server uses, `coven.StagedIn` does it at once, for the
demo in a browser, and `Glance` only looks at brackets, imports and exports, for tests of other things. Compiled modules are kept by their hash. A trial takes 0.1 seconds for a page in the middle of the
library and about one for the heaviest; `apps/check-probe` measures it. No draw or press may take more than 3 seconds and one screen no more than 4, and after 6 no further page is begun.

## Records

`packages/crypt` keeps JSON records by kind and id in SQLite (`crypt.db`, readable by its owner alone). Writes to most kinds also go to a journal, so any change can be
undone alone while nothing later touched the same field. Kinds that Vampi writes all the time (messages, chats, what a feed brings) stay out of it.

**Queries** go through orders kept in memory: which records of a kind have some values, sorted by a field. One is made the first time a query needs it and follows every change
after that, so a query costs what it gives back and not what there is. An order of a large kind, and the index of words, grow in slices of a few milliseconds while others are served. A query that needs
a new order waits for it; a search answers from what was read so far and says so (`partial`) until it is whole.

**The disk.** The thread that answers everybody never waits for a disk, which can take seconds on a busy machine. `packages/crypt/behind.blood` reads from a snapshot, keeps what is newer in
memory, and hands every change to a thread that stores it. Before a change counts it is on the **slate** (`packages/crypt/slate.blood`, `apps/server/slate.blood`): files beside the database that only
grow, written with one call to the system. Only then does a client hear `done`, or an agent, a program or a service its answer. So **a server that is killed loses nothing it had confirmed**: the next start
takes up from the slate what the database does not have, in order, and stops at the first place that is cut or spoiled. `lab/kill.mjs` checks it: 400 kills under heavy writing, half of them with the log of the
database cut as well, lost none.
Even that one call can wait: on btrfs, with a disk that others keep busy, it took up to two seconds. So where the system has a folder in memory for the person, `XDG_RUNTIME_DIR` on Linux, a change is written there first, which
nothing holds up and a killed process does not take along. The thread of the disk carries it to the file beside the database. `crypt.quick` says where that folder is, so a start in other surroundings finds it. When it is full, or goes
because the person signed out, the server writes beside the database from then on, first of all what was only in memory. Without such a folder, as on a Mac, in a container or for a service of the system, it is as before: nothing is
lost, and on a very busy disk a press can wait for it.
**A machine that loses power** can lose what the disk had not taken yet. The slate is handed to the disk after each change, at most every 20 ms, on a thread of its own, and all that gathered meanwhile goes together.
So what can be lost is at most the last 60 ms and the time the disk takes for one flush: some milliseconds, on a very busy disk up to seconds. Waiting for that before `done` would make every press as slow as the disk.
An orderly stop loses nothing. When the disk takes nothing, for example because it is full, further changes are refused with words and those accepted are tried again.

**Watchers.** `packages/coven/live.blood` holds each query that some client watches, once, however many watch it. A change reaches those whose kind changed, each works out what is
different for it from the record that changed, and `packages/coven/seat.blood` sends each client the news since it was last told. A slow line gets less at a time and skips states.

Kinds made by the server (`runs`, `automations`, `connections`, … see [SCREENS.md](SCREENS.md)) are put together from others when somebody watches them, and again when one of
those changes. They hold no secrets. Tokens, pairing codes, keys of services, what a person allowed and the bytes of waiting programs live in the table `meta`, which no query and no tool reaches.

## What only a person may do

Pages are code that agents write, so a page is never trusted to ask for something on a person's behalf. Answering a question, signing in, installing, pairing, connecting, removing
a device, allowing an automation and the like come only as **trusted steps** ([WIRE.md](WIRE.md)): the client asks the server for the words of exactly that action, draws them itself, and sends
a `proof` that stands for both. If the words or the action are others by the time the press arrives, nothing happens. An action of that sort without a proof is refused, whoever sends it.
`packages/coven/trusted.blood` has them all. Agents have no tool for any of them, and cannot answer a question.

In between is what a page may ask for **only when somebody presses or types something**: starting an agent, opening an address, copying, changing settings. The client says of each step whether a press made it, and the server
refuses the rest. The whole table is in [SCREENS.md](SCREENS.md#who-may-do-what).

**Everything an agent changes can be undone.** It may change the kit and the built-in screens like any page, since everything here can be changed by asking. Each change is in the list of changes and one version of that module, and what
came with Vampi stays beside it as version 0. If a change makes the screen unusable, press Escape three times, or hold two fingers on the screen: the client draws that dialog itself. There, "Use the plain style" and "Use the screens Vampi came with"
show every screen, every part and the style as they came, on this device only; Settings then puts them back for good.
An agent's `undo` takes back only what its own chat changed. For anything else the person is asked, with who changed it and when.

## Copies

Each night at three, or as soon after that as Vampi runs, all of it is copied to one file in `copies` in the data folder; Settings makes that weekly or never, and a press makes one at any time. The files hold the keys of connected services too,
so only their owner can read them. They are on the same disk: they help when something was changed or broken, not when the disk is lost. Copy that folder elsewhere for that.

- **A copy counts only once it was opened and read through.** Until then its name ends in `.part`. One that failed is tried again after an hour, and Settings says why it failed.
- **Old ones go only after a new one was made and looked over**, and only those made by themselves, when there are more than `keep`. When another version of Vampi starts, it makes a copy first of all (`…-update.db`), and the last two of those stay. So a full disk or a damaged database never costs a good copy.
- **Putting one back** is a trusted step. Vampi stops, copies what there is first (`…-before.db`), and starts again with the copy in place, in the same process. Until the last step, which gives one file another name, everything is as it
  was; when the machine stops before that, it is done again at the next start. If the copy or the copying does not work, nothing changes and Settings says why.
- **Who may come in is not put back**: devices and their tokens stay as they are now. A phone that was removed since stays out, and the device that is used for this stays in. All else is as it was then, also what was allowed and connected.
- When the database does not open any more, stop Vampi and start it once with `--from FILE`. What there was is set aside as `damaged-…`.

`packages/coven/copies.blood` decides, `apps/server/copy.blood` does it, and `node lab/copies.mjs` tries it on the real server.

## New versions

The desktop app brings itself up to date, and the server that comes with it. A server started by hand, browsers and phones do not; About shows which version each has.

- **Finding one.** Eight seconds after a start and then every four hours the app reads `vampi-update.txt` of the latest release on GitHub, with the system's `curl`. It says nothing about the person or the computer. Settings, About has a button that looks now.
- **What counts is a signature, not GitHub.** The first line of that file signs the rest (Ed25519), which has the version and the SHA-256 and size of each download. The app has the public half of the key. The private half is a secret of the repository, used by the one
  job that drafts a release. So neither who can change a release nor who sits on the network can hand anybody a program, and an older version is never taken.
- **Before it is ready** the download has the signed size and hash, on a Mac it is signed by the same maker as the app that runs, and both of its programs were started once and said the right version.
- **It never restarts by itself.** A version that is ready takes its place when the app starts next, or on "Restart to update", a trusted button: no page has a say in its words or can press it. The server stores what it has and ends first.
- **It goes back by itself.** The version before stays beside the new one until that ran for twenty seconds or was closed by a person. When it ends early three times, the next start brings the old one back, and that version is not taken again unless somebody presses for it.
- The first start of another version copies all data first: see Copies.
- Where the app may not write to its own place, such as a disk image or a folder of the system, it only says that a version is out.

What it needs is in `update` in the app's own folder of settings. `packages/renew` does the work, `apps/desktop/renewer.blood` says when.

**Making a release:** set the version in `packages/renew/release.blood` and `packages/coven/you.blood`, and push the tag `v` with that version. The build stops when they differ. It drafts the release; publishing it as the latest is what makes apps take it.

## Limits

So that no page, agent or service fills the machine or keeps it busy. Each can be changed in Settings, Data: lower by a page after a press, higher only on the client's own button. `packages/coven/limits.blood` has them.

| | At first | At most |
|---|---|---|
| Records of one kind | 64 MB | 100 MB, because all of a kind may go to a client in one answer |
| All kinds of one page (`board/…`) | 256 MB | 4 GB |
| Records and sources of modules together | 4 GB | 64 GB |
| Changes to records that can be undone | 1 GB, then the oldest go | 16 GB |
| Prompts from one device | 200 an hour | 5,000 |
| Runs of one automation, also of one that sets itself off | 60 an hour | 3,600 |
| Tool calls of one agent's chat | 600 a minute | 10,000 |

Versions of pages, screens, styles and parts are never let go. What makes a record smaller or removes it is always taken, so a full Vampi can be emptied. The crypt keeps the sums as it writes (`crypt.bytes`, `crypt.size`), so asking costs
nothing. Whoever hits a limit is told which one it was and what to do: a page and its person, an agent as the answer of its tool, an automation or feed as why it is failing.

Two more are not settings. A device that sends over 200 actions a second for long, and a service that sends over 2 deliveries a second, get 429 and send again by themselves; both may send much more at once after a rest. Only
deliveries with a right signature count, so a stranger cannot use up what a service has.

**Time.** Pages are stopped by the steps they take, which are the same on every machine. A long pattern takes few steps and much time, so a shell with threads also gives the client a clock (`Core.within`): the desktop client ends
whatever takes over 5 seconds, and the server when it tries a page after 3. In a browser one thread does everything, so there steps alone count.

## Agents and their tools

An agent talks to Vampi's own MCP server at `/mcp`, with a token that works only while a turn of its chat runs. The list of tools is the same always, however many services are connected, so vendors
can keep it in their cache:

| Tool | |
|---|---|
| `find` `read` | Modules by words; their source |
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
- **Saving in Vampi does not wash that off**, see [Where data came from](#where-data-came-from).
- **A run outlives a restart.** It is saved as bytes before anything it wants is sent. After a restart a waiting question is still there and its answer still counts. A call that was on its way may have happened: if it changes something, the person is asked
  whether to do it again. An agent's own runs end with its turn; those of automations wait as long as it takes.
- A tool whose schema says nothing about what it takes asks each time, unless the person chose otherwise, because Vampi cannot tell a right call from a wrong one.
- A program computes for at most two seconds in all (waiting is free) in 64 MB, holds at most 8 MB while it waits, and has no network, files or modules. It computes on a thread of its own, so nobody waits for it.
- A person can stop one run (`app.do('stop', { run })`) without ending the turn of its chat.
- After a restart, what an automation was reading from a service is read again; while that service is still connecting, the call waits for up to three minutes.

### Where data came from

What a service said stays marked with that service: a record in its hidden field `_from`, and kinds, modules, chats and what a page keeps in `meta` (`packages/coven/labels.blood`). A program that reads any of them gets the marks back, and
is asked about before such data goes to another service or the web. Marks are only ever added to a kind or a module, never taken away.

- **Feeds and programs** mark what they write with where it came from. Services an agent has read from in a chat count for everything it writes there afterwards, since it may repeat what it saw.
- **Page code** can copy anything it reads anywhere, and nobody can tell what is in what it writes. So everything a client asked for since its page was opened counts for everything that page writes, starts or
  hands to the next page, pressed or not. That is more than is true: a page that shows mail and keeps a shopping list marks the list as from the mail, and an automation that sends the list on asks once more.
- **A style** that brings components sees and does what a page can, so where its code came from counts for every page it is around. One of colours and sizes alone counts for nothing.
- **From one page to the next**: the client keeps some rows after a page has gone, so that going back shows them at once, and a new page that asks the same finds them in its first moment. So all a client still asks for counts, and
  what it stops asking for in the same post. A part that both pages use, or the style around both, can keep something in a variable of its own; so what a page has read also counts for every page opened later that shares a module with it, until the client starts
  afresh. Modules that are as they came with Vampi keep nothing and do not count.
- An agent's own call to a tool that reaches the open web asks each time once its chat has seen what a service said, also when the tool is set to `auto`.

What this does not cover:

- What every client shows all the time, and would mark everything: titles of chats and pages, open questions, the style in force. A page that writes a secret into a title has washed it.
- Signals without data: whether, when and in which order a page does something, and what it undoes.
- A style that is only tried: the server does not hear of it until it is put on. Only one that is here already can be tried so; what is pasted is shown as a picture, where code sees nothing.
- What agents say. An answer that repeats a service's words is read by people; an agent that uses a tool set to `auto` of another service, not of the web, is not asked again. That is what `auto` means.
- What a person copies by hand.

## Feeds and crons

A **feed** (`feeds/<id>`) keeps records up to date from GitHub, a web address, a bond's tool or signed webhooks. A **cron** (`crons/<id>`) does something on a schedule. Pages show
records, so a page over a feed's records is live without knowing about the feed. `packages/veins/guide.blood` is the reference.

- An agent may write either. A feed reads nothing, and a cron that starts agents or runs a program does nothing, until a person allows it. The answer covers exactly what was shown, a program in
  full: changing the source, schedule, actions or code asks again.
- `code` is a program as above, with nobody at a screen: what asks still asks, under Permissions, and the run waits. A feed hands it what was added, changed and removed, marked with where it came from.
- `do` and `then` are lists of plain actions. There, only tools that never ask may be used.
- GitHub is read through the person's own signed-in `gh`. Vampi never sees that login. It polls, 30 seconds at the fastest, and slows down when GitHub asks.
- Web feeds are HTTPS only and never reach private addresses.
- **Hooks.** A service delivers to `/hook/FEED`. The feed says who signs with `"source":{"hook":NAME}`: `standard` (Standard Webhooks, which `true` also means), `github`, `stripe`, `slack` or `linear`. `packages/veins/hook.blood`
  checks the signature over the bytes as they came and compares in constant time. The secret is made by Vampi and shown once, in the client's own dialog, or is one the service gave and the person enters there. No page, agent or record
  ever has it, and a new one replaces the old at once. Without a secret nothing is taken.
- **A delivery counts once.** Those that carry a time are refused when it is more than five minutes off; all are remembered, over a restart too: by a signed id, else by what they say. A repeated one is answered
  with 200, so that the service stops sending it, and does nothing. GitHub signs no time and Stripe sends an event again under a new one, so theirs are remembered for 90 days, the last 20,000 of each feed.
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

[WIRE.md](WIRE.md) has the routes. The default address is `127.0.0.1:1897`, which only this machine reaches.

**What a stranger gets.** `/api/*` may be called from any origin, because clients on phones and other pages of the person need it and it trusts only bearer tokens, never cookies. Without one it says its id and
nothing else; a website that does not know the id is not even told that. The name of the machine is for paired devices. A request that names a public host which is not that of `--url` is
turned away (421), so a website cannot point its own name at this server and read what it says (DNS rebinding). Addresses, names without a dot and `.local`, `.lan`, `.internal`, `.ts.net` and the like
are taken. No page may put Vampi in a frame, and a window that opened it cannot reach into it. `/hook/…` is open to any host, because every delivery is signed.

**Pairing** is in [WIRE.md](WIRE.md#pairing). A link cannot be guessed (130 bits). A typed code has 32⁸ values, counts only while somebody looks at it, and 50 tries a second for ten minutes find it once in 36 million
invitations. Somebody who sends wrong codes all the time can keep typed codes from working and never the link or the QR code. The limit is one for all, since the server is not told a caller's address and
behind a proxy they would all have the same one.

**Encryption.** Vampi speaks plain HTTP. On `127.0.0.1` nobody else can listen. With `--host 0.0.0.0` everything crosses the network as it is: **whoever can listen on it, for example on a
shared Wi-Fi, can read records, chats and tokens, and use a token as that device.** The server says so when it starts that way. A home network you trust with that is your choice; for all others use one of these:

- **A private network between your devices**, for example [Tailscale](https://tailscale.com) or WireGuard. Recommended: it encrypts everything, works away from home and opens nothing to the internet. Start Vampi with
  `--host` and this machine's address in that network, and pair with that address.
- **A proxy with a certificate** in front, for example Caddy, nginx or `tailscale serve`. Leave Vampi on `127.0.0.1` and start it with `--url https://your.name`. The proxy must pass `Host` on and must not
  hold back `/api/live`.

Never open the plain port to the internet. Vampi makes no certificates of its own.

`packages/coven` runs on one thread and does no I/O of its own: what it wants done outside comes back as a list of `Effect`s, which `apps/server` does and `apps/demo` hands to the page. Agents, services, feeds and sign-ins have
threads of their own and send news back.

**Nothing may hold that thread up.** Programs compute on 4 threads and pages are tried on 2, all with a lower priority than the thread that answers (on Linux), and one more writes to the disk. A call that needs the outcome of a trial is put aside,
survives a restart as a record of the kind `calls`, and is done again when the outcome is there. Whoever pressed is told first and the others right after. A view that takes long to put together (`changes` while an agent writes
all the time) rests for up to a second between two updates, so everybody else gets their turn.

`lab/stress.mjs` starts a server with 500 pages, 200,000 records and 50 devices and measures what docs/REWRITE.md promises, also while five programs loop for ever, a heavy page is tried again and again and a hostile one
never ends. It compares every followed answer with a fresh one, too. For presses it says how long the server's thread ran and how long it waited for a core, because on a machine that others use the clock says as much about them:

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
- Transient `429`, `502`, `503` and `504` responses use deterministic jittered exponential backoff and honor `Retry-After` (`packages/bond/bond.blood`, `api.blood`, `hold.blood`), while bounding inline waits so flaky services recover without stalling workers or hammering rate limits.

## Extended Subsystems

### Data, Media, Import/Export & Audio

- **Binary blobs (`packages/crypt/blobs.blood`, `apps/server/blobs_io.blood`).** Content-addressed binary & media store with SQLite metadata in `blobs.db` and owner-only (`0600`/`0700`) files under `<data>/blobs/<h0..2>/<hash>`. `GET /api/blobs/{hash}` serves immutable `ETag` caching and hardens against stored XSS: only safe non-scriptable MIME types (`image/png`, `image/jpeg`, `image/webp`, `image/gif`, `audio/*`, `text/plain`, `application/pdf`) render `inline`; active/scriptable types (`image/svg+xml`, `text/html`, `application/javascript`, `application/xml`) are forced to `Content-Disposition: attachment` with `Content-Security-Policy: default-src 'none'; sandbox` and `X-Content-Type-Options: nosniff`, with all `Content-Disposition` filenames sanitized against CR/LF/quote/path injection.
- **Cross-kind joins & aggregations (`packages/crypt/agg.blood`).** Server-side `include` joins and reactive `groupBy` / `agg` (`count`, `sum`, `min`, `max`, `avg`) queries evaluated over Crypt records without shipping full tables to the client.
- **Universal import/export (`packages/crypt/io.blood`, `apps/server/blobs_io.blood`).** Authenticated `/api/import` and `/api/export/*kind` supporting RFC-4180 CSV, JSON/NDJSON, Obsidian-compatible Markdown frontmatter, RFC-5545 iCalendar (`.ics`), and print-ready HTML reports, blocking direct import/export of hidden system kinds (`devices`, `bonds`, etc.).
- **Local audio, TTS & STT (`packages/audio/{synth,neutts,stt}.blood`, `apps/server/audio.blood`).** Zero-dependency pure Blood PCM/WAV synthesizer (oscillators, ADSR envelopes, UI/percussion presets, sequences), local `neuphonic/neutts-mini-1` (~80 MB Q8_0 GGUF) TTS with chunked SSE streaming + word-level timestamps and local reference voice cloning, and local `whisper.cpp` STT with Web Speech API / OS dictation fallback. `/api/audio/*` endpoints enforce strict payload, text, transcript, and metadata length bounds.

### Automation, Backups & Remote Access

- **Reactive record triggers (`packages/coven/triggers.blood`).** `triggers/<id>` rules watch user record kinds for `add`, `put`, and `remove` mutations (with optional `where` matchers) and fire immediately. Shares the security model of feeds and crons: `<Trusted>` approval keyed to `veins.trigger_fingerprint` for `code`/`ask`/`call`, re-entrancy depth and cycle detection (`A -> A`, `A -> B -> A`), `runs_hour` rate limiting, and `_from` taint propagation.
- **Encrypted off-site backups & hygiene (`packages/coven/offsite.blood`, `packages/coven/copies.blood`, `apps/server/offsite.blood`).** Client-side ChaCha20-Poly1305 chunked AEAD encryption (`VAMPIBK1` envelope, HKDF-SHA256 / Argon2id KDF) with target keys stored strictly in `crypt.meta`, AWS SigV4 signing for S3/R2/B2 (credentials piped via `curl --config -`, never argv), atomic `.part` cloud-folder and Git remote transports, and end-to-end decrypt + SQLite `PRAGMA integrity_check` restore verification. Orphaned `.part` files older than 1 hour are detected and cleaned up without touching active `.part` files or verified `.db`/`.vampibk` copies, alongside a backup health summary (verified count, total bytes, last copy age, and staleness warnings).
- **E2E relay tunnel & Tailscale Serve (`packages/bond/relay.blood`, `apps/server/remote.blood`).** Zero-config encrypted remote access via automatic `tailscale status --json` / `tailscale serve` HTTPS provisioning + ISO 18004 QR pairing, or an untrusted relay forwarding opaque bytes over an ephemeral X25519 + PSK + HKDF-SHA256 handshake with directional ChaCha20-Poly1305 AEAD frames, monotonic anti-replay sequence checks, and key ratcheting (`rekey`).
- **Background daemon mode (`packages/renew/daemon.blood`).** Cross-platform `vampi-server --daemon enable|disable|status` managing macOS LaunchAgents (`~/Library/LaunchAgents/dev.vampi.server.plist`), Linux systemd user units (`~/.config/systemd/user/vampi.service`), and Windows hidden Startup/ScheduledTask launchers.

### Collaboration, Authoring & Agent Intelligence

- **In-App App & Style Gallery (`packages/coven/gallery.blood`).** Searchable catalog (`gallery_apps`, `gallery_styles`), validated one-click install with undo, one-click remix with a pre-seeded agent chat, and signed `// vampi 1` bundle publishing.
- **Scoped single-page multiplayer & sharing (`packages/coven/share.blood`).** `shares` records backed by 130-bit random guest tokens in `meta`, strictly scoped to a single page and its `<page>/*` kinds with `read` or `edit` mode, optional expiry, `<Trusted>` creation/revocation, and ephemeral SSE `presence` auto-pruned after 30 s of inactivity.
- **A/B/C design variants & unified diffs (`packages/coven/variants.blood`).** Exact LCS-based unified line-by-line diff engine and multi-slot `variants` sets with live `@variant:<set>:<slot>` previews and one-click apply through `save` (integrating with drafts and full journal undo).
- **Built-in DevTools & Provenance X-Ray (`packages/coven/devtools.blood`).** Read-only, zero-secret `inspect` kind exposing active-page record counts and sample rows, module dependency closures, `_from` taint provenance badges and allowed `flows`, Spell Replay step timelines, and server check metrics.
- **Multi-agent council (`packages/coven/council.blood`).** Runs 2+ selected agents in parallel on one prompt in `compare` (competing proposals) or `review` (Builder + Reviewer loop) mode, tracking each stream, tool use, and change with one-click winner application.
- **Persistent agent memory (`packages/coven/memory.blood`).** Global personal taste (`settings/memory`) and per-page notes (`memory/<page_id>`), concisely injected into agent turns via `prompt.blood` and managed through `remember` / `recall` MCP tools.
- **Headless layout & visual check (`packages/coven/screenshot.blood`).** Renders pages, screens, or drafts at desktop (`1200x800`) and phone (`390x844`) viewports via `stage`, evaluates layout boxes to flag overflow, zero-size interactive targets, text clipping, empty screens, and contrast hints, and optionally emits rendered SVG output.

### Client Resilience & Desktop Shell

- **Offline-first outbox & 3-way conflict resolution (`packages/client/core/offline.blood`).** Queues record mutations and `app.ask` prompts with last-known `base` snapshots while offline/reconnecting, applies optimistic overlays across restarts, replays in strict FIFO order on reconnect, and surfaces `base` vs `remote` vs `local` field conflicts in the local `conflicts` kind (`Keep Mine`, `Keep Server`, or `Merge`).
- **Actionable OS notifications (`packages/client/core/notify.blood`).** Emits `Order.NotifyAction` for waiting permission asks, completed agent runs, and fired automations, handling direct action callbacks and `vampi://ask/<id>/<answer>` deep-links.
- **System tray & global Quick-Capture (`apps/desktop/tray.blood`).** Cross-platform menu bar / system tray popover (`NSStatusItem`, StatusNotifier/AppIndicator, `Shell_NotifyIcon`) and global Quick-Capture hotkey (`Cmd+Shift+V` on macOS, `Ctrl+Shift+V` on Linux/Windows).
- **Multi-window & floating mini-apps (`apps/desktop/windows.blood`).** Spawns isolated thin desktop windows (`--quick-capture`, `--page`, `--float`, `--size`, `--window-id`) with unique client seats and persisted window bounds.

### Performance Smoke Suite

`node lab/perf_smoke.mjs` runs a zero-dependency performance and safety scorecard measuring `scripts/pack.mjs --all` pack time and size, `stage` WASM cold/warm draw latency across built-in screens (`home`, `chat`, `gallery`, `style-studio`, `devtools`), `apps/demo/try.mjs` WASM press latency (when built), and `packages/stage_lab/hostile.mjs` guard status.
