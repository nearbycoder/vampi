export const page = { title: 'Wind farm', icon: 'wind', about: 'Move the turbines out of each other’s wake. A simple wake model', style: {
  dark: false, colors: { bg: '#e3eaec', surface: '#f5f8f8', raised: '#cfdadd', line: '#a9babf', text: '#182a31', muted: '#51666e', accent: '#14606e', onAccent: '#ffffff', good: '#14606e', warn: '#a85b00', bad: '#c5492e' },
  fonts: { body: 'sans', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 32, hero: 80 }, radius: { control: 17, card: 2 } } }
// The site is 100 by 72; one unit is 70 metres. Each rotor is 160 m across.
const ROWS = Array.from({ length: 15 }, (_, i) => [14 + (i % 5) * 18, 16 + Math.floor(i / 5) * 20]), D = 2.3, RAD = Math.PI / 180, NAMES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
const YEAR = [6, 5, 6, 7, 11, 24, 27, 14] // percent of the year from each of the eight directions
const power = v => v < 3.5 || v > 25 ? 0 : v >= 12 ? 9.5 : 9.5 * ((v ** 3 - 43) / (1728 - 43))
// Jensen's wake: behind a rotor the wind is slower in a cone that widens with distance.
const farm = (place, from, speed) => {
  const ux = -Math.sin(from * RAD), uy = Math.cos(from * RAD)
  return place.map(([x, y], i) => { let lost = 0; place.forEach(([a, b], j) => { if (i === j) return; const dx = x - a, dy = y - b, along = dx * ux + dy * uy, side = Math.abs(dx * uy - dy * ux); if (along <= 0.5) return; const r = D / 2 + 0.05 * along, part = Math.max(0, Math.min(1, (r + D / 2 - side) / D)); lost += (0.55 * (D / 2 / r) ** 2 * part) ** 2 }); const v = speed * (1 - Math.min(0.7, Math.sqrt(lost))); return { v, mw: power(v) } })
}
const total = l => l.reduce((a, t) => a + t.mw, 0)
const yearly = place => YEAR.reduce((a, p, i) => a + p / 100 * total(farm(place, i * 45, 9)), 0) / (power(9) * place.length)

export default function WindFarm() {
  const n = screen.narrow
  const [place, setPlace] = useSaved('place', ROWS)
  const [from, setFrom] = useSaved('from', 270)
  const [speed, setSpeed] = useSaved('speed', 9)
  const [pick, setPick] = useState(7)
  const [turn, setTurn] = useState(0)
  const grab = useRef(null)
  useInterval(() => setTurn(t => (t + speed * 1.6) % 360), 80)
  const out = farm(place, from, speed), sum = total(out), free = power(speed) * place.length, loss = free ? 1 - sum / free : 0, year = useMemo(() => yearly(place), [place]), was = useMemo(() => yearly(ROWS), [])
  const W = n ? screen.width - 24 : Math.min(780, screen.width - 440), H = Math.round(W * 0.72), ux = -Math.sin(from * RAD), uy = Math.cos(from * RAD)
  const drag = e => {
    const x = e.x, y = e.y
    if (e.phase === 'start') { const near = place.map(([a, b], i) => [Math.hypot(a - x, b - y), i]).sort((a, b) => a[0] - b[0])[0]; grab.current = near[0] < 6 ? near[1] : null; if (grab.current !== null) setPick(grab.current); return }
    const i = grab.current; if (i === null || e.phase === 'end') return
    const to = [Math.max(3, Math.min(97, x)), Math.max(3, Math.min(69, y))]; if (place.every(([a, b], j) => j === i || Math.hypot(a - to[0], b - to[1]) > D * 2)) setPlace(place.map((p, j) => j === i ? to.map(v => +v.toFixed(1)) : p))
  }
  const steer = e => { if (e.phase === 'end') return; setFrom(Math.round(((Math.atan2(e.x - e.w / 2, e.h / 2 - e.y) / RAD) + 360) % 360 / 5) * 5 % 360) }
  const RS = 190, c = RS / 2
  return (
    <Row w="fill" minH={screen.height} wrap={n} justify="center" align={n ? 'start' : 'center'} gap={n ? 18 : 48} pad={n ? 12 : [36, 26]}>
      <Col w={W} gap={10}>
        <Draw w={W} h={H} view={[100, 72]} bg="#c5d8dd" label="The site from above. Drag a turbine" cursor="grab" onDrag={drag}>
          <Path d="M0 60Q18 50 40 57T100 46V72H0Z" fill="#b6cdd3" /><Path d="M0 68Q26 61 50 66T100 60V72H0Z" fill="#a8c3ca" />
          {place.map(([x, y], i) => { const L = 26, r0 = D / 2, r1 = D / 2 + 0.05 * L * 1.6, X = x + ux * L, Y = y + uy * L; return <Path key={i} d={`M${x - uy * r0} ${y + ux * r0}L${X - uy * r1} ${Y + ux * r1}L${X + uy * r1} ${Y - ux * r1}L${x + uy * r0} ${y - ux * r0}Z`} fill="text" opacity={0.09} /> })}
          {place.map(([x, y], i) => { const share = free ? out[i].mw / power(speed) : 0, ink = share > 0.92 ? '#ffffff' : share > 0.75 ? '#f3d9a4' : '#ee9b78'; return (
            <Fragment key={i}>{i === pick && <Circle cx={x} cy={y} r={4.1} stroke="text" strokeW={0.35} />}<Circle cx={x} cy={y} r={2.9} fill={ink} />
              <Path d={[0, 120, 240].map(b => { const a = (b + turn + i * 40) * RAD; return `M${x} ${y}L${(x + Math.cos(a) * 2.5).toFixed(2)} ${(y + Math.sin(a) * 2.5).toFixed(2)}` }).join('')} stroke="#182a31" strokeW={0.5} /></Fragment>) })}
          <Path d="M4 68.5H18.3M4 67.5V69.5M18.3 67.5V69.5" stroke="text" strokeW={0.3} /><Label x={20} y={69.4} size={n ? 3.4 : 2.2} color="text">1 km</Label>
        </Draw>
        <Row w="fill" gap={n ? 10 : 20} wrap>{[['#ffffff', 'in clear wind'], ['#f3d9a4', 'loses up to a quarter'], ['#ee9b78', 'stands in a wake']].map(([ink, w]) => <Row key={w} gap={6}><Col w={12} h={12} radius={6} bg={ink} border="line" /><Text size="sm" color="muted">{w}</Text></Row>)}</Row>
      </Col>
      <Col w={n ? '100%' : 330} gap={20}>
        <Col gap={0}><Text font="didone" size={n ? 60 : 80} leading={1.2}>{sum.toFixed(0)}<Text size={26}> MW</Text></Text><Text size="lg" color={loss > 0.1 ? 'bad' : 'muted'}>{free ? `${Math.round(loss * 100)}% lost in wakes` : speed > 25 ? 'Stopped, the wind is too strong' : 'Too little wind to turn'}</Text></Col>
        <Row w="fill" gap={20}>
          <Draw w={RS} h={RS} label="Where the wind comes from" onPress={steer} onDrag={steer} cursor="pointer">
            <Circle cx={c} cy={c} r={c - 18} fill="surface" stroke="line" />
            {YEAR.map((p, i) => { const a = i * 45 - 90, r = p / 27 * (c - 26); return <Path key={i} d={`M${c} ${c}L${c + Math.cos((a - 15) * RAD) * r} ${c + Math.sin((a - 15) * RAD) * r}A${r} ${r} 0 0 1 ${c + Math.cos((a + 15) * RAD) * r} ${c + Math.sin((a + 15) * RAD) * r}Z`} fill="accent" opacity={0.28} /> })}
            {['N', 'E', 'S', 'W'].map((w, i) => <Label key={w} x={c + [0, 1, 0, -1][i] * (c - 8)} y={c + [-1, 0, 1, 0][i] * (c - 8)} anchor="center" base="middle" size={13} weight={600} color="text">{w}</Label>)}
            <Line x1={c + Math.sin(from * RAD) * (c - 34)} y1={c - Math.cos(from * RAD) * (c - 34)} x2={c} y2={c} stroke="bad" strokeW={4} /><Circle cx={c + Math.sin(from * RAD) * (c - 34)} cy={c - Math.cos(from * RAD) * (c - 34)} r={9} fill="bad" />
          </Draw>
          <Col grow gap={2}><Text weight={600}>From the {NAMES[Math.round(from / 45) % 8]}</Text><Text size="sm" color="muted">Drag the needle. The petals show how often it blows from there.</Text></Col>
        </Row>
        <Col w="fill" gap={4}><Row w="fill"><Text grow>Wind</Text><Text weight={600}>{speed} m/s</Text></Row><Slider label="Wind" min={2} max={27} value={speed} onChange={setSpeed} /></Col>
        <Row w="fill" border="text" borders="t" pad={[12, 0, 0, 0]}><Text grow>Turbine {pick + 1}</Text><Text>{out[pick].v.toFixed(1)} m/s, <Text weight={600}>{out[pick].mw.toFixed(1)} MW</Text></Text></Row>
        <Col w="fill" gap={8}><Text>Over a whole year this layout keeps <Text weight={600}>{(year * 100).toFixed(1)}%</Text> of what the wind offers{Math.abs(year - was) > 0.0005 ? `, ${(Math.abs(year - was) * 100).toFixed(1)} points ${year > was ? 'more' : 'less'} than the straight rows` : ''}.</Text>
          <Row gap={8}><Button kind="outline" onPress={() => setPlace(ROWS)}>Straight rows</Button><Button kind="outline" onPress={() => setPlace(ROWS.map(([x, y], i) => [x - 6 + (Math.floor(i / 5) % 3) * 6, y + (i % 2 ? 6 : -5)]))}>Staggered</Button></Row></Col>
      </Col>
    </Row>
  )
}
