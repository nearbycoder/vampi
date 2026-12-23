// A sheet unfolds facet by facet from the hand; each is coloured paper until it lies flat.
import { add, noise, play } from '../arrive.js'
export default { ms: 760, veil: true, go({ w, h, x, y, veil, ms }) {
  const d = w < 700 ? w / 3 : w / 7, n = Math.ceil(w / d), m = Math.ceil(h / d), far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)), C = ['#f0705a', '#d5452f', '#b03420', '#f9a08e'], cells = [], by = t => 1 - (1 - t) ** 3
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) for (const k of [0, 1]) {
    const l = i * d, t = j * d, a = Math.hypot(l + d * (k ? .66 : .33) - x, t + d * (k ? .66 : .33) - y) / far * .5, up = (i + j) % 2
    // Two right-angled halves of a square, unfolded from the side they hang on; every other square is mirrored.
    const P = (u, v) => [l + (up ? 1 - u : u) * d, t + v * d], o = .5 / d, on = k ? [P(1 + o, 1 + o), P(1 + o, -o)] : [P(-o, -o), P(-o, 1 + o)], off = k ? P(-o, 1 + o) : P(1 + o, -o)
    cells.push({ from: [on[0], k ? on[0] : on[0], on[1]], to: [on[0], off, on[1]], a, b: a + .3, by })
    const left = (k === 1) === !!up, tri = [on[0], off, on[1]].map(([p, q]) => `${(p - l).toFixed(1)}px ${(q - t).toFixed(1)}px`), e = add(veil, `left:${l}px;top:${t}px;width:${d}px;height:${d}px;background:${C[Math.floor(noise(i * 5 + j * 11 + k * 3) * 4)]};clip-path:polygon(${tri.join()});transform-origin:${left ? 0 : 100}% 50%`)
    play(e, Array.from({ length: 7 }, (_, q) => ({ transform: `scaleX(${by(q / 6).toFixed(3)})` })), { duration: ms * .3, delay: a * ms }); play(e, [{ opacity: 1 }, { opacity: 0 }], { duration: ms * .22, delay: (a + .27) * ms })
  }
  return { cells }
} }
