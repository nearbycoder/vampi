# The wire: between a Vampi server and its clients

JSON over HTTP. The server keeps modules (source), records and agents. A client runs pages and draws them. It keeps one
live connection for what the server has to say, and posts what people do. `docs/PAGES.md` is what page code sees, this is what carries it.

| Route | |
|---|---|
| `GET /api/environment` | Public: `{"id","name","version","protocol":2}`. A client checks `id` before it sends a token to an address |
| `POST /api/pair` `{"code","device"}` | `{"token","environment"}`. Codes are single use, short lived and rate limited |
| `GET /api/live?client=ID&width=W&height=H&have=…&last=…` | Bearer. Server-sent events: [The live connection](#the-live-connection) |
| `POST /api/act` | Bearer. [What a client posts](#what-a-client-posts) |
| `POST /mcp`, `POST /hook/{feed}`, `GET /bond/back`, `GET /…` | Agents, signed deliveries, the return from a sign-in, the web client |

Errors are `{"error":"words"}` with a 4xx status. 401 means this device is not paired (any more).
`client` is a random name (`[a-z0-9]{12,}`) that a device picks once per environment.
Unknown fields, events and kinds are ignored by both sides.

## Names

- **A module** has a path: `kit/controls`, `styles/night`, `screens/home`, `pages/board`, `parts/price`, `apps/metronome`. Its **hash** is
  the first 16 hex digits of the SHA-256 of its source. The same hash is the same source, for ever, in every environment.
- **A page id** is what `app.open(id)` takes. With a slash it is a path. Without, it is `pages/ID`, else `screens/ID`, else `apps/ID`.
- **A kind** names records: `cards`, or `board/days` for the `'./days'` of `pages/board` and of `apps/board` alike. A **row** is a
  record with its `id`. An id is 1 to 120 bytes without `/` and control characters.
- **A query** is `{"kind","where","sort","limit"}`, all but `kind` optional, as in `useRecords`.

## The live connection

| Event | Data |
|---|---|
| `hello` | First, except after a drop without loss: `{"env":{"id","name","version"},"device":ID,"fresh":true}`. The client forgets the rows of this environment and asks again for what it wants |
| `news` | What changed. Any of the parts below, all of one moment: apply them all, then draw once |
| `ping` | Every 25 seconds. Means nothing |
| `bye` | `{"why":"words"}`: this device was removed. Its token is worth nothing now |

Every `hello` and `news` has an SSE `id`, a growing number.

```json
{ "done": 41,
  "app": { "page": { "id": "board", "path": "pages/board", "params": {} } },
  "modules": { "paths": { "pages/board": "9f31c2d47be0a855" }, "gone": [], "sources": { "9f31c2d47be0a855": "export const page = …" } },
  "rows": [ { "q": "cards", "ops": [ { "id": "c7", "set": { "stage": "done" }, "at": 3 } ] } ],
  "asks": [], "refused": [], "say": [], "ack": true }
```

### `done`

The number of the last step (see [Steps](#steps)) of this client whose effect is in what was sent so far. The client shows its own changes at
once, laid over the rows it has, and takes a layer off when `done` reaches its number. Also sent alone, when a step changed nothing.

### `app`

A patch: a field replaces the one the client has, `null` clears it.

| Field | |
|---|---|
| `page` | `{"id","path","params","seeded"}`: what is open on this client. `seeded` false: its `samples` were never stored |
| `back` | How many pages `app.back()` can go back |
| `chat` | The open chat, or `""` for a new one |
| `style` | Path of the style in force, `styles/night` |
| `look` | A style object laid over it: what a person set in Settings. `null` when nothing |
| `person`, `name` | What to call the person, and this machine |
| `agent` | `{"id","model","effort"}` that new chats start with |
| `changes` | `live`, or `draft`: agents' changes wait for the person |
| `preview` | Path whose draft this client is looking at, or `null` |
| `back_url` | Where a browser returns after signing in to a service |

### `modules`

`paths` says which hash each path has now, for the paths this client needs. `gone` are paths that are no more. `sources` has those sources
the client was not known to have. Keep sources by hash, across connections and restarts, a few megabytes of them.

A client always has: all of `kit/`, `screens/` and `parts/` that these import, `styles/night`, the style in force, and the open page with
everything it imports, however deep. After those come, when the line is quiet, the pages in the navigation, so that opening one needs no wait.

- At connect, `have` lists hashes the client keeps, joined with `.`, at most 300: those last used.
- When a hash in `paths` has no source on the client, it posts `"lack":["HASH"]` and gets it.
- To run other modules (a preview of a library page), post `"load":["apps/metronome","styles/noir"]`. They come with what they import and are kept up to
  date until `"unload":["…"]`. Paths that do not exist come back in `gone`.
- A path may change to a draft's hash while this client previews it. The client need not know.
- When a module does not run, keep the last version that did and post the step `{"failed":PATH,"hash":HASH,"why":"words","line":12}`.

### `rows`

A list, one entry per query that changed. `q` is the name the client gave it in `want`.

| Entry | |
|---|---|
| `{"q","rows":[ROW],"more":true}` | The whole answer, in order. `more`: `limit`, or the server's own 10,000, cut it |
| `{"q","rows":[ROW],"from":400,"more":true}` | A further piece of a long answer: it starts at place 400. `"rest":true` on a piece says that another comes |
| `{"q","ops":[OP],"more":false}` | What changed. `more` only when that changed |
| `{"q","error":"words"}` | The query cannot be answered |

An OP names a row by its id. They run in order, and `at` is a place in the list as it is by then.

| OP | |
|---|---|
| `{"put":ROW,"at":2}` | A new row, at this place |
| `{"id":ID,"set":{FIELD:VALUE},"cut":[FIELD],"edit":{FIELD:[AT,GONE,"words"]},"at":5}` | Changes a row, then moves it when there is an `at`. In `edit`, `words` take the place of the `GONE` bytes at byte `AT` of that text's UTF-8, so an answer that streams costs its new words |
| `{"del":ID}` | Takes it away |

`packages/pulse` makes them and applies them: `pulse.apply(rows, ops)`.

### `asks`

Every open question this client may answer, whole, each time one comes or goes. The client draws them above everything, without any page's help, with
the options as `trusted` steps.

`{"id","chat","from","title","lines":[{"name","value"}],"options":[{"id","name","tone","proof"}],"at_ms"}`. `from` is the title of the chat, or of the page
whose button asked. Answer with `{"trusted":{"answer":ID,"option":OPTION},"proof":PROOF}`.

### `refused` and `say`

`refused`: `[{"n":41,"why":"words"}]`, steps that were turned down. Take their layers off and show the words.
`say`: `["words"]`, something to tell the person for a moment (`app.notify`).

### Slow lines

- When a `news` has `"ack":true`, post `{"seen":ID}` with its SSE id. The server sends at most about 16 KB more until it hears that, then goes on with
  what is new by then. Post it at once, also while a step is under way.
- After a drop, connect again with `&last=ID`, the id of the last event taken in. When nothing was lost, the server goes on from there without a `hello`,
  and the client's queries, loads and page stay as they were. Otherwise it starts with `hello`.
- Steps that were posted and not answered are posted again with the same numbers. None runs twice.
- Say nothing about a drop shorter than three seconds.

## What a client posts

`POST /api/act`, any of these together. They are taken in this order.

```json
{ "client": "k3v…", "seen": 1812, "size": { "width": 1280, "height": 800 },
  "drop": ["old"], "want": { "cards": { "kind": "cards", "where": { "stage": "todo" }, "sort": "-date", "limit": 50 } },
  "load": [], "unload": [], "lack": [],
  "steps": [ { "n": 41, "do": [ { "put": "cards", "id": "c7", "fields": { "stage": "done" } } ] } ] }
```

The answer is `200 {"refused":[{"n","why"}]}`. What changed comes over the live connection. A client without one gets 409 for `want`, `load` and `lack`.

- **One post at a time**, but for `seen`. What happens meanwhile waits and goes in the next one together.
- `want` replaces a query of the same name. With only another `limit`, only the difference is sent, so a list can grow as it scrolls.
- At most 200 queries, 256 KB a post.

### Steps

A step is what one press did: `n`, a number that grows by one for each step of this client and is never used again, and its actions. They run in order until one is
refused; those before it stand. Start above the `done` of the `hello`'s first `news` (it is always there).

### Actions

**Records.** Page code reaches these through `useRecords`.

| | |
|---|---|
| `{"add":KIND,"id":ID,"fields":{}}` | The client makes the id: 12 or more random letters and digits, or the page's own. Refused when it exists |
| `{"put":KIND,"id":ID,"fields":{}}` | Lays fields over the record, or makes it. `null` takes a field away |
| `{"del":KIND,"id":ID}` | |
| `{"seed":HOME,"records":{KIND:[ROW]}}` | The `samples` of a page, once: ignored when `seeded`, and for kinds that have records |
| `{"keep":HOME,"set":{KEY:VALUE}}` | `useSaved`: kept for the person on every device. Read them as the one row `HOME` of the kind `kept`, `{"id":HOME,KEY:VALUE,…}`. At most 256 KB each |

**Around the page.** `app.open`, `app.back`, `app.setStyle` and so on.

| | |
|---|---|
| `{"open":ID,"params":{}}` | The client opens it at once when it has the modules, and the server follows. `"replace":true` leaves no way back |
| `{"back":true}` | |
| `{"style":"noir"}` | For the whole environment. With `"for":"here"` only this device; blank goes back to everyone's |
| `{"look":{"sizes":{"md":15}}}` | Changes parts of `app.look` at any depth, `null` takes one away |
| `{"failed":PATH,"hash","why","line"}` | A module did not run here. The agent that wrote it is told |

**Agents and chats.**

| | |
|---|---|
| `{"ask":"words","chat":ID,"about":PATH,"picked":[PICK],"new":true}` | Without `chat`, the open one; with `new`, a new one, under the id `chat` when given (so it can show at once). `about` is the page the words are about, without it the open one |
| `{"chat":ID}` | Opens a chat, `""` a new one |
| `{"stop":CHAT}`, `{"retry":CHAT}`, `{"resend":CHAT,"words":"…"}`, `{"unqueue":MESSAGE}` | `true` for the open chat |
| `{"rename":CHAT,"title":"words"}`, `{"pin":CHAT,"on":true}`, `{"archive":CHAT,"on":true}`, `{"forget":CHAT}` | `forget` deletes it with its messages |
| `{"agent":"claude","model":"opus","effort":"high","chat":ID}` | Any of the three. A model by itself keeps the effort where it has that level. Without `chat`, the open one and new ones; `"for":"new"` only new ones |
| `{"star":"claude/opus","on":true}` | |

A PICK is a thing the person selected: `{"path":"pages/board","line":42,"words":"Card: Agree on pricing","part":"Card","kind":"cards","id":"c7"}`. All but
`words` optional: `path` and `line` where it is written, `part` the component, `kind` and `id` the record it shows.

**Modules.** All can be undone.

| | |
|---|---|
| `{"keep_app":"apps/metronome","as":"metronome","open":true}` | Copies a library page to `pages/<id>`, in the navigation. Its records stay with it. `as` is optional |
| `{"page":PATH,"task":"rename","title":"words"}` | Also `copy`, `hide`, `show`, `delete`, `move` with `before` or `after` (another page's path) or `to` (a place), `icon` with `icon` |
| `{"page":PATH,"task":"replace","with":PATH}` | The module gets the source of another, such as a library page or a part of the same use |
| `{"page":PATH,"task":"version","version":ID}` | Puts an earlier version back |
| `{"page":PATH,"task":"original"}` | What ships with Vampi, as it came |
| `{"write":PATH,"source":"…"}` | What a person typed in an editor. Checked like an agent's |
| `{"draft":PATH,"task":"apply"}` | Also `drop`, and `look` / `leave` for this client's preview |
| `{"undo":true}` | The last change of anyone. `{"undo":57}` this one alone (`changes` has the ids), `{"undo":"turn","chat":ID}` all that the last turn of a chat did |

**Services.** `{"call":"linear/create_issue","args":{},"then":[ACTION],"mark":"x"}` uses a tool of a connected service. A tool that asks first asks this client, in `asks`. What became of
it is a row of `calls`. `{"uncall":ID}` lets go of it.

**Things anyone may press.** `{"check":"agents"}` looks again for agents, `{"check":"claude"}` for its account, models and limits, `{"check":"bonds/linear"}` tries a
connection again. `{"refresh":"feeds/prs"}` reads now. `{"pause":"crons/brief"}`. `{"cancel":"claude"}`, `{"cancel":"bonds/linear"}` stop what is under way there.

### Trusted steps

What only a person may do comes as `{"n":42,"trusted":ACTION,"proof":PROOF,"given":{}}` in `steps`. **A client sends one only for a real press on a `Trusted` node or a
question that it drew itself**, never for page code, which can only name the action in `<Trusted do={…}/>`. An action of this table in `do` is refused.

To draw one, the client asks for its words, like a query: `"want":{"t1":{"words":ACTION}}`. The answer is a list of one row, kept up to date:

`{"id":"words","button":"Remove","title":"Remove \"Pixel 9\"?","lines":[{"name","value"}],"tone":"bad","fields":[FIELD],"off":"why it cannot be done now","proof":"…"}`

Draw `button`, and `title` and `lines` with it whenever they are there: they are what the person agrees to. `proof` stands for exactly these words and this action.
If either has changed when the press arrives, the step is refused and nothing happens. `fields` are inputs the client draws itself, so that no page sees what is typed:
`{"name","label","secret":true,"about","optional"}`. Their values go in `given`.

| Action | |
|---|---|
| `{"answer":ASK,"option":OPTION}` | A question |
| `{"setup":AGENT,"task":"install"}` | Also `update`, `sign_in` (`method`), `code`, `sign_out` |
| `{"trust":AGENT,"on":false}` | Ends "Always allow Vampi's own tools". Only an answer turns it on |
| `{"invite":true}` | Makes a pairing code: the row of `invite`, for this client alone |
| `{"remove":"devices/ID"}` | |
| `{"machine":"Studio"}` | Renames it |
| `{"changes":"live"}` | Or `draft` |
| `{"bond":ID,"task":"add"}` | From the catalog, or with `fields` (`title`, `url` or `command`, `args`, `needs`, `via`) one's own. Also `connect`, `disconnect`, `remove`, `code`, `secret` and `forget` with `name`, `tool` with `tool` and `mode` (`auto`, `ask`, `off`), `tools` with `writes` and `mode` |
| `{"bond":"","task":"paste","text":"…"}` | Adds what a server's page shows |
| `{"tide":"crons/brief","task":"allow"}` | Also `refuse`, `run`, `resume`, `schedule` with `when` |
| `{"hook":FEED}` | Shows the address and secret of a signed delivery: the row of `hook`, for this client alone |
| `{"backup":true}` | |

## Kinds the server makes or keeps

Read with `useRecords` like any other; `where`, `sort` and `limit` work on every field listed. Nobody writes them directly. Times end in `_ms`; pages turn them into words.

| Kind | Rows |
|---|---|
| `pages` | `id`, `path`, `title`, `icon`, `about`, `place` (sort by it), `hidden`, `by`, `at_ms`, `size`, `draft`, `trouble` (`{"why","line"}` when it failed on a device) |
| `styles`, `screens`, `parts`, `kit` | The same, and `shipped`, `changed` (differs from what ships), `on` for the style in force |
| `library` | `id`, `path`, `title`, `icon`, `about`, `topic`, `tags`, `kept` (path of the copy), `style`. `where` takes `words` (best first) and `topic`. Without `words`, in the order of the library |
| `topics` | `id`, `title`, `count` of the library |
| `versions` | `where: { of: PATH }`: `id`, `by`, `at_ms`, `size`, `now` |
| `drafts` | `id`, `path`, `title`, `by`, `chat`, `at_ms`, `about` |
| `changes` | `id`, `title`, `kind`, `of` (record id), `path` for modules, `did` (`added changed deleted`), `by`, `at_ms`, `chat`, `clear` (can be undone alone). `where: { chat, turn: true }` has those of its last turn |
| `chats` | `id`, `title`, `agent`, `model`, `effort`, `status` (`idle running`), `activity`, `started_ms`, `used_ms`, `pinned`, `archived`, `waits` (a question is open), `queued`, `undo` (its last turn can be taken back). `where: { words }` finds by title and by what was said, with `match` |
| `messages` | `where: { chat }`. Sort by `id` for their order: `role`, `status`, `text`, `at_ms`, and as in docs/ARCHITECTURE.md. A prompt that waits sorts last |
| `asks` | Open questions of every chat, as in [`asks`](#asks) without proofs, `status`, `own` |
| `agents`, `models` | docs/ARCHITECTURE.md, "Agents" |
| `bonds`, `catalog`, `calls` | docs/ARCHITECTURE.md, "Bonds". A row of `calls`: `id`, `service`, `tool`, `title`, `lines`, `mark`, `state` (`asking sent done failed`), `result`, `why` |
| `feeds`, `crons` | docs/ARCHITECTURE.md, "Feeds and crons" |
| `devices` | `id`, `name`, `here`, `you`, `paired_ms`, `seen_ms` |
| `invite`, `hook` | One row for the client that asked: `code`, `link`, `until_ms`, `qr` (rows of `{"id","h","runs":[{"w","dark"}]}`), or `path`, `secret` |
| `machine` | One row: `version`, `address`, `open`, `inviting`, `records`, `chats`, `pages`, `kinds`, `library`, `copy` (`path`, `at_ms`, `why`) |
| `search` | `where: { words }`: pages, styles, library, chats and records that hold the words, best first: `id`, `kind`, `of`, `path`, `title`, `icon`, `about`, `match`. An answer to these words, not kept up to date |
| `kept` | See `keep` |

`environments` is the client's own kind: `id`, `name`, `url`, `on`, `online`. No server knows of others.
