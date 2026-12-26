# What the built-in screens read and write

The server and the client are built from these tables. A screen changes a record with `.put`, `.add` and `.remove`; the change shows at
once and goes to the server as an action, which may refuse it. Fields a page may write are marked **w**; writing any other is refused.
What only a person may do goes through `Trusted`. `samples` in `screens/*` are for the lab and for checking: never seed them on a server.

- **Made** kinds are put together when they are asked for. **Device** kinds are made by the client and work while the server does not answer.
- **One record, all its fields.** `asks`, `changes`, `runs`, `models`, `agents` and `settings/chat` are used by more than one group of screens. Each has the
  fields of every table that names it. Where two tables give one field differently, the one under Chat holds. An option of an ask that allows
  something is `once`, `always` or `no`, answered with `<Trusted do={{ ask: ID, answer: 'once' }} />`.
- **`app.do('name', { … })`** sends `{ do: 'name', … }`; `app.do({ … })` sends its fields as they are.
- **Ids.** `app.open` takes `home` `styles` `settings` `chat` or the id of a page (`board`). In the demo of the website also `apps/<id>`, a mini app that
  is not kept. `app.page` is `{ id, title }` of what is open, with the same ids (the lab gives paths: `screens/home`).
- **Room.** `screen` is the room a page has, not the window: beside a chat it is narrower.
- **Replaceable.** A style replaces any component that a file in `screens/` exports by exporting the same name, the default one too (`Home`, `Shell`).
  The original stays in reach there: `import { Sidebar } from 'screens/shell'`.

## Who may do what

Page code is never trusted: an agent wrote it. What it wants falls into three groups. The server decides by this table (`is_free` in `packages/coven/acts.blood`, `trusted.blood`) and the client
says which steps a press made, because only the client sees that (`Core.did` in `packages/client/core/acts.blood`).

| | Alone: also from a timer, an effect, or a pointer that passes over | After a press, a key, a drag that ends or typed words | Only as `Trusted`, on the client's own button |
|---|---|---|---|
| Records | `.add` `.put` `.remove` of kinds of pages, `samples`, `useSaved`. All but `useSaved` can be undone | `feeds`, `crons`, `triggers` (which then still wait to be allowed); `import` (CSV/JSON into writable kinds); `resolve_conflict`, `sync_now` | |
| Going about | `app.open`, `app.back`, `app.notify`, `presence`, `audio_play`, `audio_speak`, `audio_stop` | `app.link`, `app.copy`, `app.setStyle`, `try_style`, `switch`, `retry`, `add_environment`, `cancel_pairing`, `pick`, `unpick`, `pick_around`, `popout`, `scan`, `attach_file`, `remove_attachment`, `clear_attachments`, `voice_start`, `voice_stop` | Pairing with a machine, removing an environment |
| Agents and chats | | `app.ask`, at most 3 by one press; `council`, `council_winner`, `council_stop`; a new chat, its title, model, pin and archive; taking back a prompt that waits; stopping a turn or a run (`stop`); choosing among an agent's answers; `load_models`; `{ agent, task: 'look' 'models' 'cancel' 'usage' }` | Allowing anything, deleting a chat, installing, updating and signing in or out |
| Pages and modules | | A copy, a new name, place or icon, hiding, `keep`, undo of any change, deleting an own style, dropping a draft; `gallery_install`, `gallery_remix`, `gallery_publish`; `request_variants`, `save_variant`, `apply_variant`, `dismiss_variant`; updating `shares` (`label`, `mode`, `expires_ms`) | Putting back a version, putting a draft live, deleting a page, creating (`share`) or revoking (`revoke_share`) a guest share link |
| Automations | | Pausing, removing | Allowing, running now, resuming, another time, its secret |
| Integrations | | Turning one off, `check`, `cancel`, making a tool or a flow stricter | Adding, turning on, signing in, removing, keys, making a tool freer |
| This Vampi | | Its name and those of devices, the look, `draft` for changes, how often copies are made, lower limits, taking back what was allowed | Pairing and removing a device, a copy, putting a copy back, `live` for changes, higher limits |

- **An agent never starts unseen.** `app.ask` opens its chat. With `quiet` the chat stays closed and is in the list, and the client says "Asked an agent: …" itself unless a screen of Vampi asked. A frame that a style brings is none. The chat shows the words in full, also those a page put in.
- What is done alone without being allowed to is dropped, or refused by the server, and the client says so.
- A press that a program made (in a browser, one that is not `isTrusted`) counts as none.
- Of the 1,075 pages in `library/`, `screens/`, `styles/` and `kit/` none does anything of the second group alone, so all of them work as before.

- **What is pasted in** has no rights of its own: a page, a style and their parts fall under this table like all page code, count towards the limits, and are marked as from the web. A pasted style that brings components draws around
  every page, so its mark counts for all that is written while it is on (docs/ARCHITECTURE.md, "Where data came from").

## New in the language

| What | Meaning |
|---|---|
| `<Outlet w h radius border borderW shadow />` | The open page: scrolls, painted with the page's own background, words and fonts. Numbers for `w` and `h` are its `screen` |
| `<Outlet page="screens/chat" params={{…}} />` | Another page in the same way, with its own `app.page` and `app.params`. What is inside `<Outlet>` shows until its code is there; if it fails, it says so in its own place. `keys={false}`: it does not hear the keys, for pages beside the one in use |
| `<Preview page="apps/water" w={320} view={[1200, 800]} style="paper" />` | A still picture of a page, made by running it at `view` points and making it small. Nothing in it answers. An app shows its `samples`, a page of the person (`pages/…`) what is in it now. What is inside `<Preview>` shows until the code is there. A draw makes at most two new ones and keeps them. When `load` does not have the path yet, fetch it and draw again. `frame`: with the whole interface of its style around it |
| `<Styled with="paper">` | A whole style by its id, or some tokens with `with={{ colors: … }}`, for what is inside |
| `useRecords(kind, { find: 'words' })` | Rows that hold all of these words. `.length` is the number of all that match |
| **Long** kinds | Come in parts. `.length` is right from the start. A row that is not here yet is `undefined` when read with `list[i]`; reading it asks for it and those around it |
| `<List items={n} item={i => …} />` | `n` rows by number, for long kinds |

## Frame, home, styles, pasting, search, page bar

Files: `screens/shell`, `home`, `styles`, `paste`, `pictures`, `search`, `page-bar`, `environments`, `pairing`, `waiting`, `offline`, `notices`, `questions`.

| Kind or function | Fields |
|---|---|
| `session` (device), one row, `this` | `env` (id), `env_name`, `url`, `link` `online` `connecting` `reconnecting` `offline` `denied`, `why` (words, when it is not online), `since` (ms, of that state), `pending` (queued offline edits), `conflicts` (unresolved offline sync conflicts), `trying` (id of a style while it is tried), `first` (no environment on this device yet), `pairing` (under way), `pair_why` (what went wrong), `hosts` (Vampi came with this app and can run here: `<Trusted do={{ host: true }} />`), `host_why` (why it could not), `safe` (safe mode), `app` (only in an app that was downloaded: `version`, `latest` (blank until it looked), `notes` (link), `step` (what it does about it now, words), `why` (what went wrong), `ready` (a new start is all that is missing), `auto` (it comes by itself), `can` (it can replace itself)) |
| `environments` (device) | `id`, `name`, `url`, `link`, `current`, `asks` (how many questions wait there) |
| `notices` (device) | `id`, `text`, `tone` `bad` `good` or blank, `at_ms`, `undo` (id of a change that can be taken back). `.remove` dismisses. Refused actions and `app.notify` make them |
| `pages` (made) | `id`, `path` (`pages/board`), `title` **w**, `icon` **w**, `about`, `hidden` **w** (not in the navigation), `order` **w** (a number), `ships` (a built-in screen: cannot be deleted), `opened_ms`, `changed_ms`, `hash` (of its source; not of a built-in screen), `app` (on the website: the mini app it was kept from), `broken` (why it cannot be drawn; what shows is the last version that worked). `.add({ copy: id })` duplicates |
| `pasted` (device), one row, `now`, or none | `n`, `title`, `page` and `style`: `{ id, path, title, about, icon, hash, samples, trouble }`, where `path` is for a `Preview`; `parts` (how many come along), `why` (it cannot be used: `cut` `damaged` `newer` `large` `names` `other` `empty`, or `ask`: a field has to take it), `field` (it was pasted into a field, and goes in as text a second time), `adding`, `refused` (words) |
| `versions` | As under Settings, asked with `where: { of: 'pages/board' }`. `<Preview page="pages/board@12">` shows version 12 |
| `chats`, `messages`, `asks`, `changes`, `agents` | As under Chat. Also `asks.at_ms`. `asks.from` is where the data comes from; the title of its chat is read from `chats` |
| `automations` | As under Settings |
| `styles` | As under Settings. `settings/look` says which one is in use |
| `found` (made), asked with `{ find, limit }` | `id`, `title`, `icon`, `kind` (`Chat` `Record` `Setting`), `detail`, `page`, `params`: what to open. Best first, under 50 ms. Pages and commands are found on the device |
| `app.ask(words, { chat, page, quiet })` | As under Chat. Without `chat` it starts a new one. It gives the chat's id. `quiet: true` stays on the page |
| `app.do('undo', { change })`, the same as `app.do({ undo: change })` | Takes back one change, or without `change` the last one |
| `app.do('updates', { look: true })`, `app.do('updates', { auto: false })` | Looks for a new version of this app; whether new ones come by themselves. Only where `session` has `app` |
| `app.do('paste')` | Reads the clipboard and shows what is in it. Only within a press or a key of the person |
| `app.do('close_paste')` | Lets go of what was pasted |
| `app.do('copy_out', { page, style })` | Puts the source of a page, a style or both on the clipboard, with the parts they import and without a record: docs/COPY.md |
| `app.do('keep', { app, instead, ask })` | On the website: makes a page of a mini app and opens it. `instead`: the page whose place in the navigation it takes; that page is hidden and its records stay. `ask`: words for an agent as soon as it is kept |
| `app.do('try_style', { style })` | This device wears a style until it is kept with `app.setStyle(id)` or left, with no `style` |
| `app.do('pick_around')` | Select mode: lets go of the last thing and takes what is around it |
| `app.do('switch', { env })`, `('add_environment')`, `('cancel_pairing')`, `('retry')` | Environments of this device. `retry` connects now |

| `<Trusted do={…} />` | |
|---|---|
| `{ restore: 'pages/board', version }` | As under Settings |
| `{ delete_page: id }` | Its records stay, and undo brings it back |
| `{ pair: url, code }` | |
| `{ forget: env }` | Removes an environment from this device |
| `{ add: 'page', paste: n, replace, empty }`, `'style'`, `'both'` | Adds what was pasted, where `n` is that of the row in `pasted`. `replace`: what has the name already gives way, else what comes gets another name. `empty`: without its examples. The client puts the paths and hashes in place of the word and sends the sources with the press |

Asked of the client: `mod+k`, `mod+e`, `mod+j`, `mod+b` and `mod+,` reach the frame from any page and field, before the page. A `Layer` stops all other keys
from reaching what is under it. A plain key such as `?` is not given to `useKey` while someone types in a field. `app.mac` is true on a
Mac, for how keys are written.

Every part of the frame gets `frame` (from `useFrame` in `screens/shell`), so a style that replaces one, `Sidebar` for example, has all it needs:

| `frame` | |
|---|---|
| `at`, `title` | The page on screen: its id and its name |
| `phone`, `roomy`, `slim`, `docked`, `listed` | The room there is: a phone, a wide window, the rail in place of the sidebar, a chat beside the page, the page lists the chats itself |
| `bar`, `menu`, `over`, `chat`, `browse`, with `setBar` and so on | What is open: the page bar, the page's menu, `search` or `keys`, the chat beside the page, the phone's list of pages |
| `room(h)` | How high the page is: `h`, or `fill` while a line stands over it or the page bar under it. Give it to the `Outlet`, so that a page knows its room |
| `go(id, params)`, `select()`, `fold()`, `openChat(id)`, `newChat()`, `toggleChat()` | What a person does |

A frame names what it does besides with `useCommands(frame, [{ id, title, icon, keys: 'mod+left', also, run }])` of `screens/shell`: search finds it, `?` lists it and its
key does it. One with the `id` of a common command says it otherwise (`{ id: 'side', title: 'Hide the names' }`), and without a `title` it takes it away.

A frame of one's own also has `usePlaces()` of `screens/shell`: `pages`, `chats`, `waits`, `busy`, `asks` (how many questions are open) and `pathOf(id)`,
what an `<Outlet page>` takes. A `Home` of one's own has `useHome()` of `screens/home`: `pages`, `chats`, `asks`, `working`, `trouble`, `agents`, `able`, `words`, `setWords`, `send`.
While there are no pages it shows `<Start onPick={able && setWords} w={w} />` of `screens/home`: things to ask for, and other ways to begin: Paste, the website, the styles, a service.

**Pasting.** The frame draws `screens/paste` over itself; a style's own frame does so with `<Overlays>`. `PasteButton` and `FindMore` of `screens/paste` are for wherever something can be added. `SITE` there is the address of the website.
`screens/pictures` has `Picture` and `Cover`, how the card of a page is drawn.

A long grid is `Tiles` of `kit/layout`: `count`, `w`, `minW`, `gap`, `rowGap`, `itemH(w)`, `item(i, w)`. It draws the rows on screen and no more.

## Chat

Files: `screens/chat` (the frame), `chat-list`, `chat-messages`, `chat-composer`, `model-picker`, `run`. The frame takes
`<Chat docked chat={id} about={{ id, title }} onClose={f} />`; alone it reads `app.params`.

| Kind or function | Fields |
|---|---|
| `chats` | `id`, `title` **w**, `agent` **w**, `model` **w** (blank: the vendor's default), `effort` **w** (blank: the model's default), `status` `idle` `running` `stopping` (**w**: only `stopping`, which stops the turn), `activity` (what it does now, in words), `started_ms` (this turn), `at_ms` (last use), `count` (how many messages it has), `waits` (an ask is open), `unread`, `pinned` **w**, `archived` **w**, `page` (id of the page it was last about), `page_title`, `match` (only with `find`). `.add` makes an empty chat; `<Trusted do={{ chat, task: 'delete' }} />` deletes it with its messages. A model or level written while it runs holds from the next prompt |
| `messages` | `id`, `chat`, `n` (its place, a number that only grows; queued ones come last), `role`, `status`, `text`, `at_ms`, and by role: |
| … `user` | `status` `sent` `queued`; `page` `{ id, title }`; `about` `[{ words, rec }]`, what was selected. A queued one can be changed (`text` **w**) and taken back (`.remove`) |
| … `agent` | Markdown; `status` `streaming` `done` `stopped`; `model` (title of the one that wrote it) |
| … `thought` | `status` `streaming` `done`; `took_ms` |
| … `tool` | `name`, `does` (`read` `search` `change` `make` `run` `call` `check` `other`), `text` (what it did, in plain words), `detail` (what it acted on, one line), `service` (title of the connected service), `input` (JSON text), `output` (text), both clipped; `status` `running` `waiting` `done` `failed` `stopped`; `took_ms`; `run` (id of the program it ran) |
| … `asked` | A question that was answered: `text` the question, `detail` the answer, `ok` (only for a permission) whether it was given |
| … `note` | Something Vampi says. `status` `failed` when it is trouble, and then `reason`: `signed_out` `limit` `missing` `network` `busy` `session` `model`, `resets` (words, for `limit`) |
| `changes` | One for each page, style or setting an answer changed: `id`, `chat`, `turn` (id of the prompt), `page` (id to open, or blank), `title`, `icon`, `did` `made` `changed` `removed`, `text` (what changed, one line), `undone` **w** (`true` takes it back, `false` brings it back), `trouble` (why that was refused) |
| `asks` | `id`, `chat`, `run`, `call`, `status` `pending` `answered` `gone`, `kind`, `title`, `about`, and by kind: |
| … `allow` | `service`, `detail` (exactly what will be sent, JSON or text), `from` `[service titles]` the data came from, `to` (service title it goes to), `options` `[{ id, name, always }]`, the usual one first. Answered only through `<Trusted do={{ ask: ID, answer: OPTION }} />` |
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

## Settings

`screens/settings.jsx` is opened with `app.open('settings', { section, item })`: `section` is `agents integrations automations safety look
devices data about`, `item` one thing in it (a connection, an automation, an agent; `agent` and `automation` are taken too). Both blank shows the first section, or on a phone the list.
A style may replace every exported part by its name.

Times come twice: `…_ms` to sort and draw, and words (`when`, `next`) the server wrote in the person's own time zone. Every kind here is made by the
server, is empty rather than missing, and never holds a key, a code, a token or an account name.

| Kind or function | Fields |
|---|---|
| `machine`, one record `here` | `name`, `version`, `system` (`Linux on x86-64`), `address`, `open` (other devices reach it), `looking` (searches for agents now), `back` (the address a sign-in returns to, for an app of the person's own), `inviting_ms` (when the pairing code ends, 0 without one), `records`, `chats`, `pages`, `space`: `[{ name, bytes }]`. May put: `name` |
| `agents` | `name`, `by`, `about`, `icon`, `site`, `version`, `latest`, `status` (`looking ready missing`), `account` (`in out unknown`), `plan`, `limits`: `[{ name, used, resets }]` (percent, words), `limited` (words, while the maker refuses because of a limit), `methods`: `[{ id, name, about }]`, `how` (the maker's install command), `task` (blank, `install update sign_in sign_out models`), `step`, `link`, `code`, `wants_code` (a sign-in under way), `trouble`, `trusted` (may use Vampi's own tools unasked), `model`, `effort` (what the last chat with it used; it is offered when new chats go to it), `short` (`Claude`, for narrow places). May put: `trusted: false` |
| `models` | `id` (`claude/opus`), `agent`, `model`, `name`, `about`, `star`, `levels`: `[{ id, name, usual }]`. A blank `model` is what the agent chooses itself. Only agents that are ready. May put: `star` |
| `settings/chat` | As under Chat: the one place that says what a new chat starts with. Going to another agent writes its `model` and `effort` along |
| `connections` | `title`, `about`, `icon`, `site`, `via` (`http api program`), `url`, `command` (the whole line), `on`, `status` (`off connecting ready sign_in key refused failed`), `why`, `link` (a sign-in under way), `needs`: `[{ name, label, about, set, optional, plain }]`, `reads`, `writes` (`auto ask off mixed`: the mode of all of its tools of that sort), `tools` (how many), `used` (words), `ideas`: words to ask for. May put: `on: false`, and a stricter `reads` or `writes` for all of its tools of that sort |
| `tools` | `id` (`linear/create_issue`), `connection`, `name`, `title`, `about`, `writes`, `mode` (`auto ask off`), `used` (words), `uses` (this week). May put: a stricter `mode` (`auto` → `ask` → `off`, or back from `off` to `ask`) |
| `catalog` | `title`, `about`, `icon`, `group`, `site`, `via`, `sign_in`, `needs` as above, `added` |
| `automations` | `title`, `about` (what it does), `icon`, `who` (made it), `status` (`on running paused waiting refused failing`), `why`, `when` (`0 8 * * 1-5`, `every 5m` or `hook`), `words` (`Weekdays at 08:00`), `next`, `last` (words), `next_ms`: its times in the next 24 hours, at most 48, `may`: `[{ service, icon, does, writes, mode }]`, `code` (the program), `page`, `page_title`, `terms` (number of what is asked to be allowed), `was` (what changed since it was allowed, words). May put: `paused: true`; may remove. Those that take deliveries also have `address` (where a service sends to) and `secret` (`none new set`: nothing yet, one Vampi made, one is in use) |
| `runs` | Those of an automation also have `automation`, `when` (words) and `said` (its result, one line). A call also has `icon` (of its service). The last 20 of each automation. `app.do('stop', { run: ID })` stops one that is not over; the rest of its chat goes on |
| `asks` | As under Chat; `chat` or `run` leads to who asks. Here only those with `kind: 'allow'` that are `pending` |
| `flows` | What may pass from one service to another: `from`, `from_title`, `to`, `to_title`, `mode` (`auto`), `since` (words, when it was allowed), `uses` (how often it passed). Pairs that are not here ask. May put: `mode: 'ask'`, which takes it away; may remove |
| `rules` | What always asks: `title`, `about`, `icon`, `fixed` (nobody can turn it off), `on`. For now all nine are fixed |
| `settings/safety` | `pages`, `screens`, `styles`: `live` or `draft`, for changes agents make. May put: `draft` |
| `drafts` | Changes that wait: `id` (`pages/board`), `title`, `who`, `when`, `at_ms`, `about`, `added`, `removed`, `diff` (`{ added, removed, unchanged, text, hunks }`). May remove |
| `settings/memory` | Persistent personal taste shared with agents: `units` (`metric` `imperial` or blank) **w**, `density` (`compact` `comfortable` `spacious` or blank) **w**, `visual` **w**, `rules` (`[str]`) **w** |
| `memory` | Per-page memory notes: `id` (page id), `notes` (`[str]`) **w**. May put, may remove |
| `grants` | What was allowed, newest first: `words`, `service`, `icon`, `from`, `device`, `when`, `at_ms`, `for` (`once always`), `on`. May put: `on: false` |
| `styles` | `title`, `about`, `dark`, `hash`, `style` (whole: what it leaves out filled in from `styles/night.jsx`), `parts` (names of parts it replaces), `own` (made here). May add, may remove its own |
| `settings/look` | `style` (its id), `over`: a part of a style laid over it, for every page and device. May put |
| `devices` | `name`, `sort` (`phone tablet laptop desktop browser`), `app` (`Android app 0.6`), `this`, `here` (connected now), `seen`, `paired` (words). May put: `name` |
| `changes` | As under Chat, but here all of them, also those a person made: `of` (kind in words, `Tasks`), `who`, `sort` (`you agent automation`), `when`, `day` (`Today`), `at_ms`, `clear` (can be undone alone). For a record `title` is its name and `text` is blank. Newest 200 |
| `modules` | Pages, screens and styles with a history: `id` (`screens/home`), `title`, `sort` (`page screen style`), `ships` (came with Vampi), `differs` (from how it came), `gone`, `count`, `when` |
| `versions` | `of` (`screens/home`), `n`, `who`, `when`, `about` (what was asked), `more`, `less` (lines), `now`. Newest 30 of each |
| `copies` | `when`, `at_ms`, `bytes`, `path`, `auto` (made at night), `before` (made before another was put back), `update` (made when a new version of Vampi started here first), `why` (it failed; with `back` it was not put back) |
| `settings/limits` | What there is room for and how often things may happen: `kind_mb`, `page_mb`, `all_mb`, `history_mb`, `asks_hour`, `runs_hour`, `calls_minute`. May put: a lower number |
| `settings/copies` | `every` (`day week never`, at first `day`), `keep` (at first 7). May put |
| `app.open(id, { version: 12 })`, `app.open(id, { draft: true })` | The page as it was in a version, or as a waiting draft would make it, to look at only |
| `app.do({ agent, task })` | `look`, `models` (read them again), `cancel`. `agent` blank looks for all |
| `app.do({ connection, task })` | `check`, `cancel` |

`Trusted`: what is in `do`, and what the client writes on it. The client sends `do` as it is, and the server refuses it from anything else. Where the last column names
something, the client asks for it itself after the press, so page code never sees it. `kind` is as on `Button`, `w="fill"` as wide as there is room.

| `do` | Words | The client asks for or shows |
|---|---|---|
| `{ agent, task: 'install' }`, `'update'`, `'sign_out'` | Install Codex | |
| `{ agent, task: 'sign_in', method }` | Sign in with ChatGPT | |
| `{ agent, task: 'code' }` | Enter the code | The one-time code |
| `{ connection, task: 'add' }` | Connect Linear | Its keys, when it cannot do without |
| `{ connection: '', task: 'add', fields: { title, via, url or command, needs } }` | Add Acme from mcp.acme.dev, or: Run `npx …` on Studio | |
| `{ connection: '', task: 'paste' }` | Paste a configuration | The text, which may hold keys, then what it found |
| `{ connection, task: 'connect' }`, `'sign_in'`, `'remove'` | Turn on Linear, Sign in to Linear, Remove Linear | |
| `{ connection, task: 'key', name }`, `'forget'` | Enter the API key, Delete the API key. Without `name`: Enter its keys | The key, or all that are missing |
| `{ connection, task: 'back' }` | Paste the address | The address a sign-in ended on |
| `{ connection, task: 'mode', tool, mode: 'auto' }` | Let agents use Create issue without asking | |
| `{ connection, task: 'mode', all: 'reads' or 'writes', mode: 'auto' }` | Let agents change things in Linear without asking | |
| `{ automation, task: 'allow', terms }`, `'refuse'` | Allow Morning brief, Don't allow | |
| `{ automation, task: 'run' }`, `'resume'` | Run now, Resume | |
| `{ automation, task: 'when', when }` | Run it on weekdays at 08:00 | |
| `{ automation, task: 'secret' }` | Set the secret, Replace the secret | The one of the service, or nothing: then Vampi makes one |
| `{ automation, task: 'show_secret' }` | Take the secret | The secret Vampi made, this once |
| `{ ask, answer: 'once' }`, `'always'`, `'no'` | Allow once, Always allow, Don't allow | |
| `{ flow: { from, to }, mode: 'auto' }` | Let data from Gmail go to Linear | |
| `{ rule, on: false }` | Stop asking before messages | |
| `{ live: 'pages' }` (`screens styles`) | Let changes to pages go live | |
| `{ publish: 'pages/board' }` | Put it live | |
| `{ chat, task: 'delete' }` | Delete | |
| `{ delete_page: 'board' }` | Delete Board | |
| `{ pair: true }` | Pair a device | |
| `{ show: 'pairing' }` | | The QR code, the address and the code, in the box it is given |
| `{ device, task: 'remove' }` | Remove Pixel 9 | |
| `{ restore: 'screens/home', version }` (`version: 0` is how it came) | Put Home back to version 12 | |
| `{ copy: true }`, `{ restore: 'copies/ID' }` | Make a copy, Put everything back to Tuesday 03:00 | |
| `{ limit: 'page_mb', to: 1024 }` | Allow 1 GB for each page | |
| `{ share: 'board', label, mode, expires_ms }` | Share Launch board | Creates a 130-bit guest token in private server metadata (`mode`: `read` or `edit`; `expires_ms` optional) |
| `{ revoke_share: 'sh-1' }` | Revoke access | Drops the share record, deletes its hashed token, and disconnects active guests |
| `{ update: 'app' }` | Update now, or when a version is ready: Restart to update. About this app, so no server hears of it | |

## Gallery, sharing, variations, councils, DevTools, offline & media

Files: `screens/gallery`, `share`, `diff-view`, `devtools`, `offline`, `quick-capture`.

| Kind or function | Fields |
|---|---|
| `gallery_apps` (made) | Searchable mini-app catalog: `id`, `path` (`apps/<id>`), `title`, `about`, `icon`, `topic`, `tags` (`[str]`), `words`, `dark`, `hash`, `url` (when remote), `installed`, `in_pack`. Supports `where: { id, topic, tag }` and `find` |
| `gallery_styles` (made) | Searchable style catalog: `id`, `path` (`styles/<id>`), `title`, `about`, `icon`, `topic`, `tags` (`[str]`), `words`, `dark`, `hash`, `style`, `url`, `installed`, `in_pack`. Supports `where: { id, tag }` and `find` |
| `gallery_published` (made) | Recently bundled signed `// vampi 1` shares (newest 20): `id`, `gallery` (`published`), `kind` (`page` `style`), `target`, `title`, `hash`, `parts` (`[path]`), `modules` (count), `bundle` (signed text), `gist_file`, `at_ms`, `text` |
| `shares` (made) | Active single-page guest share links (never holds tokens or hashes): `id`, `page`, `page_title`, `label` **w**, `mode` (`read` `edit`) **w**, `created_ms`, `expires_ms` **w** (optional), `expired`. Created with `<Trusted do={{ share, label, mode, expires_ms }} />` and revoked with `<Trusted do={{ revoke_share: id }} />` |
| `share_invite` (made, owner seat only) | One row for the most recently created share on this seat: `id`, `share` (`created`), `page`, `title`, `label`, `mode`, `link`, `token`, `qr` (0/1 matrix), `created_ms`, `expires_ms`, `text`. Never exposed to guests or other devices |
| `presence` (made, ephemeral in-memory, 30s TTL) | Active collaborators on a shared page: `id` (`<device>:<client>`), `page`, `device`, `name`, `color`, `x`, `y`, `selection`, `at_ms`. Updated via `app.do('presence', { page, x, y, selection, name, color })` (allowed without a press) |
| `variants` (made) | A/B/C design variation sets (newest first): `id`, `page`, `path`, `title`, `prompt`, `chat`, `status` (`generating` `ready` `applied` `dismissed`), `winner`, `at_ms`, `applied_ms`, `variants`: `[{ slot, label, summary, hash, status, preview_path, added, removed, diff }]`. `<Preview page="<path>@variant:<set>:<slot>" />` renders each candidate live |
| `inspect` (made, read-only, zero secrets) | Safe DevTools & Provenance X-Ray snapshot for the active page (or `where: { id }` / `{ page }`): `id`, `path`, `title`, `hash`, `ours`, `style`, `seat` (`{ page, params, width, height, back_depth }`), `saved`, `records` (kind counts & sanitized samples), `modules` (closure hashes, sizes, lines, draft/fault flags), `provenance` (`{ page_labels, seat_read, seat_held, kinds, modules, flows }`), `runs` (redacted recent runs with `calls`), `checks` (`{ ok, fault, draft_pending, version_count, module_count, record_kind_count, total_records, total_source_bytes, generated_at_ms }`) |
| `councils` (made) | Multi-agent parallel runs (newest first): `id`, `prompt`, `mode` (`compare` `review`), `page`, `who`, `status` (`running` `done` `applied` `stopped`), `winner`, `round`, `at_ms`, `applied_ms`, `seats`: `[{ id, chat, agent, model, effort, role, status, text, thought, tools, changes, verdict, error, started_ms, ended_ms }]` |
| `conflicts` (device) | Unresolved 3-way offline sync conflicts (`base` vs `remote` vs `local`): `id`, `env`, `kind`, `rec_id`, `op` (`add` `put` `del`), `base`, `local`, `remote`, `merged`, `fields` (`[str]`), `at_ms` |
| `attachments` (device) | Pending file/image attachments queued for the next prompt (at most 12): `id`, `hash`, `name`, `mime`, `bytes`, `width`, `height`, `excerpt`, `url`, `at_ms`. `.remove` drops one; sent and cleared automatically by `app.ask` |
| `scans` (device) | Camera, barcode, document scan results and native share-sheet handoffs (includes `id: 'last'` plus up to 20 recent rows): `id`, `seq`, `mode` (`photo` `barcode` `document` `share`), `value`, `format`, `dataUrl`, `mime`, `width`, `height`, `error`, `at_ms`. `.remove` dismisses |
| `app.do('gallery_install', { id, kind, path, bundle, replace })` | Installs a validated gallery app/style or signed `// vampi 1` bundle with undo support |
| `app.do('gallery_remix', { id, kind, prompt })` | Installs a gallery item and opens a pre-seeded agent chat to customize it |
| `app.do('gallery_publish', { page, style, include_style })` | Bundles a page (plus transitive `parts/*` and optional style) into a signed `// vampi 1` bundle recorded in `gallery_published` |
| `app.do('presence', { page, x, y, selection, name, color })` | Broadcasts ephemeral cursor/selection presence for `page` (allowed without a press) |
| `app.do('request_variants', { page, prompt, count, chat })` | Starts an A/B(/C) design variation set (`count`: 2 or 3) |
| `app.do('save_variant', { set, slot, label, summary, source })` | Validates and stores a candidate variant option in `set` |
| `app.do('apply_variant', { set, slot, as_draft })` | Applies the chosen variant through normal save/draft/undo history |
| `app.do('dismiss_variant', { set, slot })` | Dismisses one slot (or the entire set when `slot` is omitted) |
| `app.do('council', { prompt, agents, mode, page, picked })` | Runs 2–6 agents in parallel (`mode`: `compare` or `review`) |
| `app.do('council_winner', { council, seat })`, `('council_stop', { council })` | Applies a winning council seat or stops an active council |
| `app.do('import', { kind, format, data })` | Imports CSV or JSON records into a writable user record kind |
| `app.do('resolve_conflict', { id, choice })`, `('sync_now')` | Resolves an offline conflict (`choice`: `mine` `server` `merge`) or replays queued offline edits immediately |
| `app.do('attach_file', { accept, multiple })`, `('remove_attachment', { id })`, `('clear_attachments')` | Opens the file/image picker after a press, or removes/clears pending attachments |
| `app.do('scan', { mode })` | Opens camera, barcode, or document capture (`mode`: `photo` `barcode` `document`) after a press |
| `app.do('popout', { page, params, alwaysOnTop, width, height })` | Opens a floating mini-app window after a press |
| `app.do('audio_play', …)`, `('audio_speak', …)`, `('audio_stop', …)`, `('voice_start', …)`, `('voice_stop', …)` | Plays audio/TTS (allowed without a press) or starts/stops voice input (needs a press) |

Two sizes of screen matter: from 860 points there is a rail beside the section; below, the list and the section are a page each.
Each file also exports `states`: `{ 'a name': { records, params, press } }`, laid over `samples`, which the lab draws as further pictures.
