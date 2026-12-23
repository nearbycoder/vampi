export const page = { title: 'Station chart', icon: 'wind', about: 'Twelve weather stations and the lines between them. Sample readings', style: {
  dark: false, colors: { bg: '#f1ead7', surface: '#f8f3e4', raised: '#e4dac0', line: '#c3b797', text: '#23211c', muted: '#6a6350', accent: '#1d4e89', onAccent: '#ffffff', good: '#2e6b4a', warn: '#9a5a00', bad: '#b6322a' },
  fonts: { body: 'type', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 34, hero: 60 }, radius: { control: 2, card: 0 } } }
// A made-up island, 100 by 78 units.
const COAST = Array.from({ length: 120 }, (_, i) => { const a = i * Math.PI / 60, r = 29 + 3 * Math.sin(2 * a + 1) + 2.4 * Math.sin(5 * a) + 1.5 * Math.sin(9 * a + 2); return `${i ? 'L' : 'M'}${(50 + Math.cos(a) * r * 1.12).toFixed(1)} ${(39 + Math.sin(a) * r).toFixed(1)}` }).join('') + 'Z'
const STATIONS = [['Skerry', 12, 12, 4], ['Norhead', 45, 12, 1], ['Ram Point', 71, 21, 2], ['Oakmoor', 34, 28, 5], ['High Cairn', 53, 32, -3], ['Easting', 78, 40, 3], ['Lantern Bay', 26, 45, 6], ['Mid Vale', 45, 48, 5], ['Fellgate', 63, 52, 2], ['South Mole', 48, 67, 7], ['Tern Rock', 10, 63, 6], ['Outer Bank', 88, 66, 4]]
const low = t => [-14 + t * 4.6, 58 - t * 1.5], deep = t => 24 + 8 * Math.sin(t / 24 * Math.PI)
const base = (x, y, t) => { const [a, b] = low(t), r = ((x - a) ** 2 + ((y - b) * 1.15) ** 2) / 1500; return 1019 - y * 0.05 - deep(t) * Math.exp(-r) }
const field = (x, y, t, fix) => { let s = 0, sum = 0.004; for (const q of STATIONS) { const a = x - q[1], b = y - q[2], w = 1 / (a * a + b * b + 8); sum += w; s += w * (fix[q[0]] ?? 0) } return base(x, y, t) + s / sum }
const wind = (x, y, t, fix) => { const e = 2, gx = (field(x + e, y, t, fix) - field(x - e, y, t, fix)) / 4, gy = (field(x, y + e, t, fix) - field(x, y - e, t, fix)) / 4, kn = Math.min(65, Math.hypot(gx, gy) * 62 + 3); return { kn: Math.round(kn / 5) * 5, from: (Math.atan2(gx, gy) * 180 / Math.PI + 25 + 720) % 360 } }
const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
// Lines of equal pressure, square by square over a grid.
const isobars = (t, fix) => {
  const N = 30, M = 24, g = Array.from({ length: M + 1 }, (_, j) => Array.from({ length: N + 1 }, (_, i) => field(i * 100 / N, j * 78 / M, t, fix))), out = Array.from({ length: 14 }, (_, k) => ({ v: 980 + k * 4, d: '', mark: null }))
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = g[j][i], b = g[j][i + 1], c = g[j + 1][i + 1], e = g[j + 1][i], low = Math.min(a, b, c, e), high = Math.max(a, b, c, e)
    // Only the lines between the lowest and the highest corner cross this square.
    for (let k = Math.max(0, Math.floor((low - 980) / 4)); k < 14 && 980 + k * 4 <= high; k++) { const line = out[k], v = line.v, hit = []
      if (a < v !== b < v) hit.push([(i + (v - a) / (b - a)) * 100 / N, j * 78 / M])
      if (b < v !== c < v) hit.push([(i + 1) * 100 / N, (j + (v - b) / (c - b)) * 78 / M])
      if (c < v !== e < v) hit.push([(i + 1 - (v - c) / (e - c)) * 100 / N, (j + 1) * 78 / M])
      if (e < v !== a < v) hit.push([i * 100 / N, (j + 1 - (v - e) / (a - e)) * 78 / M])
      if (hit.length < 2) continue
      const [p, q] = hit; line.d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; if (p[1] < 74 && p[0] > 4 && p[0] < 94 && (!line.mark || Math.abs(p[1] - 5) < Math.abs(line.mark[1] - 5))) line.mark = p } }
  return out.filter(l => l.d)
}
const barb = (x, y, w) => { const a = (w.from - 90) * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), at = r => [x + ux * r, y + uy * r]; let d = `M${at(1.1).join(' ')}L${at(7.5).join(' ')}`, r = 7.5, k = w.kn; const side = l => { const [p, q] = at(r); d += `M${p} ${q}L${p - uy * l + ux * l * 0.35} ${q + ux * l + uy * l * 0.35}`; r -= 1.3 }; while (k >= 10) { side(3); k -= 10 } if (k >= 5) { if (r > 7) r -= 1.3; side(1.6) } return d }

export default function Stations() {
  const n = screen.narrow
  const [t, setT] = useState(9)
  const [run, setRun] = useState(false)
  const [pick, setPick] = useState(4)
  const [fix, setFix] = useSaved('corrections', {})
  const [show, setShow] = useSaved('show', 'Pressure')
  useInterval(() => setT(v => v >= 24 ? 0 : v + 0.5), run ? 500 : null)
  const lines = useMemo(() => isobars(t, fix), [t, fix])
  const seen = STATIONS.map(([name, x, y, warm]) => ({ name, x, y, p: field(x, y, t, fix) + (fix[name] ?? 0) * 0.05, w: wind(x, y, t, fix), c: warm + 3 * Math.sin((t - 9) / 24 * 2 * Math.PI) + (low(t)[0] > x ? -2 : 1.5) }))
  const s = seen[pick], day = Array.from({ length: 25 }, (_, h) => field(s.x, s.y, h, fix)), bottom = Math.min(...day), hour = String(Math.floor(t)).padStart(2, '0') + (t % 1 ? ':30' : ':00'), storm = seen.filter(q => q.w.kn >= 35)
  const change = d => setFix({ ...fix, [s.name]: Math.max(-12, Math.min(12, (fix[s.name] ?? 0) + d)) })
  const W = n ? screen.width - 24 : Math.min(760, screen.width - 430), H = Math.round(W * 0.78), [lx, ly] = low(t)
  return (
    <Row w="fill" minH={screen.height} wrap={n} justify="center" align={n ? 'start' : 'center'} gap={n ? 18 : 36} pad={n ? 12 : [32, 26]}>
      <Col w={W} gap={12}>
        <Draw w={W} h={H} view={[100, 78]} bg="#d8e5de" label="Weather chart">
          <Path d={Array.from({ length: 9 }, (_, i) => `M${i * 10 + 10} 0V78`).join('') + Array.from({ length: 7 }, (_, i) => `M0 ${i * 10 + 10}H100`).join('')} stroke="#a9bfb5" strokeW={0.15} />
          <Path d={COAST} fill="#efe3bd" stroke="#7b6e49" strokeW={0.35} />
          {lines.map(l => <Path key={l.v} d={l.d} stroke="#23211c" strokeW={l.v % 20 ? 0.28 : 0.6} />)}
          {lines.map(l => l.mark && <Fragment key={l.v}><Rect x={l.mark[0] - 3.6} y={l.mark[1] - 1.5} w={7.2} h={3} fill="#e4e7d6" /><Label x={l.mark[0]} y={l.mark[1]} anchor="center" base="middle" size={2.5} color="#23211c">{l.v}</Label></Fragment>)}
          {lx > 2 && lx < 98 && <Label x={lx} y={ly + 2} anchor="center" size={8} font="didone" weight={700} color="bad">L</Label>}
          {seen.map((q, i) => <Fragment key={q.name}>
            <Path d={barb(q.x, q.y, q.w)} stroke="accent" strokeW={0.42} /><Circle cx={q.x} cy={q.y} r={i === pick ? 1.9 : 1.2} fill={i === pick ? 'bad' : fix[q.name] ? 'accent' : '#f8f3e4'} stroke="#23211c" strokeW={0.35} />
            <Label x={q.x + (q.w.from < 180 ? -2.4 : 2.4)} y={q.y + (q.w.from > 90 && q.w.from < 270 ? -1.2 : 3.4)} anchor={q.w.from < 180 ? 'end' : 'start'} size={n ? 3.6 : 2.7} weight={700} color="#23211c">{show === 'Pressure' ? Math.round(q.p) : show === 'Wind' ? `${q.w.kn} kn` : `${Math.round(q.c)}°`}</Label>
            <Circle cx={q.x} cy={q.y} r={4.4} fill="#ffffff" opacity={0.01} onPress={() => setPick(i)} /></Fragment>)}
        </Draw>
        <Row w="fill" gap={12}><Button kind="primary" icon={run ? 'pause' : 'play'} label={run ? 'Stop' : 'Run the day'} onPress={() => setRun(!run)} /><Text w={54} weight={700}>{hour}</Text><Col grow><Slider label="Hour" min={0} max={24} step={0.5} value={t} onChange={setT} color="accent" /></Col></Row>
      </Col>
      <Col w={n ? '100%' : 330} gap={18}>
        <Choice value={show} options={['Pressure', 'Wind', 'Warmth']} onChange={setShow} />
        <Col gap={2}><Text font="didone" size={40} leading={1.1}>{s.name}</Text><Text color="muted">Reading at {hour}</Text></Col>
        <Row w="fill" border="text" borders="tb" pad={[0, 12]} gap={10}><Col grow gap={0}><Text size={26} font="didone">{s.p.toFixed(1)}</Text><Text size="sm" color="muted">hectopascals</Text></Col><Col grow gap={0}><Text size={26} font="didone">{POINTS[Math.round(s.w.from / 45) % 8]} {s.w.kn}</Text><Text size="sm" color="muted">knots</Text></Col><Col gap={0} w={56}><Text size={26} font="didone">{Math.round(s.c)}°</Text><Text size="sm" color="muted">Celsius</Text></Col></Row>
        <Col w="fill" gap={4}>
          <Text size="sm" color="muted">Pressure through the day, lowest {bottom.toFixed(0)} hPa</Text>
          <Draw w="fill" h={92} label="Pressure through the day">{({ w, h }) => { const X = i => 34 + i / 24 * (w - 40), Y = v => 8 + (1030 - v) / 50 * (h - 26); return (<>
            {[990, 1010, 1030].map(v => <Fragment key={v}><Line x1={34} x2={w} y1={Y(v)} y2={Y(v)} stroke="line" /><Label x={28} y={Y(v)} anchor="end" base="middle" size={12} color="muted">{v}</Label></Fragment>)}
            <Path d={day.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('')} stroke="text" strokeW={1.8} /><Circle cx={X(t)} cy={Y(field(s.x, s.y, t, fix))} r={4} fill="bad" />
            {[0, 12, 24].map(v => <Label key={v} x={X(v)} y={h - 2} anchor={v ? 'end' : 'start'} size={12} color="muted">{v}h</Label>)}</>) }}</Draw>
        </Col>
        <Row w="fill" gap={8}><Col grow gap={0}><Text weight={700}>Correct this barometer</Text><Text size="sm" color="muted">The lines bend to your reading</Text></Col><Button icon="minus" label="One lower" onPress={() => change(-1)} /><Text w={34} align="center" weight={700}>{(fix[s.name] ?? 0) > 0 ? '+' : ''}{fix[s.name] ?? 0}</Text><Button icon="plus" label="One higher" onPress={() => change(1)} /></Row>
        {Object.values(fix).some(Boolean) && <Button kind="outline" onPress={() => setFix({})}>Clear all corrections</Button>}
        <Text color={storm.length ? 'bad' : 'muted'}>{storm.length ? `Gale warning: ${storm.map(q => q.name).join(', ')}` : 'No gales anywhere at this hour.'}</Text>
      </Col>
    </Row>
  )
}
