// Lines of height spread from the hand, uneven as a coast, and the land sinks again the way it came.
export default { in: 380, out: 420, go({ w, h, x, y, piece }) {
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.24, n = 5
  for (let i = 0; i < n; i++) { const r = far * (1 - i * .16), k = i / n * .4, skin = `${46 + i * 3}% ${54 - i * 3}% ${43 + i * 2}% ${57 - i * 2}%/${55 - i * 2}% ${46 + i}% ${54 - i}% ${45 + i * 2}%`
    piece({ at: [x - r, y - r, r * 2, r * 2], css: `background:color-mix(in srgb,var(--tint) ${i * 5}%,var(--ground));border:.5px solid var(--tint);border-radius:${skin}`, soft: 4, from: 'scale(0)', to: 'scale(0)', a: k, b: k + .6, c: (n - 1 - i) / n * .4, d: (n - 1 - i) / n * .4 + .6, by: 'cubic-bezier(.3,.5,.3,1)', off: 'cubic-bezier(.6,0,.7,.6)' }) }
} }
