// Printed in passes: three inks go over in close order, each a little out of register, and leave the same way.
import { BOTH } from '../arrive.js'
export default { in: 360, out: 420, go({ w, h, x, piece }) {
  const s = x < w / 2 ? 1 : -1, lean = h * .18, wide = w + lean + 60, skew = ` skewX(${-s * 10}deg)`
  ;['var(--ink3)', 'var(--ink2)', 'var(--ink1)', 'var(--ground)'].forEach((c, i) => {
    piece({ at: [-lean / 2 - 30, -2, wide, h + 4], css: `background:${c}`, from: [{ transform: `translateX(${-s * 101}%)${skew}` }, { transform: skew.trim() }], to: [{ transform: skew.trim() }, { transform: `translateX(${s * 101}%)${skew}` }],
      a: i * .13, b: .61 + i * .13, c: (3 - i) * .13, d: .61 + (3 - i) * .13, by: 'cubic-bezier(.45,0,.25,1)', off: BOTH })
  })
} }
