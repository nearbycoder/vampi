// Tubes strike one after another in the dark, and the wall they hang on parts between them.
export default { in: 360, out: 400, go({ w, h, small, piece }) {
  const n = small ? 7 : 6, H = h / n, C = ['#ff3d81', '#2ce6ff', '#ffd23f', '#8b5cff']
  for (let i = 0; i < n; i++) {
    const c = C[i % 4], k = Math.abs(i - (n - 1) / 2) / n, s = i < n / 2 ? -1 : 1, side = i % 2 ? 1 : -1
    const wall = piece({ at: [0, i * H - .5, w, H + 1], css: 'background:var(--ground)', from: `translateX(${side * 101}%)`, to: `translateY(${s * (h / 2 + H)}px)`, a: k * .3, b: k * .3 + .5, c: (.5 - k) * .3, d: (.5 - k) * .3 + .7, off: 'cubic-bezier(.6,0,.4,1)' })
    piece({ into: wall, at: ['7%', H / 2 - 14, '86%', 28], css: `background:linear-gradient(transparent 11px,${c} 11px 12px,#fff 12px 16px,${c} 16px 17px,transparent 17px),radial-gradient(closest-side,color-mix(in srgb,${c} 60%,transparent),transparent);border-radius:14px`,
      from: [{ opacity: 0 }, { opacity: .9, offset: .2 }, { opacity: .1, offset: .4 }, { opacity: 1, offset: .55 }, { opacity: .4, offset: .7 }, { opacity: 1 }], to: [{ opacity: 1 }, { opacity: 1 }], a: k * .3 + .3, b: k * .3 + .75, by: 'steps(6)' })
  }
} }
