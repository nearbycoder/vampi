# The wire: between a Vampi server and its clients

JSON over HTTP. The server keeps modules (source), records and agents. A client runs pages and draws them. It keeps one
live connection for what the server has to say, and posts what people do. `docs/PAGES.md` is the language of pages, `docs/SCREENS.md` lists the
kinds and actions that the built-in screens use, and this is what carries both. A client needs to know the actions of this page only: all others it passes on as they are.

| Route | |
|---|---|
| `GET /api/environment?id=ID` | A client asks it before it sends a token to an address: is this still the environment ID? With a bearer token: `{"id","name","version","protocol":2}`. Without: `{"id","protocol"}`, and to a page of another origin the `id` only when it named that very one |
| `POST /api/pair` `{"code","device"}` | `{"token","environment"}`. `environment` has the name. Codes work once and for ten minutes: [Pairing](#pairing) |
| `GET /api/live?client=ID&width=W&height=H&have=…&last=…` | Bearer. Server-sent events: [The live connection](#the-live-connection) |
| `POST /api/act` | Bearer. [What a client posts](#what-a-client-posts) |
| `POST /mcp`, `POST /hook/{feed}`, `GET /bond/back`, `GET /…` | Agents, signed deliveries, the return from a sign-in, the web client |

Errors are `{"error":"words"}` with a 4xx status. 401 means this device is not paired (any more), 421 that the address in `Host` is none of this server's, 429 that a limit was reached; `Retry-After` has the seconds.
`client` is a random name (`[a-z0-9]{12,}`) that a device picks once per environment. The link that pairs a browser is `ADDRESS/#pair=CODE`: what follows the `#` is never sent or logged,
and the client takes it out of the address at once. Tokens go in the header `Authorization` and nowhere else.
Unknown fields, events and kinds are ignored by both sides.

## Pairing

One invitation has two codes. The **link** and the QR code carry 26 letters, which nobody can guess; it is always looked at. The **typed** code has 8 letters and digits. It counts only while a
client draws the pairing row, and for 20 seconds after, or for the ten minutes after `--pair` on the machine itself. Wrong typed codes do not use an invitation up. Everybody together has 50 wrong tries a
second; beyond that typed codes are turned away for the rest of that second and links go on working.

## Names

- **A module** has a path: `kit/controls`, `styles/night`, `screens/home`, `pages/board`, `parts/price`, `apps/metronome`. Its **hash** is
  the first 16 hex digits of the SHA-256 of its source. The same hash is the same source, for ever, in every environment.
- **A page id** is what `app.open(id)` takes. With a slash it is a path. Without, it is `pages/ID`, else `screens/ID`, else `apps/ID`.
- **A kind** names records: `cards`, or `board/days` for the `'./days'` of `pages/board` and of `apps/board` alike. A **row** is a
  record with its `id`. An id is 1 to 120 bytes without `/` and control characters.
- **A query** is `{"kind","where","find","sort","limit"}`, all but `kind` optional, as in `useRecords`. `where` compares fields with a value, or with any of a list. A
  negative `limit` is the last ones. Without `sort`, rows are in the order they were added. A missing field sorts first, then numbers, then words by their bytes; equal ones stay in the
  order they were added. `find` holds words that a row must all have, each at the start of a word, whatever their case, in `title`, `name`, `about`, `words` or `text`.

## The live connection

| Event | Data |
|---|---|
| `hello` | First, except after a drop without loss: `{"env":{"id","name","version"},"device":ID,"fresh":true}`. The client forgets the rows of this environment and asks again for what it wants |
| `news` | What changed. Any of the parts below, all of one moment: apply them all, then draw once |
| `ping` | Every 25 seconds. Means nothing |
| `bye` | `{"why":"words"}`: this device was removed. Its token is worth nothing now, so the client closes the connection |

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
| `style` | Path of the style in force, `styles/night` |
| `look` | A style object laid over it: what a person set in Settings. `null` when nothing |
| `chat` | Id of the chat that is open on this client |
| `name` | What this machine is called |
| `back_url` | Where a browser returns after signing in to a service |

### `modules`

`paths` says which hash each path has now, for the paths this client needs. `gone` are paths that are no more. `sources` has those sources
the client was not known to have. Keep sources by hash, across connections and restarts, a few megabytes of them.

A client always has: all of `kit/`, `screens/` and `parts/` that these import, `styles/night`, the style in force, and the open page with
everything it imports, however deep. After those come, when the line is quiet, the pages in the navigation, so that opening one needs no wait.

- At connect, `have` lists hashes the client keeps, joined with `.`, at most 300: those last used.
- When a hash in `paths` has no source on the client, it posts `"lack":["HASH"]` and gets it.
- To run other modules (a preview of another page or style), post `"load":["pages/metronome","styles/noir"]`. They come with what they import and are kept up to
  date until `"unload":["…"]`. Paths that do not exist come back in `gone`.
- A draft and an older version have paths of their own, `pages/board@draft` and `pages/board@12`. Load them like any other to show a preview.
- When a module does not run, keep the last version that did and post the step `{"failed":PATH,"hash":HASH,"why":"words","line":12}`.

### `rows`

A list, one entry per query that changed. `q` is the name the client gave it in `want`.

| Entry | |
|---|---|
| `{"q","rows":[ROW],"count":7}` | The whole answer, in order. `count` is the number of all that match, `limit` or not |
| `{"q","rows":[ROW],"from":60,"count":51234}` | A piece of an answer that comes in parts: rows from place 60 on. Keep the pieces that are there; `count` is right from the first |
| `{"q","ops":[OP],"count":8}` | What changed. `count` only when that changed |
| `{"q","error":"words"}` | The query cannot be answered |

Any of the first three can also say `"partial":true`: the server is still reading its records after a start, and this is what the search found so far. The rest comes by itself, and
the first entry without `partial` says that this is all. A client may show that more is coming, or ignore it.

An OP names a row by its id. They run in order, and `at` is a place in the list as it is by then.

| OP | |
|---|---|
| `{"put":ROW,"at":2}` | A new row, at this place. An id that is there already is replaced and moves |
| `{"id":ID,"set":{FIELD:VALUE},"cut":[FIELD],"edit":{FIELD:[AT,GONE,"words"]},"at":5}` | Changes a row, then moves it when there is an `at`. In `edit`, `words` take the place of the `GONE` bytes at byte `AT` of that text's UTF-8, so an answer that streams costs its new words |
| `{"del":ID}` | Takes it away |

An OP that names a row the client does not have changes nothing.

`packages/pulse` makes them and applies them: `pulse.apply(rows, ops)`.

**Long answers.** An answer of more than 1,000 rows comes in parts: the first 60 rows, with `"from":0,"anew":true`, then what is asked for with
`"need":{"q":[[120,180]]}` in a post: at most 20 ranges, each of at most 500 rows. In `ops` for such an answer, `at` counts from its start and rows the client does not have
stay unknown and only move. So that they can, a `del` and a `put` of a row that was there also say `"was"`: the place it had by then. A client takes that place out, whether it knew
the row or not, and then puts the new one in at `at`. When too much changed, a piece comes with `"anew":true` again: forget the other pieces.

### `asks`

Every open question this client may answer, whole, each time one comes or goes. The client draws them above everything, without any page's help, with
the options as `trusted` steps. Questions of a program (`run` on the row) can come while no agent is running: an automation asks too.

Rows of the kind `asks` (docs/SCREENS.md), where each of the `options` also has its `proof`. Answer with `{"n":42,"trusted":{"ask":ID,"answer":OPTION},"proof":PROOF}` in `steps`.

### `refused` and `say`

`refused`: `[{"n":41,"why":"words"}]`, steps that were turned down. Take their layers off and show the words.
`say`: `["words"]`, something to tell the person for a moment (`app.notify`). In place of words also `{"text","tone","undo"}`, where `undo` is what `{"do":"undo","change":…}` takes to take it back: the number of a change,
or several with commas between them, which are undone together or not at all. With `"paste":"added"` or `"refused"` it is what came of adding something pasted.

### Slow lines

- When a `news` has `"ack":true`, post `{"seen":ID}` with its SSE id, at once, also while a step is under way. It is asked for once 4 KB are unseen. The server
  sends at most a window more until it hears that, then goes on with what is new by then, so a slow line skips states and never falls behind. The window is 16 KB at first,
  doubles up to 256 KB each time an answer comes within 400 ms, and halves when it does not.
- After a drop, connect again with `&last=ID`, the id of the last event taken in. When nothing was lost, the server goes on from there without a `hello`,
  and the client's queries, loads and page stay as they were. Otherwise it starts with `hello`.
- Steps that were posted and not answered are posted again with the same numbers. None runs twice.
- Say nothing about a drop shorter than three seconds.

## What a client posts

`POST /api/act`, any of these together. They are taken in this order.

```json
{ "client": "k3v…", "seen": 1812, "size": { "width": 1280, "height": 800 },
  "drop": ["old"], "need": { "lib": [[60, 120]] }, "want": { "cards": { "kind": "cards", "where": { "stage": "todo" }, "sort": "-date", "limit": 50 } },
  "load": [], "unload": [], "lack": [],
  "steps": [ { "n": 41, "press": true, "do": [ { "put": "cards", "id": "c7", "fields": { "stage": "done" } } ] } ] }
```

The answer is `200 {"refused":[{"n","why"}]}`. What changed comes over the live connection. A client without one gets 409 for `want`, `load` and `lack`.

- **One post at a time**, but for `seen`. What happens meanwhile waits and goes in the next one together.
- `want` replaces a query of the same name. Two components that ask the same thing should share one.
- At most 200 queries, each at most 32 KB. A post is at most 1 MiB, a record 512 KB, the `params` of a page 16 KB, what a page keeps 2 MB, a path in `load` 200 letters. At most 3 steps
  of a post may copy a page. What goes beyond is refused with words; a query comes back with `error`.
- A device may send 5,000 actions or 100 MB at once, and after that 200 actions and 4 MB a second. More gets 429 and nothing of that post was done: keep the steps with their numbers and post them again.
- What a client asked for since its page was opened counts as read by that page, and marks what it writes (docs/ARCHITECTURE.md, "Where data came from"). So drop what is not needed.

### Steps

A step is what one press did: `n`, a number that grows by one for each step of this client and is never used again, and its actions. They run in order until one is
refused; those before it stand. `"press":true` says that a person just pressed or typed something and this came of it. The client says so, never page code: without it only records of pages, `seed`, `keep`,
`open`, `back` and `failed` are taken, see "Who may do what" in docs/SCREENS.md. One step starts at most 3 agents. Start above the `done` of the `hello`'s first `news` (it is always there).

### Actions

**Records.** Page code reaches these through `useRecords`. They also work on the kinds the server makes, for the fields docs/SCREENS.md lets a page write.

| | |
|---|---|
| `{"add":KIND,"id":ID,"fields":{}}` | The client makes the id: 12 or more random letters and digits, or the page's own. Refused when it exists |
| `{"put":KIND,"id":ID,"fields":{}}` | Lays fields over the record, or makes it. `null` takes a field away |
| `{"del":KIND,"id":ID}` | Not for `chats`: that is a trusted step |
| `{"seed":HOME,"records":{KIND:[ROW]}}` | The `samples` of a page in `pages/` or `apps/`, once: ignored when `seeded`, and for kinds that have records. Never those of `screens/` |
| `{"keep":HOME,"set":{KEY:VALUE}}` | `useSaved`: kept for the person on every device. Read them as the one row `HOME` of the kind `kept`, `{"id":HOME,KEY:VALUE,…}`. At most 256 KB each |

**Around the page.**

| | |
|---|---|
| `{"open":ID,"params":{}}` | `app.open`. The client opens it at once when it has the modules, and the server follows. `"replace":true` leaves no way back |
| `{"back":true}` | `app.back` |
| `{"style":"noir"}` | `app.setStyle`, for every device |
| `{"ask":"words","chat":ID,"page":ID,"picked":[PICK],"instead":MESSAGE,"now":true,"quiet":true}` | `app.ask`. The client always gives `chat`: the open one, or for a new chat a new random id, so that `app.ask` has it to return and it can show at once |
| `{"failed":PATH,"hash","why","line"}` | A module did not run here. The agent that wrote it is told |
| `{"do":"stop","run":ID}` | `app.do('stop', { run })`: stops one run of a program, by its id in the kind `runs`. Refused when it is over. The turn of a chat is stopped with `status` of the kind `chats` |

**Everything else** is `app.do`. `app.do('name', {…})` is sent as `{"do":"name",…}` with the fields beside it, and `app.do({…})` as it is. The client handles by itself those that
docs/SCREENS.md gives to it (`pick`, `unpick`, `pick_around`, `try_style`, `paste`, `close_paste`, `copy_out`, `switch`, `retry`, `add_environment`, `cancel_pairing`) and passes on the others without a look inside.

A PICK is a thing the person selected: `{"path":"pages/board","line":42,"words":"Card: Agree on pricing","part":"Card","rec":"cards/c7"}`. All but
`words` optional: `path` and `line` where it is written, `part` the component, `rec` the record it shows.

### Trusted steps

What only a person may do comes as `{"n":42,"trusted":ACTION,"proof":PROOF,"given":{}}` in `steps`. **A client sends one only for a real press on a `Trusted` node or a
question that it drew itself**, never for page code, which can only name the action in `<Trusted do={…}/>`. An action of this table in `do` is refused.

To draw one, the client asks for its words, like a query: `"want":{"t1":{"words":ACTION}}`. The answer is a list of one row, kept up to date:

`{"id":"words","button":"Remove","title":"Remove \"Pixel 9\"?","lines":[{"name","value"}],"tone":"bad","fields":[FIELD],"off":"why it cannot be done now","proof":"…"}`

Draw `button`, and `title` and `lines` with it whenever they are there: they are what the person agrees to. `proof` stands for exactly these words and this action.
If either has changed when the press arrives, the step is refused and nothing happens. `fields` are inputs the client draws itself, so that no page sees what is typed:
`{"name","label","secret":true,"about","optional"}`. Their values go in `given`.

ACTION is what is in `do`, as docs/SCREENS.md lists it, and `{"ask":ID,"answer":OPTION}` with the `id` of one of the question's options. Those that are about the device itself (`pair` with a `url`, `forget` with `env`) never reach a server.
**Adding what was pasted** (docs/COPY.md): the action is `{"add":[{"path":"pages/metronome","hash":HASH},{"path":"styles/terminal","hash":HASH}],"replace":true,"empty":true}`, only `pages/`, `styles/` and `parts/`, at most 40, and
`given` has `{"sources":{HASH:"source"}}`. The server compares each source with its hash, tries it like a page of an agent, and adds all or nothing. What has a taken name gets a new one, `pages/metronome-2`,
unless `replace` is there. `empty`: the page starts without its `samples`. Then the page is open or the style is on, and `say` tells it. The same bytes under the same name are only opened.

`{"show":"pairing"}` is not an action: want `{"words":{"show":"pairing"}}` and draw its one row, which only the client that made the code gets: `{"id":"now","code","link","until_ms","qr"}`,
`qr` a list of rows of 0 and 1. It is not a kind: a client never hands it to page code, and a query for `pairing` is refused.

## Kinds

docs/SCREENS.md has the kinds and their fields. Nobody but the server writes them, save for the fields it names. Times end in `_ms`. A field that begins with `_` never leaves the server.
Kinds of the client itself (`session`, `environments`, `notices`, `pasted`) are never asked for. `kept` is described under `keep`. An answer to `found` is one to those words and is not kept up to date.
