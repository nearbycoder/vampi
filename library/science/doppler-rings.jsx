export const page = { title: 'Doppler rings', icon: 'radio', about: 'What a passing siren does to its own waves', style: {
  dark: false, colors: { bg: '#fff8f0', surface: '#ffffff', raised: '#ffe3d6', line: '#ffb8a2', text: '#1d0a12', muted: '#754a50', accent: '#f0282d', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 23, title: 32, hero: 90 }, radius: { control: 999, card: 0 } } }

const SOUND = 343, STEP = 0.5 // metres a second in air at 20 °C; one ring for every half unit of time
// What reaches the listener now left the source R ago. In units where sound covers one length in one time.
function heard(M, x, y) {
  const a = 1 - M * M, in2 = x * x * M * M + a * (x * x + y * y)
  if (Math.abs(a) < 1e-6) return x < 0 ? { R: -(x * x + y * y) / (2 * x), k: null } : { R: null, k: null }
  if (in2 < 0) return { R: null, k: null }
  const R = M < 1 ? (x * M + Math.sqrt(in2)) / a : (x * M + Math.sqrt(in2)) / a > 0 ? (x * M + Math.sqrt(in2)) / a : (x * M - Math.sqrt(in2)) / a
  return R > 0 ? { R, k: 1 / Math.abs(1 - M * (x + M * R) / R) } : { R: null, k: null }
}
const semis = k => 12 * Math.log2(k)

export default function DopplerRings() {
  const n = screen.narrow, high = n ? 480 : screen.height
  const [M, setM] = useSaved('speed', 0.5)
  const [pitch, setPitch] = useSaved('pitch', 440)
  const [ear, setEar] = useSaved('ear', { x: 0.84, y: 0.36 })
  const [t, setT] = useState(0)
  const [run, setRun] = useState(true)
  useInterval(() => setT(v => (v + 0.035) % 1), run ? 40 : null)
  const spot = (w, h) => ({ u: Math.min(w, h) / (n ? 7 : 8), cx: w * (M > 1 ? 0.74 : n ? 0.5 : 0.56), cy: h * 0.5 })
  const mine = { w: screen.width, h: high }, s0 = spot(mine.w, mine.h), { k, R } = heard(M, (ear.x * mine.w - s0.cx) / s0.u, (ear.y * mine.h - s0.cy) / s0.u), hz = k ? pitch * k : null
  const drag = e => setEar({ x: Math.max(0.03, Math.min(0.97, e.x / e.w)), y: Math.max(0.04, Math.min(0.96, e.y / e.h)) })
  const field = ({ w, h }) => {
    const { u, cx, cy } = spot(w, h), count = Math.min(46, Math.ceil(Math.hypot(w, h) / u / STEP / Math.max(0.35, 1 - Math.min(M, 0.7)))), rings = Array.from({ length: count }, (_, i) => { const age = (i + t) * STEP; return { i, x: cx - M * age * u, r: age * u } }).reverse()
    // The stripes keep their colour as they grow: every ring born has a number, and t counts through two of them.
    const cone = M > 1 ? Math.asin(1 / M) : 0, ex = ear.x * w, ey = ear.y * h
    return (
      <>
        {M < 1 ? rings.map(q => <Circle key={q.i} cx={q.x} cy={cy} r={q.r} fill={q.i % 2 ? 'bg' : 'accent'} />) : rings.map(q => <Circle key={q.i} cx={q.x} cy={cy} r={q.r} stroke="accent" strokeW={5} opacity={0.9} />)}
        {M > 1 && <Path d={`M${cx} ${cy}L${cx - w} ${cy - w * Math.tan(cone)}M${cx} ${cy}L${cx - w} ${cy + w * Math.tan(cone)}`} stroke="text" strokeW={6} />}
        <Circle cx={cx} cy={cy} r={n ? 12 : 17} fill="text" />{M > 0 && <Path d={`M${cx + 26} ${cy}h${18 + M * 46}m-13 -11l13 11l-13 11`} stroke="text" strokeW={5} />}
        <Circle cx={ex} cy={ey} r={n ? 21 : 27} fill="bg" stroke="text" strokeW={5} /><Circle cx={ex} cy={ey} r={hz ? 5 + 7 * (0.5 + 0.5 * Math.sin(2 * Math.PI * (t * 0.5 + (R ?? 0)))) : 3} fill="text" />
      </>
    )
  }
  const word = !hz ? 'Silence' : Math.abs(k - 1) < 0.004 ? 'As it is' : k > 1 ? 'Higher' : 'Lower'
  return (
    <Stack w="fill">
      <Draw w="fill" h={high} label="Drag the listener" cursor="grab" onDrag={drag}>{field}</Draw>
      <Col x={n ? 0 : 40} y={n ? high : 40} w={n ? screen.width : 316} pad={n ? 18 : 26} gap={18} bg="bg" border="text" borderW={4} borders={n ? 't' : undefined}>
        <Col gap={0}><Text size={n ? 48 : 58} font="black" leading={1} track={-1.5}>{word}</Text><Text size="lg">{hz ? `${Math.round(hz)} Hz at the listener` : M > 1 ? 'The sound has not arrived yet' : 'No sound here'}</Text>{hz && Math.abs(k - 1) >= 0.004 && <Text color="muted">{Math.abs(semis(k)).toFixed(1)} semitones {k > 1 ? 'up' : 'down'}</Text>}</Col>
        <Col w="fill" gap={4}><Row w="fill" align="baseline"><Text grow size="xl" weight={600}>{Math.round(M * SOUND)} m/s</Text><Text color="muted">{M === 1 ? 'the speed of sound' : `Mach ${M.toFixed(2)}`}</Text></Row><Slider label="Speed of the siren" min={0} max={2} step={0.02} value={M} onChange={setM} /></Col>
        <Row gap={6} wrap>{[['Ambulance', 0.08], ['Fast train', 0.26], ['Airliner', 0.74], ['Concorde', 1.8]].map(([a, v]) => <Button key={a} size="sm" kind={M === v ? 'primary' : 'outline'} onPress={() => setM(v)}>{a}</Button>)}</Row>
        <Col w="fill" gap={0} border="text" borders="t" borderW={2}>{[['Ahead', M < 1 ? pitch / (1 - M) : null], ['Beside', pitch], ['Behind', pitch / (1 + M)]].map(([a, v]) => <Row key={a} w="fill" minH={30} border="line" borders="b"><Text grow color="muted">{a}</Text><Text weight={600}>{v ? `${Math.round(v)} Hz` : 'nothing'}</Text></Row>)}{M > 1 && <Row w="fill" minH={30}><Text grow color="muted">Shock wave</Text><Text weight={600}>{(Math.asin(1 / M) * 180 / Math.PI).toFixed(0)}° from its path</Text></Row>}</Col>
        <Row w="fill" gap={8}><Text grow color="muted">The siren, Hz</Text><Stepper value={pitch} min={110} max={880} step={110} onChange={setPitch} /><Button size="sm" icon={run ? 'pause' : 'play'} label={run ? 'Hold' : 'Go'} onPress={() => setRun(!run)} /></Row>
      </Col>
      {n && <Space h={high + 450} />}
    </Stack>
  )
}
