// Rings about the hand, all at once: each widens until it meets the next.
import { smooth } from '../arrive.js'
export default { ms: 720, go({ w, h, x, y }) {
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.03, m = w < 700 ? 8 : 9, n = 28, d = far / m, round = r => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r])
  return { travel: [.06, .8], cells: Array.from({ length: m }, (_, i) => { const inner = round(i * d), a = i / m * .3; return { from: [...inner, ...round(i * d).reverse()], to: [...inner, ...round((i + 1) * d + .8).reverse()], a, b: a + .7, by: smooth } }) }
} }
