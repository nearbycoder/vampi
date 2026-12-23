export const page = { title: 'Circuit loop', icon: 'battery', about: 'Two lamps, a dimmer, and where the current goes', style: {
  dark: true, colors: { bg: '#a92a17', surface: '#b9361f', raised: '#c8482f', line: '#d76f55', text: '#fff1dc', muted: '#fbc9ac', accent: '#ffd257', onAccent: '#4a1006' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 14, sm: 16, md: 18, lg: 21, xl: 28, title: 36, hero: 80 }, radius: { control: 2, card: 0 }, line: 2 } }

const PARTS = { U: ['Battery', 'V', 1.5, 24, 0.5], R1: ['Dimmer', 'Ω', 1, 60, 1], R2: ['Left lamp', 'Ω', 4, 80, 1], R3: ['Right lamp', 'Ω', 4, 80, 1] }
const show = (v, u) => v < 0.9995 && v > 0 ? `${(v * 1000).toFixed(v < 0.1 ? 1 : 0)} m${u}` : `${v.toFixed(2)} ${u}`

export default function CircuitLoop() {
  const n = screen.narrow
  const [q, setQ] = useSaved('parts', { U: 12, R1: 10, R2: 24, R3: 40 })
  const [on, setOn] = useSaved('switches', { main: true, a: true, b: true })
  const [pick, setPick] = useState('R1')
  const [run, setRun] = useState(0)
  // Branches side by side share the voltage; the dimmer carries what both take together.
  const G = (on.a ? 1 / q.R2 : 0) + (on.b ? 1 / q.R3 : 0), whole = G ? q.R1 + 1 / G : Infinity, I = on.main && G ? q.U / whole : 0, V = I ? I / G : 0, I2 = on.a ? V / q.R2 : 0, I3 = on.b ? V / q.R3 : 0
  useInterval(() => setRun(v => v + 1), I ? 40 : null)
  const board = ({ w, h }) => {
    const L = n ? 54 : 110, R = w - (n ? 48 : 104), T = n ? 60 : 78, B = h - (n ? 60 : 78), m = L + (R - L) * (n ? 0.52 : 0.5), cy = (T + B) / 2, r = n ? 25 : 38
    const path = pts => { const far = [0]; for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return d => { let i = 0; while (i < pts.length - 2 && far[i + 1] < d) i++; const t = (d - far[i]) / (far[i + 1] - far[i] || 1); return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t] } }
    // Charges keep an even distance in each part of the loop, and move as fast as the current there.
    const flow = (pts, amps, count) => { if (amps < 1e-4) return null; const long = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0), at = path(pts), step = long / count; return Array.from({ length: count }, (_, i) => { const [x, y] = at((i * step + run * Math.min(6, amps * 5)) % long); return <Circle key={i} cx={x} cy={y} r={n ? 4 : 5.5} fill="accent" /> }) }
    const lamp = (x, amps, ohm, key) => { const watts = amps * amps * ohm, glow = Math.min(1, Math.sqrt(watts / 4)); return (
      <Fragment>
        {[2.5, 1.9, 1.45].map(s => <Circle key={s} cx={x} cy={cy} r={r * s} fill="accent" opacity={glow * 0.16} />)}
        <Circle cx={x} cy={cy} r={r} fill={glow > 0.02 ? 'accent' : 'bg'} opacity={1} onPress={() => setPick(key)} /><Circle cx={x} cy={cy} r={r} fill={glow > 0.02 ? 'bg' : undefined} opacity={1 - glow} onPress={() => setPick(key)} />
        <Circle cx={x} cy={cy} r={r} stroke="text" strokeW={pick === key ? 7 : 4} onPress={() => setPick(key)} /><Path d={`M${x - r * 0.7} ${cy - r * 0.7}L${x + r * 0.7} ${cy + r * 0.7}M${x + r * 0.7} ${cy - r * 0.7}L${x - r * 0.7} ${cy + r * 0.7}`} stroke={glow > 0.4 ? '#4a1006' : 'text'} strokeW={3} />
      </Fragment>) }
    const gate = (x, y, shut, key, flat) => <Fragment><Rect x={x - 32} y={y - 32} w={64} h={64} fill="bg" onPress={() => setOn({ ...on, [key]: !on[key] })} />{flat ? <Path d={shut ? `M${x - 32} ${y}H${x + 32}` : `M${x - 32} ${y}L${x + 22} ${y - 26}`} stroke="text" strokeW={5} /> : <Path d={shut ? `M${x} ${y - 32}V${y + 32}` : `M${x} ${y + 32}L${x + 26} ${y - 22}`} stroke="text" strokeW={5} />}<Circle cx={flat ? x - 32 : x} cy={flat ? y : y - 32} r={6} fill="text" /><Circle cx={flat ? x + 32 : x} cy={flat ? y : y + 32} r={6} fill="text" /></Fragment>
    const sy = T + (cy - r - T) / 2, rx = L + (m - L) * 0.5, wide = n ? 62 : 110, sx = L + (m - L) * 0.5
    return (
      <>
        <Path d={`M${m} ${T}H${L}V${B}H${R}V${T}H${m}V${B}`} stroke="text" strokeW={4} />
        {flow([[m, B], [L, B], [L, T], [m, T]], I, n ? 16 : 26)}{flow([[m, T], [m, B]], I2, n ? 7 : 9)}{flow([[m, T], [R, T], [R, B], [m, B]], I3, n ? 12 : 22)}
        <Rect x={L - 34} y={cy - 28} w={68} h={56} fill="bg" onPress={() => setPick('U')} />
        <Path d={`M${L - 32} ${cy - 24}H${L + 32}M${L - 15} ${cy - 8}H${L + 15}M${L - 32} ${cy + 8}H${L + 32}M${L - 15} ${cy + 24}H${L + 15}`} stroke={pick === 'U' ? 'accent' : 'text'} strokeW={5} /><Path d={`M${L} ${cy - 40}V${cy - 24}M${L} ${cy + 24}V${cy + 40}`} stroke="text" strokeW={4} /><Label x={L + 14} y={cy - 34} size={22} weight={700}>+</Label>
        <Rect x={rx - wide / 2} y={T - 17} w={wide} h={34} fill="bg" stroke={pick === 'R1' ? 'accent' : 'text'} strokeW={5} onPress={() => setPick('R1')} />
        {gate(sx, B, on.main, 'main', true)}{gate(m, sy, on.a, 'a')}{gate(R, sy, on.b, 'b')}
        {lamp(m, I2, q.R2, 'R2')}{lamp(R, I3, q.R3, 'R3')}
        <Circle cx={m} cy={T} r={7} fill="text" /><Circle cx={m} cy={B} r={7} fill="text" />
        <Label x={rx} y={T - 28} anchor="center" size={n ? 17 : 22} weight={600}>{show(I, 'A')}</Label><Label x={m + r + 12} y={cy + 7} size={n ? 16 : 22} weight={600}>{show(I2, 'A')}</Label><Label x={R - (n ? 10 : r + 12)} y={n ? cy + r + 24 : cy + 7} anchor="end" size={n ? 16 : 22} weight={600}>{show(I3, 'A')}</Label>
      </>
    )
  }
  const [name, unit, min, max, step] = PARTS[pick], drop = { U: q.U, R1: I * q.R1, R2: on.a ? V : 0, R3: on.b ? V : 0 }[pick], amps = { U: I, R1: I, R2: I2, R3: I3 }[pick]
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [48, 30]} gap={n ? 12 : 18} justify="between">
      <Row w="fill" gap={20} align="start" wrap={n}><Text grow minW={260} size={n ? 32 : 54} weight={700} upper leading={0.98}>{!I ? 'The loop is broken' : I2 && I3 ? 'The current parts and meets again' : 'One way round'}</Text>
        <Row gap={n ? 18 : 32}><Col gap={0}><Text size="sm" color="muted">Whole resistance</Text><Text size={n ? 28 : 40} weight={600} leading={1}>{isFinite(whole) ? `${whole.toFixed(1)} Ω` : 'open'}</Text></Col><Col gap={0}><Text size="sm" color="muted">Battery gives</Text><Text size={n ? 28 : 40} weight={600} leading={1}>{show(I * q.U, 'W')}</Text></Col></Row></Row>
      <Draw w="fill" h={n ? 420 : 470} label="Circuit: press a part to choose it, a switch to flip it">{board}</Draw>
      <Row w="fill" gap={n ? 14 : 40} pad={[14, 0, 0, 0]} border="text" borders="t" borderW={4} wrap={n} align="start">
        <Row gap={6}>{Object.keys(PARTS).map(k => <Button key={k} kind={k === pick ? 'primary' : 'outline'} onPress={() => setPick(k)}>{PARTS[k][0]}</Button>)}</Row>
        <Col grow minW={280} gap={4}><Row w="fill" align="baseline"><Text grow size="xl" weight={600}>{q[pick]} {unit}</Text><Text color="muted">{pick === 'U' ? `drives ${show(amps, 'A')}` : `${show(drop, 'V')} across it, ${show(drop * amps, 'W')}`}</Text></Row><Slider label={name} min={min} max={max} step={step} value={q[pick]} onChange={v => setQ({ ...q, [pick]: v })} /></Col>
      </Row>
    </Col>
  )
}
