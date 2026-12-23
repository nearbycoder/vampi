// Families, votes, draws and seats: kin from a small tree by hand, ballots counted a second time.
import { inside, page, is, says, about } from './tools.mjs'

about('cousin-finder', id => { // the family of the samples, worked out on paper: Eulalia and Casimir, three children, four grandchildren, four great-grandchildren
  const kin = (p, q, extra = []) => { const { samples } = inside(id, 'samples'), g = page(id, { records: { people: [...samples['./people'].map((r, i) => ({ id: 's' + (i + 1), ...r })), ...extra] } }), _ = [q, p].forEach(w => g.press(`Choose ${w}`)); return g.words()[0] }
  for (const [p, q, say] of [['Leni', 'Yusra', 'Leni and Yusra are siblings.'], ['Lucas', 'Chike', 'Lucas and Chike are first cousins.'], ['Leni', 'Ivo', 'Leni and Ivo are second cousins.'], ['Lucas', 'Ivo', 'Lucas and Ivo are first cousins, once removed.'], ['Bram', 'Lucas', 'Bram is Lucas’s aunt or uncle.'], ['Lucas', 'Bram', 'Lucas is Bram’s niece or nephew.'], ['Ottoline', 'Leni', 'Ottoline is Leni’s grand-aunt or grand-uncle.'], ['Eulalia', 'Leni', 'Eulalia is Leni’s great-grandparent.'], ['Teodor', 'Eulalia', 'Teodor is Eulalia’s great-grandchild.'], ['Teodor', 'Ivo', 'Teodor and Ivo are first cousins.'], ['Eulalia', 'Casimir', 'Eulalia and Casimir are a couple.']]) is(`${p} and ${q}`, kin(p, q), say)
  is('another mother', kin('Rune', 'Lucas', [{ id: 'q1', name: 'Quill', a: '', b: '', with: '' }, { id: 'q2', name: 'Rune', a: 'q1', b: 's4', with: '' }]), 'Rune and Lucas are half-siblings.')
})
about('ranked-ballot', id => {
  const { count, V } = inside(id, 'count', 'V'), B = V.map(v => ({ order: [...v].map(Number) })), last = l => l.at(-1), votes = (...l) => l.flatMap(([n, o]) => Array.from({ length: n }, () => ({ order: o })))
  // the textbook election of Tennessee: Memphis 0, Nashville 1, Chattanooga 2, Knoxville 3; the run-off elects Knoxville
  is('Tennessee', last(count(votes([42, [0, 1, 2, 3]], [26, [1, 2, 3, 0]], [15, [2, 3, 1, 0]], [17, [3, 2, 1, 0]]), 4)).win, 3)
  is('over half at once', count(votes([6, [2]], [5, [1]]), 3).length, 1); is('a dead heat', last(count(votes([3, [0]], [3, [1]]), 2)).tie, [0, 1])
  const own = () => { let out = []; for (;;) { const s = [0, 0, 0, 0, 0]; for (const b of B) { const c = b.order.find(x => !out.includes(x)); if (c !== undefined) s[c]++ } const all = s.reduce((a, b) => a + b), top = s.indexOf(Math.max(...s)); if (s[top] * 2 > all) return [top, s[top], all]; const live = [0, 1, 2, 3, 4].filter(i => !out.includes(i)), low = Math.min(...live.map(i => s[i])); out.push(live.filter(i => s[i] === low)[0]) } }, r = last(count(B, 5))
  is('the samples', [r.win, r.sums[r.win], r.all], own()); is('no paper is lost', count(B, 5).every(x => x.sums.reduce((a, b) => a + b, 0) + x.spent === B.length), true)
})
about('quorum-hall', id => {
  const { RULES } = inside(id, 'RULES'), need = (k, yes, no, seats = 30) => RULES[k][1]({ yes, no, out: 0, seats })[1]
  is('more than half of 22', need('simple', 18, 4), 12); is('more than half of 21', need('simple', 11, 10), 11); is('two thirds of 18', need('two', 14, 4), 12); is('two thirds of 20', need('two', 14, 6), 14); is('more than half of 30', need('all', 14, 4), 16); is('and of 31', need('all', 14, 4, 31), 16)
})
about('secret-draw', id => {
  const { draw } = inside(id, 'draw'), P = (id, name, not = '') => ({ id, name, not }), l = [P('1', 'A'), P('2', 'B', 'A'), P('3', 'C'), P('4', 'D', 'C'), P('5', 'E')]
  let good = true; for (let i = 0; i < 300; i++) { const d = draw(l); if (!d || new Set(Object.values(d)).size !== 5) good = false; for (const p of l) { const q = l.find(x => x.id === d[p.id]); if (q === p || p.not === q.name || q.not === p.name) good = false } } is('300 draws: everybody once, never themselves or an exception', good, true)
  is('two who may not have each other', draw([P('1', 'A', 'B'), P('2', 'B')]), null); is('one alone', draw([P('1', 'A')]), null)
})
about('birthday-candles', id => { const { next } = inside(id, 'next'), leap = next('2000-02-29'); is('29 February in a common year', leap.age, 27); is('in days', leap.in, 68); is('today', next('1990-12-23').in, 0); is('yesterday is a year off', next('1990-12-22').in, 364); is('the weekday', next('1990-12-25').day, 'Friday') })
about('ancestor-fan', id => { const { gen, roleOf } = inside(id, 'gen', 'roleOf'); is('numbers of the tree', [1, 2, 3, 4, 7, 8, 15, 16].map(gen), [0, 1, 1, 2, 2, 3, 3, 4]); is('even is a man, odd a woman', [roleOf(2), roleOf(3), roleOf(6), roleOf(7)], ['Father', 'Mother', 'Grandfather', 'Grandmother']) })
about('friends-awake', id => { const { awake, show } = inside(id, 'awake', 'show'); is('asleep at three', awake({ up: 7, bed: 23 }, 3), false); is('to bed at one', awake({ up: 9, bed: 25 }, 0.5), true); is('and asleep at two', awake({ up: 9, bed: 25 }, 2), false); is('the clock', [show(5.75), show(23.999), show(-1)], ['5:45', '0:00', '23:00']) })
about('time-bank', id => { const { hrs } = inside(id, 'hrs'); is('halves', [hrs(0.5), hrs(1.5), hrs(-2), hrs(0)], ['½', '1½', '2', '0']); says('what is given is owed', page(id), '13½ hours given') })
about('tombola-tickets', id => { const { book } = inside(id, 'book'), b = book(); is('tickets sold', b.reduce((n, s) => n + s.n, 0), 38); is('in the tin', b.reduce((n, s) => n + s.paid, 0), 31); says('the page agrees', page(id), '38 | tickets sold | 31'); const all = b.flatMap(s => Array.from({ length: s.n }, (_, i) => s.tone + (s.from + i))); is('no number twice', new Set(all).size, all.length) })
