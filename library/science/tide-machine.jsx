export const page = { title: 'Tide machine', icon: 'anchor', about: 'Five wheels on one cord draw the sea level', style: {
  dark: true, colors: { bg: '#0f1a24', surface: '#162533', raised: '#1e3142', line: '#2f475b', text: '#f1ead9', muted: '#9db0bd', accent: '#d8a24a', onAccent: '#14100a' },
  fonts: { body: 'geo', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 32, hero: 56 }, radius: { control: 4, card: 4 } } }

// The five largest tides: how fast each turns, in degrees an hour, and what drives it.
const WHEELS = [['M2', 28.9841, 'the Moon'], ['S2', 30, 'the Sun'], ['N2', 28.4397, "the Moon's near and far"], ['K1', 15.0411, 'Moon and Sun off the equator'], ['O1', 13.943, 'the Moon off the equator']]
const PORTS = { 'Twice a day': [[2.1, 40], [0.7, 85], [0.4, 15], [0.1, 120], [0.08, 300]], 'Once a day': [[0.12, 20], [0.05, 60], [0.03, 10], [0.62, 200], [0.58, 160]], 'Unequal pair': [[0.95, 60], [0.25, 95], [0.2, 40], [0.65, 210], [0.42, 190]] }
const RAD = Math.PI / 180, angle = (i, port, t) => (WHEELS[i][1] * t - port[i][1]) * RAD
const level = (port, t) => port.reduce((s, p, i) => s + p[0] * Math.cos(angle(i, port, t)), 0)
const time = t => { const m = Math.round(t * 60); return `day ${Math.floor(m / 1440) + 1}, ${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
// Turning points between two times, found by looking every ten minutes and fitting the top.
function turns(port, from, to) {
  const out = [], s = 1 / 6
  for (let t = from; t < to; t += s) { const a = level(port, t - s), b = level(port, t), c = level(port, t + s); if ((b > a && b >= c) || (b < a && b <= c)) { const q = (a - c) / (2 * (a - 2 * b + c)); out.push({ t: t + q * s, h: b - (a - c) * q / 4, top: b > a }) } }
  return out
}

export default function TideMachine() {
  const n = screen.narrow
  const [port, setPort] = useSaved('port', PORTS['Twice a day'])
  const [span, setSpan] = useSaved('span', 72)
  const [t, setT] = useState(31)
  const [run, setRun] = useState(false)
  const [wheel, setWheel] = useState(0)
  useInterval(() => setT(v => (v + span / 400) % 720), run ? 40 : null)
  const reach = Math.max(0.2, port.reduce((s, p) => s + p[0], 0)), from = Math.max(0, t - span * 0.55), sea = level(port, t), next = turns(port, t, t + 27), named = Object.entries(PORTS).find(([, p]) => JSON.stringify(p) === JSON.stringify(port))?.[0]
  const set = (i, v) => setPort(port.map((p, k) => k === wheel ? p.map((q, j) => j === i ? v : q) : p))
  const works = ({ w, h }) => {
    const gap = w / 5, R = Math.min(gap * 0.36, 62), top = R + 22, low = top + R + 46, X = i => gap * (i + 0.5), pull = i => port[i][0] / reach * Math.cos(angle(i, port, t)) * 30
    let cord = `M8 ${low + 40}V${low}`
    const wheels = WHEELS.map(([name], i) => {
      const a = angle(i, port, t) - Math.PI / 2, arm = R * (0.16 + 0.68 * Math.sqrt(port[i][0] / Math.max(...port.map(p => p[0]), 0.01))), y = low - pull(i), on = i === wheel, r = 13
      cord += `L${X(i) - gap / 2 + 8} ${low + 16}L${X(i) - r} ${y}A${r} ${r} 0 0 1 ${X(i) + r} ${y}L${X(i) + gap / 2 - 8} ${low + 16}`
      return (
        <Fragment key={name}>
          <Circle cx={X(i)} cy={top} r={R} fill="surface" stroke={on ? 'text' : 'accent'} strokeW={on ? 3 : 2} onPress={() => setWheel(i)} />
          <Path d={Array.from({ length: 24 }, (_, k) => { const b = k * 15 * RAD + a, q = R - (k % 6 ? 6 : 11); return `M${(X(i) + Math.cos(b) * (R - 2)).toFixed(1)} ${(top + Math.sin(b) * (R - 2)).toFixed(1)}L${(X(i) + Math.cos(b) * q).toFixed(1)} ${(top + Math.sin(b) * q).toFixed(1)}` }).join('')} stroke="accent" strokeW={1.2} opacity={0.7} />
          <Line x1={X(i)} y1={top} x2={X(i) + Math.cos(a) * arm} y2={top + Math.sin(a) * arm} stroke="accent" strokeW={5} /><Circle cx={X(i)} cy={top} r={4} fill="bg" stroke="accent" strokeW={2} /><Circle cx={X(i) + Math.cos(a) * arm} cy={top + Math.sin(a) * arm} r={6} fill="text" />
          <Line x1={X(i)} y1={top + R + 2} x2={X(i)} y2={y} stroke="line" strokeW={3} /><Circle cx={X(i)} cy={y} r={r - 2} fill="raised" stroke="accent" strokeW={2} />
          <Label x={X(i)} y={14} anchor="center" size={13} weight={600} color={on ? 'text' : 'muted'}>{name}</Label>
        </Fragment>)
    })
    return <><Path d={cord + `V${h}`} stroke="text" strokeW={1.6} />{wheels}</>
  }
  const paper = ({ w, h }) => {
    const X = v => (v - from) / span * w, Y = v => h / 2 - v / reach * (h / 2 - 22), N = 360, days = Array.from({ length: Math.ceil(span / 24) + 1 }, (_, i) => (Math.ceil(from / 24) + i) * 24).filter(v => v <= from + span), px = X(t)
    const trace = (a, b) => Array.from({ length: N + 1 }, (_, i) => a + (b - a) * i / N).map((v, i) => `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(level(port, v)).toFixed(1)}`).join('')
    return (
      <>
        <Path d={days.map(v => `M${X(v).toFixed(1)} 0V${h}`).join('') || 'M0 0'} stroke="#c9bd9f" strokeW={1} /><Line x1={0} x2={w} y1={h / 2} y2={h / 2} stroke="#c9bd9f" strokeW={1} />
        {days.map((v, i) => (span < 200 || i % 4 === 0) && X(v) < w - 40 && <Label key={v} x={X(v) + 6} y={h - 7} size={12} color="#6d6147">day {v / 24 + 1}</Label>)}
        <Path d={trace(t, from + span)} stroke="#a99b78" strokeW={1.2} dash={[3, 4]} /><Path d={trace(from, t)} stroke="#17324a" strokeW={2.4} />
        <Line x1={px} x2={px} y1={0} y2={Y(sea) - 8} stroke="#8a6420" strokeW={2} /><Circle cx={px} cy={Y(sea)} r={6} fill="#d8a24a" stroke="#17324a" strokeW={2} />
      </>
    )
  }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [48, 30]} gap={n ? 16 : 20}>
      <Row w="fill" gap={12} wrap={n}><Row grow gap={10} align="baseline" minW={260}><Text size={n ? 40 : 52} font="didone" leading={1}>{sea >= 0 ? '+' : '−'}{Math.abs(sea).toFixed(2)} m</Text><Text color="muted">{time(t)}</Text></Row>
        <Row gap={6} wrap>{Object.keys(PORTS).map(k => <Button key={k} size="sm" kind={named === k ? 'primary' : 'outline'} onPress={() => setPort(PORTS[k])}>{k}</Button>)}</Row></Row>
      <Draw w="fill" h={n ? 180 : 258} label="Wheels">{works}</Draw>
      <Col w="fill" bg="#efe5cc" radius={3}><Draw w="fill" h={n ? 170 : 210} label="Paper: drag through time" cursor="ew-resize" onDrag={e => { if (e.phase === 'move') setT(Math.max(0, Math.min(719, from + e.x / e.w * span))) }}>{paper}</Draw></Col>
      <Row w="fill" gap={n ? 18 : 48} align="start" wrap={n}>
        <Col grow gap={8} minW={300}>
          <Row w="fill"><Text grow><Text weight={600}>{WHEELS[wheel][0]}</Text>, driven by {WHEELS[wheel][2]}</Text><Text color="muted">{(360 / WHEELS[wheel][1]).toFixed(2)} h a turn</Text></Row>
          <Row w="fill" gap={12}><Text w={70} color="muted">Reach</Text><Col grow><Slider label="Reach" min={0} max={3} step={0.01} value={port[wheel][0]} onChange={v => set(0, v)} /></Col><Text w={52} align="end">{port[wheel][0].toFixed(2)} m</Text></Row>
          <Row w="fill" gap={12}><Text w={70} color="muted">Late by</Text><Col grow><Slider label="Late by" min={0} max={359} value={port[wheel][1]} onChange={v => set(1, v)} /></Col><Text w={52} align="end">{port[wheel][1]}°</Text></Row>
          <Row gap={8} pad={[6, 0, 0, 0]}><Button kind="primary" icon={run ? 'pause' : 'play'} onPress={() => setRun(!run)}>{run ? 'Hold' : 'Turn the crank'}</Button><Choice value={span} options={[{ value: 72, label: '3 days' }, { value: 360, label: '15 days' }]} onChange={setSpan} /></Row>
        </Col>
        <Col w={n ? '100%' : 330} gap={0}><Text color="muted">Next turns of the tide</Text>
          {next.slice(0, 4).map(q => <Row key={q.t} w="fill" minH={31} border="line" borders="b"><Text w={60} color={q.top ? 'accent' : 'muted'}>{q.top ? 'High' : 'Low'}</Text><Text grow>{time(q.t)}</Text><Text>{q.h.toFixed(2)} m</Text></Row>)}
          {!next.length && <Text>The sea lies still.</Text>}</Col>
      </Row>
    </Col>
  )
}
