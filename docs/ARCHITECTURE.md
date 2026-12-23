# How Vampi fits together

Vampi is software you change by asking. Every screen is a record in a database. An agent edits the
record, and every connected device redraws. Nothing recompiles, and no state is lost.

```
 phone / laptop / tablet                      a machine you own ("environment")
┌──────────────────────────┐               ┌───────────────────────────────────────┐
│ shell: web, desktop,     │  SSE screens  │ apps/server                           │
│ android, ios             │◄──────────────│  packages/coven    what Vampi decides │
│  └ packages/client       │  POST actions │  packages/crypt    database (bsqlite) │
│    draws one node tree   │──────────────►│  packages/harness  claude codex agy … │
│                          │               │  packages/tap      GitHub, web feeds  │
└──────────────────────────┘               └───────────────▲───────────────────────┘
      can hold many environments                           │ MCP: agents read and edit views
```

| Part | Job | May touch |
|---|---|---|
| `packages/crypt` | Records, journal, undo | `sql.Db`, the clock |
| `packages/glamour` | View language: check and resolve. `guide.blood` is its reference | nothing |
| `packages/pulse` | What changed between two screens, and applying it | nothing |
| `packages/coven` | Every decision: pairing, actions, chats, agent tools, approvals, feeds and crons | `sql.Db`, the clock, randomness |
| `packages/veins` | Checks feeds, turns answers into records, works out schedules | nothing |
| `packages/bond` | Talks to other people's MCP servers | network, processes |
| `packages/tap` | Reads feeds through the `gh` and `curl` programs | processes, DNS, the clock |
| `packages/lair` | The mark, icons, theme and starter screens | nothing |
| `packages/harness` | Runs vendor agents and normalises their events | processes, the clock |
| `packages/client` | Client state, drawing, environment list | nothing |
| `apps/server` | HTTP, threads and processes. Hands every decision to `coven` | the host |
| `apps/web`, `apps/desktop`, `apps/android`, `apps/ios` | Move bytes between the client core and a server | the platform |

**The rule that keeps Vampi OS possible:** packages are pure Blood and reach the world only through
Blood services in `needs`. Host code lives in `apps/`. No C, JavaScript, Kotlin or Swift holds
product logic; where a platform demands some, it only moves bytes.

## Everything on screen is a record

| Record | Holds |
|---|---|
| `views/shell` | Navigation and the frame around the open view |
| `views/<id>` | One view |
| `views/page` | Drawn over every open view: change this page by asking, and select mode |
| `views/palette` | Drawn over everything: find a view, a chat or an action by typing |
| `views/settings`, `views/settings-<section>` | Settings: agents, bonds (integrations), tides (automations), you |
| `views/frame-*` | The app's own parts: environment bar and menu, pairing, waiting, offline |
| `settings/theme`, `settings/look` | Colours; sizes, corners, weights and button styles |

All of it can be changed by asking. Shipped records follow new versions until someone changes them.

**One part is fixed on purpose.** If a change makes the screen unusable, Escape three times (or five
taps in the top left corner) opens a built-in frame with Undo. It is code, so no edit can remove it.

## Feeds and crons

A **feed** (`feeds/<id>`) keeps records up to date from GitHub, a web address or signed webhooks. A
**cron** (`crons/<id>`) runs actions on a schedule. Views only show records, so a view over a feed's
records is live without knowing about the feed. `packages/veins/guide.blood` is the reference.

- An agent may write either. A feed reads nothing, and a cron starts no agent, until a person allows
  it. The answer covers exactly what was shown: changing the source, schedule or actions asks again.
- GitHub is read through the person's own signed-in `gh`. Vampi never sees that login. It polls, 30
  seconds at the fastest, and slows down when GitHub asks.
- Web feeds are HTTPS only and never reach private addresses.
- What a feed writes stays out of undo, which is for what people and agents did.
- `then` starts an agent when a feed's data changes, at most every five minutes.
- A cron that came due while the server was off runs once at start.

**A known limit.** Agents may redraw the chat, which is where permission questions appear. A
misled agent could draw a question so that it reads differently. Vampi's own wording is always in
the record's `title`.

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

## Server API

JSON. Errors are `{"error":"words"}` with a 4xx status. `/api/*` answers any origin, because it
trusts only bearer tokens, never cookies.

| Route | |
|---|---|
| `GET /api/environment` | Public: `{"id","name","version","protocol":1}`. A client checks `id` before it sends a token to an address |
| `POST /api/pair` `{"code","device"}` | `{"token","environment":{"id","name"}}`. Codes are single use, short lived and rate limited |
| `GET /api/live?client=ID&width=W&height=H` | Bearer. SSE. `event: screen`, data `{"view","title","theme":{name:"#rrggbb"},"look":{},"root":NODE}`, and `event: frame`, data `{"bar","banner","menu","connect","waiting"}`: roots of the `views/frame-*` records, which the client fills in itself so they work offline. Sends both at once, then after each change. With `&knows=patch`, see [Patches](#patches). `event: ping` every 25 seconds means nothing |
| `POST /api/act` `{"client","do":[ACTION],"form":{}}` | Bearer. Runs actions |
| `POST /mcp` | A run's own bearer, which stops working when the run ends. MCP over streamable HTTP. A call to a bond's tool is answered as an event stream that stays open until the answer is there |
| `POST /hook/{feed}` | A signed delivery for a `{"hook":true}` feed: `X-Hub-Signature-256`, as GitHub sends it |
| `GET /…` | The web client |

The default address is `127.0.0.1:1897`.

`client` is a random name (`[a-z0-9]{12,}`) a device picks once per environment. Its `state` and
open view live on the server under it, so a reload changes nothing. A client reports a new size
with the action `{"screen":{"width":W,"height":H}}`.

Records an agent cannot write: `chats`, `messages`, `asks`, `devices`, `agents`, `bonds`. Tokens, pairing codes
and what a person has allowed live in the database's `meta` table, which no record tool reaches.

### Patches

A client that adds `&knows=patch` to `/api/live` gets most changes as `event: patch`. One that does not
keeps getting whole screens. Every event has an SSE `id`, a growing number.

- A `screen` then also has its number: `"id": N`.
- `patch` is `{"from":N,"to":M,"ops":[OP]}`. It turns the screen the client has under number `from`
  into number `to`. When `from` is not the number the client has, or an OP names what is not there, the
  client posts `{"client","do":[],"whole":true}` to `/api/act` and gets a whole screen.
- When either has `"ack":true`, the client posts `{"client","do":[],"seen":ID}` with its number. The
  server sends at most about 16 KB more until it hears that. Then it sends one patch from what the
  client has to what is there by then, so a slow line skips states and never falls behind.
- After a drop the client connects again with `&last=ID`, the `id` of the last event it got. When
  nothing was lost, the server goes on from there. Otherwise it starts with a whole screen. The core
  keeps the last screen up and says nothing about a drop shorter than three seconds.

An OP changes one thing. They run in order. `p` is where: indexes into `children`, from the root,
in the tree as it is by then. `[]` is the root, and without `p` it is the screen object itself.
What an OP has of these is done in this order:

| | |
|---|---|
| `"cut":[FIELD]` | Removes fields |
| `"set":{FIELD:VALUE}` | Sets fields |
| `"edit":{FIELD:[AT,GONE,"words"]}` | In that text, `words` take the place of the `GONE` bytes at byte `AT` of its UTF-8. A streamed answer costs its new words |
| `"kids":[[FROM,COUNT] or NODE, …]` | The new `children`: runs of the old ones, each used at most once, and new nodes |

`packages/pulse` makes and applies them. `node scripts/bench.mjs` measures what they save and checks
that a client which followed them has the screen a new client gets.

### Nodes

A resolved NODE has the guide's fields with templates filled, a `key` unique among its siblings, and
`children`. Clients must ignore fields and types they do not know. `{form.x}` stays unfilled in
actions; the server fills it from `form`.

## Client core and its shells

`packages/client` (`namespace vampi_client`) does no I/O:

```blood
pub fn Model.new() -> Model
pub fn draw(s: Model, mut v: ui.View<Msg>)
pub fn on(mut s: Model, move msg: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg>
pub fn receive(mut s: Model, message: str)   // shell to core
pub fn take(mut s: Model) -> Vec<str>        // core to shell; call after every step
```

Messages are JSON objects with `t`.

| Shell to core | |
|---|---|
| `boot` `{platform, environments:[ENV], here?:url, code?}` | First message. `here` is the address the web page came from |
| `screen` `{env, screen}`, `patch` `{env, patch}`, `frame` `{env, frame}` | One SSE event of that name |
| `link` `{env, state, why?}` | `connecting`, `online`, `offline` or `denied` |
| `paired` `{url, token, environment}` / `pair_failed` `{why}` | |

| Core to shell | |
|---|---|
| `connect` `{env, url, token, client, width, height, query}` | Hold one SSE connection, retry with backoff, report `link`. `query` goes at the end of the address as it is. After a drop, add `&last=` and the `id` of the last event |
| `disconnect` `{env}` | |
| `pair` `{url, code, device}` | |
| `act` `{env, url, token, body}` | POST `body` to `/api/act` |
| `save` `{environments:[ENV]}` | Persist. Use the platform's secret store where there is one |
| `open` `{url}` | Open a link outside |

`ENV` is `{id, name, url, token, client}`.

## Harness

The types are in `packages/harness/harness.blood` and `setup.blood`.

- `run(job, events, control)` does one turn and blocks until it ends, in exactly one `Done` or
  `Failed`. An agent's program may stay open between the turns of a chat, so a second prompt starts
  at once. It is closed after a few idle minutes, and when the server stops.
- `Tool` events come again with the same `id` as more is known: `input` is JSON, `output` is text.
- `chore(c, news, control)` does everything outside a chat: look, models, account, install, update,
  sign in, sign out. What it finds arrives as `News`: fields to lay over `agents/<id>`.
- `Control.stop(chat)`, `Control.answer(ask_id, option_id)`. A chore answers to `chore_name(agent)`:
  `stop` cancels it, and `answer` hands a sign-in its one-time code.

Runs get only Vampi's MCP tools, not files or a shell. The MCP token goes through the environment or
stdin, never an argument other users can see. It works only while a turn of its chat runs.

## Agents: what is installed, and what a person picks

`agents/<id>` for each of `claude`, `codex`, `antigravity`, `opencode`, installed or not:

| Field | |
|---|---|
| `name`, `version`, `latest` | `latest` is blank when unknown |
| `status` | `ready` or `missing` |
| `account` | `in`, `out` or `unknown`; `plan` says which kind, such as `Claude Max`. Never an address or a name |
| `models` | `[{"id","name","about","efforts":["low",...],"effort":"medium"}]`, best first |
| `model`, `effort` | What new chats start with. Blank is the vendor's default |
| `how`, `site` | The vendor's install command, shown before it runs, and its page |
| `methods` | Ways to sign in: `[{"id","name","about"}]` |
| `task` | What runs now: blank, `install`, `update`, `sign_in`, `sign_out`, `models` |
| `step` | One plain line about how far it is |
| `link`, `code`, `wants_code` | A sign-in in progress: page to open, code to type there, whether a code comes back |
| `trouble` | Why the last task failed, in words a person can act on |

| Action | |
|---|---|
| `{"agent":"claude","model":"opus","effort":"high"}` | Any of the three. Changes this chat, and what new chats start with |
| `{"agent":"codex","model":"x","for":"new"}` | Leaves the open chat alone. An agent by itself is the one new chats use (`env.agent`); with a model or effort, what new chats with it start with |
| `{"trust":"antigravity","on":false}` | Ends "Always allow Vampi's own tools" (`trusted` on the record). Only answering one of the agent's questions turns it on; an action cannot |
| `{"setup":"codex","task":"install"}` | Also `look`, `models`, `account`, `update`, `sign_in` (`method`), `code` (`code`), `sign_out`, `cancel` |

Install and update run the vendor's own script or updater, only after a person presses the button.

## Chats and messages

`chats/<id>`: `title`, `agent`, `model`, `effort`, `status` (`idle` or `running`), `activity` (what it
does now, in words), `started_ms` (the last turn's start, so `-started_ms` sorts by latest use),
`elapsed` (words, while running), `pinned`, `archived`.

`messages/<chat>.<n>`: `role`, `status`, `text`, `at_ms`, and by role:

| Role | |
|---|---|
| `user` | `status` `sent` or `queued`; `about`: `[{"words","rec"}]`, the things that were selected |
| `agent` | Markdown. `streaming` or `done` |
| `thought` | What the agent thought. `took` in words |
| `tool` | `text` in plain words, `detail` (what it acted on, one line), `name`, `input`, `output` (both clipped), `status` `running`, `done` or `failed`, `took` |
| `note` | Something Vampi says. `failed` when it is trouble, and then `reason` may say which: `signed_out`, `limit`, `missing`, `network`, `busy`, `session` or `model` |

A queued prompt sorts after every other message until it is sent.

| Action | |
|---|---|
| `{"retry":true}` | Sends the last prompt of this chat again. What followed it leaves the chat; changes to screens and records stay |
| `{"resend":"words"}` | The same, with other words |
| `{"rename":"ID","title":"words"}` | |
| `{"pin":"ID"}`, `{"archive":"ID"}` | On, or off again. A new screen never opens an archived chat; asking in one brings it back |
| `{"del":"chats/ID"}` | Deletes a chat and its messages |

`{"from":"chats?{state.q}"}` lists the chats that hold all of those words in their title or in one
message, whatever the case. `match` is the text around the newest one. Blank words list every chat.

## Asking about this page, and selecting things

`{"ask":"...","about":"board"}` sends words about a view; without `about`, the open one. The agent
gets the view's JSON and the selected things with the words, so it need not look for them.

**Select mode** is server state of one screen. `{"pick":true}` turns it on. The screen then has
`"picking": true` and `"picked"`, what is selected, and every node that a view drew has:

- `"at"`: `<view id>#<path>`, the path as `glamour.check` writes it, such as `board#root.children[1]`
- `"rec"`: `<kind>/<id>` of the innermost record it shows, if any

While `picking`, the client outlines what is under the pointer and a press sends
`{"picked":{"at","rec","words"}}` in place of the node's own actions. Nodes of the `page` and `shell`
views keep working. `picked` toggles. `{"unpick":"ID"}` drops one and `{"unpick":true}` all.
`picking` and `picked` (`[{"id","at","view","rec","words"}]`) are names every view can read. Asking
clears the selection and leaves select mode.

## Bonds: other software

A bond connects an MCP server or a service with a key. `bonds/<id>`:

`title`, `about`, `icon`, `site`, `via` (`http`, `stdio`), `url`, `command`, `args`, `on`,
`status` (`off`, `connecting`, `ready`, `sign_in`, `failed`), `why`, `link` (a sign-in page to open),
`needs` (`[{"name","label","about","set"}]`: keys it wants, never their values),
`tools` (`[{"name","about","writes","mode"}]`, `mode` is `auto`, `ask` or `off`).

`catalog` is a read-only kind: well-known services that connect in a press or two. Each has `title`,
`about`, `icon`, `group`, `site`, `via`, `url` or `command` and `args`, `needs`, `sign_in` (it signs in
through the browser) and `added` (it is here already). A key in `needs` may be `optional`, there and in
`bonds`.

| Action | |
|---|---|
| `{"bond":"linear","task":"add"}` | From the catalog. With `fields`, one of the person's own |
| `connect`, `disconnect`, `check`, `remove`, `cancel` | |
| `{"bond":"x","task":"secret","name":"key","value":"{form.key}"}` | Stores a key |
| `{"bond":"x","task":"tool","tool":"create_issue","mode":"ask"}` | |

- Only a person adds a bond, stores a key or changes a tool's mode. An agent may ask for one with
  `suggest_bond`, and the question shows exactly what would be added.
- So that an agent cannot put such an action behind a button of its own, no written view may bring a
  new one (nor a new `answer` or `setup`), or take an action whole from a `{template}`. Shipped views keep the ones they have.
- One of the person's own has `fields`: `title`, then `url`, or `command` with `args`, and `needs`, the
  names of its keys. A name is the header the key goes in, or the environment variable. `args` and
  `needs` may each be one line of text, as typed.
- Agents reach a bond's tools through Vampi's own MCP server, as `linear__create_issue`. So every
  agent has the same tools, and none ever sees a key.
- Tools that write ask first unless the person says otherwise. The call waits for the answer. Should
  the agent's program give up before that, the same call made again in that turn picks up where it was.
- Above 40 tools, or 60 kB of them, agents get `find_tools` and `use_tool` in place of the list.
- What a tool returns is passed on as content and marked as such. A server's word that a tool only
  reads is taken as it is.
- Keys and tokens live in `meta`. They never appear in a record, a view, a log, the journal or an
  argument other users can see. `meta` is in the database file, `crypt.db`, as plain text: anyone who can
  read that file has the keys. Vampi makes it and its folder readable by the owner alone (`0600`, `0700`), and
  a copy or backup of it needs the same care.
- Removing a bond deletes its keys, but their bytes can stay in the free space of the file until Vampi
  writes over them. To be sure an old key is worthless, revoke it at the service.
