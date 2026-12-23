// What a hand or a beam does that goes round: two halves of a disc turn into place behind it, and once more out of it.
export function sweep({ w, h, piece }, { x, y, fill, hand, wide, back = 1 }) {
  const r = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y))) + 20, half = 'overflow:hidden;contain:strict'
  // Each half of the window lets through what of its half disc has come round so far.
  const right = piece({ at: [x - .5, y - r, r, r * 2], css: half }), left = piece({ at: [x - r, y - r, r + .5, r * 2], css: half })
  piece({ into: right, at: [0, 0, r, r * 2], css: `background:${fill};transform-origin:0 50%`, from: 'rotate(-180deg)', to: 'rotate(180deg)', a: 0, b: .5, c: 0, d: .5, by: 'cubic-bezier(.5,0,1,1)', off: 'cubic-bezier(.5,0,1,1)' })
  piece({ into: left, at: [0, 0, r + .5, r * 2], css: `background:${fill};transform-origin:100% 50%`, from: 'rotate(-180deg)', to: 'rotate(180deg)', a: .5, b: 1, c: .5, d: 1, by: 'cubic-bezier(0,0,.5,1)', off: 'cubic-bezier(0,0,.5,1)' })
  const turn = (p, a, b) => [{ transform: `rotate(${p}deg)`, easing: 'cubic-bezier(.5,0,1,1)', opacity: a }, { transform: `rotate(${p + 180}deg)`, offset: .5, easing: 'cubic-bezier(0,0,.5,1)', opacity: 1 }, { transform: `rotate(${p + 360}deg)`, opacity: b }]
  piece({ at: [x - wide / 2, y - r, wide, r], css: `transform-origin:50% 100%;${hand}`, from: turn(0, 1, 1), to: turn(0, 1, 0), by: 'linear', off: 'linear' })
}
