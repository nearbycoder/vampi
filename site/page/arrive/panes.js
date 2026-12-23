// A window is put together from its middle: panes of colour, and the page shines through each of them.
import { add, noise, play } from '../arrive.js'
export default { ms: 780, veil: true, go({ w, h, veil, ms }) {
  const cx = w / 2, cy = h * .36, far = Math.hypot(w / 2, h - cy) * 1.02, C = ['#f0a948', '#9c1c26', '#2151a5', '#1f7a4a', '#6a3594', '#c8641c', '#2b7a83', '#d9a534'], rings = w < 700 ? [[0, .24, 5], [.24, .5, 8], [.5, .76, 11], [.76, 1, 14]] : [[0, .2, 6], [.2, .42, 11], [.42, .68, 16], [.68, 1, 22]], cells = []
  rings.forEach(([p, q, m], k) => { for (let i = 0; i < m; i++) {
    const at = (r, a) => [cx + Math.cos(a) * r * far, cy + Math.sin(a) * r * far], g = i / m * 6.2832 + k * .3, s = 6.2832 / m, grow = 1 / Math.cos(s / 4), P = [at(p * .997, g), at(p * .997 * grow, g + s / 2), at(p * .997, g + s), at(q * grow, g + s + .003), at(q * grow, g + s / 2), at(q * grow, g - .003)]
    if (P.every(v => v[0] < 0) || P.every(v => v[0] > w) || P.every(v => v[1] < 0) || P.every(v => v[1] > h)) continue
    const mid = at((p + q) / 2, g + s / 2), a = p * .5 + noise(i + k * 31) * .12, L = Math.min(...P.map(v => v[0])), T = Math.min(...P.map(v => v[1])), W = Math.max(...P.map(v => v[0])) - L, H = Math.max(...P.map(v => v[1])) - T
    const e = add(veil, `left:${L}px;top:${T}px;width:${W}px;height:${H}px;background:${C[Math.floor(noise(i * 3 + k * 17) * 8)]};clip-path:polygon(${P.map(v => `${(v[0] - L).toFixed(1)}px ${(v[1] - T).toFixed(1)}px`).join()});transform-origin:${mid[0] - L}px ${mid[1] - T}px`)
    play(e, [{ transform: 'scale(0)', opacity: 1, easing: 'cubic-bezier(.2,.7,.3,1)' }, { transform: 'scale(.97)', opacity: 1, offset: .5 }, { transform: 'scale(1)', opacity: 0 }], { duration: ms * .46, delay: a * ms })
    cells.push({ from: P.map(() => mid), to: P, a: a + .1, b: a + .3 })
  } })
  return { cells, travel: [.1, .8] }
} }
