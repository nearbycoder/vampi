// Control rooms: queues by Erlang, the sky by the usual equations, wakes, quakes and votes.
import { inside, page, is, says, about } from './tools.mjs'
const RAD = Math.PI / 180

about('phones-by-the-hour', id => { // Erlang C with the factorials written out, and with a small simulation
  const { wait, enough, TALK } = inside(id, 'wait', 'enough', 'TALK'), fact = n => n < 2 ? 1 : n * fact(n - 1), own = (calls, s) => { const a = calls * TALK / 30, top = a ** s / fact(s) * s / (s - a), low = Array.from({ length: s }, (_, k) => a ** k / fact(k)).reduce((x, y) => x + y, 0), p = top / (low + top); return 1 - p * Math.exp(-(s - a) * 20 / 60 / TALK) }
  for (const [c, s] of [[9, 3], [27, 5], [47, 8], [47, 9], [24, 4]]) is(`${c} calls, ${s} people`, wait(c, s).in20, own(c, s), 1e-9)
  is('too few never catch up', wait(47, 5).in20, 0); for (const c of [5, 20, 47]) { const k = enough(c); is(`${k} are enough for ${c}`, own(c, k) >= 0.8, true); is('one less is not', k - 1 <= c * TALK / 30 || own(c, k - 1) < 0.8, true) }
})
about('quake-desk', id => { const { LAG, truth, QUAKES, ST } = inside(id, 'LAG', 'truth', 'QUAKES', 'ST'), [p, s] = truth(QUAKES[0], 0); is('S less P, times 8.4 km a second', (s - p) / LAG, Math.hypot(222 - ST[0][1], 128 - ST[0][2]), 1e-6); is('8.4', 1 / LAG, 8.4, 1e-6) })
about('dome-night', id => { // 23 December 2026 at 45 north
  const { lst, place, sun } = inside(id, 'lst', 'place', 'sun'); is('sidereal time at midnight', lst(0), 6 + 6 / 60, 0.03); is('the Pleiades at their highest', Math.max(...Array.from({ length: 145 }, (_, i) => place(3.79, 24.12, 17 + i / 12).alt)), 45 + 24.12, 0.1)
  is('the Sun at noon', sun(12), 90 - 45 - 23.43, 0.1); is('astronomical dusk', sun(18.12), -18, 0.8); is('due south is 180', place(lst(20), 0, 20).az, 180, 0.1); is('a star risen is in the east', place(lst(20) + 4, 0, 20).az < 180, true)
})
about('wind-farm', id => {
  const { farm, power, D } = inside(id, 'farm', 'power', 'D'), gap = 20, two = farm([[50, 10], [50, 10 + gap]], 0, 9), r = D / 2 + 0.05 * gap, v = 9 * (1 - 0.55 * (D / 2 / r) ** 2)
  is('the first has the free wind', two[0].mw, power(9), 1e-9); is('the second by Jensen', two[1].mw, 9.5 * (v ** 3 - 43) / (1728 - 43), 0.02); is('side by side they do not mind', farm([[20, 30], [80, 30]], 0, 9).every(t => Math.abs(t.mw - power(9)) < 1e-9), true); is('no wind, no power', [power(3), power(12), power(30)], [0, 9.5, 0]); is('one unit is 70 m', D * 70, 161, 1)
})
about('sun-day-ring', id => { const { day, HOUSE, SKIES } = inside(id, 'day', 'HOUSE', 'SKIES'), rows = day('Clear', { wash: 20, dish: 21, car: 18, water: 6 }); is('no charge appears from nowhere', rows.every(r => r.store >= 0 && r.store <= 10 && r.buy >= 0 && r.sell >= 0 && !(r.buy > 0.001 && r.sell > 0.001)), true); for (const r of rows.slice(1)) { const was = rows[r.h - 1].store, left = r.sun - r.use; is(`hour ${r.h} balances`, left > 0 ? r.sell + (r.store - was) / 0.93 : r.buy + was - r.store, Math.abs(left), 1e-6) } is('no sun at night', SKIES.Clear(2), 0); void HOUSE })
about('satellite-passes', id => { const { auto, PASSES, clash } = inside(id, 'auto', 'PASSES', 'clash'), a = auto().map(x => PASSES.find(p => p.id === x)); is('the dish never follows two', a.every((p, i) => a.every((q, j) => i === j || !clash(p, q))), true) })
about('ascent-console', id => { const { PATH } = inside(id, 'PATH'); is('orbital speed at 200 km', PATH.at(-1)[3], Math.sqrt(398600.4 / 6578), 0.02); is('distance is speed over time', PATH.slice(4, 10).every((p, i) => { const q = PATH[5 + i]; return q && (q[2] - p[2]) / (q[0] - p[0]) <= Math.max(p[3], q[3]) + 0.05 }), true) })
about('election-night', id => { const { SEATS, NEED, shift } = inside(id, 'SEATS', 'NEED', 'shift'); is('more than half of the seats', NEED, Math.floor(SEATS.length / 2) + 1); is('every place adds up to a hundred', SEATS.every(s => Math.abs(s.was.reduce((a, b) => a + b, 0) - 100) < 0.01), true); is('and after a swing', shift([40, 30, 20, 10], [5, -2, 1, 0]).reduce((a, b) => a + b, 0), 100, 1e-9) })
about('annual-spreads', id => { // shares of a whole never pass it, whatever the year; a year with a loss keeps nothing
  const { YEARS, ALL, WHERE, SPENT } = inside(id, 'YEARS', 'ALL', 'WHERE', 'SPENT'), at = (year, n) => { const p = page(id, { state: { year } }); for (let i = 1; i < n; i++) p.press('Next page'); return p }
  is('ten years, one after another', ALL, Array.from({ length: 10 }, (_, i) => 2017 + i)); is('the rooms hold everybody', WHERE.reduce((a, [, s]) => a + s * 100, 0), 100, 1e-6); is('what was spent leaves room for the profit', SPENT.reduce((a, [, v]) => a + v, 0) <= 100, true)
  says('sales up', at(2026, 1), 'Up from 84 the year before. 7.4 million remained as profit.'); says('a loss', at(2020, 1), 'Down from 64 the year before. The year ended 1.8 million short.')
  for (const [y, c] of [[2026, 8], [2017, 5], [2020, 0]]) says(`cents kept in ${y}`, at(y, 4), `${c} cents kept`)
  for (const y of ALL) { const n = (at(y, 2).says().match(/(?:Vats|Drying|Finishing|Transport|Laboratory|Offices), (\d+)/g) ?? []).reduce((a, s) => a + +s.match(/\d+/)[0], 0); is(`heads of ${y}`, n, YEARS[y][1]) }
})
about('one-number', id => says('the weekday is the person’s own', page(id), 'Wednesday'))
about('dam-gates', id => { // a keeper who lets out some 390 m³/s, a little of each gate, keeps the flood off the crest and the town dry
  const { step, first, BANK, CREST } = inside(id, 'step', 'first', 'BANK', 'CREST'); let s = first, top = 0; while (s.t < 167) { const g = s.level < 198 ? 0 : Math.floor(Math.min(1, (390 - 110) / (Math.sqrt(Math.max(0, s.level - 194) / 14) * 760)) * 20) * 5; s = step({ ...s, gates: [g, g, g, g] }); top = Math.max(top, s.level) }
  is('never over the crest', top < CREST, true); is('never over the banks', s.trail.filter(q => q[1] > BANK).length, 0)
})
