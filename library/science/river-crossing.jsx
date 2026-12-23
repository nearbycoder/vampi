export const page = { title: 'River crossing', icon: 'ship', about: 'Steer against the stream: vectors on a chart', style: {
  dark: false, colors: { bg: '#dcebf0', surface: '#f7f3e3', raised: '#cfe0e6', line: '#8fb3c0', text: '#152f3d', muted: '#47636f', accent: '#b5217f', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'serif', mono: 'sans' }, sizes: { xs: 12, sm: 13, md: 15, lg: 17, xl: 22, title: 30, hero: 48 }, radius: { control: 3, card: 3 } } }

const RAD = Math.PI / 180, WIDTH = 240 // metres of water between the quays
// Heading is measured from straight across; a plus points upstream. The stream runs to the right.
function trip(head, boat, stream) {
  const across = boat * Math.cos(head * RAD), along = stream - boat * Math.sin(head * RAD), time = WIDTH / across
  return { across, along, time, lands: along * time, speed: Math.hypot(across, along), course: Math.atan2(along, across) / RAD }
}
const clock = t => { const s = Math.round(t); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s` }

export default function RiverCrossing() {
  const n = screen.narrow, high = n ? 520 : screen.height
  const [head, setHead] = useSaved('heading', 12)
  const [boat, setBoat] = useSaved('boat', 1.6)
  const [stream, setStream] = useSaved('stream', 0.9)
  const [goal, setGoal] = useSaved('goal', 0)
  const [t, setT] = useState(null)
  const go = trip(head, boat, stream), off = go.lands - goal, there = Math.abs(off) < 6
  useInterval(() => setT(s => s === null ? null : s + go.time / 90 >= go.time ? go.time : s + go.time / 90), t !== null && t < go.time ? 40 : null)
  // Steering for the quay: the part of our own speed across the wanted line must cancel the stream's.
  const line = Math.atan2(goal, WIDTH), need = stream * Math.cos(line) / boat, best = need <= 1 ? (Math.asin(need) - line) / RAD : null
  const grip = useRef('boat')
  const drag = e => {
    const k = (e.h - 150) / WIDTH, x0 = e.w * (n ? 0.4 : 0.46), y0 = e.h - 75
    if (e.phase === 'start') { grip.current = e.y < 110 ? 'goal' : 'boat'; setT(null) }
    if (grip.current === 'goal') setGoal(Math.max(n ? -60 : -120, Math.min(120, Math.round((e.x - x0) / k / 5) * 5)))
    else setHead(Math.max(-70, Math.min(70, Math.round(-Math.atan2(e.x - x0, Math.max(5, y0 - e.y)) / RAD))))
  }
  const chart = ({ w, h }) => {
    const k = (h - 150) / WIDTH, x0 = w * (n ? 0.4 : 0.46), y0 = h - 75, X = m => x0 + m * k, Y = m => y0 - m * k, q = 74 // points for one metre a second
    const hx = -Math.sin(head * RAD) * boat * q, hy = -Math.cos(head * RAD) * boat * q, at = t === null ? 0 : t, bx = X(go.along * at), by = Y(go.across * at)
    const arrow = (x, y, dx, dy, ink, thick) => { const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; return <><Line x1={x} y1={y} x2={x + dx - ux * 9} y2={y + dy - uy * 9} stroke={ink} strokeW={thick} cap="butt" /><Poly closed points={[[x + dx, y + dy], [x + dx - ux * 14 - uy * 6, y + dy - uy * 14 + ux * 6], [x + dx - ux * 14 + uy * 6, y + dy - uy * 14 - ux * 6]]} fill={ink} /></> }
    const bank = (y, s) => `M0 ${y}${Array.from({ length: 13 }, (_, i) => `Q${(i + 0.5) * w / 13} ${y + s * (i % 2 ? 9 : -5)} ${(i + 1) * w / 13} ${y + s * (i % 3) * 3}`).join('')}V${s > 0 ? 0 : h}H0Z`
    return (
      <>
        {[0.12, 0.26, 0.74, 0.88].map((p, i) => <Path key={p} d={`M0 ${75 + p * (h - 150)}${Array.from({ length: 9 }, (_, j) => `Q${(j + 0.5) * w / 9} ${75 + p * (h - 150) + (j % 2 ? 11 : -9)} ${(j + 1) * w / 9} ${75 + p * (h - 150) + (j % 3) * 4 - 4}`).join('')}`} stroke="line" strokeW={1} opacity={i % 3 ? 0.8 : 1} />)}
        {Array.from({ length: 12 }, (_, i) => { const x = (i * 211 + 60) % w, y = 125 + (i * 97) % (h - 250); return <Path key={i} d={`M${x} ${y}h${stream * 30}m-6 -4l6 4l-6 4`} stroke="muted" strokeW={1} opacity={0.6} /> })}
        <Path d={bank(66, 1)} fill="surface" stroke="text" strokeW={1.2} /><Path d={bank(h - 66, -1)} fill="surface" stroke="text" strokeW={1.2} />
        <Line x1={X(0)} y1={Y(0)} x2={X(go.lands)} y2={Y(WIDTH)} stroke="text" strokeW={1.6} dash={[9, 6]} />
        <Path d={`M${X(goal) - 26} 62h52v16h-52Z`} fill="text" /><Label x={X(goal)} y={46} anchor="center" size={14} italic>far quay</Label>
        <Path d={`M${X(0) - 26} ${h - 78}h52v16h-52Z`} fill="text" />
        <Circle cx={X(go.lands)} cy={Y(WIDTH)} r={8} fill={there ? 'good' : 'accent'} stroke="surface" strokeW={2.5} />
        {t === null && <>{arrow(x0, y0, hx, hy, 'text', 4)}{arrow(x0 + hx, y0 + hy, stream * q, 0, '#2a7fa6', 4)}{arrow(x0, y0, hx + stream * q, hy, 'accent', 4)}
          <Label x={x0 + hx - 12} y={y0 + hy + 4} anchor="end" size={14} italic>steered</Label><Label x={x0 + hx + stream * q / 2} y={y0 + hy - 12} anchor="center" size={14} italic color="#1d627f">stream</Label><Label x={x0 + hx + stream * q + 12} y={y0 + hy + 14} size={14} italic color="accent">made good</Label></>}
        <Path d={[[0, -20], [8, -6], [7, 14], [-7, 14], [-8, -6]].map(([x, y], i) => { const c = Math.cos(-head * RAD), s = Math.sin(-head * RAD); return `${i ? 'L' : 'M'}${bx + x * c - y * s} ${by + x * s + y * c}` }).join('') + 'Z'} fill="surface" stroke="text" strokeW={2.4} />
      </>
    )
  }
  const Fact = ({ name, children }) => <Row w="fill" minH={30} border="line" borders="b"><Text grow italic color="muted">{name}</Text><Text>{children}</Text></Row>
  return (
    <Stack w="fill">
      <Draw w="fill" h={high} label="Chart: drag to steer, drag the far quay to move it" cursor="grab" onDrag={drag}>{chart}</Draw>
      <Col x={n ? 0 : screen.width - 372} y={n ? high : 104} w={n ? screen.width : 324} pad={22} gap={16} bg="surface" border="text" borderW={1.2}>
        <Text size={n ? 28 : 32} weight={600} leading={1.1}>{there ? 'She lands at the quay' : `${Math.abs(Math.round(off))} m too far ${off > 0 ? 'down' : 'up'}stream`}</Text>
        <Col w="fill" gap={0} border="line" borders="t">
          <Fact name="Steered">{Math.abs(head)}° {head > 0 ? 'upstream' : head < 0 ? 'downstream' : 'straight across'}</Fact><Fact name="Course made good">{Math.abs(go.course).toFixed(0)}° {go.course > 0.5 ? 'downstream' : go.course < -0.5 ? 'upstream' : 'straight across'}</Fact>
          <Fact name="Speed over ground">{go.speed.toFixed(2)} m/s</Fact><Fact name="Time across">{clock(go.time)}</Fact>
        </Col>
        <Col w="fill" gap={2}><Row w="fill"><Text grow>The boat</Text><Text color="muted">{boat.toFixed(1)} m/s</Text></Row><Slider label="Boat speed" min={0.5} max={3} step={0.1} value={boat} color="text" onChange={v => { setBoat(v); setT(null) }} /></Col>
        <Col w="fill" gap={2}><Row w="fill"><Text grow>The stream</Text><Text color="muted">{stream.toFixed(1)} m/s</Text></Row><Slider label="Stream speed" min={0} max={2.5} step={0.1} value={stream} color="#2a7fa6" onChange={v => { setStream(v); setT(null) }} /></Col>
        <Row gap={8}><Button kind="primary" onPress={() => setT(0)}>Row across</Button><Button kind="outline" off={best === null || Math.abs(best) > 70} onPress={() => { setHead(Math.round(best)); setT(null) }}>Steer for me</Button></Row>
        {best === null && <Text size="sm" color="accent">The stream is too strong to hold that line.</Text>}
      </Col>
      {n && <Space h={high + 430} />}
    </Stack>
  )
}
