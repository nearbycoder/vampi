// Out of light: a glow spreads from the hand, and where it has been the new page stands.
import { add, play } from '../arrive.js'
export default { ms: 760, veil: true, go({ w, h, x, y, look, veil, ms }) {
  const lit = `color-mix(in srgb, ${look.accent} 16%, #fff)`
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.04, n = 40, by = t => 1 - (1 - t) ** 2.4, at = k => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * k, y + Math.sin(i / n * Math.PI * 2) * k])
  // The rim lies over the edge at every size: far / .8 is its radius when the edge is at 80 % of it.
  const R = far / .8, stages = Array.from({ length: 13 }, (_, i) => ({ transform: `scale(${Math.max(.001, by(i / 12)).toFixed(4)})`, opacity: i / 12 > .4 ? (1 - i / 12) / .6 : 1 }))
  play(add(veil, `left:${x - R}px;top:${y - R}px;width:${R * 2}px;height:${R * 2}px;background:radial-gradient(closest-side, transparent 46%, color-mix(in srgb, ${lit} 16%, transparent) 62%, color-mix(in srgb, ${lit} 72%, transparent) 80%, color-mix(in srgb, ${lit} 30%, transparent) 88%, color-mix(in srgb, ${lit} 8%, transparent) 95%, transparent)`), stages, { duration: ms })
  return { cells: [{ from: at(0), to: at(far), by }], travel: [.05, .7] }
} }
