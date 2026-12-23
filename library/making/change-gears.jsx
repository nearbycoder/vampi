export const page = { title: 'Change gears', icon: 'gear', about: 'Cut any thread with the gears in the box', style: {
  dark: false, colors: { bg: '#8fae9b', surface: '#c4d5c8', raised: '#7c9c89', line: '#587866', text: '#10211a', muted: '#2c4a3c', accent: '#f4efdd', onAccent: '#10211a', bad: '#7d1d12' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 4, card: 8 }, sizes: { sm: 14, md: 16, lg: 19 } } }
const BOX = [20, 24, 25, 28, 30, 32, 35, 36, 40, 44, 45, 48, 50, 52, 54, 55, 56, 57, 60, 63, 65, 66, 70, 71, 72, 75, 80, 95, 100, 120, 127]
const OWN = [20, 24, 28, 30, 32, 36, 40, 45, 48, 50, 52, 55, 60, 65, 70, 80, 127]
const LEADS = [['3 mm', 3], ['4 mm', 4], ['6 mm', 6], ['8 to the inch', 3.175], ['4 to the inch', 6.35]]
const THREADS = { Metric: [.5, .7, .75, .8, 1, 1.25, 1.5, 1.75, 2, 2.5, 3], 'To the inch': [40, 32, 28, 24, 20, 19, 18, 16, 14, 11, 10, 8] }

// Driver A turns B; C sits on B's shaft and turns D, which turns the leadscrew. The sums need A×C over B×D.
const search = (own, want) => {
  const pairs = own.flatMap(a => own.filter(b => b !== a).map(b => [a / b, a, b])).sort((p, q) => p[0] - q[0]), out = []
  for (const [r, a, b] of pairs) {
    const goal = want / r; let lo = 0,
      hi = pairs.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (pairs[m][0] < goal) lo = m + 1; else hi = m }
    for (let i = Math.max(0, lo - 5); i < Math.min(pairs.length, lo + 6); i++) { const [q, c, d] = pairs[i]; if (c !== a && c !== b && d !== a && d !== b && a + b > c + 15 && c + d > b + 15) { const off = r * q / want - 1; out.push({ a, b, c, d, off, far: off < 0 ? -off : off, sum: a + b + c + d }) } }
  }
  // The nearest five, the same wheels in another order left out. Only near ones are sorted.
  const near = [.0002, .005, Infinity].map(most => out.filter(o => o.far < most)).find(l => l.length > 60) ?? out, seen = new Set(), best = []
  for (const o of near.sort((x, y) => x.far - y.far || x.sum - y.sum)) { const k = `${Math.min(o.a, o.c)} ${Math.max(o.a, o.c)}/${Math.min(o.b, o.d)} ${Math.max(o.b, o.d)}`; if (seen.has(k)) continue; seen.add(k); best.push(o); if (best.length === 5) break }
  return best
}
const gear = (cx, cy, z, m, turn) => { const r = z * m / 2, out = []; for (let i = 0; i < z; i++) { const p = 2 * Math.PI / z, a = turn + i * p, q = (k, s) => `${(cx + Math.cos(a + k * p) * s).toFixed(1)} ${(cy + Math.sin(a + k * p) * s).toFixed(1)}`; out.push(`${i ? 'L' : 'M'}${q(-.27, r - m * 1.15)}L${q(-.13, r + m * .95)}L${q(.13, r + m * .95)}L${q(.27, r - m * 1.15)}`) } return out.join('') + 'Z' }

export default function ChangeGears() {
  const n = screen.narrow, [kind, setKind] = useSaved('kind', 'Metric'), [want, setWant] = useSaved('want', 1.25),
    [lead, setLead] = useSaved('lead', 3), [own, setOwn] = useSaved('own', OWN), [pick, setPick] = useState(0), [spin, setSpin] = useState(0),
    [run, setRun] = useState(false)
  const pitch = kind === 'Metric' ? want : 25.4 / want, best = useMemo(() => search(own, pitch / lead), [own, pitch, lead]), g = best[pick] ?? best[0]
  useInterval(() => setSpin(s => s + .02), run ? 50 : null)
  const W = screen.width, H = n ? 300 : 400,
    m = g ? Math.min((W - (n ? 16 : 96)) / (g.a + g.b / 2 + g.c / 2 + g.d + 3), (H - (n ? 16 : 24)) / (Math.max(g.a, g.b, g.c, g.d) + 3)) : 1
  const real = g ? pitch * (1 + g.off) : 0, err = g ? Math.abs(real - pitch) / pitch * 300 : 0, y = H / 2
  // Along the row: A and B mesh, C rides on B, C and D mesh.
  const span = g ? (g.a / 2 + (g.a + g.b) / 2 + (g.c + g.d) / 2 + g.d / 2) * m : 0, xa = (W - span) / 2 + (g ? g.a * m / 2 : 0),
    xb = g ? xa + (g.a + g.b) * m / 2 : 0, xd = g ? xb + (g.c + g.d) * m / 2 : 0
  const tb = g ? -spin * g.a / g.b + Math.PI + Math.PI / g.b : 0, td = g ? -(tb) * g.c / g.d + Math.PI + Math.PI / g.d : 0
  const hub = g ? Math.max(5 * m, n ? 22 : 36) : 0,
    Wheel = ({ x, z, turn, ink }) => <><Path d={gear(x, y, z, m, turn)} fill={ink} stroke="#10211a" strokeW={1.2} /><Circle cx={x} cy={y} r={z * m * .5 - m * 2.2} stroke="#10211a" strokeW={1} opacity={.35} /></>
  // The names stand on the hub, or over the wheel if it is smaller than its name.
  const Hub = ({ x, z, names }) => { const fits = z * m / 2 - 2 * m > hub; return <><Circle cx={x} cy={y} r={fits ? hub : 5 * m} fill="bg" stroke="#10211a" strokeW={1.5} />{names.map((l, i) => <Label key={l} x={x} y={fits ? y + (i - (names.length - 1) / 2) * (n ? 15 : 24) : y - z * m / 2 - m - 8 - i * 20} anchor="center" base="middle" size={n ? 13 : 20} weight={700} color="text">{l}</Label>)}</> }
  return (
    <Col w="fill" minH={screen.height} gap={n ? 18 : 24} pad={[0, 0, 28, 0]}>
      <Row w="fill" wrap={n} align="end" gap={n ? 10 : 32} pad={n ? [16, 18, 0, 16] : [36, 48, 0, 48]}>
        <Text size={n ? 46 : 78} weight={700} leading={.95} track={-2} grow minW={280}>{kind === 'Metric' ? `${want} mm pitch` : `${want} to the inch`}</Text>
        <Col gap={0} w="hug" minW={n ? 280 : 0}><Text size={19} weight={600}>{!g ? 'No set of four will do' : Math.abs(g.off) < 1e-6 ? 'Exact' : `Cuts ${real.toFixed(4)} mm`}</Text><Text color="muted">{!g ? 'Tick more gears below' : Math.abs(g.off) < 1e-6 ? 'A turns with the spindle, D with the leadscrew' : `${err.toFixed(2)} mm out over 300 mm of thread`}</Text></Col>
      </Row>
      <Draw w={W} h={H} label="The gear train. Tap to turn it" cursor="pointer" onPress={() => setRun(!run)}>
        {g && <><Wheel x={xd} z={g.d} turn={td} ink="#c4d5c8" /><Wheel x={xb} z={Math.max(g.b, g.c)} turn={tb} ink={g.b >= g.c ? '#e9e3cc' : '#c4d5c8'} /><Wheel x={xb} z={Math.min(g.b, g.c)} turn={tb} ink={g.b >= g.c ? '#c4d5c8' : '#e9e3cc'} /><Wheel x={xa} z={g.a} turn={spin} ink="#e9e3cc" />
          <Hub x={xa} z={g.a} names={[`A ${g.a}`]} /><Hub x={xb} z={Math.min(g.b, g.c)} names={[`B ${g.b}`, `C ${g.c}`]} /><Hub x={xd} z={g.d} names={[`D ${g.d}`]} /></>}
      </Draw>
      <Row w="fill" wrap={n} align="start" gap={n ? 22 : 48} pad={[n ? 16 : 48, 0]}>
        <Col grow minW={280} gap={14}>
          <Row w="fill" gap={18}>{Object.keys(THREADS).map(k => <Text key={k} size={18} weight={600} underline={k === kind} color={k === kind ? 'text' : 'muted'} onPress={() => { setKind(k); setWant(k === 'Metric' ? 1.25 : 20); setPick(0) }}>{k}</Text>)}</Row>
          <Row w="fill" wrap gap={6}>{THREADS[kind].map(t => <Row key={t} h={40} minW={50} justify="center" pad={[8, 0]} radius={4} bg={t === want ? 'text' : 'surface'} onPress={() => { setWant(t); setPick(0) }} label={`${t}`}><Text weight={600} color={t === want ? 'surface' : 'text'}>{t}</Text></Row>)}</Row>
          <Row w="fill"><Text grow>Leadscrew</Text><Select w={170} label="Leadscrew" value={lead} options={LEADS.map(([label, value]) => ({ label, value }))} onChange={v => { setLead(v); setPick(0) }} /></Row>
        </Col>
        <Col w={n ? 'fill' : 320} minW={280} gap={0}>{best.map((b, i) => <Row key={i} w="fill" h={42} gap={10} pad={[10, 0]} radius={4} bg={b === g ? 'surface' : undefined} onPress={() => setPick(i)} label={`${b.a} ${b.b} ${b.c} ${b.d}`}><Text grow weight={600} size={17}>{b.a}/{b.b} × {b.c}/{b.d}</Text><Text>{Math.abs(b.off) < 1e-6 ? 'exact' : `${(b.off * 100).toFixed(3)}%`}</Text></Row>)}</Col>
        <Col w={n ? 'fill' : 330} minW={280} gap={10}><Text weight={600}>In your box</Text><Row w="fill" wrap gap={5}>{BOX.map(z => { const have = own.includes(z); return <Row key={z} w={n ? 42 : 36} h={n ? 38 : 30} justify="center" radius={15} bg={have ? 'surface' : undefined} border="line" onPress={() => { setOwn(have ? own.filter(x => x !== z) : [...own, z].sort((a, b) => a - b)); setPick(0) }} label={`${z} teeth, ${have ? 'in the box' : 'missing'}`}><Text size={14} weight={have ? 700 : 400} color={have ? 'text' : 'muted'}>{z}</Text></Row> })}</Row></Col>
      </Row>
    </Col>
  )
}
