export const page = { title: 'Sun day', icon: 'sun', about: 'Turn the washing towards the sun. A sample day of solar and battery', style: {
  dark: false, colors: { bg: '#fbf7ec', surface: '#ffffff', raised: '#f1ead6', line: '#dfd5bb', text: '#1f1b12', muted: '#6f6650', accent: '#1f1b12', onAccent: '#fbf7ec', good: '#2e7d5b', warn: '#b06a00', bad: '#c0412b' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 30, hero: 72 }, radius: { control: 20, card: 16 } } }
const SKIES = { Clear: h => Math.max(0, 3.9 * Math.sin((h + 0.5 - 7) / 12 * Math.PI)), 'Bright spells': h => Math.max(0, 3.9 * Math.sin((h + 0.5 - 7) / 12 * Math.PI)) * [0.9, 0.5, 0.85, 0.35][h % 4], Overcast: h => Math.max(0, 0.95 * Math.sin((h + 0.5 - 7) / 12 * Math.PI)) }
const HOUSE = [0.25, 0.22, 0.2, 0.2, 0.2, 0.25, 0.45, 0.8, 0.6, 0.35, 0.3, 0.4, 0.75, 0.45, 0.3, 0.3, 0.5, 0.9, 1.3, 1.1, 0.8, 0.7, 0.5, 0.35]
const JOBS = [['wash', 'Washing', 2, 0.9, '#3f7cc4'], ['dish', 'Dishes', 2, 0.8, '#d0562f'], ['car', 'Car', 4, 2.3, '#2e7d5b'], ['water', 'Hot water', 2, 1.8, '#8a5aa8']]
const RAD = Math.PI / 180, SIZE = 10, hours = h => `${String(((h % 24) + 24) % 24).padStart(2, '0')}:00`
// Hour by hour: what the sun gives goes to the house, then to the battery, then out. Run twice, so that the night starts with yesterday's charge.
const day = (sky, at) => {
  let store = 4; const use = HOUSE.map((u, h) => u + JOBS.reduce((a, [id, , len, kw]) => a + ((h - at[id] + 24) % 24 < len ? kw : 0), 0)); let rows
  for (let lap = 0; lap < 2; lap++) rows = use.map((u, h) => { const sun = SKIES[sky](h), left = sun - u, was = store; store = Math.max(0, Math.min(SIZE, store + (left > 0 ? left * 0.93 : left))); const buy = left < 0 ? Math.max(0, -left - was) : 0, sell = left > 0 ? Math.max(0, left - (store - was) / 0.93) : 0; return { h, sun, use: u, store, buy, sell } })
  return rows
}

export default function SunDay() {
  const n = screen.narrow
  const [sky, setSky] = useSaved('sky', 'Clear')
  const [at, setAt] = useSaved('jobs', { wash: 20, dish: 21, car: 18, water: 6 })
  const [pick, setPick] = useState('car')
  const held = useRef(null)
  const rows = day(sky, at), sum = k => rows.reduce((a, r) => a + r[k], 0), own = 1 - sum('buy') / sum('use'), cost = sum('buy') * 0.31 - sum('sell') * 0.08, S = n ? screen.width - 24 : Math.min(680, screen.height - 60, screen.width - 440), c = S / 2, u = S / 680
  // Midnight is at the bottom, noon at the top.
  const ang = h => h * 15 + 90, xy = (h, r) => [c + Math.cos(ang(h) * RAD) * r, c + Math.sin(ang(h) * RAD) * r]
  const best = () => { let now = { ...at }; for (let lap = 0; lap < 2; lap++) for (const [id] of [...JOBS].sort((a, b) => b[2] * b[3] - a[2] * a[3])) { let low = Infinity, h0 = now[id]; for (let h = 0; h < 24; h++) { const r = day(sky, { ...now, [id]: h }), v = r.reduce((a, q) => a + q.buy * 0.31 - q.sell * 0.08, 0); if (v < low - 0.0001) { low = v; h0 = h } } now = { ...now, [id]: h0 } } setAt(now) }
  const ring = i => (292 - i * 19) * u
  const turn = e => {
    const x = e.x - e.w / 2, y = e.y - e.h / 2, r = Math.hypot(x, y), h = ((Math.atan2(y, x) / RAD - 90) / 15 + 48) % 24
    if (e.phase === 'start' || !e.phase) { const i = JOBS.findIndex((j, k) => Math.abs(r - ring(k)) < 10 * u + 2 && (h - at[j[0]] + 24) % 24 < j[2]); held.current = i < 0 ? null : { id: JOBS[i][0], off: h - at[JOBS[i][0]] }; if (i >= 0) setPick(JOBS[i][0]); return }
    if (held.current && e.phase === 'move') setAt({ ...at, [held.current.id]: (Math.round(h - held.current.off) + 48) % 24 })
  }
  const move = d => setAt({ ...at, [pick]: (at[pick] + d + 24) % 24 }), job = JOBS.find(j => j[0] === pick)
  return (
    <Row w="fill" minH={screen.height} wrap={n} justify="center" gap={n ? 16 : 56} pad={n ? 12 : [36, 24]}>
      <Stack w={S} h={S} align="center" justify="center">
        <Draw x={0} y={0} w={S} h={S} label="Twenty-four hours. Drag a job around the ring" cursor="grab" onPress={turn} onDrag={turn}>
          {rows.map(r => { const a = ang(r.h) + 1.2, b = ang(r.h + 1) - 1.2, R0 = 138 * u, k = 17 * u; return <Fragment key={r.h}>
            <Arc cx={c} cy={c} r={R0 + 36 * u} from={a} to={b} stroke="raised" strokeW={72 * u} cap="butt" />
            {r.sun > 0 && <Arc cx={c} cy={c} r={R0 + r.sun * k / 2} from={a} to={b} stroke="#f2b81f" strokeW={r.sun * k} cap="butt" />}
            <Arc cx={c} cy={c} r={R0 + Math.min(4.2, r.use) * k} from={a} to={b} stroke={r.buy > 0.05 ? 'bad' : 'text'} strokeW={3} cap="butt" />
            <Arc cx={c} cy={c} r={126 * u} from={a} to={b} stroke="good" strokeW={9 * u} cap="butt" opacity={0.12 + 0.88 * r.store / SIZE} /></Fragment> })}
          {JOBS.map(([id, , len, , ink], i) => <Fragment key={id}><Circle cx={c} cy={c} r={ring(i)} stroke="line" strokeW={1} /><Arc cx={c} cy={c} r={ring(i)} from={ang(at[id]) + 2} to={ang(at[id] + len) - 2} stroke={ink} strokeW={(id === pick ? 17 : 12) * u} motion="smooth" /></Fragment>)}
          {[0, 3, 6, 9, 12, 15, 18, 21].map(h => { const [x, y] = xy(h, 320 * u); return <Label key={h} x={x} y={y} anchor="center" base="middle" size={14} weight={h % 12 ? 400 : 700} color={h % 12 ? 'muted' : 'text'}>{h === 0 ? '24' : h}</Label> })}
        </Draw>
        <Col w="hug" align="center" gap={2}><Text size={n ? 42 : 68} weight={600} leading={1}>{Math.round(own * 100)}%</Text><Text size={n ? 12 : 15} color="muted">from your own roof</Text></Col>
      </Stack>
      <Col w={n ? '100%' : 330} gap={18}>
        <Text size={n ? 24 : 30} weight={600} leading={1.15}>{cost <= 0 ? `The day earns ${(-cost).toFixed(2)}` : `The day costs ${cost.toFixed(2)}`}</Text>
        <Choice wide value={sky} options={Object.keys(SKIES).map(k => ({ value: k, label: k === 'Bright spells' ? 'Spells' : k }))} onChange={setSky} />
        <Col w="fill" gap={0}>{JOBS.map(([id, name, len, kw, ink]) => (
          <Row key={id} w="fill" minH={50} gap={12} border="line" borders="b" onPress={() => setPick(id)} label={name}><Col w={id === pick ? 22 : 12} h={12} radius={6} bg={ink} motion="spring" /><Text grow weight={id === pick ? 600 : 400}>{name}</Text><Text color="muted">{(len * kw).toFixed(1)} kWh</Text><Text w={50} align="end" weight={600}>{hours(at[id])}</Text></Row>))}</Col>
        <Row w="fill" gap={8}><Button icon="arrow-left" label="An hour earlier" onPress={() => move(-1)} /><Text grow align="center">{job[1]}, {hours(at[pick])} to {hours(at[pick] + job[2])}</Text><Button icon="arrow-right" label="An hour later" onPress={() => move(1)} /></Row>
        <Button kind="primary" icon="sun" wide onPress={best}>Find the cheapest hours</Button>
        <Row wrap gap={14}>{[['#f2b81f', 'Sun'], ['text', 'Use'], ['bad', 'Use, bought in'], ['good', 'Battery']].map(([ink, w]) => <Row key={w} gap={6}><Col w={12} h={ink === 'text' || ink === 'bad' ? 3 : 12} bg={ink} /><Text size="sm" color="muted">{w}</Text></Row>)}</Row>
        <Text size="sm" color="muted">{sum('sun').toFixed(1)} kWh from the sun, {sum('use').toFixed(1)} used, {sum('buy').toFixed(1)} bought, {sum('sell').toFixed(1)} sold.</Text>
      </Col>
    </Row>
  )
}
