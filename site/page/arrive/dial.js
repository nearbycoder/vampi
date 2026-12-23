// A hand goes round once.
import { add, play, smooth } from '../arrive.js'
export default { ms: 760, step: 20, veil: true, go({ w, h, look, veil, ms }) {
  const r = Math.hypot(w, h) / 2 + 60, n = 24, cx = w / 2, cy = h / 2, at = a => [cx + r * 1.03 * Math.sin(a), cy - r * 1.03 * Math.cos(a)], o = [cx, cy]
  const e = add(veil, `left:${cx - 1.5}px;top:${cy - r}px;width:3px;height:${r}px;background:${look.accent};transform-origin:50% 100%`); play(e, Array.from({ length: 13 }, (_, k) => ({ transform: `rotate(${smooth(k / 12) * 360}deg)`, opacity: k === 12 ? 0 : 1 })), { duration: ms })
  // Each blade is swept in its part of the turn.
  const when = q => q < .5 ? Math.sqrt(q / 2) : 1 - Math.sqrt((1 - q) / 2)
  return { cells: Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; return { from: [o, at(a), at(a)], to: [o, at(a - .012), at(b + .004)], a: when(i / n), b: when((i + 1) / n), by: t => t } }) }
} }
