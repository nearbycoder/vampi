# The library of mini apps

They are on the website and not in the app: people look at them there, copy one and paste it into Vampi (docs/COPY.md).

`library/<topic>/<id>.jsx`: one file each, ids unique across all topics. They show what Vampi can be, so every one must be
something a person would keep, and no two may look or work alike.

- **Useful and real.** It does its job completely: add, change, remove, empty states, real logic (sums, streaks, timers, rules of a game).
  Sample records are believable. `useRecords('./…')` for its records. No lorem ipsum, no jokes, no mascots, no emoji.
- **Designed.** Decide first what this app is about, and give it its own composition: what is large, what is quiet, what is unusual.
  A recipe book, a synthesiser and a tax sheet should not share a layout. Not `Page` + `Stat` + `Table` every time: use `Draw`, `Grid`,
  type and space. At least four of five bring their own `style`, with their own colours and fonts; the others follow the person's.
  Half should be light. Avoid the usual: purple gradients, glass on everything, a row of four equal cards on top.
- **Premium.** Few colours, clear hierarchy, aligned edges, room to breathe. Text at least 11 points and easy to read.
- **Both sizes.** At 1200 × 800 and on a phone of 390 × 844. Compose for each (`screen.narrow`).
- **Small.** 60 to 160 lines, at most 9 kB.

Check with `node lab/ref/check.mjs library/<topic>`, then **look at the sheets** in `lab/out/` and fix what is weak. A page that passes
the check and looks dull is not done.

The check presses and measures; it cannot tell whether a page tells the truth. Four more, each a topic at a time and never two at once:

- `node lab/ref/check.mjs library/<topic> --deep` opens every dialog and menu and measures it. `--hard` types what people type (nothing, zero,
  less than zero, huge, very long) and gives the page no records and a thousand. No `NaN`, `Infinity`, `undefined` or crash may show.
- `node lab/ref/zones.mjs library/<topic>` draws each page at the same moment in four time zones, before and after midnight, over a leap day, a year's end
  and both clock changes. A clock must follow the person: `today()` and `new Date(now()).getHours()`. The UTC getters are right only for dates that were
  words (`new Date('2026-12-23')`). `--press` uses the page first. A page whose time belongs to a place or to nobody is named in the script, with the reason.
- `node lab/ref/truth.mjs [topic]` holds the sums and facts against a second calculation: one file a topic in `lab/ref/truth/`. When a page calculates
  or states something, add its check there. Never work it out with the page's own formula, and look up what you are not sure of.

Names in samples are invented: no real companies with made-up numbers, no living people. A page about health keeps a record; it gives no advice and makes no claims.
Where safety hangs on a number (lifting, welding, lye), the page says that it is a rule of thumb.

## How to work on a topic

1. `npm ci --prefix lab` once. Read docs/PAGES.md, kit/*.jsx, styles/night.jsx and library/start/ first.
2. List fifty different apps for the topic in your head, from the everyday to the unexpected; skip those that are only another list.
   Ids are specific (`sourdough-clock`, not `timer`), in small letters with dashes, and unique in the whole library.
3. Write them in groups of about ten. After each group: check, look at the sheets, fix, commit. Compare with your earlier groups, and change direction when they
   start to look alike: layout, density, light or dark, type, colour, how it is used (a drawing to drag, a grid to tap, one big number, a timeline, a map, a sheet of paper).
4. `useSaved` or records for what a person would want back tomorrow, `useState` for the rest.
5. There is no sound, camera, network or location. Choose apps that are whole without them.
6. When the lab or a kit part is wrong, work around it and name it in your last message; do not change files outside your topic.
   Name files and folders in full in every command that runs, changes or deletes something. No wildcards that reach outside this checkout and your own
   scratch folder: other people's work lies next to them.

# The styles

`styles/<id>.jsx`: one look for the whole interface each. `title` is one or two plain words, `about` one honest line. A small one is enough:
tokens, a drawing on Home, its own tiles for pages, and a few parts (`Sidebar`, `PageSheet`, `Button`, `Card`). It must be told from the
others on every screen, not only on Home: look at it in a chat and in Settings as well.

`styles/tags.json` has 3 to 5 tags for every style, so that people can search. Newer styles carry the same in `style.tags`. Only these words:

- light: `dark` `light` · temperature: `warm` `cold`
- how it speaks: `loud` `calm` `bold` `minimal` `dense` `elegant` `playful` `colourful`
- where it comes from: `vintage` `geometric` `print` `paper` `craft` `nature` `travel` `signs` `science` `computer` `music` `sport`

A new style gets a line there too. Check it with `node lab/ref/check.mjs screens/home screens/chat screens/settings --style <id>`, also with
`--text larger`, and with `node packages/stage_lab/check.mjs`, which reads it as the server does.
