// A strip of panels: each jumps out of its middle with its black line round it, one after the other, and jumps off again.
export default { in: 380, out: 360, go({ w, h, small, piece }) {
  const rows = small ? [[.56, .44], [.4, .6], [.62, .38], [.45, .55]] : [[.3, .42, .28], [.46, .24, .3], [.26, .34, .4]], H = h / rows.length, count = rows.flat().length, C = ['#38b0ee', '#ffd60a', '#fff', '#dc1f28', '#ffd60a', '#38b0ee', '#fff', '#ffd60a', '#dc1f28']
  let i = 0
  rows.forEach((row, j) => { let x = 0; for (const q of row) {
    const c = C[i % 9], k = i++ / count, dots = i % 2 ? `radial-gradient(circle,#1112 3.4px,transparent 4px) 0 0/14px 14px,` : ''
    piece({ at: [x * w - 4, j * H - 4, q * w + 8, H + 8], css: `background:${dots}${c};border:7px solid #111`, from: [{ transform: `scale(0) rotate(${i % 2 ? -9 : 9}deg)` }, { transform: 'scale(1.06)', offset: .7 }, { transform: 'none' }], to: `scale(0) rotate(${i % 2 ? 7 : -7}deg)`, a: k * .55, b: k * .55 + .45, c: k * .5, d: k * .5 + .5, off: 'cubic-bezier(.6,-.2,.7,.4)' })
    x += q
  } })
} }
