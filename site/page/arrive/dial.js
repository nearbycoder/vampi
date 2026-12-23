// A hand goes round once and the face is blank behind it; it goes round again and the page is there.
import { sweep } from './sweep.js'
export default { in: 400, out: 400, go(c) {
  const x = c.w / 2, y = c.h / 2, s = Math.min(c.w, c.h) * .46
  sweep(c, { x, y, fill: 'var(--ground)', wide: 4, hand: 'background:var(--accent)' })
  // The marks of the hours, all on one piece.
  c.piece({ at: [x - s, y - s, s * 2, s * 2], html: `<svg viewBox="-100 -100 200 200" width="100%" height="100%" stroke="var(--text)" stroke-width="1.6">${Array.from({ length: 12 }, (_, i) => `<path d="M0-98V-${i % 3 ? 90 : 82}" transform="rotate(${i * 30})"/>`).join('')}</svg>`, from: [{ transform: 'rotate(-30deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], to: [{ transform: 'none', opacity: 1 }, { transform: 'rotate(30deg)', opacity: 0 }], a: .3, d: .7 })
} }
