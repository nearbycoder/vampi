// A folding screen: its panels close one after another towards the hand, each with a line of light at its edge, and open away from it.
export default { in: 320, out: 400, go({ w, h, x, small, piece }) {
  const n = small ? 4 : 8, d = w / n, mid = Math.min(n - 1, Math.floor(x / d)), far = Math.max(mid, n - 1 - mid) || 1
  for (let i = 0; i < n; i++) {
    const right = i >= mid, k = Math.abs(i - mid) / far
    piece({ at: [i * d - .5, 0, d + 1, h], css: `background:linear-gradient(${right ? 90 : 270}deg,var(--tint) 0 2px,transparent 2px),linear-gradient(${right ? 90 : 270}deg,var(--raised),var(--ground) 70%);transform-origin:${right ? '100%' : '0'} 0`,
      from: 'scaleX(0)', to: 'scaleX(0)', a: (1 - k) * .4, b: (1 - k) * .4 + .6, c: k * .4, d: k * .4 + .6, off: 'cubic-bezier(.5,0,.2,1)' })
  }
} }
