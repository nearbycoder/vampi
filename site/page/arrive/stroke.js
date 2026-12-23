// One brush, back and forth over the sheet: the ink is wet for a moment, and where it dries is the page.
import { add, noise, play, smooth } from '../arrive.js'
export default { ms: 800, veil: true, go({ w, h, veil, ms }) {
  const n = 3, d = h / n, k = 22, wet = Math.max(170, w * .22), run = w + wet * 2.1, each = .46, gap = (1 - each) / (n - 1), steps = Math.ceil(ms / 40)
  return { travel: [.12, .8], cells: Array.from({ length: n }, (_, i) => {
    const s = i % 2 ? -1 : 1, X = v => s > 0 ? v : w - v, top = i * d - (i ? 9 : 20), high = d + (i ? 18 : 29) + (i === n - 1 ? 12 : 0), a = i * gap
    // Hairs of the brush: some are ahead of the others, and some leave the paper late.
    const hair = (q, r) => Array.from({ length: k + 1 }, (_, j) => [noise(j * 3 + i * 50 + q) * r, top + j / k * high]), tail = hair(0, wet * .5), head = hair(9, wet * .34)
    const ink = [...tail.map(([v, y]) => [v, y - top]), ...head.map(([v, y]) => [wet * 1.1 + v, y - top]).reverse()].map(([v, y]) => `${(s > 0 ? v : wet * 1.5 - v).toFixed(1)}px ${y.toFixed(1)}px`)
    const e = add(veil, `left:0;top:${top}px;width:${wet * 1.5}px;height:${high}px;background:linear-gradient(${s * 90}deg,#1b1a18d0,#1b1a18 40%);clip-path:polygon(${ink.join()})`), from = -wet * 1.55
    play(e, Array.from({ length: steps + 1 }, (_, j) => { const v = from + run * smooth(j / steps) * 1.02; return { transform: `translateX(${(s > 0 ? v : w - v - wet * 1.5).toFixed(1)}px)` } }), { duration: each * ms, delay: a * ms })
    const edge = v => [[X(-900), top], ...tail.map(([t, y]) => [X(v + t + 6), y]), [X(-900), top + high]]
    return { from: edge(from), to: edge(from + run * 1.02), a, b: a + each, by: smooth }
  }) }
} }
