// Ink runs from the hand into the paper, with fingers ahead of its edge.
import { ease, noise } from '../arrive.js'
export default { ms: 740, go({ w, h, x, y }) {
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.35, n = 72, dir = i => [Math.cos(i / n * Math.PI * 2), Math.sin(i / n * Math.PI * 2)]
  const blob = (cx, cy, r, a, b, s) => { const v = Array.from({ length: n }, (_, i) => .76 + .1 * Math.sin(i / n * 44 + s) + .06 * Math.sin(i / n * 82 + s * 3) + .14 * noise(i + s) ** 3); return { from: v.map(() => [cx, cy]), to: v.map((k, i) => [cx + dir(i)[0] * r * k, cy + dir(i)[1] * r * k]), a, b, by: ease } }
  const drops = Array.from({ length: 6 }, (_, i) => { const a = noise(i + 3) * 6.28, d = far * (.12 + .4 * noise(i + 9)); return blob(x + Math.cos(a) * d, y + Math.sin(a) * d, far * (.05 + .1 * noise(i + 5)), .1 + d / far * .5, .55 + d / far * .4, i) })
  const main = blob(x, y, far * 1.5, 0, 1, 1)
  return { cells: [main, ...drops], over: [main], travel: [.1, .8] }
} }
