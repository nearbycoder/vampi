// A folding screen: its panels open one after another away from the hand, each with a line of light at its edge.
import { add, box, ease, play } from '../arrive.js'
export default { ms: 720, veil: true, go({ w, h, x, look, veil, ms }) {
  const n = w < 700 ? 4 : 8, d = w / n, mid = Math.min(n - 1, Math.floor(x / d)), far = Math.max(mid, n - 1 - mid) || 1
  return { cells: Array.from({ length: n }, (_, i) => {
    const a = Math.abs(i - mid) / far * .46, b = a + .5, left = i * d, right = i >= mid, edge = add(veil, `left:0;top:0;width:2px;height:100%;background:${look.tint};box-shadow:0 0 22px 3px ${look.tint}`)
    play(edge, [{ transform: `translateX(${right ? left : left + d}px)`, opacity: 0 }, { opacity: .9, offset: .15 }, { opacity: .7, offset: .7 }, { transform: `translateX(${right ? left + d : left}px)`, opacity: 0 }], { duration: (b - a) * ms, delay: a * ms, easing: 'cubic-bezier(.33,1,.68,1)' })
    return { from: box(right ? left : left + d, 0, 0, h), to: box(left - .5, 0, d + 1, h), a, b, by: ease }
  }) }
} }
