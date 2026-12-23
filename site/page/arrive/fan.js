// A fan: its blades open from the foot of the page to both sides, a line of brass on each.
import { add, ease, play } from '../arrive.js'
export default { ms: 780, veil: true, go({ w, h, look, veil, ms }) {
  const n = 14, r = Math.hypot(w / 2, h) * 1.12, ox = w / 2, oy = h * 1.04, at = k => [ox + r * Math.sin(k), oy - r * Math.cos(k)], half = Math.PI / 2 + .06
  return { cells: Array.from({ length: n }, (_, i) => {
    const s = i % 2 ? 1 : -1, k = Math.floor(i / 2), a0 = s * k / (n / 2) * half, a1 = s * (k + 1) / (n / 2) * half, a = k / (n / 2) * .5, b = a + .4, o = [ox, oy]
    const e = add(veil, `left:${ox}px;top:${oy - r}px;width:1.5px;height:${r}px;background:linear-gradient(${look.accent},${look.accent} 60%,transparent);transform-origin:0 100%`)
    play(e, [{ transform: `rotate(${a0}rad)`, opacity: 1 }, { transform: `rotate(${a1}rad)`, opacity: 1, offset: .7 }, { transform: `rotate(${a1}rad)`, opacity: 0 }], { duration: (b - a) * ms * 1.4, delay: a * ms, easing: 'cubic-bezier(.33,1,.68,1)' })
    const p = [o, at(a0), at(a0)], q = [o, at(a0 - s * .02), at(a1 + s * .004)]
    return s > 0 ? { from: p, to: q, a, b, by: ease } : { from: [o, p[2], p[1]], to: [o, q[2], q[1]], a, b, by: ease }
  }) }
} }
