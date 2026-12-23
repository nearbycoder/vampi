// Square after square, as an old screen builds its picture, and takes it away.
import { noise } from '../arrive.js'
export default { in: 340, out: 340, go({ w, h, small, piece }) {
  const n = small ? 4 : 8, m = small ? 8 : 5, W = w / n, H = h / m
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = Math.floor(noise(i * 3 + j * 17) * 8) / 8 * .7, c = Math.floor(noise(i * 11 + j * 5) * 8) / 8 * .7, k = noise(i + j * 29)
    piece({ at: [i * W - .5, j * H - .5, W + 1, H + 1], css: `background:${k > .86 ? 'var(--accent)' : k > .7 ? 'var(--text)' : 'var(--ground)'}`, from: [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], to: 'scale(0)', a, b: a + .3, c, d: c + .3, by: 'steps(3)', off: 'steps(3)' }) }
} }
