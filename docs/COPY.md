# Copying pages and styles

A page or a style is text, so people pass it on by copying. "Copy page" and "Copy style" in Vampi and the buttons of the website put this on the
clipboard, and pasting it anywhere in Vampi offers to add it.

```
// vampi 1 · Metronome, in Terminal
// Paste this into Vampi to add it.
//@ page metronome
export const page = { … }
…
//@ style terminal
export const style = { … }
…
//@ end 9f31c2d47be0a855
```

`lab/ref/copy.mjs` writes and reads it, in a browser and in Node. Vampi's own reader and writer is `packages/client/core/copied.blood`. Both must agree with this page.

- **The first line** says the version of this format, `1`, and what it is, for people. A larger number means that a newer Vampi wrote it. Other lines before the first `//@` are for people too.
- **`//@ page ID`, `//@ style ID`, `//@ part ID`** begin a module: `pages/ID`, `styles/ID`, `parts/ID`. All lines up to the next `//@` are its source, each with its line end. An id is 1 to 60 small letters,
  digits and dashes. At most 40 modules, each at most 200,000 bytes, and 900,000 bytes in all.
- **`//@ end SUM`** closes. The sum is the first 16 hex digits of the SHA-256 of all bytes from the first `//@` line up to the line before `end`, with the line end of that one, all line ends being LF. So
  a text that was cut or changed on its way is noticed. What comes after it is ignored.
- Line ends may be CRLF or LF, and blank lines may stand around it.
- The source of a module ends with exactly one line end. A line of a source that begins like one of the `//@` lines above gets a space in front.
- Copying what was pasted gives the same text again, as long as the ids stay.

**A bare source** is taken too: a text with a line that begins `export const page = {` or `export const style = {`. Its id is made from its title, `Crème brûlée` is `creme-brulee`.

What is copied is source and nothing else. Records, what a page keeps, and what a person set stay where they are. `samples` are part of the source. The parts a page imports (`parts/…`) go along,
however deep. The built-in modules it imports (`kit/…`, `screens/…`) do not: every Vampi has them.

| Trouble | `why` in `copy.mjs` |
|---|---|
| There is no `//@ end` with a sum: only a part of it was copied | `cut` |
| The sum is another one: something changed it on its way | `damaged` |
| The version is larger than the reader knows | `newer` |
| More bytes than allowed | `large` |
| An id that cannot be one, or twice the same | `names` |
