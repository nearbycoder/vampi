export const page = { title: 'Halftone', icon: 'hash', about: 'A table of numbers, printed as dots', style: {
  dark: false, colors: { bg: '#e8e6e1', surface: '#f7f5f0', raised: '#d9d6cf', line: '#bdb9b0', text: '#151515', muted: '#5d5a54', accent: '#d4006a', onAccent: '#ffffff' },
  fonts: { body: 'mono', title: 'display' }, radius: { control: 0, card: 0 } } }

const W = 16, H = 16
const make = f => Array.from({ length: W * H }, (_, i) => Math.round(Math.max(0, Math.min(99, f((i % W + 0.5) / W * 2 - 1, (Math.floor(i / W) + 0.5) / H * 2 - 1) * 99))))
const FIELDS = {
  Sphere: (x, y) => { const r = Math.hypot(x, y), z = Math.sqrt(Math.max(0, 0.72 - r * r)), lit = Math.max(0, Math.min(1, (-x * 0.5 - y * 0.6 + z * 0.62) / 0.85)), edge = Math.max(0, Math.min(1, (0.88 - r) * 6)), floor = 0.36 - y * 0.18 - x * 0.08; return floor * (1 - edge) + (1 - lit) * edge },
  Eye: (x, y) => { const lid = Math.abs(y) - 0.62 * (1 - x * x), r = Math.hypot(x, y); return lid > 0 ? 0.08 + Math.max(0, 0.3 - lid) : r < 0.2 ? 1 : r < 0.48 ? 0.62 : 0.02 },
  Wave: (x, y) => 0.5 + 0.48 * Math.sin(x * 4 + Math.sin(y * 3) * 1.6), Fold: (x, y) => (x + y > 0 ? 0.25 + (x + y) * 0.35 : 0.9 + (x + y) * 0.4), Peak: (x, y) => { const h = 0.8 - Math.abs(x - 0.1) * 1.4; return y > -h ? (x < 0.1 ? 0.3 + y * 0.2 : 0.85) : 0.05 + (y + 1) * 0.06 },
}
const INKS = ['#151515', '#d4006a', '#0077b8', '#e4572e', '#1e6b46']
// The value between four numbers of the table.
const read = (v, x, y) => {
  const gx = Math.max(0, Math.min(W - 1.001, x * W - 0.5)), gy = Math.max(0, Math.min(H - 1.001, y * H - 0.5)), i = Math.floor(gx), j = Math.floor(gy), a = gx - i, b = gy - j, at = (p, q) => v[q * W + p]
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b
}
const screenOf = (v, size, lpi, angle, kind) => {
  const step = size / lpi, t = angle * Math.PI / 180, co = Math.cos(t), si = Math.sin(t), n = Math.ceil(lpi * 0.75), out = []
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const x = size / 2 + (i * co - j * si) * step, y = size / 2 + (i * si + j * co) * step
    if (x < 0 || y < 0 || x > size || y > size) continue
    const k = Math.sqrt(read(v, x / size, y / size) / 99), r = k * step * (kind === 'Dots' ? 0.68 : 0.5), f = q => q.toFixed(1)
    if (r < 0.35) continue
    if (kind === 'Dots') out.push(`M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`)
    else if (kind === 'Lines') { const l = step * 0.52, h = k * k * step * 0.5; out.push(`M${f(x - l * co + h * si)} ${f(y - l * si - h * co)}L${f(x + l * co + h * si)} ${f(y + l * si - h * co)}L${f(x + l * co - h * si)} ${f(y + l * si + h * co)}L${f(x - l * co - h * si)} ${f(y - l * si + h * co)}Z`) }
    else { const q = r * 1.42; out.push(`M${f(x + q * co)} ${f(y + q * si)}L${f(x - q * si)} ${f(y + q * co)}L${f(x - q * co)} ${f(y - q * si)}L${f(x + q * si)} ${f(y - q * co)}Z`) }
  }
  return out.join('')
}

export default function Halftone() {
  const [v, setV] = useSaved('values', make(FIELDS.Sphere))
  const [set, setSet] = useSaved('screen', { lpi: 34, angle: 45, kind: 'Dots', ink: 0 })
  const [ink, setInk] = useSaved('pen', 90)
  const [past, setPast] = useState([])
  const plates = useRecords('./plates')
  const slim = screen.narrow, size = slim ? screen.width - 32 : 600, table = slim ? screen.width - 32 : 468, u = table / W, put = q => setSet(s => ({ ...s, ...q }))
  const dots = useMemo(() => screenOf(v, size, set.lpi, set.angle, set.kind), [v, size, set.lpi, set.angle, set.kind])
  const write = e => {
    if (!e.phase || e.phase === 'start') setPast(p => [...p.slice(-40), v])
    const i = Math.max(0, Math.min(H - 1, Math.floor(e.y / e.h * H))) * W + Math.max(0, Math.min(W - 1, Math.floor(e.x / e.w * W)))
    setV(l => l.map((q, j) => (j === i ? ink : q)))
  }
  const load = l => { setPast(p => [...p.slice(-40), v]); setV(l) }
  const picture = <Draw w={size} h={size} bg="surface" label="Print"><Path d={dots} fill={INKS[set.ink]} /></Draw>
  const numbers = (
    <Draw w={table} h={table} label="Numbers. Drag to write" cursor="crosshair" onPress={write} onDrag={write}>
      <Path d={Array.from({ length: W + 1 }, (_, i) => `M${(i * u).toFixed(1)} 0V${table}M0 ${(i * u).toFixed(1)}H${table}`).join('')} stroke="line" strokeW={0.7} />
      {v.map((q, i) => <Label key={i} x={(i % W + 0.5) * u} y={(Math.floor(i / W) + 0.52) * u} anchor="center" base="middle" size={slim ? 11 : 12.5} weight={q > 60 ? 700 : 400} color={q < 12 ? 'muted' : 'text'}>{String(q).padStart(2, '0')}</Label>)}
    </Draw>
  )
  const Line = ({ name, value, children }) => <Row w="fill" gap={12}><Text size="sm" w={62}>{name}</Text><Col grow>{children}</Col><Text size="sm" w={34} align="end" weight={700}>{value}</Text></Row>
  const controls = (
    <Col w="fill" gap={14}>
      <Row w="fill" gap={10}><Text size="sm" w={62}>Write</Text><Stack w={34} h={34} bg="surface" align="center" justify="center"><Col w={Math.max(2, Math.sqrt(ink / 99) * 32)} h={Math.max(2, Math.sqrt(ink / 99) * 32)} radius={16} bg={INKS[set.ink]} /></Stack><Col grow><Slider label="Number to write" max={99} value={ink} onChange={setInk} /></Col><Text size="sm" w={34} align="end" weight={700}>{String(ink).padStart(2, '0')}</Text></Row>
      <Line name="Screen" value={set.lpi}><Slider label="Rows of dots" min={14} max={52} value={set.lpi} onChange={lpi => put({ lpi })} /></Line>
      <Line name="Angle" value={`${set.angle}°`}><Slider label="Angle" max={90} step={5} value={set.angle} onChange={angle => put({ angle })} /></Line>
      <Row w="fill" gap={8} wrap><Choice value={set.kind} options={['Dots', 'Lines', 'Diamonds']} onChange={kind => put({ kind })} /><Space />{INKS.map((c, i) => <Col key={c} w={30} h={34} bg={c} border={set.ink === i ? 'bg' : c} borderW={set.ink === i ? 5 : 0} shadow={set.ink === i ? { y: 0, blur: 0, spread: 1.5, color: c } : null} label={`Ink ${i + 1}`} onPress={() => put({ ink: i })} />)}</Row>
    </Col>
  )
  const head = <Row w="fill" align="end" gap={10}><Text font="title" size={slim ? 44 : 60} leading={0.95} upper grow>Halftone</Text><Button kind="quiet" icon="undo" label="Undo" off={!past.length} onPress={() => { setV(past.at(-1)); setPast(past.slice(0, -1)) }} /><Button kind="primary" onPress={() => plates.add({ v, set })}>Keep</Button></Row>
  const starts = <Row w="fill" gap={slim ? 12 : 16} wrap>{Object.keys(FIELDS).map(k => <Text key={k} underline onPress={() => load(make(FIELDS[k]))}>{k}</Text>)}<Text underline onPress={() => load(v.map(q => 99 - q))}>Invert</Text>{plates.map((p, i) => <Row key={p.id} gap={4}><Text underline color="accent" onPress={() => { load(p.v); setSet(p.set) }}>{`Plate ${i + 1}`}</Text><Icon name="close" size={13} color="muted" label={`Delete plate ${i + 1}`} onPress={() => plates.remove(p.id)} /></Row>)}</Row>
  return slim ? <Col w="fill" gap={18} pad={[16, 18]}>{head}{picture}{starts}{controls}{numbers}</Col>
    : <Row w="fill" minH={screen.height} gap={48} pad={[36, 24]} justify="center"><Col w={table} gap={18}>{head}{numbers}{controls}</Col><Col w={size} gap={18}>{picture}{starts}</Col></Row>
}
