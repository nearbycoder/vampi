import { about, inside, is, page, says } from './tools.mjs'
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), sum = l => l.reduce((a, b) => a + b, 0)

about('moon-year', id => { // new and full moons of the almanacs, to the minute in UTC
  const { next, ahead } = inside(id, 'next', 'ahead'), at = s => Date.parse(s + 'Z')
  for (const [goal, s] of [[0, '2000-01-06T18:14'], [180, '2026-01-03T10:03'], [0, '2026-02-17T12:01'], [180, '2026-03-03T11:38'], [0, '2026-08-12T17:37'], [180, '2026-08-28T04:18'], [180, '2026-12-24T01:28'], [0, '2027-01-07T20:24']]) is(`the moon of ${s}, in minutes`, (next(at(s) - 5 * 864e5, goal) - at(s)) / 6e4, 0, 10)
})
about('daylight-bands', id => {
  const { north, half, STARTS } = inside(id, 'north', 'half', 'STARTS'), day = (m, d) => STARTS[m - 1] + d - 1
  is('the Sun in June', north(day(6, 21)), 23.44, 0.01); is('and in December', north(day(12, 21)), -23.44, 0.01); is('at the equinox', north(day(3, 20)), 0, 0.4)
  is('hours of light in Edinburgh at midsummer', half(55.95, north(day(6, 21)), -0.833) * 2, 17.6, 0.05); is('and at midwinter', half(55.95, north(day(12, 21)), -0.833) * 2, 6.96, 0.05); is('no night in Tromsø in June', half(69.6, north(day(6, 21)), -0.833), 12)
  says('today, in a leap year', page(id, { now: new Date('2028-03-01T12:00').getTime() }), '1 Mar')
})
about('orrery-today', id => { // longitudes from the Sun at known moments; the page measures from the equinox of 2000, which has moved 0.37° since
  const { PLANETS, place } = inside(id, 'PLANETS', 'place'), at = (k, s) => place(PLANETS[k], (Date.parse(s + 'Z') - Date.parse('2000-01-01T12:00Z')) / 864e5)
  is('Earth at the March equinox', at(2, '2026-03-20T14:46').at, 180 - 0.366, 0.03); is('Earth at the December solstice', at(2, '2026-12-21T20:50').at, 90 - 0.377, 0.03); is('Earth nearest the Sun', at(2, '2026-01-03T17:00').far, 0.9833, 0.0002)
  const gap = (a, b, s) => Math.abs((at(a, s).at - at(b, s).at + 540) % 360 - 180)
  is('Jupiter opposite the Sun', gap(2, 4, '2026-01-10T08:00'), 0, 0.3); is('Saturn opposite the Sun', gap(2, 5, '2026-10-04T12:00'), 0, 0.4); is('Mars opposite the Sun', gap(2, 3, '2027-02-19T16:00'), 0, 0.3); is('Jupiter meets Saturn, 2020', gap(4, 5, '2020-11-02T00:00'), 0, 0.3)
})
about('double-pendulum', id => {
  const { step, energy, push } = inside(id, 'step', 'energy', 'push'); let y = [2, 2.5, 0, 0]; const e = energy(y); for (let i = 0; i < 4000; i++) y = step(y, 1 / 480); is('energy stays', energy(y), e, 0.001)
  // Small swings: the two natural frequencies are g(2 ± √2).
  const a = 1e-5, [, , p] = push([a, a * Math.SQRT2, 0, 0]); is('the slow way of swinging', -p / a, 9.81 * (2 - Math.SQRT2), 0.001)
})
about('bit-panel', id => {
  const { half, toHalf, bits } = inside(id, 'half', 'toHalf', 'bits'); is('pi', half(0x4248), 3.140625); is('the largest', half(0x7bff), 65504); is('the smallest', half(1), 2 ** -24)
  is('every half float comes back', each(0x7c00, i => i).filter(i => toHalf(half(i)) !== i).length, 0); is('one tenth', toHalf(0.1), 0x2e66); is('one third', toHalf(1 / 3), 0x3555); is('too large', toHalf(70000), 0x7c00); is('-1, signed', bits('Signed', '-1'), 65535); is('OK', bits('Letters', 'OK'), 0x4f4b)
})
about('bench-notebook', id => { const { stats, pair } = inside(id, 'stats', 'pair'), s = stats([78.1, 78.4, 78.3, 78.2]); is('mean', s.mean, 78.25, 1e-9); is('spread', s.sd, 0.129099, 1e-5); is('the band', s.half, 3.182 * 0.129099 / 2, 1e-4); is('rounded', pair(s.mean, s.half), ['78.3', '0.2']); is('the far one', stats([4.02, 4.05, 4.01, 4.03, 4.04, 4.02, 4.19, 4.03]).odd, 4.19) })
about('bayes-thousand', id => says('1 %, 90 %, 91 %', page(id), /\b9 (are|ill)|\b9\b/))
about('crystal-cells', id => {
  const { CELLS } = inside(id, 'CELLS'), dense = c => c.per * c.M / 6.02214076e23 / (c.a * 1e-10) ** 3, known = [9.2, 7.874, 8.94, 3.515, 2.165, 3.99]
  CELLS.forEach((c, i) => { is(`${c.of}, grams in a cubic centimetre`, dense(c), known[i], 0.05); const spots = c.at.flatMap(([l, kind]) => l.map(p => ({ p, kind }))), weight = kind => sum(spots.filter(s => s.kind === kind).map(s => s.p.reduce((w, v) => w * (v === 0 || v === 1 ? 0.5 : 1), 1))); is(`${c.name}: atoms in the cell`, weight(0), c.per); if (c.r2) is('and of the other kind', weight(1), c.per) })
})
about('equation-scales', id => {
  const { TASKS, atoms, count } = inside(id, 'TASKS', 'atoms', 'count'), right = [[2, 1, 2], [1, 2, 1, 2], [1, 3, 2], [4, 3, 2], [1, 2, 1, 1], [1, 5, 3, 4], [2, 1, 1, 2], [6, 6, 1, 6], [3, 2, 1, 6], [2, 25, 16, 18]]
  is('a bracket', atoms('Ca3(PO4)2'), { Ca: 3, P: 2, O: 8 }); TASKS.forEach((t, i) => { const L = t.left.length, els = [...new Set([...t.left, ...t.right].flatMap(f => Object.keys(atoms(f))))]; is(`${t.name} balances`, right[i].length === L + t.right.length && els.every(el => count(t.left, right[i], el) === count(t.right, right[i].slice(L), el)), true) })
})
about('molar-mass', id => {
  const { mass, parse, TABLE, OF } = inside(id, 'mass', 'parse', 'TABLE', 'OF'); is('elements', TABLE.length, 118); is('nothing lies on another', new Set(TABLE.map(q => `${q.r},${q.c}`)).size, 118)
  for (const [f, m] of [['H2O', 18.015], ['CuSO4·5H2O', 249.68], ['C8H10N4O2', 194.19], ['NaCl', 58.44], ['Ca(OH)2', 74.09], ['C6H12O6', 180.16], ['KMnO4', 158.03], ['Al2(SO4)3', 342.14], ['AgNO3', 169.87]]) is(f, mass(f), m, 0.02)
  is('noble gases stand last', ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn', 'Og'].map(e => TABLE.find(q => q.el === e).c), Array(7).fill(17)); is('group eleven', ['Cu', 'Ag', 'Au', 'Rg'].map(e => TABLE.find(q => q.el === e).c), Array(4).fill(10)); is('uranium', OF.U, 238.03, 0.01); is('an open bracket', !!parse('Ca(OH').error, true)
})
about('error-budget', id => { const { formula, pair } = inside(id, 'formula', 'pair'); is('4m/πd²h', formula('4 m / (pi d^2 h)').f({ m: 213.4, d: 2.51, h: 4.83 }), 4 * 213.4 / (Math.PI * 2.51 ** 2 * 4.83), 1e-9); is('-x^2', formula('-x^2').f({ x: 3 }), -9); is('2^3^2', formula('2^3^2').f({}), 512); is('rounded', pair(8.929, 0.146), ['8.93', '0.15']) })
about('graph-paper', id => { const { formula } = inside(id, 'formula'); for (const [w, r] of [['-x^2', -4], ['2x - 1', 3], ['3 sin(x)', 3 * Math.sin(2)], ['6/(1+x^2)', 1.2], ['x^-1', 0.5], ['2 - 3 - 4', -5], ['8/2/2', 2], ['e^x', Math.exp(2)], ['sqrt x', Math.SQRT2]]) is(w, formula(w).f(2), r, 1e-9); is('half a formula', !!formula('2 +').error, true) })
about('frontier-maze', id => {
  const { town, search, W, H, id: at } = inside(id, 'town', 'search', 'W', 'H', 'id')
  for (let s = 1; s < 25; s++) { const w = town(s), go = k => search(k, w, at(1, 19), at(25, 1)).path, near = go('Breadth'); is(`town ${s}: a star is as short`, go('A star').length, near.length)
    for (const k of ['Breadth', 'Depth', 'Greedy', 'A star']) { const p = go(k); is(`town ${s}, ${k}: every step is one step through no wall`, p.length > 0 && p.every((c, i) => !w.includes(c) && (!i || [1, W].includes(Math.abs(c - p[i - 1])))) && p.length >= near.length, true) } }
})
about('galton-board', id => { const { choose, chance } = inside(id, 'choose', 'chance'); is('Pascal', choose, [1, 12, 66, 220, 495, 792, 924, 792, 495, 220, 66, 12, 1]); is('all chances together', sum(choose.map((_, k) => chance(k, 0.3))), 1, 1e-9) })
about('life-in-two-inks', id => {
  const { unpack, next, samples } = inside(id, 'unpack', 'next', 'samples'), P = Object.fromEntries(samples['./prints'].map(p => [p.name, unpack(p.rows)])), on = (l, n) => { for (let i = 0; i < n; i++) l = next(l); return l }, same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())
  is('the pulsar comes back after three', same(on(P.Pulsar, 3), P.Pulsar) && !same(on(P.Pulsar, 1), P.Pulsar), true); is('the gun', P['Glider gun'].length, 36); is('fires a glider of five every thirty', on(P['Glider gun'], 60).length - on(P['Glider gun'], 30).length, 5); is('the pentomino after 100', on(P['R-pentomino'], 100).length, 121); is('the acorn', P.Acorn.length, 7)
})
about('logic-board', id => { const { BOARDS, solve } = inside(id, 'BOARDS', 'solve'); for (let r = 0; r < 8; r++) { const [a, b, c] = [r >> 2 & 1, r >> 1 & 1, r & 1], f = solve(BOARDS['Full adder'], [a, b, c]), h = solve(BOARDS['Half adder'], [a, b]), m = solve(BOARDS['Two to one'], [a, b, c]), x = solve(BOARDS['XOR from NAND'], [a, b]); is(`${a} ${b} ${c}`, [f.G5 * 2 + f.G4, h.G1 * 2 + h.G2, m.G4, x.G4], [a + b + c, a + b, c ? b : a, a ^ b]) } })
about('matrix-grid', id => { const { times, kept } = inside(id, 'times', 'kept'); is('Fibonacci', times([1, 1, 1, 0], times([1, 1, 1, 0], [1, 1, 1, 0])), [3, 2, 2, 1]); for (const m of [[1.5, 0.5, 0.25, 1.25], [1, 1, 1, 0], [0.5, 0.5, 0.5, 0.5], [1, 0.5, 0, 1], [2, 0, 1, 3]]) for (const { k, x, y } of kept(m)) is(`${m} keeps ${k}`, Math.hypot(m[0] * x + m[1] * y - k * x, m[2] * x + m[3] * y - k * y), 0, 1e-6); is('a turn keeps none', kept([0, -1, 1, 0]), []) })
about('newtons-cannon', id => {
  const { shot, GM, TOP, R } = inside(id, 'shot', 'GM', 'TOP', 'R'), c = shot(Math.sqrt(GM / TOP)); is('round once, minutes', c.time / 60, 94.47, 0.02); is('escape', [shot(10.77).away, shot(10.78).away], [false, true])
  // The same fall, step by step.
  const s = shot(6.6); let x = 0, y = TOP, vx = 6.6, vy = 0; const h = 0.5; while (Math.hypot(x, y) > R) { const r3 = Math.hypot(x, y) ** 3; vx -= GM * x / r3 * h; vy -= GM * y / r3 * h; x += vx * h; y += vy * h } is('where 6.6 km/s lands, km', Math.atan2(x, y) * R, s.lands * R, 15)
})
about('pendulum-plate', id => { const { periodOf, samples } = inside(id, 'periodOf', 'samples'); is('a metre', periodOf(1, 9.807, 0.001), 2.0064, 1e-4); let a = Math.PI / 3, v = 0, t = 0; while (a > 0) { v -= 9.807 * Math.sin(a) * 1e-5; a += v * 1e-5; t += 1e-5 } is('from 60°, by steps', periodOf(1, 9.807, 60), 4 * t, 1e-3); for (const s of samples['./swings']) is('noted', s.period, periodOf(s.length, 9.807, s.angle), 6e-4) })
about('resistor-bands', id => {
  const { ohms, bandsOf, near, say } = inside(id, 'ohms', 'bandsOf', 'near', 'say'); is('yellow violet red', ohms([4, 7, 2, 10]), 4700); is('brown black black brown brown', ohms([1, 0, 0, 1, 1]), 1000)
  const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91]; for (const five of [false, true]) is('every value reads back', E24.flatMap(v => each(7, e => v * 10 ** (e - 1))).filter(r => Math.abs(ohms(bandsOf(r, 5, five)) / r - 1) > 1e-9), []); is('nearest to 3.4k', near(3400), 3300); is('said', [say(4700), say(2.2e6), say(0.47)], ['4.7 kΩ', '2.2 MΩ', '0.47 Ω'])
})
about('river-crossing', id => { const { trip, clock } = inside(id, 'trip', 'clock'), t = trip(Math.asin(0.9 / 1.6) * 180 / Math.PI, 1.6, 0.9); is('steering up against the stream lands straight across', t.lands, 0, 1e-6); is('in', t.time, 240 / Math.sqrt(1.6 ** 2 - 0.9 ** 2), 1e-6); is('never sixty seconds', clock(119.7), '2 min 00 s') })
about('least-squares', id => { const { fit } = inside(id, 'fit'), f = fit([{ x: 1, y: 2 }, { x: 2, y: 3 }, { x: 4, y: 7 }]); is('slope', f.m, 12 / 7, 1e-9); is('start', f.c, 0, 1e-9); is('a line far from two points is not the best', page(id, { records: { points: [{ x: 1, y: 1 }, { x: 2, y: 1 }] }, state: { hand: { left: 9, right: 9 } } }).has('Nobody'), false) })
about('rule-loom', id => { const { weave } = inside(id, 'weave'); is('rule 90 is the Sierpinski triangle', weave(90, false, 65, 16).map(r => sum(r)), each(16, i => 2 ** [...i.toString(2)].filter(c => c === '1').length)); is('rule 30', weave(30, false, 65, 8).map(r => sum(r)), [1, 3, 3, 6, 4, 9, 5, 12]) })
about('sieve-poster', id => says('all struck', page(id, { state: { struck: [2, 3, 5, 7, 11, 13] } }), '52 primes'))
about('snell-protractor', id => { const { cross } = inside(id, 'cross'), w = cross(1, 1.333, 45); is('into water', w.out, 32.04, 0.02); is('straight at glass, turned back', cross(1, 1.5, 0).back, 0.04, 1e-9); is('past the edge', cross(1.5, 1, 42), { out: null, back: 1 }); is('water at 52°', cross(1, 1.333, 52).back, (() => { const a = 52 * Math.PI / 180, b = Math.asin(Math.sin(a) / 1.333); return ((Math.sin(a - b) / Math.sin(a + b)) ** 2 + (Math.tan(a - b) / Math.tan(a + b)) ** 2) / 2 })(), 1e-6) })
about('sort-threads', id => { const { METHODS, sort } = inside(id, 'METHODS', 'sort'); for (const m of Object.keys(METHODS)) for (let s = 1; s < 30; s++) { const l = each(22, i => i).sort((a, b) => Math.sin(a * s * 7.1) - Math.sin(b * s * 7.1)); if (sort(l, m).steps.at(-1).some((v, i) => v !== i)) is(`${m} sorts`, false, true) } is('bubble on a sorted list', sort(each(22, i => i), 'Bubble').count, 21); is('selection always', sort(each(22, i => 21 - i), 'Selection').count, 231) })
about('string-modes', id => { const { mass, STRINGS, noteOf } = inside(id, 'mass', 'STRINGS', 'noteOf'), f = ([g, t]) => Math.sqrt(t / mass(g)) / 1.296; is('high E', f(STRINGS['High E']), 329.63, 0.3); is('B', f(STRINGS.B), 246.94, 0.3); is('G', f(STRINGS['Treble G']), 196, 0.3); is('names', [noteOf(440), noteOf(261.63), noteOf(329.63)], ['A 4', 'C 4', 'E 4']) })
about('tide-machine', id => { const { WHEELS, turns, PORTS } = inside(id, 'WHEELS', 'turns', 'PORTS'); is('hours a turn', WHEELS.map(w => +(360 / w[1]).toFixed(2)), [12.42, 12, 12.66, 23.93, 25.82]); const l = turns(PORTS['Twice a day'], 0, 700); is('high and low take turns', l.every((q, i) => !i || q.top !== l[i - 1].top), true); is('hours between high waters', (l.filter(q => q.top).at(-1).t - l.find(q => q.top).t) / (l.filter(q => q.top).length - 1), 12.42, 0.05) })
about('titration-bench', id => { const { pHof } = inside(id, 'pHof'); is('0.1 M hydrochloric', pHof(0, 0.1, null), 1, 0.001); is('at the end', pHof(25, 0.1, null), 7, 0.01); is('vinegar, half way', pHof(12.5, 0.1, 1.75e-5), 4.757, 0.01); is('vinegar, at the end', pHof(25, 0.1, 1.75e-5), 8.73, 0.01) })
about('unit-ladder', id => { const { KINDS, show } = inside(id, 'KINDS', 'show'), u = (k, n) => KINDS[k].find(q => q[1] === n)[2]; is('a marathon in miles', 42195 / u('Length', 'mi'), 26.2188, 1e-4); is('100 km/h', 100 / 3.6 / u('Speed', 'mph'), 62.137, 1e-3); is('a gallon in cups', u('Volume', 'gal') / u('Volume', 'cup'), 16, 1e-9); is('a cup in teaspoons', u('Volume', 'cup') / u('Volume', 'tsp'), 48, 1e-9); is('a stone in pounds', u('Mass', 'st') / u('Mass', 'lb'), 14, 1e-9); is('atm in psi', u('Pressure', 'atm') / u('Pressure', 'psi'), 14.696, 1e-3); is('-40', KINDS.Heat[2][3](-40), 233.15, 1e-9); is('shown', show(1234567.891), '1 234 568') })
about('half-life-tiles', id => says('71 % of carbon-14', page(id), '2,816 years'))
about('lynx-and-hare', id => { const { course } = inside(id, 'course'), k = { birth: 0.9, hunt: 0.04, starve: 0.4 }, l = course([30, 12], k, 4000), up = l.map((p, i) => i && l[i - 1][1] < 22.5 && p[1] >= 22.5 ? i : 0).filter(Boolean), part = l.slice(up[0], up.at(-1)); is('hares on average', sum(part.map(p => p[0])) / part.length, 50, 0.2); is('lynxes on average', sum(part.map(p => p[1])) / part.length, 22.5, 0.1) })
about('epicycle-pen', id => { const { circles, chain, even, SHAPES } = inside(id, 'circles', 'chain', 'even', 'SHAPES'), all = circles(SHAPES.Star), e = even(SHAPES.Star); is('all circles give the shape back', Math.max(...e.map((p, i) => { const q = chain(all, i / 128).at(-1).to; return Math.hypot(p[0] - q[0], p[1] - q[1]) })), 0, 1e-9) })
about('epidemic-front-page', id => { const { spread } = inside(id, 'spread'), o = spread({ r0: 2, sick: 8, safe: 0, from: 999, less: 0 }); is('R 2 reaches 80 in 100', o.total, 79.7, 0.6) })
about('doppler-rings', id => { const { heard } = inside(id, 'heard'); is('ahead at half the speed', heard(0.5, 5, 0).k, 2, 1e-9); is('behind', heard(0.5, -5, 0).k, 1 / 1.5, 1e-9) })
about('star-atlas', id => {
  const { STARS } = inside(id, 'STARS'), of = n => STARS.find(s => s.name === n), known = { Sirius: [6.752, -16.72], Vega: [18.616, 38.78], Polaris: [2.53, 89.26], Mizar: [13.399, 54.93], Fomalhaut: [22.961, -29.62], Schedar: [0.675, 56.54], Algol: [3.136, 40.96], Shaula: [17.56, -37.1], Kochab: [14.845, 74.16] }
  for (const [n, [ra, dec]] of Object.entries(known)) { is(`${n}, hours`, of(n).ra, ra, 0.01); is(`${n}, degrees`, of(n).dec, dec, 0.06) }
})
