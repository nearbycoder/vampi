// Lines of height spread from the hand, uneven as a coast.
import { add, ease, noise, play } from '../arrive.js'
export default { ms: 760, veil: true, go({ w, h, x, y, look, veil, ms }) {
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.25, n = 40, ring = s => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return 1 + .13 * Math.sin(a * 3 + s) + .07 * Math.sin(a * 5 + s * 2.3) + .03 * Math.sin(a * 9 + s) }), at = (r, k) => r.map((v, i) => [x + Math.cos(i / n * Math.PI * 2) * v * k, y + Math.sin(i / n * Math.PI * 2) * v * k]), one = ring(1)
  add(veil, 'inset:0;overflow:visible', `<svg width="${w}" height="${h}" style="overflow:visible" fill="none" stroke="${look.tint}" stroke-width="1.5">${[.06, .11, .17, .24].map((g, i) => `<path vector-effect="non-scaling-stroke" style="transform-origin:${x}px ${y}px" ${i % 2 ? '' : 'stroke-dasharray="7 5"'} d="M${at(ring(1 + i * .16), far).map(p => p.map(v => v.toFixed(0)).join(' ')).join('L')}Z"/>`).join('')}</svg>`).querySelectorAll('path').forEach((p, i) => play(p, [{ transform: 'scale(0)', opacity: 1 }, { opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 0 }], { duration: ms, delay: i * 38, easing: 'cubic-bezier(.33,1,.68,1)' }))
  return { cells: [{ from: at(one, 0), to: at(one, far), by: ease }], travel: [.1, .8] }
} }
