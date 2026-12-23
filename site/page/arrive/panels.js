// A strip of panels: each jumps out of its middle with its black line round it, one after the other.
import { add, play } from '../arrive.js'
export default { ms: 760, veil: true, go({ w, h, veil, ms }) {
  const rows = w < 700 ? [[.56, .44], [.4, .6], [.62, .38], [.45, .55]] : [[.3, .42, .28], [.46, .24, .3], [.26, .34, .4]], H = h / rows.length, count = rows.flat().length, cells = [], by = t => 1 - (1 - t) ** 3
  let i = 0, y = 0
  for (const row of rows) { let x = 0; for (const q of row) {
    const W = q * w, a = i++ / count * .56, cx = x + W / 2, cy = y + H / 2, b = a + .34, l = x, t = y
    cells.push({ from: [[cx, cy], [cx, cy], [cx, cy], [cx, cy]], to: [[l - 1, t - 1], [l + W + 1, t - 1], [l + W + 1, t + H + 1], [l - 1, t + H + 1]], a, b, by })
    const e = add(veil, `left:${l - 3}px;top:${t - 3}px;width:${W + 6}px;height:${H + 6}px;border:7px solid #111`)
    play(e, Array.from({ length: 10 }, (_, k) => ({ transform: `scale(${by(k / 9).toFixed(4)})` })), { duration: ms * .34, delay: a * ms }); play(e, [{ opacity: 1 }, { opacity: 0 }], { duration: ms * .16, delay: ms * .84 })
    x += W
  } y += H }
  return { cells }
} }
