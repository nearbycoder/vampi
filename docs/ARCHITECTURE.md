# How Vampi fits together

Vampi is software you change by asking. Every screen is a record in a database. An agent edits the
record, and every connected device redraws. Nothing recompiles, and no state is lost.

```
 phone / laptop / tablet                      a machine you own ("environment")
┌──────────────────────────┐               ┌───────────────────────────────────────┐
│ shell: web, desktop,     │  SSE screens  │ apps/server                           │
│ android, ios             │◄──────────────│  packages/glamour  view + records     │
│  └ packages/client       │  POST actions │  packages/crypt    database (bsqlite) │
│    draws one node tree   │──────────────►│  packages/harness  claude codex agy … │
└──────────────────────────┘               └───────────────▲───────────────────────┘
      can hold many environments                           │ MCP: agents read and edit views
```

| Part | Job | May touch |
|---|---|---|
| `packages/crypt` | Records, journal, undo | `sql.Db`, the clock |
| `packages/glamour` | View language: check and resolve. `guide.blood` is its reference | nothing |
| `packages/harness` | Runs vendor agents and normalises their events | processes, the clock |
| `packages/client` | Client state, drawing, environment list | nothing |
| `apps/server` | HTTP, pairing, actions, MCP, live screens | the host |
| `apps/web`, `apps/desktop`, `apps/android`, `apps/ios` | Move bytes between the client core and a server | the platform |

**The rule that keeps Vampi OS possible:** packages are pure Blood and reach the world only through
Blood services in `needs`. Host code lives in `apps/`. No C, JavaScript, Kotlin or Swift holds
product logic; where a platform demands some, it only moves bytes.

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
| `GET /api/live?client=ID&width=W&height=H` | Bearer. SSE. `event: screen`, data `{"view","title","theme":{name:"#rrggbb"},"root":NODE}`. Sends one at once, then after each change |
| `POST /api/act` `{"client","do":[ACTION],"form":{}}` | Bearer. Runs actions |
| `POST /mcp` | A run's own bearer, loopback only. MCP over streamable HTTP |
| `GET /…` | The web client |

`client` is a random name (`[a-z0-9]{12,}`) a device picks once per environment. Its `state` and
open view live on the server under it, so a reload changes nothing. A client reports a new size
with the action `{"screen":{"width":W,"height":H}}`.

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
| `screen` `{env, screen}` | One SSE `screen` event |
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
