# What the built-in screens read and write

The server and the client are built from these tables. A screen changes a record with `.put`, `.add` and `.remove`; the change shows at
once and goes to the server as an action, which may refuse it. Fields a page may write are marked **w**; writing any other is refused.
What only a person may do goes through `Trusted`. `samples` in `screens/*` are for the lab and for checking: never seed them on a server.

## Chat

Files: `screens/chat` (the frame), `chat-list`, `chat-messages`, `chat-composer`, `model-picker`, `run`. The frame takes
`<Chat docked chat={id} about={{ id, title }} onClose={f} />`; alone it reads `app.params`.

| Kind or function | Fields |
|---|---|
| `chats` | `id`, `title` **w**, `agent` **w**, `model` **w** (blank: the vendor's default), `effort` **w** (blank: the model's default), `status` `idle` `running` `stopping` (**w**: only `stopping`, which stops the turn), `activity` (what it does now, in words), `started_ms` (this turn), `at_ms` (last use), `count` (how many messages it has), `waits` (an ask is open), `unread`, `pinned` **w**, `archived` **w**, `page` (title of the page it was last about), `match` (only with `find`). `.add` makes an empty chat, `.remove` deletes it with its messages. A model or level written while it runs holds from the next prompt |
| `messages` | `id`, `chat`, `n` (its place, a number that only grows; queued ones come last), `role`, `status`, `text`, `at_ms`, and by role: |
| … `user` | `status` `sent` `queued`; `page` `{ id, title }`; `about` `[{ words, rec }]`, what was selected. A queued one can be changed (`text` **w**) and taken back (`.remove`) |
| … `agent` | Markdown; `status` `streaming` `done` `stopped`; `model` (title of the one that wrote it) |
| … `thought` | `status` `streaming` `done`; `took_ms` |
| … `tool` | `name`, `does` (`read` `search` `change` `make` `run` `call` `check` `other`), `text` (what it did, in plain words), `detail` (what it acted on, one line), `service` (title of the connected service), `input` (JSON text), `output` (text), both clipped; `status` `running` `waiting` `done` `failed` `stopped`; `took_ms`; `run` (id of the program it ran) |
| … `asked` | A question that was answered: `text` the question, `detail` the answer, `ok` (only for a permission) whether it was given |
| … `note` | Something Vampi says. `status` `failed` when it is trouble, and then `reason`: `signed_out` `limit` `missing` `network` `busy` `session` `model`, `resets` (words, for `limit`) |
| `changes` | One for each page, style or setting an answer changed: `id`, `chat`, `turn` (id of the prompt), `page` (id to open, or blank), `title`, `icon`, `did` `made` `changed` `removed`, `text` (what changed, one line), `undone` **w** (`true` takes it back, `false` brings it back), `trouble` (why that was refused) |
| `asks` | `id`, `chat`, `run`, `call`, `status` `pending` `answered` `gone`, `kind`, `title`, `about`, and by kind: |
| … `allow` | `service`, `detail` (exactly what will be sent, JSON or text), `from` `[service titles]` the data came from, `to` (service title it goes to), `options` `[{ id, name, always }]`, the usual one first. Answered only through `<Trusted do={{ answer: ask, option: id }} />` |
| … `choose` | `options` `[{ id, name, about }]`, `many`, `other` (words may be typed). Answered by writing `status: 'answered'` with `answer` `{ picks: [ids], words }` **w** |
| `runs` | A program an agent or an automation ran: `id`, `chat`, `title`, `status` `running` `waiting` `done` `failed` `stopped`, `source`, `started_ms`, `took_ms`, `result` (JSON or text), `trouble`, `line` (of `source`, when it failed), `calls` |
| … `calls` | In order: `[{ id, text, detail, tool, service, does, writes, status, input, output, took_ms, line, from, ask }]`, `status` also `waiting` and `refused`, `from` the services its input came from, `ask` the open question |
| `models` | `id` (`claude/opus`), `agent`, `agent_name`, `model`, `name` (without the vendor), `title` (with it), `about`, `star` **w**, `levels` `[{ id, name, usual }]` |
| `agents` | As in `docs/ARCHITECTURE.md`; used here: `id`, `name`, `status` `looking` `ready` `missing`, `account` `in` `out` `unknown`, `task`, `limits` `[{ name, used, resets }]` |
| `settings/chat` | `agent` **w**, `model` **w**, `effort` **w**: what a new chat starts with. The server writes it when a chat's are changed |
| `useRecords('chats', { find })` | Those that hold all of these words in their title or in one message, newest first, with `match`: the text around the newest hit |
| `app.ask(words, { chat, page, instead, now })` | Sends a prompt; the client shows it at once, and it is queued when the chat runs. `page` is the page it is about, whose code goes along, as does what is selected, which is then let go. `instead` is the id of the last prompt: it and what followed leave the chat, changes stay (retry and edit). `now: true` stops the turn first |
| `app.picking`, `app.picked` | Select mode, and `[{ id, words, rec, page }]`, what is selected on this screen |
| `app.do('pick', { on })`, `app.do('unpick', { id })` | Turns select mode on or off; lets go of one thing |
| `app.do('load_models', { agent })` | Asks an agent again which models it has |
| `app.open('chat', { chat, about })` | A chat alone; `about` is the page it was opened from. `app.open('settings', { section: 'agents', agent })`, `app.open('run', { run })` |

`where` takes a list for a field: any of these. A chat asks for its newest 40 to 59 messages, and only for the changes and programs of those.

Asked of the stage: a style may replace any part these files export (`Message`, `Prompt`, `Answer`, `ToolCall`, `Thought`, `Steps`, `Changes`, `Composer`,
`ModelRow`, …) by exporting one with its name. Today `stage.js` looks up only the names of the kit in a style; a component imported from `screens/*` has to be
looked up by its name too. A component whose properties and records are the same as before should not run again: while an answer streams, only its message changes.

Asked of the client: a `Scroll` with `stick="end"` stays at the end while it is there, and keeps what is in view in its place when rows come in
above it. A `Layer` `under` something opens above it when there is more room there. An `Entry` with `lines` sends on Enter and breaks on
Shift+Enter; `up`, `down`, `escape` and `mod+…` reach `useKey` while a field has the focus.
