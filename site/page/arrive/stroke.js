// Written with a wide brush: stroke under stroke over the page, and the brush takes them with it as it is lifted.
import { noise } from '../arrive.js'
export default { in: 420, out: 440, go({ w, h, small, piece }) {
  const n = small ? 6 : 5, d = h / n, tail = Math.min(260, w * .4)
  for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1, k = i / n * .5, W = w + tail * 2, H = d * 1.24
    // The hairs of the brush run out at both ends.
    const hairs = Array.from({ length: 15 }, (_, q) => { const t = q / 15 * H, e = tail * (.15 + .8 * noise(q + i * 19)), g = tail * (.15 + .8 * noise(q * 3 + i * 7)); return `<path d="M${e.toFixed(0)} ${(t + H / 30).toFixed(1)}H${(W - g).toFixed(0)}"/>` }).join('')
    piece({ at: [-tail, i * d - d * .12, W, H], html: `<svg width="${W}" height="${H}" style="display:block"><path d="M${tail} 0H${W - tail}V${H}H${tail}Z" fill="#191713"/><g stroke="#191713" stroke-width="${(H / 15 * 1.05).toFixed(1)}" stroke-linecap="round">${hairs}</g></svg>`, from: `translateX(${-s * 101}%)`, to: `translateX(${s * 101}%)`, a: k, b: k + .5, c: k, d: k + .5, by: 'cubic-bezier(.3,.3,.2,1)', off: 'cubic-bezier(.6,0,.6,1)' }) }
} }
