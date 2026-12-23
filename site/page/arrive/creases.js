// A sheet unfolds facet by facet from the hand, and folds up again on the other side.
import { noise } from '../arrive.js'
export default { in: 380, out: 400, go({ w, h, x, y, small, piece }) {
  const n = small ? 3 : 5, m = small ? 6 : 4, W = w / n, H = h / m, far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)), C = ['#f0705a', '#d5452f', '#b03420', '#f9a08e', '#f4f0e8']
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) for (const k of [0, 1]) {
    // Two right-angled halves of a field, unfolded from the side they hang on; every other field is mirrored.
    const up = (i + j) % 2, left = !k === !up, q = Math.hypot((i + (k ? .66 : .33)) * W - x, (j + (k ? .66 : .33)) * H - y) / far * .5, side = up ? (k ? 'to bottom left' : 'to top right') : k ? 'to top left' : 'to bottom right'
    piece({ at: [i * W - .6, j * H - .6, W + 1.2, H + 1.2], css: `background:linear-gradient(${side},${C[Math.floor(noise(i * 5 + j * 11 + k * 3) * 5)]} 50.4%,transparent 50.4%);transform-origin:${left ? 0 : '100%'} 50%`,
      from: 'scaleX(0)', to: 'scaleX(0)', a: q, b: q + .5, c: q, d: q + .5, by: 'cubic-bezier(.3,.7,.3,1)', off: 'cubic-bezier(.6,0,.7,.4)' })
  }
} }
