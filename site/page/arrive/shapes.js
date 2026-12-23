// A circle, a square and a triangle go across; behind them is the new page.
import { add, box, play } from '../arrive.js'
export default { ms: 800, veil: true, go({ w, h, look, veil, ms }) {
  const s = Math.max(h * .62, w * .3), move = 'cubic-bezier(.55,.05,.3,1)', third = h / 3, bz = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2
  const all = [['border-radius:50%;background:#d42a17', 0, 0], ['background:#1c4a9c', 1, .1], ['clip-path:polygon(50% 0,100% 100%,0 100%);background:#f0b40f', 2, .2]]
  return { cells: all.map(([css, i, a]) => {
    const e = add(veil, `left:0;top:${i * third + third / 2 - s / 2}px;width:${s}px;height:${s}px;${css}`)
    play(e, [{ transform: `translateX(${-s}px) rotate(${i === 1 ? -90 : i ? -40 : 0}deg)` }, { transform: `translateX(${w}px) rotate(0)` }], { duration: ms * .8, delay: a * ms, easing: 'ease-in-out' })
    return { from: box(-s / 2, i * third - 1, 0, third + 2), to: box(-s / 2, i * third - 1, w + s, third + 2), a, b: a + .8, by: bz }
  }) }
} }
