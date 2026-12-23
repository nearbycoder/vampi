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
| `packages/coven` | Every decision: pairing, actions, chats, agent tools, approvals, feeds and crons | `sql.Db`, the clock, randomness |
| `packages/veins` | Checks feeds, turns answers into records, works out schedules | nothing |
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
  answer them in code.
- Health checks are passive: `--version`, never a session.

## Server API

JSON. Errors are `{"error":"words"}` with a 4xx status. `/api/*` answers any origin, because it
trusts only bearer tokens, never cookies.

| Route | |
|---|---|
| `GET /api/environment` | Public: `{"id","name","version","protocol":1}`. A client checks `id` before it sends a token to an address |
| `POST /api/pair` `{"code","device"}` | `{"token","environment":{"id","name"}}`. Codes are single use, short lived and rate limited |
| `GET /api/live?client=ID&width=W&height=H` | Bearer. SSE. `event: screen`, data `{"view","title","theme":{name:"#rrggbb"},"look":{},"root":NODE}`, and `event: frame`, data `{"bar","banner","menu","connect","waiting"}`: roots of the `views/frame-*` records, which the client fills in itself so they work offline. Sends both at once, then after each change. `event: ping` every 25 seconds means nothing |
| `POST /api/act` `{"client","do":[ACTION],"form":{}}` | Bearer. Runs actions |
| `POST /mcp` | A run's own bearer, which stops working when the run ends. MCP over streamable HTTP |
| `POST /hook/{feed}` | A signed delivery for a `{"hook":true}` feed: `X-Hub-Signature-256`, as GitHub sends it |
| `GET /…` | The web client |

The default address is `127.0.0.1:1897`.

`client` is a random name (`[a-z0-9]{12,}`) a device picks once per environment. Its `state` and
open view live on the server under it, so a reload changes nothing. A client reports a new size
with the action `{"screen":{"width":W,"height":H}}`.

Records an agent cannot write: `chats`, `messages`, `asks`, `devices`, `agents`. Tokens, pairing codes
and what a person has allowed live in the database's `meta` table, which no record tool reaches.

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
| `screen` `{env, screen}`, `frame` `{env, frame}` | One SSE event of that name |
| `link` `{env, state, why?}` | `connecting`, `online`, `offline` or `denied` |
| `paired` `{url, token, environment}` / `pair_failed` `{why}` | |

| Core to shell | |
|---|---|
| `connect` `{env, url, token, client, width, height}` | Hold one SSE connection, retry with backoff, report `link` |
| `disconnect` `{env}` | |
| `pair` `{url, code, device}` | |
| `act` `{env, url, token, body}` | POST `body` to `/api/act` |
| `save` `{environments:[ENV]}` | Persist. Use the platform's secret store where there is one |
| `open` `{url}` | Open a link outside |

`ENV` is `{id, name, url, token, client}`.

## Harness

```blood
pub struct Job { chat: str, agent: str, prompt: str, session: str, system: str, model: str, cwd: str, mcp_url: str, mcp_token: str }
pub struct Found { agent: str, name: str, path: str, version: str }
pub enum Event {                       // each travels with its chat id, as (str, Event)
    Session { id: str }                // the vendor's session id, for resuming
    Text { delta: str }
    Thinking { delta: str }
    Tool { id: str, name: str, status: str }      // running, done or failed
    Ask { id: str, title: str, options: Vec<Choice> }
    Done
    Failed { message: str }
}
pub struct Choice { id: str, name: str }
pub fn detect() -> Vec<Found>
pub fn run(job: Job, events: std.sync.Sink<(str, Event)>, control: Control)   // blocks until the turn ends
```

`Control` is shareable: `Control.stop(chat)`, `Control.answer(ask_id, option_id)`. Every run ends in
exactly one `Done` or `Failed`. Runs get only Vampi's MCP tools, not files or a shell.
The MCP token goes through the environment or stdin, never an argument other users can see.
