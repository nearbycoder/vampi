// Tiles turn over, one after the other from the hand: first their backs, then the new page.
import { noise } from '../arrive.js'
export default { in: 380, out: 400, go({ w, h, x, y, small, piece }) {
  const n = small ? 4 : 7, m = small ? 8 : 5, W = w / n, H = h / m, far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)), C = ['var(--ground)', 'var(--ink1)', 'var(--ink2)', 'var(--ground)', 'var(--ink3)']
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = Math.hypot((i + .5) * W - x, (j + .5) * H - y) / far * .55, q = Math.floor(noise(i * 7 + j * 13) * 5), p = Math.floor(noise(i * 5 + j * 3) * 4), corner = ['0 0', '100% 0', '100% 100%', '0 100%'][p]
    piece({ at: [i * W - .5, j * H - .5, W + 1, H + 1], css: `background:radial-gradient(circle at ${corner},${C[(q + 1) % 5]} ${Math.min(W, H) * .62}px,transparent ${Math.min(W, H) * .62 + 1}px),${C[q]}`, from: (i + j) % 2 ? 'scaleX(0)' : 'scaleY(0)', to: (i + j) % 2 ? 'scaleX(0)' : 'scaleY(0)', a: k, b: k + .45, c: k, d: k + .45, by: 'cubic-bezier(.2,.7,.3,1)', off: 'cubic-bezier(.6,0,.8,.4)' }) }
} }
