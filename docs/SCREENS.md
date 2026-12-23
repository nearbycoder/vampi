# What the screens need

The screens in `screens/` are pages like any other. This file lists what they read and do beyond `docs/PAGES.md`; the server and
the client are built from it. One section for each author. A **made** kind is put together when it is asked for and cannot be
written with `.put`. "device" means the client makes it itself, so that it also works while the server does not answer.

## How it fits together

- **Ids.** `app.open` takes `home library styles settings chat`, the id of a page (`board`), or `apps/<id>` to try an app of the
  library without keeping it. `app.page` is `{ id, title }` of what is open, with the same ids.
- **Doing.** `app.do(what, { … })` does what the tables below list. What only a person may do is `<Trusted do={{ act: what, … }} label />`
  with the same words. An action that is refused becomes a notice; nothing has to be handled in a page.
- **Room.** `screen` is the room a page has, not the window: beside a chat it is narrower.
- **Parts.** Every component a file in `screens/` exports can be replaced by a style that exports the same name, the default one too
  (`Home`, `Shell`). Inside a replacement the original is still there by import: `import { Sidebar } from 'screens/shell'`.
- **Short questions.** `useRecords(kind, { find })` keeps rows that hold all of these words. `.length` is the number of all that match.

## New in the language

| What | Meaning |
|---|---|
| `<Outlet w h radius border borderW shadow />` | The open page: scrolls, painted with the page's own background, words and fonts. Numbers for `w` and `h` are its `screen` |
| `<Outlet page="screens/chat" params={{…}} />` | Another page in the same way, with its own `app.page` and `app.params` |
| `<Preview page="apps/water" w={320} view={[1200, 800]} style="paper" />` | A still picture of a page made by running it at `view` points and making it small. Nothing in it answers. An app shows its `samples`, a page of the person what is in it. What is inside `<Preview>` shows until the code is there. At most two new ones are made in one draw; they are kept afterwards. A path that `load` does not have yet has to be fetched, then drawn again |
| `<Styled with="paper">` | A whole style, or `with={{…}}` some tokens, for what is inside |
| `useRecords(kind, { find: 'words' })` | See above. Only made kinds marked *long* are searched on the server |
| *long* kinds | Come in parts. `.length` is right from the start; a row that is not here yet is `undefined` when read with `list[i]`, and reading it asks for it and those around it |
| `<List items={n} item={i => …} />` | A list of `n` rows by number, for long kinds |

## Frame, home, library, styles, search, page bar

| Kind | Fields | Used by |
|---|---|---|
| `session` (device, one row, id `this`) | `env` `env_name` `url`, `link` (`online connecting reconnecting offline denied`), `why`, `since` ms, `picking`, `trying` (a style's id while it is tried), `first` (no environment yet), `pairing`, `pair_why`, `safe` | frame, offline, waiting, pairing, page bar, styles |
| `environments` (device) | `id name url link current asks` | environments |
| `notices` (device) | `id text tone` (`bad good` or none) `at_ms page undo` (a change to take back) | notices |
| `picked` (device) | `id words kind` | page bar |
| `pages` (made) | `id title icon about hidden order ships` (cannot be deleted), `opened_ms changed_ms changed_by app` (kept from), `broken` (why it cannot be drawn) | all |
| `versions` (made, `where: { page }`) | `id page who at_ms did now` | page bar |
| `chats` | `id title agent status` (`idle running`) `activity elapsed started_ms waits pinned archived about` (id of the page it began on) | sidebar, home, search |
| `turn` (made, one row, id `page`) | The last thing asked in the page bar: `page title asked status` (`running done failed`) `activity detail elapsed text chat changed` (can be undone) `undone` | page bar |
| `asks` | `id chat from title about detail lines` (`[{ name, value }]`) `options` (`[{ id, name, kind }]`: `allow always deny`) `service status` (`pending`) `at_ms` | home, questions, sidebar |
| `agents` | `id name status` (`ready missing`) `account` (`in out unknown`) | home, page bar |
| `automations` | `id title status` (`ok trouble`) `why at_ms` | home |
| `library` (made, *long*) | `id title icon about topic dark kept` (id of the page made from it) `look` (`{ bg surface text muted accent line }`, for its card before the code is there) `words` | library, home |
| `topics` (made) | `id title count` | library |
| `styles` (made) | `id title about dark mine parts` (names of what it replaces) `look` (its whole `style`, laid over Night) | styles |
| `found` (made, `{ find, limit }`) | `id title icon kind detail open` (`{ page, params }`): chats by what was said, records, settings; best first. Pages and commands are found on the device | search |

| `app.do(what, …)` | Fields | |
|---|---|---|
| `undo` | `change`, or nothing for the last | Undoes one change |
| `undo_turn` | `chat` | Everything the last answer of that chat changed |
| `ask` | `text about` (page) `chat` (`new`, or an id) `quiet` (stay on the page; the answer goes to `turn`) | `app.ask(text, { … })` is the same |
| `stop` | `chat` | |
| `dismiss` | `notice`, or `turn: true` | |
| `pick` | `on` | Select mode |
| `unpick` | `id`, or nothing for all | |
| `pick_around` | | Lets go of the last thing and takes what is around it |
| `rename_page` `icon_page` `hide_page` `move_page` `copy_page` | `page`, and `title`, `icon`, `on`, `by` (`-1 1`) | |
| `keep` | `app`, `instead` (a page whose place it takes; its records stay), `ask` (words for an agent once it is kept) | Makes a page of a library app and opens it |
| `try_style` | `style`, or nothing to stop | Only this device, until it is kept or left. `app.setStyle(id)` keeps |
| `switch` | `env` | |
| `add_environment` `cancel_pairing` `retry` | | `retry` connects now |

| `<Trusted do={{ act, … }}>` | Fields | |
|---|---|---|
| `answer` | `ask option` | Answers a question of an agent or service |
| `restore` | `page version` | |
| `delete_page` | `page` | Records stay. Undo brings it back |
| `pair` | `url code` | |
| `forget` | `env` | Removes an environment from this device |
