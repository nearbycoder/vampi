// A window is put together from its middle, pane by pane in its lead, and then light takes the colour out of the glass.
import { noise } from '../arrive.js'
export default { in: 420, out: 440, go({ w, h, small, piece }) {
  const cx = w / 2, cy = h * .4, far = Math.hypot(w / 2, h - cy) * 1.04, C = ['#f0a948', '#9c1c26', '#2151a5', '#1f7a4a', '#6a3594', '#c8641c', '#2b7a83', '#d9a534'], rings = [[0, .3, 6], [.3, .62, small ? 9 : 11], [.62, 1, small ? 11 : 16]]
  // The lead between the panes comes with the first of them.
  piece({ at: [0, 0, w, h], css: 'background:#120e0b', from: [{ opacity: 0 }, { opacity: 1 }], to: [{ opacity: 1 }, { opacity: 0 }], a: .35, b: .8, c: 0, d: .4, by: 'linear' })
  rings.forEach(([p, q, m], k) => { for (let i = 0; i < m; i++) {
    const s = 6.2832 / m, g = i * s + k * .3, at = (r, a) => [cx + Math.cos(a) * r * far, cy + Math.sin(a) * r * far], grow = 1 / Math.cos(s / 2), P = [at(p, g), at(p, g + s), at(q * grow, g + s), at(q * grow, g)], [X, Y] = [0, 1].map(d => P.map(v => v[d]))
    if (Math.max(...X) < 0 || Math.min(...X) > w || Math.max(...Y) < 0 || Math.min(...Y) > h) continue
    const L = Math.max(-40, Math.min(...X)), T = Math.max(-40, Math.min(...Y)), W = Math.min(w + 40, Math.max(...X)) - L, H = Math.min(h + 40, Math.max(...Y)) - T, a = p * .45 + noise(i + k * 31) * .15, mid = at((p + q) / 2, g + s / 2)
    piece({ at: [L, T, W, H], html: `<svg width="${W}" height="${H}" style="display:block"><path d="M${P.map(v => `${(v[0] - L).toFixed(1)} ${(v[1] - T).toFixed(1)}`).join('L')}Z" fill="${C[Math.floor(noise(i * 3 + k * 17) * 8)]}" stroke="#120e0b" stroke-width="7"/></svg>`, css: `transform-origin:${(mid[0] - L).toFixed(0)}px ${(mid[1] - T).toFixed(0)}px`,
      from: [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], to: [{ opacity: 1 }, { opacity: 0 }], a, b: a + .4, c: a, d: a + .4, off: 'ease-in' })
  } })
} }
