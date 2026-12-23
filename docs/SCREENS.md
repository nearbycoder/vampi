# What the screens read and do

The server and the clients are built from this. Kinds are records a page reads with `useRecords`. "May put" is what page code may write with
`.put`; it shows at once and the server may still refuse it. Everything that gives more power is a `<Trusted do={…} />` instead.

## Settings

`screens/settings.jsx` is opened with `app.open('settings', { section, item })`: `section` is `agents integrations automations safety look
devices data about`, `item` one thing in it (a connection, an automation). Both blank shows the first section, or on a phone the list.
A style may replace every exported part by its name.

Times come twice: `…_ms` to sort and draw, and words (`when`, `next`) the server wrote in the person's own time zone. Every kind here is made by the
server, is empty rather than missing, and never holds a key, a code, a token or an account name.

| Kind or function | Fields |
|---|---|
| `machine`, one record `here` | `name`, `version`, `latest`, `notes` (link), `system` (`Linux, x86-64`), `address`, `open` (other devices reach it), `looking` (searches for agents now), `back` (the address a sign-in returns to, for an app of the person's own), `inviting_ms` (when the pairing code ends, 0 without one), `records`, `chats`, `pages`, `space`: `[{ name, bytes }]`. May put: `name` |
| `agents` | `name`, `by`, `about`, `icon`, `site`, `version`, `latest`, `status` (`ready missing`), `account` (`in out unknown`), `plan`, `limits`: `[{ name, used, resets }]` (percent, words), `limited` (words, while the maker refuses because of a limit), `methods`: `[{ id, name, about }]`, `how` (the maker's install command), `task` (blank, `install update sign_in sign_out models`), `step`, `link`, `code`, `wants_code` (a sign-in under way), `trouble`, `trusted` (may use Vampi's own tools unasked), `model`, `effort` (what new chats start with; blank is the maker's choice). May put: `model`, `effort`, `trusted: false` |
| `models` | `id` (`claude/opus`), `agent`, `model`, `name`, `about`, `star`, `levels`: `[{ id, name, usual }]`. A blank `model` is what the agent chooses itself. Only agents that are ready. May put: `star` |
| `settings/chats` | `agent`: who new chats go to. May put |
| `connections` | `title`, `about`, `icon`, `site`, `via` (`http api program`), `url`, `command` (the whole line), `on`, `status` (`off connecting ready sign_in key refused failed`), `why`, `link` (a sign-in under way), `needs`: `[{ name, label, about, set, optional, plain }]`, `reads`, `writes` (`auto ask off mixed`: the mode of all of its tools of that sort), `tools` (how many), `used` (words), `ideas`: words to ask for. May put: `on: false`. |
| `tools` | `id` (`linear/create_issue`), `connection`, `name`, `title`, `about`, `writes`, `mode` (`auto ask off`), `used` (words), `uses` (this week). May put: a stricter `mode` (`auto` → `ask` → `off`, or back from `off` to `ask`) |
| `catalog` | `title`, `about`, `icon`, `group`, `site`, `via`, `sign_in`, `needs` as above, `added` |
| `automations` | `title`, `about` (what it does), `icon`, `who` (made it), `status` (`on running paused waiting refused failing`), `why`, `when` (`0 8 * * 1-5`, `every 5m` or `hook`), `words` (`Weekdays at 08:00`), `next`, `last` (words), `next_ms`: its times in the next 24 hours, at most 48, `may`: `[{ service, icon, does, writes, mode }]`, `code` (the program), `page`, `page_title`, `terms` (number of what is asked to be allowed), `was` (what changed since it was allowed, words). May put: `paused: true`; may remove |
| `runs` | `automation`, `at_ms`, `when`, `took`, `status` (`running done failed asking`), `why`, `said` (its result, one line), `calls`: `[{ service, icon, does, detail, writes, status, took }]`. The last 20 of each |
| `asks` | Questions open now: `title`, `detail`, `service`, `icon`, `from` (chat or automation), `when`, `always` (it may be allowed for good) |
| `flows` | What may pass from one service to another: `from`, `from_title`, `to`, `to_title`, `mode` (`auto ask off`), `since`, `uses`. Pairs that are not here ask. May put: a stricter `mode`; may remove |
| `rules` | What always asks: `title`, `about`, `icon`, `fixed` (nobody can turn it off), `on`. May put: `on: true` |
| `settings/safety` | `pages`, `screens`, `styles`: `live` or `draft`, for changes agents make. May put: `draft` |
| `drafts` | Changes that wait: `id` (`pages/board`), `title`, `who`, `when`, `about`. May remove |
| `grants` | What was allowed, newest first: `words`, `service`, `icon`, `from`, `device`, `when`, `at_ms`, `for` (`once always`), `on`. May put: `on: false` |
| `styles` | `title`, `about`, `dark`, `style` (whole: what it leaves out filled in from `styles/night.jsx`), `parts` (names of parts it replaces), `own` (made here). May add, may remove its own |
| `settings/look` | `style` (its id), `over`: a part of a style laid over it, for every page and device. May put |
| `devices` | `name`, `sort` (`phone tablet laptop desktop browser`), `app` (`Android app 0.6`), `this`, `here` (connected now), `seen`, `paired` (words). May put: `name` |
| `changes` | `title`, `of` (kind in words), `who`, `sort` (`you agent automation`), `did` (`changed added deleted`), `when`, `day` (`Today`), `at_ms`, `clear` (can be undone alone), `undone`. Newest 200 |
| `modules` | Pages, screens and styles with a history: `id` (`screens/home`), `title`, `sort` (`page screen style`), `ships` (came with Vampi), `differs` (from how it came), `gone`, `count`, `when` |
| `versions` | `of` (`screens/home`), `n`, `who`, `when`, `about` (what was asked), `more`, `less` (lines), `now`. Newest 30 of each |
| `copies` | `when`, `at_ms`, `bytes`, `path`, `auto`, `why` (it failed) |
| `settings/copies` | `every` (`day week never`), `keep`. May put |
| `app.do({ agent, task })` | `look`, `models` (read them again), `cancel`. `agent` blank looks for all |
| `app.do({ connection, task })` | `check`, `cancel` |
| `app.do({ undo: ID })` | Takes back one change of `changes`; the undo is a change too |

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
| `{ ask, answer: 'once' }`, `'always'`, `'no'` | Allow once, Always allow, Don't allow | |
| `{ flow: { from, to }, mode: 'auto' }` | Let data from Gmail go to Linear | |
| `{ rule, on: false }` | Stop asking before messages | |
| `{ live: 'pages' }` (`screens styles`) | Let changes to pages go live | |
| `{ publish: 'pages/board' }` | Put it live | |
| `{ pair: true }` | Pair a device | |
| `{ show: 'pairing' }` | | The QR code, the address and the code, in the box it is given |
| `{ device, task: 'remove' }` | Remove Pixel 9 | |
| `{ restore: 'screens/home', version }` (`version: 0` is how it came) | Put Home back to version 12 | |
| `{ copy: true }`, `{ restore: 'copies/ID' }` | Make a copy, Put everything back to Tuesday 03:00 | |
| `{ update: 'vampi' }` | Update to 0.7 | |

Two sizes of screen matter: from 860 points there is a rail beside the section; below, the list and the section are a page each.
Each file also exports `states`: `{ 'a name': { records, params, press } }`, laid over `samples`, which the lab draws as further pictures.
