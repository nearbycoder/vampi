// Ink runs from the hand into the paper, drops ahead of its edge, and dries away.
import { noise } from '../arrive.js'
export default { in: 380, out: 420, go({ w, h, x, y, small, piece }) {
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)), skin = i => { const v = k => (42 + noise(i * 7 + k) * 22).toFixed(0), [a, b, c, d] = [0, 1, 2, 3].map(v); return `border-radius:${a}% ${100 - a}% ${b}% ${100 - b}%/${c}% ${d}% ${100 - d}% ${100 - c}%` }
  const drop = (cx, cy, r, i, a, b) => piece({ at: [cx - r, cy - r, r * 2, r * 2], css: `background:var(--ink1);${skin(i)}`, soft: i ? 1 : 5, from: [{ transform: `rotate(${i * 40}deg) scale(0)` }, { transform: `rotate(${i * 40 + 25}deg)` }], to: [{ transform: `rotate(${i * 40 + 25}deg)`, opacity: 1 }, { transform: `rotate(${i * 40 + 40}deg) scale(${i ? .3 : 1.08})`, opacity: 0 }], a, b, c: i ? 0 : .15, d: i ? .6 : 1, by: 'cubic-bezier(.2,.6,.3,1)', off: 'ease-in-out' })
  drop(x, y, far * 1.42, 0, .08, 1)
  for (let i = 1; i < (small ? 6 : 9); i++) { const a = noise(i + 3) * 6.28, d = far * (.14 + .55 * noise(i + 9)); drop(x + Math.cos(a) * d, y + Math.sin(a) * d, far * (.05 + .13 * noise(i + 5)), i, d / far * .35, .4 + d / far * .5) }
} }
