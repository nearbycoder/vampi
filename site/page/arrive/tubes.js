// Tubes light up across the page, and the new one opens from the light of each.
import { add, box, play, smooth } from '../arrive.js'
export default { ms: 760, veil: true, go({ w, h, x, veil, ms }) {
  const n = w < 700 ? 6 : 5, d = h / n, C = ['#ff5fb4', '#59d3ff', '#7dffbf', '#ffd66b', '#b48cff', '#ff5fb4']
  return { travel: [.2, .85], cells: Array.from({ length: n }, (_, i) => {
    const c = (i + .5) * d, a = i * .055
    for (const s of [-1, 1]) {
      const e = add(veil, `left:0;top:${c - 26}px;width:${w}px;height:52px;background:linear-gradient(transparent,${C[i]}22 24%,${C[i]}88 44%,#fff 48%,#fff 52%,${C[i]}88 56%,${C[i]}22 76%,transparent);transform-origin:${x}px 50%`)
      play(e, [{ transform: 'scaleX(0)', easing: 'cubic-bezier(.3,.6,.2,1)' }, { transform: 'scaleX(1)', offset: .42 }, ...Array.from({ length: 8 }, (_, k) => ({ transform: `translateY(${(s * d / 2 * smooth((k + 1) / 8)).toFixed(1)}px)`, offset: .42 + .58 * (k + 1) / 8 }))], { duration: ms * .72, delay: a * ms })
      play(e, [{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: ms * .78, delay: a * ms })
    }
    return { from: box(0, c, w, 0), to: box(0, c - d / 2 - .5, w, d + 1), a: a + .72 * .42, b: a + .72, by: smooth }
  }) }
} }
