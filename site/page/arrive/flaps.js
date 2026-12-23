// The board turns over: flap after flap falls, and on its other side is the new page.
import { add, box, noise, play } from '../arrive.js'
export default { ms: 780, veil: true, go({ w, h, veil, ms }) {
  const n = w < 700 ? 4 : 9, m = w < 700 ? 9 : 7, W = w / n, H = h / m, cells = [], each = .34
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const a = (j / m * .5 + i / n * .5) * .5 + noise(i * 7 + j) * .15, mid = a + each / 2, l = i * W, t = j * H
    const e = add(veil, `left:${l}px;top:${t}px;width:${W + .6}px;height:${H + .6}px;background:linear-gradient(#34373b,#25282b 49.4%,#050606 49.4%,#050606 50.6%,#1a1c1e 50.6%,#26292c);box-shadow:inset 0 0 0 1px #0a0b0b;transform-origin:50% 0`), at = { duration: each * ms / 2, fill: 'both' }
    // Down over the old one, and on down off the new one.
    play(e, [{ transform: 'scaleY(0)', easing: 'cubic-bezier(.5,0,1,.6)' }, { transform: 'scaleY(1)', offset: .5 }, { transform: `translateY(${H / 2}px) scaleY(.5)`, offset: .52, easing: 'cubic-bezier(0,.4,.5,1)' }, { transform: `translateY(${H}px) scaleY(0)` }], { ...at, duration: each * ms, delay: a * ms })
    cells.push({ from: box(l, t, W + .5, 0), to: box(l, t, W + .5, H + .5), a: mid - .05, b: mid, by: q => q })
  }
  return { cells, travel: [.1, .7] }
} }
