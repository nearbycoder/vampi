// A line runs through its stations, and the page opens from the line.
import { add, box, ease, play } from '../arrive.js'
export default { ms: 780, veil: true, go({ w, h, y, look, veil, ms }) {
  const at = Math.max(60, Math.min(h - 60, y)), n = w < 700 ? 4 : 8, d = w / n, far = Math.max(at, h - at) + 8, wide = 12
  const line = add(veil, `left:0;top:${at - wide / 2}px;width:100%;height:${wide}px;background:${look.accent};transform-origin:0 0`); play(line, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: ms * .45, easing: 'cubic-bezier(.5,0,.5,1)' }); play(line, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, delay: ms * .8 })
  return { cells: Array.from({ length: n }, (_, i) => {
    const a = .06 + i / n * .4, s = add(veil, `left:${(i + .5) * d - 15}px;top:${at - 15}px;width:30px;height:30px;border-radius:50%;border:8px solid ${look.text};background:${look.ground}`)
    play(s, [{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: .5 }, { transform: 'scale(1)' }], { duration: 200, delay: a * ms, easing: 'ease-out' }); play(s, [{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: ms * .8 })
    return { from: box(i * d, at, d + .6, 0), to: box(i * d, at - far, d + .6, far * 2), a: a + .05, b: Math.min(1, a + .54), by: ease }
  }) }
} }
