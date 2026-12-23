// A wall of tiles: they turn over in a wave from the one that was pressed.
import { box } from '../arrive.js'
export default { ms: 700, go({ w, h, x, y }) {
  const d = w < 700 ? w / 4 : w / 10, n = Math.ceil(w / d), m = Math.ceil(h / d), far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)), cells = []
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = Math.hypot((i + .5) * d - x, (j + .5) * d - y) / far * .58; cells.push({ from: box((i + .5) * d, j * d, 0, d), to: box(i * d - .4, j * d - .4, d + .8, d + .8), a, b: a + .4 }) }
  return { cells }
} }
