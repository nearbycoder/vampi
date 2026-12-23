export const page = { title: 'Ripple tank', icon: 'wave', about: 'Two sources, and where their waves cancel', style: {
  dark: true, colors: { bg: '#0d3b78', surface: '#134689', raised: '#1c549c', line: '#3f74b8', text: '#f2f7ff', muted: '#a9c5ea', accent: '#ffffff', onAccent: '#0d3b78' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 13, lg: 15, xl: 18, title: 24, hero: 44 }, radius: { control: 0, card: 0 } } }

// Lengths are centimetres on the water. The tank is 40 cm from side to side.
const WIDE = 40
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y)

export default function RippleTank() {
  const n = screen.narrow, high = n ? 560 : screen.height, tall = WIDE * (n ? 1.44 : 0.67)
  const [length, setLength] = useSaved('length', 2.4)
  const [a, setA] = useSaved('a', { x: 0.2, y: 0.36 })
  const [b, setB] = useSaved('b', { x: 0.2, y: 0.62 })
  const [probe, setProbe] = useSaved('probe', { x: 0.63, y: 0.49 })
  const [beat, setBeat] = useState(0.35)
  const [run, setRun] = useState(true)
  const grip = useRef('probe')
  useInterval(() => setBeat(t => (t + 0.02) % 1), run ? 40 : null)
  const cm = p => ({ x: p.x * WIDE, y: p.y * tall }), A = cm(a), B = cm(b), P = cm(probe)
  const waves = (dist(P, A) - dist(P, B)) / length, off = Math.abs(waves - Math.round(waves))
  // Shallow-water waves spread in circles, so the height falls with the root of the distance.
  const strength = p => { const r = Math.max(1, dist(p, A)), q = Math.max(1, dist(p, B)); return 1 / r + 1 / q + 2 * Math.cos(2 * Math.PI * (r - q) / length) / Math.sqrt(r * q) }
  const drag = e => {
    const at = { x: Math.max(0.02, Math.min(0.98, e.x / e.w)), y: Math.max(0.03, Math.min(0.97, e.y / e.h)) }, here = cm(at)
    if (e.phase === 'start') grip.current = [['a', A], ['b', B], ['probe', P]].sort((p, q) => dist(p[1], here) - dist(q[1], here))[0][0]
    if (grip.current === 'a') setA(at); else if (grip.current === 'b') setB(at); else setProbe(at)
  }
  const tank = ({ w, h }) => {
    const u = w / WIDE, X = v => v * u, gap = dist(A, B), turn = Math.atan2(B.y - A.y, B.x - A.x), mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2
    const rings = c => Array.from({ length: Math.min(34, Math.ceil(WIDE * 1.5 / length)) }, (_, i) => (i + beat) * length).filter(r => r < WIDE * 1.4)
      .map((r, i) => <Circle key={i} cx={X(c.x)} cy={X(c.y)} r={X(r)} stroke="text" strokeW={1.3} opacity={Math.max(0.12, 0.85 / Math.sqrt(1 + r / 3))} />)
    // Still water: the hyperbolas where one path is half a wave longer than the other.
    let still = ''
    for (let k = 0.5; k * length < gap && k < 12; k++) for (const s of [-1, 1]) {
      const half = s * k * length / 2, minor = Math.sqrt(Math.max(0, gap * gap / 4 - half * half))
      for (let i = -24; i <= 24; i++) { const t = i / 6, x = half * Math.cosh(t), y = minor * Math.sinh(t); still += `${i === -24 ? 'M' : 'L'}${X(mx + x * Math.cos(turn) - y * Math.sin(turn)).toFixed(1)} ${X(my + x * Math.sin(turn) + y * Math.cos(turn)).toFixed(1)}` }
    }
    const wall = Array.from({ length: 121 }, (_, i) => { const y = i / 120 * tall; return `L${(w - 10 - Math.min(110, strength({ x: WIDE, y }) * 330 * (n ? 0.6 : 1))).toFixed(1)} ${X(y).toFixed(1)}` }).join('')
    return (
      <>
        {rings(A)}{rings(B)}
        <Path d={still || 'M0 0'} stroke="#ffd65c" strokeW={2} dash={[2, 7]} />
        <Path d={`M${w} 0${wall}L${w} ${h}Z`} fill="#ffffff" opacity={0.9} />
        <Path d={`M${X(A.x)} ${X(A.y)}L${X(P.x)} ${X(P.y)}L${X(B.x)} ${X(B.y)}`} stroke="text" strokeW={1.5} />
        {[A, B].map((p, i) => <Fragment key={i}><Circle cx={X(p.x)} cy={X(p.y)} r={11} fill="bg" stroke="text" strokeW={2} /><Circle cx={X(p.x)} cy={X(p.y)} r={4} fill="text" /></Fragment>)}
        <Circle cx={X(P.x)} cy={X(P.y)} r={13} fill="bg" stroke="#ffd65c" strokeW={2.5} /><Circle cx={X(P.x)} cy={X(P.y)} r={2 + 9 * (0.5 + Math.cos(2 * Math.PI * waves) / 2)} fill="#ffd65c" />
      </>
    )
  }
  const Line2 = ({ name, children }) => <Row w="fill" gap={12} minH={26}><Text grow color="muted">{name}</Text><Text weight={600}>{children}</Text></Row>
  const word = off < 0.08 ? 'The waves add up' : off > 0.42 ? 'The water is still' : 'Part way between'
  return (
    <Stack w="fill">
      <Draw w="fill" h={high} label="Tank: drag a source or the probe" cursor="grab" onDrag={drag}>{tank}</Draw>
      <Col x={n ? 0 : 36} y={n ? high : 0} w={n ? screen.width : 330} pad={n ? 20 : 22} gap={12} bg="bg">
        <Text size={n ? 26 : 30} weight={700} leading={1.1} track={-1}>{word}</Text>
        <Col w="fill" gap={0} border="line" borders="tb" pad={[0, 6]}>
          <Line2 name="Path to one">{dist(P, A).toFixed(1)} cm</Line2><Line2 name="Path to the other">{dist(P, B).toFixed(1)} cm</Line2>
          <Line2 name="Difference in waves">{Math.abs(waves).toFixed(2)}</Line2>
        </Col>
      </Col>
      <Row x={n ? 0 : 36} y={n ? high + 170 : screen.height - 92} w={n ? screen.width : 440} pad={[n ? 20 : 22, 14]} gap={16} bg="bg">
        <Button icon={run ? 'pause' : 'play'} label={run ? 'Hold the water' : 'Let it run'} kind="outline" onPress={() => setRun(!run)} />
        <Col grow gap={2}><Row w="fill"><Text grow color="muted">Wavelength</Text><Text>{length.toFixed(1)} cm</Text></Row><Slider label="Wavelength" min={1} max={6} step={0.1} value={length} onChange={setLength} /></Col>
      </Row>
      {n && <Space h={high + 256} />}
    </Stack>
  )
}
