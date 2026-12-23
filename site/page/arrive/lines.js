// Written: a cursor runs along line after line, what it has passed is dark, and then it runs on and takes the dark with it.
export default { in: 340, out: 380, go({ w, h, small, piece }) {
  const n = small ? 13 : 16, d = h / n, each = .5
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1) * (1 - each), cut = Math.round(d * .55), words = `linear-gradient(90deg,var(--ground) 14px,transparent 14px 62%,var(--ground) ${30 + i * 37 % 50}%),repeating-linear-gradient(90deg,color-mix(in srgb,var(--text) 22%,transparent) 0 ${40 + i * 23 % 60}px,transparent 0 ${58 + i * 23 % 60}px)`
    piece({ at: [0, i * d - .5, w + cut, d + 1], css: `background:linear-gradient(var(--accent),var(--accent)) 100% 0/${cut}px 100% no-repeat,linear-gradient(var(--ground) 38%,transparent 38% 58%,var(--ground) 58%),${words},var(--ground)`, from: 'translateX(-100%)', to: `translateX(${w}px)`, a: k, b: k + each, c: k, d: k + each, by: 'cubic-bezier(.3,.2,.4,1)', off: 'cubic-bezier(.5,0,.7,.8)' })
  }
} }
