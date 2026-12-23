export const page = { title: 'Life in two inks', icon: 'grid', about: "Conway's game of life, printed", style: {
  dark: false, colors: { bg: '#f8ded3', surface: '#fbeae3', raised: '#f3c9b9', line: '#e2a994', text: '#1d2a8f', muted: '#4b549c', accent: '#1d2a8f', onAccent: '#fbeae3' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 999, card: 0 } } }
export const samples = { './prints': [
  { name: 'Glider gun', rows: ['24.o', '22.o1.o', '12.2o6.2o12.2o', '11.o3.o4.2o12.2o', '2o8.o5.o3.2o', '2o8.o3.o1.2o4.o1.o', '10.o5.o7.o', '11.o3.o', '12.2o'] },
  { name: 'R-pentomino', rows: ['1.2o', '2o', '1.o'] }, { name: 'Pulsar', rows: ['2.3o3.3o', '', 'o4.o1.o4.o', 'o4.o1.o4.o', 'o4.o1.o4.o', '2.3o3.3o', '', '2.3o3.3o', 'o4.o1.o4.o', 'o4.o1.o4.o', 'o4.o1.o4.o', '', '2.3o3.3o'] },
  { name: 'Acorn', rows: ['1.o', '3.o', '2o2.3o'] }] }

// The world is a ring of 80 by 80 cells. A cell is the number y * 80 + x; `live` lists those alive.
const N = 80, ALL = N * N, wrap = v => ((v % N) + N) % N
const unpack = rows => {
  const cells = rows.map(r => [...r.matchAll(/(\d*)([.o])/g)].flatMap(m => Array(Number(m[1] || 1)).fill(m[2]))), wide = Math.max(...cells.map(r => r.length))
  return cells.flatMap((r, y) => r.map((c, x) => c === 'o' ? wrap(40 - (rows.length >> 1) + y) * N + wrap(40 - (wide >> 1) + x) : -1)).filter(v => v >= 0)
}
const pack = live => {
  const xs = live.map(c => c % N), ys = live.map(c => Math.floor(c / N)), left = Math.min(...xs), on = new Set(live), rows = []
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) rows.push(Array.from({ length: Math.max(...xs) - left + 1 }, (_, i) => on.has(y * N + left + i) ? 'o' : '.').join('').replace(/\.+$/, ''))
  return rows
}
function next(live) {
  const near = new Map(), on = new Set(live), out = []
  for (const c of live) {
    const x = c % N, y = c - x, l = x ? x - 1 : N - 1, r = x < N - 1 ? x + 1 : 0, up = y ? y - N : ALL - N, down = y < ALL - N ? y + N : 0
    for (const k of [up + l, up + x, up + r, y + l, y + r, down + l, down + x, down + r]) near.set(k, (near.get(k) ?? 0) + 1)
  }
  for (const [k, v] of near) if (v === 3 || (v === 2 && on.has(k))) out.push(k)
  return out
}
const first = () => { let live = unpack(['1.2o', '2o', '1.o']), was = live, past = []; for (let i = 0; i < 130; i++) { was = live; live = next(live); past.push(live.length) } return { live, was, past, age: 130 } }

export default function LifeInTwoInks() {
  const prints = useRecords('./prints')
  const [sheet, setSheet] = useState(first)
  const [run, setRun] = useState(false)
  const [pen, setPen] = useState(true)
  const [name, setName] = useState(null)
  const n = screen.narrow, { live, was, past, age } = sheet, old = new Set(was)
  const tick = () => setSheet(s => { const l = next(s.live); return { live: l, was: s.live, past: [...s.past.slice(-159), l.length], age: s.age + 1 } })
  useInterval(tick, run ? 110 : null)
  useKey('space', () => setRun(!run))
  const lay = rows => { const l = unpack(rows); setSheet({ live: l, was: l, past: [l.length], age: 0 }); setRun(false) }
  const cols = n ? 26 : 66
  const draw = e => {
    const u = e.w / cols, rows = e.h / u, k = wrap(Math.floor(e.y / u) + 40 - Math.floor(rows / 2)) * N + wrap(Math.floor(e.x / u) + 40 - (cols >> 1)), has = live.includes(k), put = e.phase === undefined || e.phase === 'start' ? !has : pen
    if (e.phase !== 'move') setPen(put)
    if (has !== put) setSheet({ ...sheet, live: put ? [...live, k] : live.filter(c => c !== k) })
  }
  const keep = () => { if (name?.trim() && live.length) prints.add({ name: name.trim(), rows: pack(live) }); setName(null) }
  const paper = ({ w, h }) => {
    const u = w / cols, mid = Math.floor(h / u / 2)
    const dots = (list, q, off = 0) => list.map(c => {
      const x = wrap(c % N - 40 + (cols >> 1)), y = wrap(Math.floor(c / N) - 40 + mid), r = u * q, cx = (x + 0.5) * u + off, cy = (y + 0.5) * u + off
      return x < cols && y * u < h ? `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z` : ''
    }).join('') || 'M0 0'
    return (<><Path d={dots(was, 0.5, 2.5)} fill="#ff6f4f" opacity={0.85} /><Path d={dots(live, 0.42)} fill="text" opacity={0.9} /><Path d={dots(live.filter(c => !old.has(c)), 0.16)} fill="#f8ded3" /></>)
  }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Draw w="fill" h={screen.height - (n ? 296 : 128)} label="Paper: press or drag to set cells" cursor="crosshair" onPress={draw} onDrag={draw}>{paper}</Draw>
      <Row w="fill" pad={n ? 18 : [36, 0]} minH={n ? 296 : 128} gap={n ? 14 : 36} border="text" borders="t" borderW={3} wrap={n} align="center">
        <Row gap={8}>
          <Button kind="primary" size="lg" icon={run ? 'pause' : 'play'} onPress={() => setRun(!run)}>{run ? 'Stop' : 'Print on'}</Button>
          <Button size="lg" kind="outline" onPress={tick}>One step</Button>
          <Button size="lg" kind="quiet" icon="trash" label="Blank paper" onPress={() => { setSheet({ live: [], was: [], past: [], age: 0 }); setRun(false) }} />
        </Row>
        <Row gap={24} w={n ? '100%' : undefined}>
          <Col gap={0}><Text size={34} font="black" leading={1}>{age}</Text><Text size="sm" color="muted">generations</Text></Col>
          <Col gap={0}><Text size={34} font="black" leading={1} color="#c43d1d">{live.length}</Text><Text size="sm" color="muted">alive</Text></Col>
          {past.length > 2 && <Spark values={past} w={n ? 110 : 130} h={44} color="#c43d1d" />}
        </Row>
        <Row grow={!n} w={n ? '100%' : undefined} gap={6} justify={n ? 'start' : 'end'} wrap>
          {prints.slice(-6).map(p => <Button key={p.id} size="sm" kind="outline" onPress={() => lay(p.rows)}>{p.name}</Button>)}
          {name === null ? <Button size="sm" kind="quiet" icon="plus" onPress={() => setName('')}>Keep this</Button>
            : <Input w={170} focus placeholder="Name it" value={name} onChange={setName} onEnter={keep} />}
          {prints.length > 4 && <Button size="sm" kind="quiet" onPress={() => prints.remove(prints.at(-1).id)}>Remove {prints.at(-1).name}</Button>}
        </Row>
      </Row>
    </Col>
  )
}
