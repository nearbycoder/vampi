# What the built-in screens read and write

The server and the client are built from these tables. A screen changes a record with `.put`, `.add` and `.remove`; the change shows at
once and goes to the server as an action, which may refuse it. Fields a page may write are marked **w**; writing any other is refused.
What only a person may do goes through `Trusted`. `samples` in `screens/*` are for the lab and for checking: never seed them on a server.

- **Made** kinds are put together when they are asked for. **Device** kinds are made by the client and work while the server does not answer.
- **Ids.** `app.open` takes `home` `library` `styles` `settings` `chat`, the id of a page (`board`), or `apps/<id>` to try an app of the library
  without keeping it. `app.page` is `{ id, title }` of what is open, with the same ids (the lab gives paths: `screens/home`).
- **Room.** `screen` is the room a page has, not the window: beside a chat it is narrower.
- **Replaceable.** A style replaces any component that a file in `screens/` exports by exporting the same name, the default one too (`Home`, `Shell`).
  The original stays in reach there: `import { Sidebar } from 'screens/shell'`.

## New in the language

| What | Meaning |
|---|---|
| `<Outlet w h radius border borderW shadow />` | The open page: scrolls, painted with the page's own background, words and fonts. Numbers for `w` and `h` are its `screen` |
| `<Outlet page="screens/chat" params={{…}} />` | Another page in the same way, with its own `app.page` and `app.params` |
| `<Preview page="apps/water" w={320} view={[1200, 800]} style="paper" />` | A still picture of a page, made by running it at `view` points and making it small. Nothing in it answers. An app shows its `samples`, a page of the person (`pages/…`) what is in it now. What is inside `<Preview>` shows until the code is there. A draw makes at most two new ones and keeps them. When `load` does not have the path yet, fetch it and draw again |
| `<Styled with="paper">` | A whole style by its id, or some tokens with `with={{ colors: … }}`, for what is inside |
| `useRecords(kind, { find: 'words' })` | Rows that hold all of these words. `.length` is the number of all that match |
| **Long** kinds | Come in parts. `.length` is right from the start. A row that is not here yet is `undefined` when read with `list[i]`; reading it asks for it and those around it |
| `<List items={n} item={i => …} />` | `n` rows by number, for long kinds |

## Frame, home, library, styles, search, page bar

Files: `screens/shell`, `home`, `library`, `styles`, `search`, `page-bar`, `environments`, `pairing`, `waiting`, `offline`, `notices`, `questions`.

| Kind or function | Fields |
|---|---|
| `session` (device), one row, `this` | `env` (id), `env_name`, `url`, `link` `online` `connecting` `reconnecting` `offline` `denied`, `why` (words, when it is not online), `since` (ms, of that state), `trying` (id of a style while it is tried), `first` (no environment on this device yet), `pairing` (under way), `pair_why` (what went wrong), `safe` (safe mode) |
| `environments` (device) | `id`, `name`, `url`, `link`, `current`, `asks` (how many questions wait there) |
| `notices` (device) | `id`, `text`, `tone` `bad` `good` or blank, `at_ms`, `undo` (id of a change that can be taken back). `.remove` dismisses. Refused actions and `app.notify` make them |
| `pages` (made) | `id`, `path` (`pages/board`), `title` **w**, `icon` **w**, `about`, `hidden` **w** (not in the navigation), `order` **w** (a number), `ships` (a built-in screen: cannot be deleted), `opened_ms`, `changed_ms`, `app` (the library app it was kept from), `broken` (why it cannot be drawn; what shows is the last version that worked). `.add({ copy: id })` duplicates |
| `versions` (made), asked with `where: { page }` | `id`, `page`, `at_ms`, `who`, `did` (one line), `now` (in use). Newest first |
| `chats`, `messages`, `asks`, `changes`, `agents` | As under Chat. Also `asks.from`: the title of its chat, and `asks.at_ms` |
| `automations` | `id`, `title`, `status` `ok` `trouble`, `why`, `at_ms` |
| `library` (made, long) | `id`, `path` (`apps/water`), `title`, `icon`, `about`, `topic`, `dark`, `kept` (id of the page made from it), `look` `{ bg, surface, text, muted, accent, line }`: what its card is drawn with before the code is here |
| `topics` (made) | `id`, `title`, `count` |
| `styles` (made) | `id`, `title`, `about`, `dark`, `mine`, `parts` (names of the parts it replaces), `look` (its whole `style`, without Night's defaults) |
| `found` (made), asked with `{ find, limit }` | `id`, `title`, `icon`, `kind` (`Chat` `Record` `Setting` `Library`), `detail`, `page`, `params`: what to open. Best first, under 50 ms. Pages and commands are found on the device |
| `app.ask(words, { chat, page, quiet })` | As under Chat. Without `chat` it starts a new one. It gives the chat's id. `quiet: true` stays on the page |
| `app.do('undo', { change })` | Takes back one change, or without `change` the last one |
| `app.do('keep', { app, instead, ask })` | Makes a page of a library app and opens it. `instead`: the page whose place in the navigation it takes; that page is hidden and its records stay. `ask`: words for an agent as soon as it is kept |
| `app.do('try_style', { style })` | This device wears a style until it is kept with `app.setStyle(id)` or left, with no `style` |
| `app.do('pick_around')` | Select mode: lets go of the last thing and takes what is around it |
| `app.do('switch', { env })`, `('add_environment')`, `('cancel_pairing')`, `('retry')` | Environments of this device. `retry` connects now |

| `<Trusted do={…} />` | |
|---|---|
| `{ restore: version, page }` | Puts back a version of a page |
| `{ delete_page: id }` | Its records stay, and undo brings it back |
| `{ pair: url, code }` | |
| `{ forget: env }` | Removes an environment from this device |

Asked of the client: `mod+k`, `mod+e`, `mod+j`, `mod+b` and `mod+,` reach the frame from any page and field, before the page. A `Layer` stops all other keys
from reaching what is under it.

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
| `settings/chat` | `agent`, `model`, `effort`: what a new chat starts with. The server writes it when a chat's are changed |
| `useRecords('chats', { find })` | Those that hold all of these words in their title or in one message, newest first, with `match`: the text around the newest hit |
| `app.ask(words, { chat, page, instead })` | Sends a prompt; the client shows it at once, and it is queued when the chat runs. `page` is the page it is about, whose code goes along, as does what is selected, which is then let go. `instead` is the id of the last prompt: it and what followed leave the chat, changes stay (retry and edit). `now: true` stops the turn first |
| `app.picking`, `app.picked` | Select mode, and `[{ id, words, rec, page }]`, what is selected on this screen |
| `app.do('pick', { on })`, `app.do('unpick', { id })` | Turns select mode on or off; lets go of one thing |
| `app.do('load_models', { agent })` | Asks an agent again which models it has |
| `app.open('chat', { chat, about })` | A chat alone; `about` is the page it was opened from. `app.open('settings', { section: 'agents', agent })`, `app.open('run', { run })` |

Asked of the client: a `Scroll` with `stick="end"` stays at the end while it is there, and keeps what is in view in its place when rows come in
above it. A `Layer` `under` something opens above it when there is more room there. An `Entry` with `lines` sends on Enter and breaks on
Shift+Enter; `up`, `down`, `escape` and `mod+…` reach `useKey` while a field has the focus.
