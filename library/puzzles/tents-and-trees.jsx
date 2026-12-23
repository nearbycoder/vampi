export const page = { title: 'A tent to a tree', icon: 'tent', about: 'Pitch one tent beside each tree, none touching', style: {
  dark: false, colors: { bg: '#d5e5a8', surface: '#e6f0c8', raised: '#bfd488', line: '#a3bb6a', text: '#1f3a1c', muted: '#52683c', accent: '#e85d1f', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 22, card: 12 } } }
export const samples = { './camps': [{ n: 6, secs: 48 }, { n: 8, secs: 171 }, { n: 8, secs: 139 }] }

const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, TENTS = { 6: 7, 8: 12, 10: 19 }
const side = (i, n) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n].filter(j => j >= 0 && j < n * n)
const round = (i, n) => [-1, 0, 1].flatMap(y => [-1, 0, 1].map(x => [i % n + x, Math.floor(i / n) + y])).filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n).map(([x, y]) => y * n + x).filter(j => j !== i)
// Walks from tree to tree and counts the different camps that keep every rule.
function camps(n, trees, rows, cols, most) {
  const no = Array(n * n).fill(0), r = [...rows], c = [...cols], found = new Set(), pitched = new Set(); let tries = 0
  trees.forEach(t => { no[t] = 9 })
  const left = new Set(trees), near = new Map(trees.map(t => [t, side(t, n)])), about = Array.from({ length: n * n }, (_, i) => round(i, n))
  const go = () => {
    if (found.size >= most || ++tries > 6000) return
    if (!left.size) { found.add([...pitched].sort((a, b) => a - b).join()); return }
    let best = null, ways = null
    for (const t of left) { const w = near.get(t).filter(i => !no[i] && r[Math.floor(i / n)] > 0 && c[i % n] > 0); if (!ways || w.length < ways.length) { best = t; ways = w } if (!w.length) return }
    left.delete(best)
    for (const i of ways) {
      const y = Math.floor(i / n), x = i % n
      no[i]++; about[i].forEach(j => { no[j]++ }); r[y]--; c[x]--; pitched.add(i)
      go()
      no[i]--; about[i].forEach(j => { no[j]-- }); r[y]++; c[x]++; pitched.delete(i)
    }
    left.add(best)
  }
  go()
  return tries > 6000 ? most : found.size
}
function plant(n, seed) {
  let s = seed % 2147483646 + 1
  const r = k => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * k)
  for (;;) {
    const tents = [], trees = [], taken = new Set()
    for (let k = 0; k < 400 && tents.length < TENTS[n]; k++) {
      const i = r(n * n); if (taken.has(i) || round(i, n).some(j => tents.includes(j))) continue
      const spots = side(i, n).filter(j => !taken.has(j)); if (!spots.length) continue
      const t = spots[r(spots.length)]; tents.push(i); trees.push(t); taken.add(i); taken.add(t)
    }
    if (tents.length < TENTS[n]) continue
    const rows = Array.from({ length: n }, (_, y) => tents.filter(i => Math.floor(i / n) === y).length), cols = Array.from({ length: n }, (_, x) => tents.filter(i => i % n === x).length)
    if (camps(n, trees, rows, cols, 2) === 1) return { n, trees, tents: tents.sort((a, b) => a - b), rows, cols, marks: Array(n * n).fill(0), done: false }
  }
}
const FIRST = plant(8, 9)

export default function TentsAndTrees() {
  const [g, setG] = useSaved('field', FIRST)
  const [secs, setSecs] = useState(0)
  const [paint, setPaint] = useState(null)
  const done = useRecords('./camps')
  const { n, trees, tents, rows, cols, marks } = g, set = useMemo(() => new Set(trees), [trees])
  useInterval(() => setSecs(s => s + 1), g.done ? null : 1000)
  const start = k => { setG(plant(k, Math.floor(Math.random() * 2e9))); setSecs(0) }
  const put = next => { const over = tents.every(i => next[i] === 2) && next.filter(v => v === 2).length === tents.length; if (over && !g.done) done.add({ n, secs: Math.max(1, secs) }); setG({ ...g, marks: next, done: over }) }
  const mine = marks.flatMap((v, i) => v === 2 ? [i] : []), touch = i => round(i, n).some(j => marks[j] === 2), alone = i => !side(i, n).some(j => set.has(j))
  const inRow = y => mine.filter(i => Math.floor(i / n) === y).length, inCol = x => mine.filter(i => i % n === x).length
  const small = screen.narrow, size = small ? screen.width - 12 : Math.min(screen.height - 24, screen.width - 420), m = small ? 28 : 46, c = (size - m) / n
  const cell = e => { const x = Math.floor((e.x - m) / c), y = Math.floor((e.y - m) / c); return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x }
  const press = e => {
    if (g.done) return
    const x = Math.floor((e.x - m) / c), y = Math.floor((e.y - m) / c), i = cell(e)
    if (i >= 0) { if (!set.has(i)) put(marks.with(i, (marks[i] + 1) % 3)); return }
    // A press on a number mows the rest of its line.
    put(marks.map((v, j) => !v && !set.has(j) && (x < 0 ? Math.floor(j / n) === y : j % n === x) ? 1 : v))
  }
  const drag = e => { const i = cell(e); if (e.phase === 'start') { setPaint(i >= 0 && !set.has(i) && marks[i] < 2 ? 1 - marks[i] : null); return } if (paint !== null && i >= 0 && !set.has(i) && marks[i] < 2 && marks[i] !== paint && !g.done) setG({ ...g, marks: marks.with(i, paint) }); if (e.phase === 'end') setPaint(null) }
  const field = (
    <Draw w={size} h={size} label="Field" cursor="pointer" onPress={press} onDrag={drag}>
      {marks.map((v, i) => <Rect key={i} x={m + i % n * c} y={m + Math.floor(i / n) * c} w={c + 0.5} h={c + 0.5} fill={v || set.has(i) ? ((i + Math.floor(i / n)) % 2 ? '#a9c768' : '#b1ce70') : (i + Math.floor(i / n)) % 2 ? '#e6f0c8' : '#eef6d6'} motion="smooth" />)}
      {rows.map((v, y) => <Label key={'r' + y} x={m / 2 - 2} y={m + (y + 0.5) * c} anchor="center" base="middle" size={small ? 17 : 24} weight={800} color={inRow(y) > v ? 'accent' : 'text'} opacity={inRow(y) === v ? 0.35 : 1}>{v}</Label>)}
      {cols.map((v, x) => <Label key={'c' + x} x={m + (x + 0.5) * c} y={m / 2 - 2} anchor="center" base="middle" size={small ? 17 : 24} weight={800} color={inCol(x) > v ? 'accent' : 'text'} opacity={inCol(x) === v ? 0.35 : 1}>{v}</Label>)}
      {trees.map(t => { const x = m + (t % n + 0.5) * c, y = m + (Math.floor(t / n) + 0.5) * c, r = c * 0.36; return <Fragment key={'t' + t}><Circle cx={x + r * 0.35} cy={y + r * 0.4} r={r} fill="#5f7d31" opacity={0.45} />{[[-0.35, 0.2, 0.62], [0.38, 0.15, 0.6], [0, -0.38, 0.62], [0.02, 0.1, 0.66]].map(([a, b, q], k) => <Circle key={k} cx={x + a * r} cy={y + b * r} r={q * r} fill={['#2d5a2a', '#275024', '#3a6d33', '#33632e'][k]} />)}<Circle cx={x - r * 0.2} cy={y - r * 0.45} r={r * 0.24} fill="#5c9147" /></Fragment> })}
      {mine.map(i => { const x = m + (i % n + 0.5) * c, y = m + (Math.floor(i / n) + 0.5) * c, q = c * 0.34, bad = touch(i) || alone(i); return <Fragment key={'m' + i}><Poly points={[[x - q + 5, y + q * 0.85 + 5], [x + q * 0.2 + 8, y - q + 8], [x + q + 9, y + q * 0.85 + 5]]} closed fill="#5f7d31" opacity={0.4} /><Poly points={[[x - q, y + q * 0.8], [x, y - q * 0.95], [x + q, y + q * 0.8]]} closed fill={bad ? '#7d2417' : '#e85d1f'} /><Poly points={[[x, y - q * 0.95], [x + q, y + q * 0.8], [x + q * 0.34, y + q * 0.8]]} closed fill={bad ? '#5e180d' : '#bf4310'} /><Poly points={[[x, y - q * 0.3], [x - q * 0.3, y + q * 0.8], [x + q * 0.34, y + q * 0.8]]} closed fill="#3b1a0c" /></Fragment> })}
    </Draw>
  )
  const best = done.filter(q => q.n === n).map(q => q.secs), wrong = mine.filter(i => touch(i) || alone(i)).length
  const words = (
    <Col w={small ? 'fill' : 320} gap={small ? 10 : 20} pad={small ? [16, 0] : 0}>
      <Row w="fill" align="end"><Text grow size={small ? 30 : 54} weight={900} leading={1} track={-1}>{g.done ? 'Camp is up' : 'A tent to a tree'}</Text>{small && <Text size={18} weight={700}>{clock(secs)}</Text>}</Row>
      <Text size={small ? 15 : 17} leading={1.45} color="muted">{g.done ? `${tents.length} tents in ${clock(done.at(-1)?.secs ?? secs)}.` : wrong ? 'A dark tent touches another, or has no tree beside it.' : small ? 'Press for grass, again for a tent. Numbers count tents.' : 'Each tree has its own tent right beside it. Tents never touch, not even at a corner. The numbers count the tents in a line. Press once for mown grass, twice for a tent.'}</Text>
      {!small && <Row gap={34}><Col gap={0}><Text size={44} weight={900} leading={1.1}>{tents.length - mine.length}</Text><Text size={15} color="muted">to pitch</Text></Col><Col gap={0}><Text size={44} weight={900} leading={1.1}>{clock(secs)}</Text><Text size={15} color="muted">{best.length ? `best ${clock(Math.min(...best))}` : 'no best yet'}</Text></Col></Row>}
      <Row gap={8}>{[6, 8, 10].map(k => <Button key={k} size="lg" kind={k === n && !g.done ? 'plain' : k === n ? 'primary' : 'outline'} onPress={() => start(k)} label={`New ${k} by ${k}`}>{k} × {k}</Button>)}</Row>
      <Button kind="quiet" size="lg" onPress={() => { setG({ ...g, marks: marks.map(() => 0), done: false }); setSecs(0) }}>Clear this field</Button>
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height} align="center" gap={14} pad={[0, 10]}>{field}{words}</Col> : <Row w="fill" minH={screen.height} justify="center" gap={50}>{field}{words}</Row>
}
