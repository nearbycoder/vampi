// The workshop: steel, wood, clay and yarn, each worked out again here by the book's own rule.
import { inside, page, is, says, about } from './tools.mjs'
const near = (what, p, re, right, by) => { const m = p.says().match(re); is(what, m ? Number(m[1].replace(/[, ]/g, '')) : null, right, by) }
const RAD = Math.PI / 180

about('soap-lye', id => { // g of NaOH for a g of oil, as the makers' tables give it
  const { OILS } = inside(id, 'OILS'), book = { Olive: 0.135, Coconut: 0.183, Palm: 0.142, 'Shea butter': 0.128, Castor: 0.128, Sunflower: 0.135, Rapeseed: 0.133, 'Cocoa butter': 0.138, Lard: 0.141 }
  for (const [k, v] of Object.entries(book)) is(k, OILS[k]?.[0], v, 0.0015)
  near('800 g of oils, 5% fat left', page(id), /([\d.]+) \| g of lye/, (400 * 0.135 + 250 * 0.183 + 100 * 0.128 + 50 * 0.128) * 0.95, 0.6)
  near('potash is 40.00 to 56.11, and 90% pure', page(id, { state: { liquid: true } }), /([\d.]+) \| g of/, 113.2 * 56.106 / 39.997 / 0.9, 1.5)
  says('a warning stands there', page(id), 'second calculator')
})
about('sling-angle', id => { // EN 818-4, grade 8: working loads of one leg, times 1.4 and 1 for two legs, 2.1 and 1.5 for four
  const { CHAIN, BAND } = inside(id, 'CHAIN', 'BAND')
  is('one leg', CHAIN, [[6, 1.12], [7, 1.5], [8, 2], [10, 3.15], [13, 5.3], [16, 8], [20, 12.5]]); is('the bands', BAND, { 1: [1, 1], 2: [1.4, 1], 4: [2.1, 1.5] })
  near('1.9 t on two legs at 45', page(id), /\| ([\d.]+) t \| The chain/, 1.9 / 2 / Math.cos(45 * RAD), 0.006)
  near('at 60 twice as much', page(id, { state: { angle: 60 } }), /carries ([\d.]+) t/, 1.9, 0.006)
})
about('weld-throat', id => { // EN 1993-1-8, the simplified method: fu / (sqrt3 · beta · 1.25), both sides
  near('6 mm legs on S275', page(id), /\| ([\d]+) kN \| Carries/, 410 / Math.sqrt(3) / 0.85 / 1.25 * 6 / Math.SQRT2 * 120 * 2 / 1000, 16)
  says('it is a rule of thumb', page(id), 'Rules of thumb'); says('an engineer', page(id), 'engineer')
})
about('bend-allowance', id => {
  const k = 0.33 + 0.17 * Math.min(1, 2.5 / 2 / 5), flat = 60 + 40 - 2 * (2.5 + 2) + Math.PI / 2 * (2.5 + k * 2)
  near('a right angle in 2 mm steel', page(id), /\| ([\d.]+) \| mm to cut/, flat, 0.15); near('the press', page(id), /about ([\d.]+) tonnes/, 1.42 * 400 * 4 * 0.3 / 16 / 9.81, 0.3)
})
about('shelf-sag', id => { // 5 w L^4 / 384 E I, half as much again for the years
  near('novels on 18 mm pine', page(id), /shelf-sag: |^([\d.]+) mm/, 1.5 * 5 * (27 * 9.81 / 1000) * 900 ** 4 / 384 / 9000 / (250 * 18 ** 3 / 12), 0.06)
})
about('arch-voussoirs', id => { near('radius from span and rise', page(id), /radius of (\d+)/, (900 ** 2 + 620 ** 2) / 2 / 620, 1); near('a round arch', page(id, { state: { rise: 900 } }), /radius of (\d+)/, 900, 1) })
about('change-gears', id => {
  const { search, OWN, BOX } = inside(id, 'search', 'OWN', 'BOX'), g = search(OWN, 1.25 / 3)[0]; is('1.25 mm from a 3 mm leadscrew', g.a / g.b * g.c / g.d, 1.25 / 3, 1e-6)
  const h = search(BOX, 25.4 / 20 / 3)[0]; is('20 to the inch needs the 127', [h.a, h.b, h.c, h.d].includes(127), true); is('and is exact', h.a / h.b * h.c / h.d, 25.4 / 60, 1e-6)
})
about('roof-framer', id => {
  near('the rafter with its tail', page(id), /\| (\d+) mm \| Rafter/, (3100 + 400) / Math.cos(Math.atan(2600 / 3100)), 6); near('the roof', page(id), /\| ([\d.]+) m²/, 2 * (3500 / Math.cos(Math.atan(2600 / 3100))) / 1000 * 8.4, 0.2)
  near('rise in 12', page(id), /\| ([\d.]+) \| Rise in 12/, 2600 / 3100 * 12, 0.06)
})
about('fence-line', id => {
  const P = [[30, 44], [118, 26], [186, 58], [172, 112], [96, 126], [38, 98]], area = Math.abs(P.reduce((s, [x, y], i) => { const [u, v] = P[(i + 1) % 6]; return s + x * v - u * y }, 0)) / 2, round = P.reduce((s, [x, y], i) => s + Math.hypot(P[(i + 1) % 6][0] - x, P[(i + 1) % 6][1] - y), 0)
  near('hectares', page(id), /([\d.]+) ha/, area / 1e4, 0.006); near('metres round', page(id), /(\d+) m round/, round, 1)
})
about('concrete-pour', id => {
  const { volume } = inside(id, 'volume'); is('a slab', volume({ kind: 'slab', a: 3000, b: 2400, c: 100, n: 1 }), 0.72, 1e-9); is('six round holes', volume({ kind: 'post', a: 300, b: 0, c: 600, n: 6 }), Math.PI * 0.15 ** 2 * 0.6 * 6, 1e-9)
  is('four steps are ten blocks', volume({ kind: 'step', a: 1000, b: 280, c: 170, n: 4 }), 1 * 0.28 * 0.17 * 10, 1e-9)
  const all = 0.72 + 5.2 * 0.45 * 0.225 + Math.PI * 0.15 ** 2 * 0.6 * 6; near('with a tenth to spare', page(id), /([\d.]+) \| m³/, all * 1.1, 0.006)
  near('bags of cement at 1:2:4, 320 kg a cube', page(id), /(\d+) \| bags/, Math.ceil(all * 1.1 * 1.54 / 7 * 1440 / 25), 1)
})
about('wheel-lacing', id => { // the spoke by its three legs in space
  const { spoke } = inside(id, 'spoke'), true_ = (erd, f, off, n, x) => { const a = x * 720 / n * RAD, p = [f / 2 * Math.cos(a), f / 2 * Math.sin(a), off]; return Math.hypot(erd / 2 - p[0], p[1], p[2]) - 1.3 }
  for (const [e, f, o, n, x] of [[602, 58, 35, 36, 3], [622, 45, 18, 32, 2], [559, 58, 22, 32, 0], [540, 60, 30, 28, 3]]) is(`${e}, ${n} spokes, ${x} crosses`, spoke(e, f, o, n, x), true_(e, f, o, n, x), 0.01)
})
about('set-track', id => { // the four laid tracks do meet
  const { LAYOUTS, KINDS } = inside(id, 'LAYOUTS', 'KINDS'); for (const [k, t] of Object.entries(LAYOUTS)) { let x = 0, y = 0, a = 0; for (const c of t) { const q = KINDS[c]; if (q.len) { x += q.len * Math.cos(a); y += q.len * Math.sin(a) } else { const b = a + q.way * Math.PI / 8; x += q.r * q.way * (Math.sin(b) - Math.sin(a)); y -= q.r * q.way * (Math.cos(b) - Math.cos(a)); a = b } } is(k + ' meets itself', Math.hypot(x, y), 0, 8); is(k + ' turns once', Math.abs(a), 2 * Math.PI, 1e-6) }
})
about('fret-ruler', id => { const p = page(id); for (const [n, v] of [[1, 36.48], [5, 163.05], [7, 216.18], [12, 325], [19, 433.09]]) says(`fret ${n}`, p, v.toFixed(2)); is('by the twelfth root', +(650 - 650 / 2 ** (7 / 12)).toFixed(2), 216.18) })
about('resistor-pairs', id => {
  const { read, E12, ohm } = inside(id, 'read', 'E12', 'ohm'); is('the E12 row', E12, [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82])
  for (const [t, v] of [['4k7', 4700], ['2.2k', 2200], ['330', 330], ['1M', 1e6], ['4R7', 4.7], ['0', 0]]) is(t, read(t), v, 1e-6); is('it writes', ohm(4700), '4.7 kΩ')
  const p = page(id, { state: { want: '500' } }), stock = [1, 10, 100, 1000, 10000].flatMap(t => E12.map(e => e * t)); let best = 9; for (const a of stock) for (const b of stock) best = Math.min(best, Math.abs(a + b - 500) / 500, Math.abs(a * b / (a + b) - 500) / 500)
  near('the best pair for 500 ohms', p, /\| ([\d.]+)%/, best * 100, 0.051)
})
about('spindle-speed', id => { near('28 m a minute on 10 mm', page(id), /The sum says (\d+)/, 28000 / Math.PI / 10, 1); near('chips', page(id), /([\d.]+) cm³/, 3 * 5 * 136 / 1000, 0.06); near('power', page(id), /([\d.]+) kW/, 2000 * 2.04 / 60000 / 0.75, 0.02) })
about('kiln-schedule', id => { // Orton's large cones at 60 degrees an hour, as printed in the potters' books
  const { CONES } = inside(id, 'CONES'), C = Object.fromEntries(CONES); for (const [c, t] of [['022', 586], ['06', 998], ['04', 1063], ['1', 1137], ['6', 1222], ['10', 1285]]) is(`cone ${c}`, C[c], t, 8); is('they rise', CONES.every((c, i) => !i || c[1] > CONES[i - 1][1]), true)
})
about('drill-index', id => { const { METAL } = inside(id, 'METAL'); for (const [d, pitch, tap] of METAL) is(`M${d} is tapped at its size less its pitch`, tap, d - pitch, 0.06); is('coarse pitches', METAL.map(m => m[1]), [0.5, 0.7, 0.8, 1, 1.25, 1.5, 1.75]) })
about('cable-drop', id => { const { drop } = inside(id, 'drop'); is('8 A over 6 m of 6 mm²', drop(6, 8, 6), 2 * 6 * 8 * 0.0179 / 6, 0.03) })
about('candle-pour', id => { const { WAX } = inside(id, 'WAX'); is('wax floats', Object.values(WAX).every(w => w[0] > 0.85 && w[0] < 0.98), true) })
