// Drawn: the sheet is laid out, then every line, with its ends running past the corners, and the words when the lines stand.
import { add, box, ease, play } from '../arrive.js'
export default { ms: 800, veil: true, fresh: ['.first .lead', '.first .acts', '.choose', '.told', '.top', '.head'], go({ w, h, x, y, look, veil, ms, parts, fresh }) {
  const word = parts.filter(p => p.n[0] === 'w').map(p => p.b), title = word.length ? [{ left: word[0].left, right: word.at(-1).right, top: Math.min(...word.map(r => r.top)), bottom: Math.max(...word.map(r => r.bottom)) }] : []
  const lines = [...fresh.map(f => f.r), ...title, ...parts.filter(p => p.n[0] !== 'w').map(p => p.b)].flatMap(r => [[0, r.top, w, r.top], [r.left, 0, r.left, h], [w, r.bottom, 0, r.bottom], [r.right, h, r.right, 0]]).filter(l => l[0] === l[2] ? l[0] > 1 && l[0] < w - 1 : l[1] > 1 && l[1] < h - 1), once = [...new Map(lines.map(l => [l.map(v => Math.round(v / 6)).sort().join(), l])).values()].slice(0, 26)
  add(veil, 'inset:0', `<svg width="${w}" height="${h}" fill="none" stroke="${look.text}">${once.map(l => `<path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" d="M${l[0]} ${l[1]}L${l[2]} ${l[3]}"/>`).join('')}</svg>`).querySelectorAll('path').forEach((p, i) => {
    play(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, delay: 20 + i * 9, easing: 'cubic-bezier(.5,0,.2,1)' }); play(p, [{ opacity: .85 }, { opacity: 0 }], { duration: 240, delay: ms - 250 })
  })
  const far = Math.max(y, h - y), write = [{ clipPath: 'inset(-5% 100% -5% 0)' }, { clipPath: 'inset(-5% -2% -5% 0)' }], pen = { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)' }
  return { cells: [{ from: box(0, y, w, 0), to: box(0, y - far, w, far * 2), a: 0, b: .28, by: ease }], travel: [0, .4],
    part: n => n[0] === 'w' ? { old: [{ opacity: 1 }, { opacity: 0 }], oldAt: { duration: 120, delay: 20 }, in: write, at: { ...pen, delay: 210 + n[1] * 90 } } : { old: [{ opacity: 1 }, { opacity: 0 }], oldAt: { duration: 160, delay: 60 }, in: [{ opacity: 0 }, { opacity: 1 }], at: { duration: 300, delay: 400 } },
    come: i => ({ in: write, at: { ...pen, delay: 250 + i * 40 } }) }
} }
