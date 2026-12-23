// The beam of a scope goes round once and draws the page behind it.
import { add, play, smooth } from '../arrive.js'
export default { ms: 800, step: 20, veil: true, go({ w, h, veil, ms }) {
  const cx = w < 700 ? w / 2 : w * .8, cy = h * .36, r = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 40, n = 28, o = [cx, cy], at = a => [cx + r * 1.03 * Math.sin(a), cy - r * 1.03 * Math.cos(a)]
  const e = add(veil, `left:${cx - r}px;top:${cy - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:conic-gradient(transparent 0 72%,#4dff9708 72%,#4dff97aa 99.5%,#eafff2 99.7%)`)
  play(e, Array.from({ length: 21 }, (_, k) => ({ transform: `rotate(${(smooth(k / 20) * 360).toFixed(2)}deg)` })), { duration: ms }); play(e, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .82 }, { opacity: 0 }], { duration: ms })
  const when = q => q < .5 ? Math.sqrt(q / 2) : 1 - Math.sqrt((1 - q) / 2)
  return { cells: Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; return { from: [o, at(a), at(a)], to: [o, at(a - .012), at(b + .004)], a: when(i / n), b: when((i + 1) / n), by: t => t } }) }
} }
