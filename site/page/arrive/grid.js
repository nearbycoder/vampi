// One exact wipe along the columns of the grid, each a beat behind the last, up and down in turn.
import { BOTH } from '../arrive.js'
export default { in: 300, out: 340, go({ w, h, x, small, piece }) {
  const n = small ? 4 : 12, d = w / n, up = x > w / 2
  for (let i = 0; i < n; i++) { const k = (up ? n - 1 - i : i) / n * .5, s = i % 2 ? 101 : -101
    piece({ at: [i * d - .5, 0, d + 1, h], css: `background:${i % 6 === 2 ? 'var(--accent)' : i % 3 ? 'var(--ground)' : 'var(--text)'}`, from: `translateY(${s}%)`, to: `translateY(${-s}%)`, a: k, b: k + .5, c: k, d: k + .5, by: BOTH, off: BOTH }) }
} }
