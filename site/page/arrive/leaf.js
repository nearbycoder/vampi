// A leaf is turned from right to left: its back curls over the old page, and the next lies in its shadow.
import { add, box, play, smooth } from '../arrive.js'
export default { ms: 780, veil: true, go({ w, h, look, before, veil, ms }) {
  const wide = Math.min(340, w * .34), at = t => w - smooth(t) * (w + 10), roll = t => .25 + .75 * Math.sin(Math.PI * Math.min(1, t * 1.02)), frames = f => Array.from({ length: 21 }, (_, k) => ({ transform: f(k / 20) }))
  play(add(veil, `left:0;top:0;width:${wide}px;height:100%;background:linear-gradient(90deg, rgb(0 0 0/.22), transparent)`), frames(t => `translateX(${at(t)}px) scaleX(${roll(t)})`), { duration: ms }).effect.target.style.transformOrigin = '0 0'
  play(add(veil, `left:${-wide * .3}px;top:0;width:${wide * .3}px;height:100%;background:linear-gradient(270deg, rgb(0 0 0/.16), transparent)`), frames(t => `translateX(${at(t) - wide * .82 * roll(t)}px)`), { duration: ms })
  play(add(veil, `left:${-wide}px;top:0;width:${wide}px;height:100%;transform-origin:100% 0;background:linear-gradient(90deg, rgb(0 0 0/.13), transparent 22%, rgb(255 255 255/.35) 55%, transparent 74%, rgb(0 0 0/.16)), ${before.ground}`), frames(t => `translateX(${at(t)}px) scaleX(${roll(t) * .82})`), { duration: ms })
  return { cells: [{ from: box(w, 0, 0, h), to: box(-10, 0, w + 10, h), by: smooth }], travel: [.1, .85] }
} }
