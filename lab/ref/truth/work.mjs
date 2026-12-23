// Plans, queues, leave and rotas, each reckoned again by a plain and slower way.
import { inside, page, is, says, about } from './tools.mjs'
const near = (what, p, re, right, by = 0) => { const m = p.says().match(re); is(what, m ? Number(m[1].replace(/[, ]/g, '')) : null, right, by) }
const DAY = 864e5, orders = l => l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r]))

about('critical-path', id => {
  const { samples } = inside(id, 'samples'), S = samples['./steps'], end = {}; for (let k = 0; k < 9; k++) for (const s of S) end[s.id] = s.days + Math.max(0, ...s.after.map(a => end[a] ?? 0))
  near('the longest way through', page(id), /^(\d+) days/, Math.max(...Object.values(end))); says('music has room', page(id), '18 spare')
  const one = [{ id: 'a', name: 'A', days: 3, after: [] }, { id: 'b', name: 'B', days: 4, after: ['a'] }, { id: 'c', name: 'C', days: 2, after: ['a'] }], p = page(id, { records: { steps: one } }); near('three steps', p, /^(\d+) days/, 7); says('two to spare', p, '2 spare')
})
about('queue-cost', id => { // every order tried
  const { samples, cost } = inside(id, 'samples', 'cost'), S = samples['./jobs'], own = l => { let t = 0, sum = 0; for (const j of l) { t += j.weeks; sum += t * j.worth } return sum }
  is('the least of all orders', Math.min(...orders(S).map(cost)), Math.min(...orders(S).map(own)), Math.min(...orders(S).map(own)) * 0.35)
  const { best } = inside(id, 'best'); is('the best order is the best', cost(best(S)), Math.min(...orders(S).map(cost)), 1e-6)
})
about('range-estimate', id => { // three points to a mean and a spread, and the normal curve by adding up its area
  const { samples, upTo } = inside(id, 'samples', 'upTo'), area = z => { let s = 0; const h = 0.001; for (let x = -8; x < z; x += h) s += Math.exp(-x * x / 2) * h; return s / Math.sqrt(2 * Math.PI) }
  for (const z of [-2, -0.5, 0, 1, 1.645, 2.33]) is(`the share below ${z}`, upTo(z), area(z), 0.002)
  const S = samples['./parts'], mean = S.reduce((n, p) => n + (p.lo + 4 * p.mid + p.hi) / 6, 0), sd = Math.sqrt(S.reduce((n, p) => n + ((p.hi - p.lo) / 6) ** 2, 0)); near('85 in a hundred', page(id), /(\d+) working days/, Math.ceil(mean + 1.0364 * sd))
  says('Christmas week counts as work, weekends do not', page(id), 'By 27 Jan')
})
about('bar-schedule', id => { says('51 days from the 14th', page(id), 'Ends 2 Feb'); is('by the calendar', new Date(Date.UTC(2026, 11, 14) + 50 * DAY).toISOString().slice(0, 10), '2027-02-02') })
about('leave-year', id => { const { work } = inside(id, 'work'); is('a week over a weekend', work('2027-07-26', '2027-08-06'), 10); is('a weekend', work('2027-07-31', '2027-08-01'), 0); is('one Monday', work('2027-08-02', '2027-08-02'), 1); is('all of 2027', work('2027-01-01', '2027-12-31'), 261) })
about('interview-scores', id => near('weights three, three, two, two, one', page(id), /Shop manager \| (\d+)/, Math.round((13 / 3 * 3 + 13 / 3 * 3 + 10 / 3 * 2 + 11 / 3 * 2 + 13 / 3) / 11 / 5 * 100)))
about('meeting-cost', id => { says('32 + 3 × 58 + 84 + 130 an hour', page(id), '7 a minute'); says('half an hour', page(id), '210') })
about('notice-cliff', id => { const p = page(id); says('22 days on', p, 'decide by 14 Jan'); says('22 days', p, 'In 22 days') })
about('budget-columns', id => { const { samples } = inside(id, 'samples'), S = samples['./phases'], sum = k => S.reduce((n, p) => n + p[k], 0), n = v => v.toLocaleString('en-US'); says('spent', page(id), n(sum('spent'))); says('free', page(id), `${n(sum('plan') - sum('spent') - sum('owed'))} is still free`) })
about('worth-and-work', id => { const { rate } = inside(id, 'rate'); is('more worth goes first', rate({ x: 0.5, y: 0.9 }) > rate({ x: 0.5, y: 0.2 }), true); is('less work goes first', rate({ x: 0.1, y: 0.5 }) > rate({ x: 0.9, y: 0.5 }), true) })
