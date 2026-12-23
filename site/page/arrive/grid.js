// One exact wipe along the columns of the grid, each a beat behind the last.
import { box, hard } from '../arrive.js'
export default { ms: 600, go({ w, h, x }) {
  const n = w < 700 ? 4 : 12, d = w / n, up = x > w / 2
  return { cells: Array.from({ length: n }, (_, i) => { const a = (up ? n - 1 - i : i) / n * .5, odd = i % 2; return { from: box(i * d, odd ? h : 0, d + .6, 0), to: box(i * d, 0, d + .6, h), a, b: a + .5, by: hard } }) }
} }
