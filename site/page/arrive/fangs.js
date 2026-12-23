// Back to the start: the two halves of the mark come down over the page, close on it, and open on the first design.
import { add, box, ease, play } from '../arrive.js'
const MARK = 'M3 7L35 17.4A190 190 0 0 0 46.3 90A165 165 0 0 1 3 7ZM93 7L61 17.4A190 190 0 0 1 49.7 90A165 165 0 0 0 93 7Z'
export default { ms: 740, veil: true, go({ w, h, look, veil, ms }) {
  // Two panels with the slanted inner edge of the mark meet in the middle, and part again with the new page behind them.
  const lean = h * .16, mid = w / 2, wide = mid + lean, meet = .38, open = .42, size = Math.max(w * .92, h)
  const half = left => {
    const e = add(veil, `top:-2px;height:${h + 4}px;width:${wide}px;left:${left ? 0 : mid - lean}px;background:${look.ground};clip-path:${left ? `polygon(0 0,${mid}px 0,100% 100%,0 100%)` : `polygon(${lean}px 0,100% 0,100% 100%,0 100%)`}`)
    e.innerHTML = `<svg viewBox="0 0 96 96" width="${size}" height="${size}" style="position:absolute;top:${(h - size) / 2}px;left:${(left ? mid : lean) - size / 2}px"><path d="${MARK}" fill="#a9142c"/></svg>`
    const away = `translateX(${left ? -wide - 4 : wide + 4}px)`
    play(e, [{ transform: away, easing: 'cubic-bezier(.3,.75,.25,1)' }, { transform: 'none', offset: meet }, { transform: 'none', offset: open, easing: 'cubic-bezier(.42,0,.2,1)' }, { transform: away }], { duration: ms })
  }
  half(true); half(false)
  // The page changes while it is covered, from the middle outwards as the halves part.
  return { cells: [{ from: box(mid, 0, 0, h), to: box(0, 0, w, h), a: meet, b: open, by: ease }], travel: [meet, open] }
} }
