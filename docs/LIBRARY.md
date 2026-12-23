# The library of mini apps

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
