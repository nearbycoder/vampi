// A flower opens under the hand: ring after ring of petals goes over the page, and in the middle is the new one.
import { add, play } from '../arrive.js'
export default { ms: 780, veil: true, go({ w, h, x, y, veil, ms }) {
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.26, n = 108, by = t => 1 - (1 - t) ** 1.45
  const ring = (r, m, turn) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = r * (.8 + .2 * Math.abs(Math.sin((a + turn) * m / 2)) ** .55); return [Math.cos(a) * k, Math.sin(a) * k] })
  const hole = ring(100, 9, 0), path = l => `M${l.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z`, R = far * 1.7
  const e = add(veil, `left:${x - R}px;top:${y - R}px;width:${R * 2}px;height:${R * 2}px`, `<svg viewBox="-170 -170 340 340" width="100%" height="100%" style="display:block"><g fill-rule="evenodd" stroke="#5a1f1d" stroke-width=".5">${[[164, 11, .4, '#7a2f2c'], [146, 10, .1, '#b9534a'], [129, 9, .35, '#e58c78'], [114, 9, .05, '#f8c9b4']].map(([r, m, t, c]) => `<path d="${path(ring(r, m, t))}${path(hole)}" fill="${c}"/>`).join('')}</g></svg>`), steps = Math.ceil(ms / 40)
  play(e, Array.from({ length: steps + 1 }, (_, k) => ({ transform: `scale(${Math.max(.001, by(k / steps)).toFixed(4)})` })), { duration: ms })
  return { cells: [{ from: hole.map(() => [x, y]), to: hole.map(([p, q]) => [x + p * far / 100, y + q * far / 100]), by }], travel: [.05, .75] }
} }
