export const page = { title: 'Crossing lights', icon: 'car', about: 'Share out the green at a crossing and watch the queues. A simulation', style: {
  dark: false, colors: { bg: '#e8dcc3', surface: '#f7f0df', raised: '#d8c9a9', line: '#b9a884', text: '#24231f', muted: '#655c48', accent: '#24231f', onAccent: '#f7f0df', good: '#2f8a54', warn: '#a86400', bad: '#c93a25' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 30, hero: 60 }, radius: { control: 8, card: 10 } } }
const ARMS = ['North', 'East', 'South', 'West'], INK = ['#f2f0ea', '#c93a25', '#3565a8', '#e3aa2c', '#24231f', '#7d9a8c'], rnd = n => { const x = Math.sin(n * 27.13 + 4) * 43758.5453; return x - Math.floor(x) }
const cars = (arm, count, t0) => Array.from({ length: count }, (_, i) => ({ id: arm * 1000 + i, ink: Math.floor(rnd(arm * 31 + i) * 6), since: t0 - i * 3 }))
const FIRST = { t: 0, next: 9000, q: [cars(0, 5, 0), cars(1, 9, 0), cars(2, 3, 0), cars(3, 6, 0)], go: [{ id: 1, arm: 0, p: 0.4, ink: 1 }, { id: 2, arm: 2, p: 0.7, ink: 3 }, { id: 3, arm: 0, p: 0.8, ink: 0 }], done: 46, waited: 1196, walk: false, hist: Array.from({ length: 40 }, (_, i) => 18 + Math.round(6 * Math.sin(i / 5) + 5 * rnd(i))) }
// The round: green one way, a pause, green the other way, a pause, and time for people on foot when they ask.
const phase = (t, g, walk) => { const round = g[0] + 4 + g[1] + 4 + (walk ? 14 : 0); let u = t % round; for (const [name, len] of [['ns', g[0]], ['clear', 4], ['ew', g[1]], ['clear2', 4], ['walk', 14]]) { if (u < len) return { name, left: len - u, round }; u -= len } return { name: 'ns', left: g[0], round } }
const step = (g, busy) => s => {
  const t = s.t + 1, ph = phase(t, g, s.walk); let { next, done, waited } = s
  const q = s.q.map((l, a) => rnd(t * 5.1 + a * 17) < busy[a % 2] && l.length < 24 ? [...l, { id: next++, ink: Math.floor(rnd(next) * 6), since: t }] : l), go = s.go.map(c => ({ ...c, p: c.p + 0.34 })).filter(c => c.p < 1.7)
  if (t % 2 === 0) for (const a of ph.name === 'ns' ? [0, 2] : ph.name === 'ew' ? [1, 3] : []) if (q[a].length) { const c = q[a][0]; q[a] = q[a].slice(1); go.push({ ...c, arm: a, p: 0.1 }); done++; waited += t - c.since }
  return { t, next, q, go, done, waited, walk: ph.name === 'walk' && ph.left <= 1 ? false : s.walk, hist: t % 5 ? s.hist : [...s.hist.slice(1), q.reduce((n, l) => n + l.length, 0)] }
}

export default function Crossing() {
  const n = screen.narrow
  const [s, setS] = useState(FIRST)
  const [g, setG] = useSaved('green', [20, 20])
  const [busy, setBusy] = useState([0.18, 0.3])
  const [run, setRun] = useState(true)
  useInterval(() => setS(step(g, busy)), run ? 500 : null)
  const ph = phase(s.t, g, s.walk), W = n ? screen.width - 24 : Math.min(700, screen.height - 60), c = W / 2, u = W / 700, half = 58 * u, wait = s.waited / Math.max(1, s.done)
  const spin = (arm, x, y) => { let a = x, b = y; for (let i = 0; i < arm; i++) [a, b] = [-b, a]; return [c + a, c + b] }
  // Every arm is drawn as if it came from the north and is then turned.
  const car = (arm, along, k) => { const [x, y] = spin(arm, -half / 2, -along), up = arm % 2 === 0, L = 27 * u, B = 15 * u; return <Rect key={k.id} x={x - (up ? B : L) / 2} y={y - (up ? L : B) / 2} w={up ? B : L} h={up ? L : B} r={5 * u} fill={INK[k.ink]} stroke="#24231f" strokeW={1} motion="smooth" /> }
  const light = arm => { const on = ph.name === (arm % 2 ? 'ew' : 'ns'), soon = on && ph.left <= 3, [x, y] = spin(arm, -half - 20 * u, -half - 24 * u); return <Fragment key={arm}><Rect x={x - 14 * u} y={y - 14 * u} w={28 * u} h={28 * u} r={7 * u} fill="#24231f" /><Circle cx={x} cy={y} r={9 * u} fill={soon ? '#f1b53b' : on ? '#54c57c' : '#e8513a'} /></Fragment> }
  const set = (i, v) => setG(g.map((x, k) => k === i ? v : x))
  const long = s.q.map(l => l.length), parts = [['North and south', g[0], 'ns'], ['', 4, 'clear'], ['East and west', g[1], 'ew'], ['', 4, 'clear2'], ...(s.walk ? [['On foot', 14, 'walk']] : [])]
  return (
    <Row w="fill" minH={screen.height} wrap={n} justify="center" align={n ? 'start' : 'center'} gap={n ? 18 : 52} pad={n ? 12 : [36, 26]}>
      <Draw w={W} h={W} radius={10} bg="#a9bf8e" label="The crossing from above">
        {[[90, 90, 60], [610, 120, 46], [120, 600, 52], [590, 590, 70], [190, 180, 34], [520, 200, 30], [210, 520, 30]].map(([x, y, r], i) => <Circle key={i} cx={x * u} cy={y * u} r={r * u} fill={i % 2 ? '#8eab74' : '#98b37e'} />)}
        <Rect x={c - half - 16 * u} y={0} w={half * 2 + 32 * u} h={W} fill="surface" /><Rect x={0} y={c - half - 16 * u} w={W} h={half * 2 + 32 * u} fill="surface" />
        <Rect x={c - half} y={0} w={half * 2} h={W} fill="#575650" /><Rect x={0} y={c - half} w={W} h={half * 2} fill="#575650" />
        {[0, 1, 2, 3].map(a => { const [x1, y1] = spin(a, 0, -half - 34 * u), [x2, y2] = spin(a, 0, -c), [p, q] = spin(a, -half + 3 * u, -half - 32 * u), [r, t] = spin(a, 0, -half - 32 * u); return <Fragment key={a}><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f7f0df" strokeW={2} dash={[12, 12]} /><Line x1={p} y1={q} x2={r} y2={t} stroke="#f7f0df" strokeW={4} cap="butt" />
          {Array.from({ length: 7 }, (_, i) => { const [x, y] = spin(a, -half + (i + 0.5) * half * 2 / 7, -half - 15 * u), up = a % 2 === 0; return <Rect key={i} x={x - (up ? 5 : 11) * u} y={y - (up ? 11 : 5) * u} w={(up ? 10 : 22) * u} h={(up ? 22 : 10) * u} fill={ph.name === 'walk' ? '#ffffff' : '#c9c4b4'} /> })}</Fragment> })}
        {s.q.flatMap((l, a) => l.slice(0, 8).map((k, i) => car(a, half + (54 + i * 33) * u, k)))}{s.go.map(k => car(k.arm, half * 1.6 - k.p * (half * 1.6 + c) / 1.4, k))}
        {[0, 1, 2, 3].map(light)}
        {long.map((l, a) => { const [x, y] = spin(a, half + 44 * u, -c + 40 * u); return <Fragment key={a}><Circle cx={x} cy={y} r={n ? 15 : 21} fill="surface" /><Label x={x} y={y} anchor="center" base="middle" size={n ? 14 : 18} weight={600} color={l > 12 ? 'bad' : 'text'}>{l}</Label></Fragment> })}
      </Draw>
      <Col w={n ? '100%' : 340} gap={22}>
        <Row w="fill" align="end"><Col grow gap={0}><Text size={n ? 56 : 68} weight={600} leading={1} track={-2}>{Math.round(wait)} s</Text><Text color="muted">average wait of {s.done} cars</Text></Col><Button icon={run ? 'pause' : 'play'} label={run ? 'Pause' : 'Run'} onPress={() => setRun(!run)} /></Row>
        <Col w="fill" gap={6}><Row w="fill" h={36} gap={2}>{parts.map(([w, len, id], i) => <Row key={id} grow={len} h="fill" justify="center" radius={3} bg={id.startsWith('clear') ? '#c93a25' : ph.name === id ? 'good' : 'raised'} motion="smooth">{w && <Text size="sm" weight={600} lines={1} color={ph.name === id ? '#ffffff' : 'text'}>{ph.name === id ? `${ph.left} s` : n || s.walk ? w.split(' ')[0] : w}</Text>}</Row>)}</Row><Text size="sm" color="muted">One round takes {ph.round} seconds</Text></Col>
        {['North and south', 'East and west'].map((w, i) => <Col key={w} w="fill" gap={4}><Row w="fill"><Text grow weight={600}>{w}</Text><Text>{g[i]} s green</Text></Row><Slider label={`${w}, green`} min={6} max={60} value={g[i]} color="good" onChange={v => set(i, v)} /><Row w="fill" gap={10}><Text size="sm" color="muted" w={86}>{Math.round(busy[i] * 240)} cars/min</Text><Col grow><Slider label={`${w}, traffic`} min={0.02} max={0.5} step={0.02} value={busy[i]} color="muted" onChange={v => setBusy(busy.map((b, k) => k === i ? v : b))} /></Col></Row></Col>)}
        <Button wide kind={s.walk ? 'plain' : 'primary'} icon="walk" onPress={() => setS(q => ({ ...q, walk: !q.walk }))}>{s.walk ? 'People will cross after this round' : 'Press to walk'}</Button>
        <Col w="fill" gap={4}><Row w="fill"><Text size="sm" color="muted" grow>Cars waiting, last minutes</Text><Text size="sm" weight={600}>{long.reduce((a, b) => a + b, 0)}</Text></Row><Draw w="fill" h={56} label="Cars waiting">{({ w, h }) => s.hist.map((v, i) => <Rect key={i} x={i * w / 40} y={h - v / 60 * h} w={w / 40 - 2} h={Math.max(1, v / 60 * h)} fill={v > 36 ? 'bad' : 'text'} />)}</Draw></Col>
      </Col>
    </Row>
  )
}
