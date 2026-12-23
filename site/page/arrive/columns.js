// Printed from the fold: columns come down one by one behind the edge of the plate, the picture last.
import { add, box, play } from '../arrive.js'
export default { ms: 740, veil: true, go({ w, h, look, veil, ms }) {
  const n = w < 700 ? 3 : 6, d = w / n
  return { cells: Array.from({ length: n }, (_, i) => {
    const a = i / n * .5, b = a + .5, bar = add(veil, `left:${i * d}px;top:0;width:${d + 1}px;height:3px;background:${look.text}`)
    play(bar, [{ transform: 'translateY(-4px)' }, { transform: `translateY(${h}px)` }], { duration: (b - a) * ms, delay: a * ms, easing: 'cubic-bezier(.5,0,.3,1)' })
    return { from: box(i * d, -2, d + .6, 0), to: box(i * d, -2, d + .6, h + 4), a, b, by: bez }
  }) }
} }
// cubic-bezier(.5,0,.3,1), so that the plate and its print go together.
const bez = t => { let a = 0, b = 1, s = t; for (let i = 0; i < 14; i++) { s = (a + b) / 2; const x = 3 * (1 - s) ** 2 * s * .5 + 3 * (1 - s) * s * s * .3 + s ** 3; if (x < t) a = s; else b = s } return 3 * (1 - s) * s * s + s ** 3 }
