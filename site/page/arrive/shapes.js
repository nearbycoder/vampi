// A circle, a square and a triangle carry the colours in, and carry them off again.
export default { in: 400, out: 420, go({ w, h, small, piece }) {
  const n = 3, H = h / n, C = ['#d42a17', '#1c4a9c', '#f0b40f'], by = 'cubic-bezier(.5,.05,.25,1)', off = 'cubic-bezier(.7,0,.5,1)'
  for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1, k = i * .14, r = H * .78, inner = C[(i + 1) % 3]
    // A band, with the shape that pulls it at its head and another that pushes at its end.
    const form = `background:${inner};${['border-radius:50%', '', 'clip-path:polygon(50% 0,100% 100%,0 100%)'][i]}`
    piece({ at: [-H, i * H - .5, w + H * 2, H + 1], css: `background:${C[i]};border-radius:${i === 1 ? 0 : `${H / 2}px`}`, from: `translateX(${-s * 101}%)`, to: `translateX(${s * 101}%)`, a: k, b: k + .7, c: k, d: k + .7, by, off })
    piece({ at: [w * [.68, .16, .44][i] - r / 2, i * H + (H - r) / 2, r, r], css: form, from: [{ transform: `translateX(${-s * w}px) rotate(${-s * 220}deg)` }, { transform: 'none' }], to: [{ transform: 'none' }, { transform: `translateX(${s * w * 1.1}px) rotate(${s * 220}deg)` }], a: k + .06, b: k + .72, c: k, d: k + .66, by, off })
  }
} }
