// The drawings of designs whose own art is drawn by a rule. The same rules draw them inside of Vampi, in styles/ID.jsx. A
// composition in site/page/designs/ says url(art:name) and gets the drawing in its place, so nothing is fetched for it.
const n = v => +v.toFixed(1), at = (cx, cy, r, deg) => [n(cx + r * Math.cos(deg * Math.PI / 180)), n(cy + r * Math.sin(deg * Math.PI / 180))].join(' '), many = (count, f) => Array.from({ length: count }, (_, i) => f(i)).join('')
const svg = (w, h, body, more = '') => `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'${more}>${body}</svg>`
const chance = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5; return s - Math.floor(s) }

// Still life: rings of petals, each lit from the upper left.
const KINDS = [['#7a2f2c', '#b9534a', '#e58c78', '#f8c9b4', '#5a3a12'], ['#8a5a1f', '#c98e3a', '#ecc06a', '#fbe6b4', '#5a2a12'], ['#5a2744', '#8f4468', '#c9789a', '#f0b9cc', '#e0b04a'], ['#8d8272', '#c4b8a4', '#e9dfcd', '#fffaf0', '#d09a3a'], ['#3d3560', '#64589a', '#9488cc', '#cfc6f0', '#e8c25a']]
const petal = (r, a, wide) => { const p = (q, l) => `${Math.round(l * Math.cos(a + q))} ${Math.round(l * Math.sin(a + q))}`; return `M0 0C${p(-wide * 1.25, r * .5)} ${p(-wide, r * 1.02)} ${p(-wide * .16, r * .98)}Q${p(0, r * .93)} ${p(wide * .2, r)}C${p(wide * 1.05, r * .98)} ${p(wide * 1.2, r * .5)} 0 0Z` }
const bloom = (x, y, s, k, turn = 0) => { const c = s / 2, K = KINDS[k]; return `<g transform='translate(${x} ${y})' stroke='${K[0]}' stroke-width='.7'>${[[1, 9, 0], [.8, 8, 1], [.58, 7, 2], [.37, 6, 3]].map(([q, m, i]) => many(m, j => { const a = turn + i * .5 + j / m * 6.283, light = Math.cos(a + 2.3); return `<path d='${petal(c * q * (.94 + j * 5 % 3 * .03), a, 3.5 / m)}' fill='${light > .35 ? K[Math.min(3, i + 1)] : light < -.55 ? K[Math.max(0, i - 1)] : K[i]}'/>` })).join('')}<circle r='${n(c * .12)}' fill='${K[4]}'/></g>` }
const leaf = (x, y, l, turn) => `<g transform='translate(${x} ${y}) rotate(${turn})'><path d='M0 ${l / 2}C${-l * .34} ${l * .2} ${-l * .26} ${-l * .26} 0 ${-l / 2}C${l * .26} ${-l * .26} ${l * .34} ${l * .2} 0 ${l / 2}Z' fill='#33452f'/><path d='M0 ${l / 2}V${-l * .44}' stroke='#6f8a5a' stroke-width='1.2'/></g>`

// A comic: dots that grow towards the bottom, and a burst.
const dots = (w, h, color, gap) => `<g fill='${color}'>${many(Math.ceil(h / gap), j => many(Math.ceil(w / gap) + 1, i => { const r = gap * (.1 + .46 * j / (h / gap)); return `<circle cx='${n(i * gap + (j % 2) * gap / 2)}' cy='${n(j * gap + gap / 2)}' r='${n(r)}'/>` }))}</g>`
const burst = (cx, cy, r, teeth, fill) => `<path d='M${many(teeth * 2, i => `${i ? 'L' : ''}${at(cx, cy, i % 2 ? r * .62 : r * (.86 + .24 * chance(i)), i * 180 / teeth - 90)}`)}Z' fill='${fill}' stroke='#111' stroke-width='4' stroke-linejoin='round'/>`

// Folded paper: every facet in the shade it has in one light.
const PAPER = ['#f0705a', '#d5452f', '#b03420', '#f9a08e']
const folds = (w, h, count) => { const s = w / count, y = i => i % 2 ? h * .97 : h * .7; return many(count, i => { const x = i * s, a = `${n(x)} ${n(y(i))}`, b = `${n(x + s)} ${n(y(i + 1))}`, m = `${n(x + s * (i % 2 ? .4 : .62))} ${n(h * (.3 + .16 * chance(i)))}`; return `<path d='M${n(x)} 0H${n(x + s)}L${m}Z' fill='${PAPER[i % 2 ? 0 : 3]}'/><path d='M${n(x)} 0L${m}L${a}Z' fill='${PAPER[i % 3 === 1 ? 2 : 1]}'/><path d='M${n(x + s)} 0L${m}L${b}Z' fill='${PAPER[i % 2 ? 1 : 0]}'/><path d='M${a}L${m}L${b}Z' fill='${PAPER[i % 2 ? 1 : 2]}'/>` }) }

// A window: panes between lead, in rings about the sun.
const PANES = ['#f0a948', '#9c1c26', '#2151a5', '#1f7a4a', '#6a3594', '#c8641c', '#2b7a83', '#d9a534']
const pane = (cx, cy, r0, r1, a0, a1, fill) => `<path d='M${at(cx, cy, r0, a0)}L${at(cx, cy, r1, a0)}A${r1} ${r1} 0 0 1 ${at(cx, cy, r1, a1)}L${at(cx, cy, r0, a1)}A${r0} ${r0} 0 0 0 ${at(cx, cy, r0, a0)}Z' fill='${fill}'/>`
const rose = (R, rings) => `<g stroke='#0b0908' stroke-width='6' stroke-linejoin='round'>${rings.map(([a, b, m], k) => many(m, i => pane(R, R, R * a, R * b, 180 + i * 180 / m, 180 + (i + 1) * 180 / m, PANES[(i * 3 + k * 2 + (i * i + k) % 3) % 8]))).join('')}<path d='M${R * (1 - rings[0][0])} ${R}A${R * rings[0][0]} ${R * rings[0][0]} 0 0 1 ${R * (1 + rings[0][0])} ${R}Z' fill='#f7c35c'/></g>`

export const ART = {
  still: () => svg(640, 490, `<g transform='translate(0 58)'>` + leaf(150, 190, 220, -66) + leaf(404, 336, 180, 150) + leaf(250, 330, 170, 205) + bloom(210, 92, 270, 4, 1) + bloom(462, 142, 390, 0) + bloom(262, 262, 210, 1, 2) + bloom(560, 336, 160, 3, .6) + bloom(80, 236, 96, 2, 2.4) + '</g>'),
  comic: () => svg(900, 360, dots(900, 360, '#1b83d6', 20)),
  burst: () => svg(340, 300, burst(170, 152, 138, 12, '#ffd400')),
  folds: () => svg(1600, 190, folds(1600, 190, 9), " preserveAspectRatio='none'"),
  rose: () => svg(720, 364, rose(360, [[.2, .43, 7], [.43, .7, 11], [.7, .985, 17]])),
  // One stroke of a dry brush: many hairs, each lifted a little earlier than the one before.
  brush: () => svg(420, 420, `<g fill='none' stroke='#1b1a18' stroke-linecap='round'>${many(26, i => { const r = 150 + i * 1.75, a = -152 + chance(i) * 10, b = a + 356 - chance(i + 40) * 74 - Math.abs(i - 11) * 1.6, mid = (a + b) / 2; return `<path d='M${at(210 + (chance(i + 7) - .5) * 4, 210, r, a)}A${r} ${r} 0 0 1 ${at(210, 210, r, mid)}A${r} ${r} 0 0 1 ${at(210, 210, r, b)}' stroke-width='${n(1.1 + chance(i + 3) * 1.9)}'/>` })}</g>`),
  scope: () => svg(620, 620, `<g fill='none' stroke='#2f9e6a' stroke-width='1.4'>${[304, 228, 152, 76].map((r, i) => `<circle cx='310' cy='310' r='${r}' stroke-opacity='${i ? .55 : 1}'/>`).join('')}<path d='M6 310H614M310 6V614M95 95L525 525M525 95L95 525' stroke-opacity='.32'/><path d='${many(72, i => `M${at(310, 310, i % 6 ? 296 : 286, i * 5)}L${at(310, 310, 304, i * 5)}`)}'/></g><g fill='#5cffa8'>${[[214, 250, 7], [402, 176, 7], [146, 372, 5], [446, 420, 6], [300, 486, 5], [352, 268, 4]].map(([x, y, r]) => `<circle cx='${x}' cy='${y}' r='${r}'/><circle cx='${x}' cy='${y}' r='${r * 2.6}' fill-opacity='.18'/>`).join('')}</g>`),
  bricks: () => svg(132, 52, "<path d='M0 1H132M0 27H132M33 1V27M99 1V27M0 27V52M66 27V52' stroke='#2b2030' stroke-width='2'/>"),
  arrow: () => { const d = 'M14 62H150V20L232 92L150 164V122H14', e = 'M-20 58V126M-36 58V126'; return svg(320, 210, `<g transform='translate(54 12)' fill='none' stroke-linecap='round' stroke-linejoin='round'>${[[16, .13], [9, .25], [4.5, 1]].map(([w, o]) => `<path d='${d}' stroke='#59d3ff' stroke-width='${w}' stroke-opacity='${o}'/><path d='${e}' stroke='#7dffbf' stroke-width='${w}' stroke-opacity='${o}'/>`).join('')}<path d='${d}' stroke='#e6f9ff' stroke-width='1.4'/></g>`) },
  rings: () => svg(1200, 420, `<rect width='1200' height='420' fill='#fff'/><g fill='none' stroke='#0a0a0a'>${many(48, i => `<circle cx='${900 + i * 5.4}' cy='210' r='${n(9 + i * 21.5)}' stroke-width='${n(9.5 - i * .02)}'/>`)}</g>`, " preserveAspectRatio='xMaxYMid slice'"),
  star: () => svg(40, 40, `<path d='M${many(10, i => `${i ? 'L' : ''}${at(20, 21, i % 2 ? 6.4 : 16, i * 36 - 90)}`)}Z' fill='none' stroke='#a5231c' stroke-width='2.4' stroke-linejoin='round'/>`),
}
export const drawn = css => css.replace(/url\(art:(\w+)\)/g, (_, k) => `url("data:image/svg+xml,${ART[k]().replace(/[%#<>"]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())}")`)
