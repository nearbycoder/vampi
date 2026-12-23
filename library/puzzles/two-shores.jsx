export const page = { title: 'Two shores', icon: 'wave', about: 'Join your two coasts before the machine joins its own', style: {
  dark: true, colors: { bg: '#0d2329', surface: '#14313a', raised: '#1c414c', line: '#2c5a67', text: '#eaf3ee', muted: '#94b5b8', accent: '#ff7d5e', onAccent: '#2a0d06' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 6, card: 6 } } }
export const samples = { './games': [{ n: 7, won: true, stones: 14 }, { n: 9, won: false, stones: 22 }] }

const YOU = '#ff7d5e', IT = '#8fe0c4'
// Cells lean to the right as they go down. Side 1 joins top and bottom, side 2 joins left and right.
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]]
// A bridge: a stone two steps off, with two ways between that cannot both be stopped.
const BRIDGES = [[1, 1, 1, 0, 0, 1], [-1, -1, -1, 0, 0, -1], [2, -1, 1, 0, 1, -1], [-2, 1, -1, 0, -1, 1], [1, -2, 0, -1, 1, -1], [-1, 2, 0, 1, -1, 1]]
const cellAt = (n, x, y) => x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x
const graphOf = n => Array.from({ length: n * n }, (_, i) => { const x = i % n, y = Math.floor(i / n); return { near: STEPS.map(([a, b]) => cellAt(n, x + a, y + b)).filter(j => j >= 0), far: BRIDGES.map(([a, b, c, d, e, f]) => [cellAt(n, x + a, y + b), cellAt(n, x + c, y + d), cellAt(n, x + e, y + f)]).filter(l => l[0] >= 0) } })
const GRAPH = { 5: graphOf(5), 7: graphOf(7), 9: graphOf(9) }
// Stones still needed to reach each cell from one coast of `who`.
function reach(b, n, who, end) {
  const cost = Array(n * n).fill(99), rings = [[], []], g = GRAPH[n]
  const add = (i, c) => { if (b[i] === 3 - who) return; const t = c + (b[i] ? 0 : 1); if (t < cost[i]) { cost[i] = t; (rings[t] ??= []).push(i) } }
  for (let k = 0; k < n; k++) add(who === 1 ? (end ? n * (n - 1) + k : k) : k * n + (end ? n - 1 : 0), 0)
  for (let c = 0; c < rings.length; c++) for (let q = 0; q < (rings[c]?.length ?? 0); q++) { const i = rings[c][q]; if (cost[i] < c) continue; for (const j of g[i].near) add(j, c); for (const [j, a, z] of g[i].far) if (!b[a] && !b[z]) add(j, c) }
  return cost
}
const need = (b, n, who) => { const c = reach(b, n, who, 0); let m = 99; for (let k = 0; k < n; k++) m = Math.min(m, c[who === 1 ? n * (n - 1) + k : k * n + n - 1]); return m }
function answer(b, n) {
  const free = b.flatMap((v, i) => v ? [] : [i]), way = who => { const a = reach(b, n, who, 0), z = reach(b, n, who, 1), s = b.map((v, i) => v ? 99 : a[i] + z[i]), m = Math.min(...s); return s.flatMap((v, i) => v === m && m < 99 ? [i] : []) }
  const ways = [...new Set([...way(1), ...way(2)])], mid = (n - 1) / 2
  let best = free[0], top = -1e9
  for (const i of ways.length ? ways : free) {
    const c = b.with(i, 2), v = need(c, n, 1) * 10 - need(c, n, 2) * 9.5 - (Math.abs(i % n - mid) + Math.abs(Math.floor(i / n) - mid)) * 0.3 + Math.random() * 0.4
    if (v > top) { top = v; best = i }
  }
  return best
}
function joined(b, n, who) { // the chain of stones from coast to coast, or null
  const from = new Map(), todo = []
  for (let k = 0; k < n; k++) { const i = who === 1 ? k : k * n; if (b[i] === who) { from.set(i, -1); todo.push(i) } }
  while (todo.length) {
    const i = todo.shift()
    if (who === 1 ? i >= n * (n - 1) : i % n === n - 1) { const l = []; for (let j = i; j >= 0; j = from.get(j)) l.push(j); return l }
    for (const j of GRAPH[n][i].near) if (b[j] === who && !from.has(j)) { from.set(j, i); todo.push(j) }
  }
  return null
}
const fresh = n => ({ n, b: Array(n * n).fill(0), turn: 1, chain: null, last: -1 })

export default function TwoShores() {
  const [g, setG] = useSaved('game', fresh(7))
  const games = useRecords('./games')
  const { n, b, turn, chain } = g, winner = chain ? b[chain[0]] : 0
  const place = i => {
    if (winner || i < 0 || b[i]) return
    const next = b.with(i, turn), c = joined(next, n, turn)
    if (c) games.add({ n, won: turn === 1, stones: next.filter(v => v === turn).length })
    setG({ ...g, b: next, turn: 3 - turn, chain: c, last: i })
  }
  useInterval(() => place(answer(b, n)), turn === 2 && !winner ? 500 : null)
  const small = screen.narrow, W = small ? screen.width : screen.width - 330, H = small ? 500 : screen.height
  // On a phone the board stands upright; on a wide screen it lies along the page.
  const r = Math.min((W - 30) / (small ? (n * 1.5 + 0.5) : Math.sqrt(3) * (n * 1.5 - 0.5) + 0.8), (H - 50) / (small ? Math.sqrt(3) * (n * 1.5 - 0.5) + 0.8 : n * 1.5 + 0.5)), s3 = Math.sqrt(3) * r
  const flat = i => { const x = i % n, y = Math.floor(i / n), a = (x + y / 2 - (n - 1) * 0.75) * s3, c = (y - (n - 1) / 2) * 1.5 * r; return small ? [W / 2 + c, H / 2 + a] : [W / 2 + a, H / 2 + c] }
  const hex = ([x, y], k) => Array.from({ length: 6 }, (_, q) => { const a = (q * 60 + (small ? 0 : 30)) * Math.PI / 180; return [x + Math.cos(a) * k, y + Math.sin(a) * k] })
  const press = e => { if (turn !== 1) return; let best = -1, d = r; b.forEach((_, i) => { const q = Math.hypot(flat(i)[0] - e.x, flat(i)[1] - e.y); if (q < d) { d = q; best = i } }); place(best) }
  const coast = b.map((_, i) => ({ i, c: i < n || i >= n * (n - 1) ? YOU : null, d: i % n === 0 || i % n === n - 1 ? IT : null }))
  const say = winner === 1 ? 'Your coasts are joined' : winner ? 'The machine is across' : turn === 1 ? 'Your stone' : 'The machine is looking', mine = games.filter(x => x.n === n)
  const best = mine.filter(x => x.won).map(x => x.stones)
  const board = (
    <Draw w={W} h={H} label="Sea of cells" cursor="pointer" onPress={press}>
      {coast.map(({ i, c, d }) => <Fragment key={'k' + i}>{d && <Poly points={hex([flat(i)[0] + (small ? 0 : i % n ? r * 0.3 : -r * 0.3), flat(i)[1] + (small ? (i % n ? r * 0.3 : -r * 0.3) : 0)], r)} closed fill={IT} />}</Fragment>)}
      {coast.map(({ i, c }) => <Fragment key={'c' + i}>{c && <Poly points={hex([flat(i)[0] + (small ? (i < n ? -r * 0.3 : r * 0.3) : 0), flat(i)[1] + (small ? 0 : i < n ? -r * 0.3 : r * 0.3)], r)} closed fill={YOU} />}</Fragment>)}
      {b.map((v, i) => { const on = chain?.includes(i); return <Fragment key={i}><Poly points={hex(flat(i), r)} closed fill="#0d2329" /><Poly points={hex(flat(i), r * 0.94)} closed fill={v === 1 ? (winner && !on ? '#8c4a3d' : YOU) : v === 2 ? (winner && !on ? '#4d7a70' : IT) : '#1c414c'} motion="smooth" />{(on || i === g.last) && <Circle cx={flat(i)[0]} cy={flat(i)[1]} r={r * (on ? 0.3 : 0.16)} fill="#0d2329" />}</Fragment> })}
    </Draw>
  )
  const panel = (
    <Col w={small ? 'fill' : 290} h={small ? undefined : screen.height} pad={small ? [4, 20, 24, 20] : [44, 0, 40, 44]} gap={small ? 12 : 20}>
      <Text size={small ? 30 : 42} weight={600} leading={1.08} track={-1}>{say}</Text>
      <Text size={15} color="muted" leading={1.55}>{small ? 'Coral runs left to right, mint top to bottom.' : 'You hold the coral coasts, above and below. Lay one stone at a time and join them with an unbroken chain. There is never a draw: one of you must get across.'}</Text>
      {!small && <Space />}
      <Row w="fill" gap={6}>{[5, 7, 9].map(k => <Col key={k} grow h={46} align="center" justify="center" radius={6} bg={k === n ? 'raised' : undefined} border="line" onPress={() => setG(fresh(k))} label={`New sea, ${k} wide`}><Text size={16} weight={500}>{k} × {k}</Text></Col>)}</Row>
      <Button wide size="lg" kind={winner ? 'primary' : 'outline'} onPress={() => setG(fresh(n))}>{winner ? 'Play again' : 'Start again'}</Button>
      <Text size={14} color="muted">{mine.filter(x => x.won).length} of {mine.length} won at this size{best.length ? `, best with ${Math.min(...best)} stones` : ''}</Text>
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height}>{board}{panel}</Col> : <Row w="fill" h={screen.height}>{panel}{board}</Row>
}
