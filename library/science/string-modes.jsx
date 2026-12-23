export const page = { title: 'String modes', icon: 'music', about: 'Pluck a string and see the notes inside it', style: {
  dark: false, colors: { bg: '#e8bf7d', surface: '#f1d29c', raised: '#dba95f', line: '#b98440', text: '#24140a', muted: '#6b451e', accent: '#7d1f12', onAccent: '#fbe9cb' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 25, title: 36, hero: 84 }, radius: { control: 999, card: 0 } } }

const MODES = 12, NAMES = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B']
// Plain steel strings of a guitar: gauge in thousandths of an inch and the pull that tunes them, in newtons.
const STRINGS = { 'High E': [12, 104.5], B: [16, 104.3], 'Treble G': [20, 102.7] }
const mass = gauge => Math.PI * (gauge * 25.4e-6 / 2) ** 2 * 7850
const noteOf = f => { const m = 69 + 12 * Math.log2(f / 440), k = Math.round(m), off = Math.round((m - k) * 100); return `${NAMES[(k % 12 + 12) % 12]} ${Math.floor(k / 12) - 1}${off ? `, ${Math.abs(off)} cents ${off > 0 ? 'sharp' : 'flat'}` : ''}` }
// A string pulled to a point at p and let go holds each mode by this much.
const part = (k, p) => 2 / (k * k * Math.PI * Math.PI * p * (1 - p)) * Math.sin(k * Math.PI * p)

export default function StringModes() {
  const n = screen.narrow, high = n ? 350 : 500
  const [p, setP] = useSaved('pluck', 0.2)
  const [len, setLen] = useSaved('length', 648)
  const [pull, setPull] = useSaved('pull', 104.5)
  const [gauge, setGauge] = useSaved('gauge', 12)
  const [only, setOnly] = useSaved('only', null)
  const [t, setT] = useState(0)
  const [run, setRun] = useState(false)
  const [held, setHeld] = useState(null)
  const f = Math.sqrt(pull / mass(gauge)) / (2 * len / 1000)
  useInterval(() => setT(v => { if (v > 26) { setRun(false); return 0 } return v + 0.035 }), run ? 33 : null)
  // One unit of t is one swing of the lowest mode, slowed down. High modes die away sooner.
  const size = k => (only === null || only === k ? part(k, p) : 0) * Math.exp(-t * 0.055 * (0.6 + k * 0.4)), sum = x => { let y = 0; for (let k = 1; k <= 24; k++) y += (k <= MODES || only === null ? size(k) : 0) * Math.sin(k * Math.PI * x) * Math.cos(2 * Math.PI * k * t); return y }
  const drag = e => {
    const x = Math.max(0.04, Math.min(0.96, (e.x - 40) / (e.w - 80)))
    if (e.phase === 'end') { setHeld(null); setT(0); setRun(true); return }
    setRun(false); setT(0); setP(Math.round(x * 100) / 100); setHeld(Math.max(-1, Math.min(1, (e.h * 0.5 - e.y) / (e.h * 0.3))))
  }
  const top = ({ w, h }) => {
    const X = x => 40 + x * (w - 80), mid = h * 0.5, tall = h * 0.3 * (held ?? 0.8), line = Array.from({ length: 161 }, (_, i) => { const x = i / 160; return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${(mid - tall * (held !== null ? (x < p ? x / p : (1 - x) / (1 - p)) : sum(x))).toFixed(1)}` }).join('')
    const R = Math.min(h * 0.4, w * 0.3), cx = w * (n ? 0.54 : 0.64)
    return (
      <>
        <Path d={Array.from({ length: 34 }, (_, i) => `M0 ${(i * h / 33 + Math.sin(i * 2.7) * 3).toFixed(1)}Q${w * 0.4} ${(i * h / 33 + Math.sin(i * 1.3) * 7).toFixed(1)} ${w} ${(i * h / 33 + Math.cos(i * 1.9) * 4).toFixed(1)}`).join('')} stroke="line" strokeW={0.8} opacity={0.4} />
        {[1.17, 1.13, 1.05].map((s, i) => <Circle key={s} cx={cx} cy={mid} r={R * s} stroke={i === 1 ? 'accent' : 'text'} strokeW={i === 1 ? R * 0.05 : 1.4} dash={i === 1 ? [2, 7] : undefined} />)}
        <Circle cx={cx} cy={mid} r={R} fill="#1b0f08" />
        {only !== null && Array.from({ length: only + 1 }, (_, i) => <Circle key={i} cx={X(i / only)} cy={mid} r={5} fill="bg" stroke="accent" strokeW={2} />)}
        <Path d={line} stroke="#5d3b1c" strokeW={7} opacity={0.35} /><Path d={line} stroke="#fff6df" strokeW={3.4} />
        <Rect x={26} y={mid - 60} w={14} h={120} r={2} fill="#fff6df" stroke="text" strokeW={1.2} /><Rect x={w - 40} y={mid - 70} w={16} h={140} r={2} fill="#24140a" />
        <Path d={`M${X(p)} ${h - 8}l-9 14h18Z`} fill="accent" /><Line x1={X(p)} x2={X(p)} y1={h - 14} y2={h - 30} stroke="accent" strokeW={3} />
      </>
    )
  }
  const Dial = ({ name, value, children }) => <Col gap={2}><Row w="fill"><Text grow color="muted">{name}</Text><Text>{value}</Text></Row>{children}</Col>
  return (
    <Col w="fill" minH={screen.height} gap={n ? 18 : 22}>
      <Draw w="fill" h={high} label="String: draw it aside and let go" cursor="grab" onDrag={drag}>{top}</Draw>
      <Row w="fill" pad={n ? [18, 0] : [48, 0]} gap={n ? 20 : 56} align="start" wrap={n}>
        <Col w={n ? '100%' : 330} gap={10}>
          <Row align="baseline" gap={8}><Text size={n ? 64 : 84} leading={0.9} weight={300} track={-2}>{f.toFixed(1)}</Text><Text size="xl">Hz</Text></Row>
          <Text size="xl" italic>{noteOf(f)}</Text>
          <Text color="muted" leading={1.45}>{only === null ? `Plucked ${Math.round(p * len)} mm from the nut. ${[2, 3, 4, 5, 6, 7].filter(k => Math.abs(Math.sin(k * Math.PI * p)) < 0.02).map(k => `Mode ${k} is silent: it does not move there.`)[0] ?? 'Every mode sounds, some more than others.'}` : `Mode ${only} alone: ${(f * only).toFixed(1)} Hz, ${noteOf(f * only)}.`}</Text>
        </Col>
        <Col grow minW={300} gap={8}>
          <Row w="fill" gap={n ? 4 : 8} align="end">{Array.from({ length: MODES }, (_, i) => { const k = i + 1, a = Math.abs(part(k, p)) / Math.abs(part(1, p)), on = only === k; return (
            <Col key={k} grow gap={4} align="center" label={`Mode ${k}`} onPress={() => { setOnly(on ? null : k); setT(0); setRun(true) }}><Draw w="fill" h={100}>{({ w, h }) => { const v = Math.max(0, 1 + Math.log10(Math.max(0.001, a)) / 2.4) * (h - 4); return <><Rect x={w * 0.2} y={0} w={w * 0.6} h={h} fill="raised" /><Rect x={w * 0.2} y={h - Math.min(h, v)} w={w * 0.6} h={Math.min(h, v)} fill={on ? 'accent' : 'text'} /></> }}</Draw><Text weight={on ? 700 : 400}>{k}</Text></Col>) })}</Row>
          <Text size="sm" color="muted">How loud each mode starts. Press one to watch it alone.</Text>
          <Row gap={8} wrap pad={[6, 0, 0, 0]}><Button kind="primary" icon={run ? 'pause' : 'play'} onPress={() => { if (!run) setT(0); setRun(!run) }}>{run ? 'Damp it' : 'Pluck'}</Button>{Object.entries(STRINGS).map(([k, [g, q]]) => <Button key={k} kind="outline" onPress={() => { setGauge(g); setPull(q); setLen(648) }}>{k}</Button>)}</Row>
        </Col>
        <Col w={n ? '100%' : 260} gap={12}>
          <Dial name="Length" value={`${len} mm`}><Slider label="Length" min={300} max={900} step={1} value={len} onChange={setLen} /></Dial>
          <Dial name="Pull" value={`${pull.toFixed(1)} N`}><Slider label="Pull" min={20} max={160} step={0.1} value={pull} onChange={setPull} /></Dial>
          <Dial name="Gauge" value={`${(gauge * 0.0254).toFixed(2)} mm`}><Slider label="Gauge" min={8} max={30} step={1} value={gauge} onChange={setGauge} /></Dial>
        </Col>
      </Row>
      {n && <Space h={20} />}
    </Col>
  )
}
