// Written: a cursor runs along line after line, and what it has passed is there.
import { add, box, play } from '../arrive.js'
export default { ms: 700, veil: true, go({ w, h, look, veil, ms }) {
  const n = w < 700 ? 12 : 16, d = h / n, each = .3, step = (1 - each) / (n - 1), same = t => t
  return { cells: Array.from({ length: n }, (_, i) => {
    const a = i * step, c = add(veil, `left:0;top:${i * d}px;width:${Math.round(d * .55)}px;height:${d + 1}px;background:${look.accent}`)
    play(c, [{ transform: 'translateX(-60px)' }, { transform: `translateX(${w}px)` }], { duration: each * ms, delay: a * ms, easing: `steps(${Math.round(w / 40)})` })
    return { from: box(0, i * d, 0, d + .6), to: box(0, i * d, w, d + .6), a, b: a + each, by: same }
  }) }
} }
