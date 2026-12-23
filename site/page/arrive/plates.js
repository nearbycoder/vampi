// Printed in passes: three inks go over in close order, each a little out of register, and the last leaves the page.
import { add, box, play, smooth } from '../arrive.js'
export default { ms: 760, veil: true, go({ w, h, x, look, veil, ms }) {
  const s = x < w / 2 ? 1 : -1, lean = h * .16, wide = w * .2 + lean, total = w + wide * 3.4 + lean * 2, at = t => smooth(t) * total - wide * 1.2 - lean
  ;[look.ink3, look.ink2, look.ink1].forEach((c, i) => {
    const e = add(veil, `top:-2%;height:104%;width:${wide}px;${s > 0 ? 'left' : 'right'}:0;background:${c};clip-path:polygon(${s > 0 ? '22% 0,100% 0,78% 100%,0 100%' : '0 0,78% 0,100% 100%,22% 100%'});mix-blend-mode:${i ? 'multiply' : 'normal'}`)
    play(e, Array.from({ length: 21 }, (_, k) => ({ transform: `translateX(${(s * (at(k / 20) - wide * .5 - (i - 1) * -wide * .74)).toFixed(1)}px)` })), { duration: ms })
  })
  // The edge of the page lies under the middle of the inks.
  const p = v => s > 0 ? v : w - v, edge = v => [[p(-w), 0], [p(v + wide * .3), 0], [p(v - wide * .26), h], [p(-w), h]]
  return { cells: [{ from: edge(at(0)), to: edge(at(1)), by: smooth }], travel: [.1, .85] }
} }
