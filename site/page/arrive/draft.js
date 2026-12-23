// Drawn: the sheet is rolled out from the hand, lines are ruled over it from edge to edge, and it is rolled up again.
import { BOTH } from '../arrive.js'
export default { in: 360, out: 400, go({ w, h, x, y, small, piece }) {
  const line = 'color-mix(in srgb,var(--text) 16%,transparent)', grid = `linear-gradient(${line} 1px,transparent 1px) 0 0/100% 40px,linear-gradient(90deg,${line} 1px,transparent 1px) 0 0/40px 100%,var(--ground)`
  piece({ at: [0, 0, w, y + 1], css: `background:${grid}`, from: 'translateY(-101%)', to: 'translateY(-101%)', b: .7, by: BOTH, off: BOTH, c: .2 })
  piece({ at: [0, y, w, h - y + 1], css: `background:${grid}`, from: 'translateY(101%)', to: 'translateY(101%)', b: .7, by: BOTH, off: BOTH, c: .2 })
  const n = small ? 3 : 5
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n, a = .3 + i / n * .3, at = { a, b: a + .4, c: i / n * .2, d: i / n * .2 + .4, by: BOTH, off: BOTH }
    piece({ at: [0, h * t, w, 1.5], css: `background:var(--text);transform-origin:${i % 2 ? 0 : '100%'} 0`, from: 'scaleX(0)', to: 'scaleX(0)', ...at })
    piece({ at: [w * t, 0, 1.5, h], css: `background:var(--text);transform-origin:0 ${i % 2 ? '100%' : 0}`, from: 'scaleY(0)', to: 'scaleY(0)', ...at })
  }
  // The point of the compass stands where the press was.
  piece({ at: [x - 46, y - 46, 92, 92], css: 'border:1.5px solid var(--text);border-radius:50%', from: 'scale(0)', to: 'scale(0)', a: .35, b: 1, c: 0, d: .5 })
} }
