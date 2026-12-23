// Colours and controls, which are records of their own: settings/theme and settings/look. They are
// not counted as different layouts.
const theme = s => Object.fromEntries('bg surface raised line text muted accent accent_text good warn bad'.split(' ').map((k, i) => [k, '#' + s.split(' ')[i]]))
export const THEMES = {
  vampi: theme('0c0b0b 131211 1a1817 2a2726 eeebe9 9b9490 c61b36 ffffff 7fb394 d6a65a ee7f76'),
  paper: theme('ffffff f6f6f4 ebebe8 deded9 1c1c1a 6d6d68 1f5fd6 ffffff 2c7a4b a86a00 c0362c'),
  linen: theme('faf6ef f2ebdf e8dfcf dccfba 2b2418 7a6d58 9a4a1c ffffff 4d7338 a06a10 b03a2c'),
  ink: theme('0e1116 151a21 1f2630 2b3441 e6ebf2 8e9aab 4c8dff 081019 5bbf8a e0b050 f07a74'),
  moss: theme('0f1411 161d18 202a23 2d3a31 e7efe8 93a498 5fbf7f 08130b 7fd09a dcb35c ee8577'),
  plum: theme('fbf9fd f3eef8 e7dff0 d8cce6 251a33 73657f 6b3fb5 ffffff 2f7d5a 9c6a12 bb3350'),
  sea: theme('f4f9f9 e8f1f1 d9e7e7 c5d9d9 10292b 58757a 0b7a85 ffffff 2e7d4f a56c0a bf3f35'),
  amber: theme('141210 1d1a16 29241e 3a332a f3ece1 a89c8a f0a63a 1c1204 8cc08a f0c05a f08070'),
}
const base = { gap: 8, sizes: { xs: 11, sm: 13, md: 14, lg: 16, xl: 20, title: 28 } }
const look = (corner, high, pad, more = {}) => ({
  ...base, control: high, touch: 44, radius: { control: corner, card: corner },
  button: { size: 13, primary: { bg: 'accent', color: 'accent_text', weight: 'medium', pad }, plain: { bg: 'raised', color: 'text', border: 'line', weight: 'medium', pad }, quiet: { color: 'muted', weight: 'medium', pad }, danger: { color: 'bad', weight: 'medium', pad } },
  input: { height: high + 4, bg: 'surface', color: 'text', border: 'line', pad: 12 }, card: { bg: 'surface', border: 'line', pad: 14, pad_y: 12 }, phone: { sizes: { md: 16 }, button: { size: 15 } }, ...more,
})
export const LOOKS = { usual: look(8, 32, 14), sharp: look(2, 30, 12), round: look(18, 36, 18), airy: look(10, 38, 18, { sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34 } }) }
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 13) >>> 0 }
/// Pages of one topic in one frame look alike, so that what differs between them is the layout.
export const names = p => { const h = hash(`${p.topic}/${p.frame}`); return { theme: Object.keys(THEMES)[h % 8], look: Object.keys(LOOKS)[(h >>> 8) % 4] } }
export const dress = p => { const n = names(p); return { theme: THEMES[n.theme], look: LOOKS[n.look] } }
