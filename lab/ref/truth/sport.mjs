import { about, inside, is, page, says } from './tools.mjs'
const pins = n => [...Array(n).keys()]

about('bowling-frames', id => {
  const { framesOf, signs } = inside(id, 'framesOf', 'signs'), total = l => framesOf(l.map(pins))[9].total
  // The same sum the other way: walk the rolls and add the bonus balls.
  const again = r => { let t = 0, i = 0; for (let f = 0; f < 10; f++) { if (r[i] === 10) { t += 10 + r[i + 1] + r[i + 2]; i++ } else { t += r[i] + r[i + 1] + (r[i] + r[i + 1] === 10 ? r[i + 2] : 0); i += 2 } } return t }
  for (const r of [Array(12).fill(10), Array(21).fill(5), Array(20).fill(4), [10, 7, 3, 9, 0, 10, 0, 8, 8, 2, 0, 6, 10, 10, 10, 8, 1]]) is(`the score of ${r}`, total(r), again(r))
  is('a strike, then a gutter and ten', signs([10, 0, 10], true), ['X', '–', '/']); is('three strikes', signs([10, 10, 10], true), ['X', 'X', 'X']); is('a spare, then a strike', signs([7, 3, 10], true), [7, '/', 'X']); is('nought and ten', signs([0, 10], false), ['–', '/'])
})
about('darts-501', id => {
  const { wayOut, value, RING } = inside(id, 'wayOut', 'value', 'RING')
  is('the ring', RING, [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5])
  is('scores with no way out in three', Array.from({ length: 169 }, (_, i) => i + 2).filter(n => !wayOut(n)), [159, 162, 163, 165, 166, 168, 169])
  for (let n = 2; n <= 170; n++) { const w = wayOut(n); if (w) is(`the way out from ${n}`, w.reduce((a, d) => a + value(d), 0) === n && w.at(-1).m === 2 && w.length < 4, true) }
})
about('tennis-umpire', id => {
  const { play } = inside(id, 'play'), game = w => Array(4).fill(w), set = w => Array.from({ length: 6 }, () => game(w)).flat()
  is('two sets to nothing', play([...set(0), ...set(0)], 3).over, 0)
  const six = Array.from({ length: 12 }, (_, i) => game(i % 2)).flat(), tie = play([...six, ...Array(5).fill(0)], 3)
  is('six all is a tie-break', [tie.tie, tie.game, tie.server], [true, [5, 0], 1]); is('seven points win it', play([...six, ...Array(7).fill(0)], 3).sets[0], [7, 6]); is('seven to six does not', play([...six, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], 3).tie, true)
  is('who served second in the tie-break serves first after it', play([...six, ...Array(7).fill(0)], 3).server, 1); is('deuce goes on', play([0, 0, 0, 1, 1, 1, 0, 1, 0], 3).game, [5, 4])
})
about('snooker-break', id => {
  const { play } = inside(id, 'play'), most = [...Array(15).fill([1, 7]).flat(), 2, 3, 4, 5, 6, 7]
  is('the maximum', play(most).best[0], 147); is('and then it is over', play(most).over, true); is('all that is on the table', play([]).left, 147); is('after the last red and a miss', play([...Array(14).fill([1, 'end']).flat(), 1, 'end']).left, 27)
})
about('cricket-over', id => {
  const { read, B } = inside(id, 'read', 'B'), g = read(B('1 4 wd nb b2 W 6 0 3'), Array.from({ length: 11 }, (_, i) => `P${i}`))
  is('runs, wickets, balls and extras', [g.total, g.wickets, g.legal, g.extras], [18, 1, 7, 4])
  const all = page(id, { state: { balls: Array.from({ length: 6 }, () => ({ r: 1 })), target: 7, limit: 1 } }); says('one short of the target is a tie', all, 'A tie')
})
about('league-race', id => {
  const { FIX, tableAfter, START } = inside(id, 'FIX', 'tableAfter', 'START'), met = {}; FIX.flat().forEach(([a, b]) => { met[`${a}-${b}`] = (met[`${a}-${b}`] ?? 0) + 1 })
  is('everyone meets everyone, home and away', [Object.keys(met).length, Object.values(met).every(n => n === 1)], [30, true]); is('nobody plays twice in a round', FIX.every(r => new Set(r.flat()).size === 6), true)
  const t = tableAfter(START, 6), draws = START.flat().filter(([a, b]) => a === b).length; is('points given out', t.reduce((a, x) => a + x.pts, 0), 18 * 3 - draws); is('goals for are goals against', t.reduce((a, x) => a + x.f - x.a, 0), 0)
})
about('erg-monitor', id => { const { watts } = inside(id, 'watts'); is('two minutes a split', watts(120), 202.5, 0.1); is('1:40', watts(100), 350, 0.1) })
about('barbell-poster', id => { const { max } = inside(id, 'max'); is('a hundred for ten', max({ kg: 100, reps: 10 }), 133.33, 0.01); is('one is one', max({ kg: 100, reps: 1 }), 100) })
about('plate-loader', id => { const { load } = inside(id, 'load'), all = { 25: 9, 20: 9, 15: 9, 10: 9, 5: 9, 2.5: 9, 1.25: 9 }; for (const kg of [20, 22.5, 60, 102.5, 187.5]) is(`${kg} kg`, load(kg, 20, all).side.reduce((a, b) => a + b, 0) * 2 + 20, kg); is('what is missing', load(100, 20, { 25: 1 }).short, 30) })
about('pace-band', id => { const { timeAt } = inside(id, 'timeAt'), half = timeAt(21.0975, 42.195, 12600, 4); is('all of it', timeAt(42.195, 42.195, 12600, 4), 12600); is('the second half is four in a hundred faster', (half - (12600 - half)) / half, 0.04, 0.001) })
about('triathlon-splits', id => { const { timeOf, RACES } = inside(id, 'timeOf', 'RACES'); is('1.5 km at 2:00', timeOf(0, 1.5, 120), 1800); is('40 km at 32', timeOf(1, 40, 32), 4500); is('10 km at 5:00', timeOf(2, 10, 300), 3000); is('Olympic', RACES.Olympic, [1.5, 40, 10]) })
about('bike-gears', id => { const { SETS } = inside(id, 'SETS'); for (const [n, l] of Object.entries(SETS)) is(`${n} is what it says`, `${l[0]}–${l.at(-1)}`, n) })
about('golf-card', id => {
  const { PAR, INDEX } = inside(id, 'PAR', 'INDEX'); is('eighteen strokes, one each', [...INDEX].sort((a, b) => a - b), Array.from({ length: 18 }, (_, i) => i + 1)); is('par', PAR.reduce((a, b) => a + b), 72)
  says('level with the handicap is two points a hole', page(id, { state: { players: [{ name: 'A', give: 18, hits: PAR.map(p => p + 1) }] } }), '36 pts')
})
about('high-jump-card', id => {
  const { read, compare } = inside(id, 'read', 'compare'), bars = [180, 185, 190], j = (...t) => read({ tries: Object.fromEntries(bars.map((b, i) => [b, t[i]])) }, bars)
  is('fewer failures at the last height', compare(j('O', 'O', 'XXX'), j('O', 'XO', 'XXX')) < 0, true); is('then fewer in all up to it', compare(j('O', 'O', 'XXX'), j('XO', 'O', 'XXX')) < 0, true); is('failures above do not count', compare(j('O', 'O', 'XXX'), j('O', 'O', 'X')), 0); is('three in a row put you out', j('O', 'X', 'XX').out, true)
})
about('heart-zones', id => { says('208 less seven tenths of the age', page(id, { state: { age: 40, rest: 60, max: null } }), '180'); says('half of the reserve', page(id, { state: { age: 40, rest: 60, max: null } }), '120 to 131') })
about('penalty-box', id => {
  const box = m => page(id, { state: { clock: { left: 600, since: null }, box: m.map((x, i) => ({ id: i, team: 0, no: i + 1, why: 'Hooking', from: 610, mins: x })) } })
  says('two minutes: four against five', box([2]), 'Granite on the power play'); says('ten minutes: nobody is short', box([10]), '5 on 5'); is('three men in the box, three on the ice', box([2, 2, 2]).e.tree.kids.length > 0, true)
})
about('volley-rotation', id => { const p = page(id, { state: { us: 24, them: 10, sets: [2, 0], serve: true } }).press('A point for Us'); says('the third set wins the match', p, 'Match won'); p.press('Match won'); says('and it starts again', p, '0 sets') })
about('baseball-count', id => {
  const { walk, hit, out, NEW } = inside(id, 'walk', 'hit', 'out', 'NEW'), on = (...b) => ({ ...NEW, on: b })
  is('a walk pushes only who is forced', walk(on(false, true, false)).on, [true, true, false]); is('loaded, it scores', walk(on(true, true, true)).runs[0], [1]); is('a grand slam', hit(on(true, true, true), 4).runs[0], [4]); is('three out changes sides', out(out(out(NEW))).top, false)
})
about('handicap-start', id => { const { mm, read } = inside(id, 'mm', 'read'); is('59.6 seconds', mm(59.6), '1:00'); is('25:11', read('25:11'), 1511); is('25', read('25'), 1500) })
about('climb-grades', id => { const { ROUTE, BOULDER } = inside(id, 'ROUTE', 'BOULDER'), at = g => ROUTE.rows.find(r => r[0] === g)[1], v = g => BOULDER.rows.find(r => r[0] === g)[1]; for (const [f, y] of Object.entries({ '6a': '5.10a', '7a': '5.11d', '7b': '5.12b', '8a': '5.13b', '8c': '5.14b', '9a': '5.14d' })) is(f, at(f), y); is('7A', v('7A'), 'V6'); is('8A', v('8A'), 'V11') })
about('interval-track', id => { const { point } = inside(id, 'point'), o = { x: 0, y: 0, w: 100, r: 50 }, [x0, y0] = point(0, o), [x1, y1] = point(0.02, o); is('the start is on the straight below', [x0, y0], [150, 100]); is('and goes round to the left', x1 > x0 && y1 < y0, true) })
about('marathon-weeks', id => { const { LONG } = inside(id, 'LONG'); is('the last is the marathon', LONG.at(-1), 42.2) })
about('fencing-poule', id => { const { ORDER } = inside(id, 'ORDER'); is('fifteen bouts, all different', new Set(ORDER.map(([a, b]) => [a, b].sort().join('-'))).size, 15) })
