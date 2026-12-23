// Lines run through their stations until the map is full, and run on to where they end.
export default { in: 380, out: 420, go({ w, h, y, small, piece }) {
  const n = small ? 9 : 7, d = h / n, C = ['var(--ground)', 'var(--ink1)', 'var(--ground)', 'var(--ink2)', 'var(--ground)', 'var(--ink3)'], mid = Math.floor(y / d)
  for (let i = 0; i < n; i++) { const c = C[i % 6], k = Math.abs(i - mid) / n * .45, s = i % 2 ? -1 : 1, plain = i % 2 === 0
    piece({ at: [-d, i * d - .5, w + d * 2, d + 1], css: `background:radial-gradient(circle at 50% 50%,var(--ground) 0 ${plain ? 5 : 11}px,var(--text) ${plain ? 5.5 : 11.5}px ${plain ? 9 : 16}px,transparent ${plain ? 9.5 : 16.5}px) ${i * 53}px 0/${small ? 130 : 240}px 100%,linear-gradient(${plain ? `transparent 47%,var(--ink${i / 2 % 3 + 1}) 47% 53%,transparent 53%` : 'transparent,transparent'}),${c};border-radius:${d / 2}px`,
      from: `translateX(${-s * 101}%)`, to: `translateX(${s * 101}%)`, a: k, b: k + .55, c: k, d: k + .55, by: 'cubic-bezier(.4,0,.2,1)', off: 'cubic-bezier(.7,0,.5,1)' }) }
} }
