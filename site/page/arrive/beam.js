// The beam of a scope goes round once and lays the dark behind it; once more, and the new page is there.
import { sweep } from './sweep.js'
export default { in: 420, out: 420, go(c) {
  const x = c.small ? c.w / 2 : c.w * .8, y = c.h * .36, r = 'color-mix(in srgb,#4dff97 26%,transparent)'
  sweep(c, { x, y, fill: 'var(--ground)', wide: 180, hand: 'background:linear-gradient(90deg,transparent,#4dff9755 49%,#eafff2 49.4% 50.6%,transparent 50.6%);clip-path:polygon(0 0,51% 0,51% 100%,50% 100%)' })
  for (const k of [.2, .42, .7]) { const s = Math.max(c.w, c.h) * k; c.piece({ at: [x - s, y - s, s * 2, s * 2], css: `border:.6px solid ${r};border-radius:50%`, soft: 2.5, from: [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], to: [{ opacity: 1 }, { opacity: 0 }], a: k * .6, b: k * .6 + .5, c: 0, d: .6 }) }
} }
