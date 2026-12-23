// Rings of black and white grow from the hand until the last one fills the window, and shrink away into its middle.
export default { in: 400, out: 420, go({ w, h, x, y, piece }) {
  const n = 8, tx = w / 2, ty = h * .42, far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.02 + Math.hypot(x - tx, y - ty)
  for (let i = 0; i < n; i++) { const a = i / n * .5, r = far * (1 - i * .035)
    piece({ at: [x - r, y - r, r * 2, r * 2], css: `background:${i % 2 ? '#fff' : '#111'};border-radius:50%`, soft: 5, from: 'scale(0)', to: `translate(${(tx - x).toFixed(1)}px,${(ty - y).toFixed(1)}px) scale(0)`, a, b: a + .5, c: (n - 1 - i) / n * .5, d: (n - 1 - i) / n * .5 + .5, by: 'cubic-bezier(.3,.3,.4,1)', off: 'cubic-bezier(.6,0,.6,.7)' }) }
} }
