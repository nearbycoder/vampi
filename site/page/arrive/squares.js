// Large squares, in no order that can be seen, the nearest first.
import { box, noise } from '../arrive.js'
export default { ms: 560, go({ w, h, x, y }) {
  const d = w < 700 ? w / 6 : w / 16, n = Math.ceil(w / d), m = Math.ceil(h / d), far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)), cells = []
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = Math.min(.93, Math.hypot((i + .5) * d - x, (j + .5) * d - y) / far * .5 + noise(i * 7 + j * 31) * .42); cells.push({ from: box(i * d, j * d, 0, 0), to: box(i * d, j * d, d + .5, d + .5), a, b: a + .02, by: t => Math.round(t) }) }
  return { cells }
} }
