export const page = { title: 'Gear drawing', icon: 'gear', about: 'A wheel rolls in a ring and leaves a flower', style: {
  dark: false, colors: { bg: '#eee7d9', surface: '#fbf7ee', raised: '#e2d8c3', line: '#cbbfa6', text: '#2a2622', muted: '#6e6455', accent: '#1f4fa3', onAccent: '#fbf7ee' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 999, card: 16 } } }

const RINGS = [96, 105], WHEELS = [24, 30, 36, 40, 45, 52, 56, 63, 72, 80], PENS = ['#1f4fa3', '#c9302c', '#1f7a4d', '#7a3b8f', '#d98324', '#2a2622']
const gcd = (a, b) => (b ? gcd(b, a % b) : a)
// The ring has a radius of 100. The wheel turns inside it until the pen meets its own line.
const point = ({ ring, wheel, hole }, t) => { const r = 100 * wheel / ring, d = r * hole, k = (100 - r) / r; return [(100 - r) * Math.cos(t) + d * Math.cos(k * t), (100 - r) * Math.sin(t) - d * Math.sin(k * t)] }
const turns = c => c.wheel / gcd(c.ring, c.wheel), petals = c => c.ring / gcd(c.ring, c.wheel)
const curve = (c, part = 1) => { const end = turns(c) * 2 * Math.PI * part, n = Math.max(2, Math.ceil(petals(c) * 26 * part)); return Array.from({ length: n + 1 }, (_, i) => { const [x, y] = point(c, end * i / n); return `${i ? 'L' : 'M'}${(x + 110).toFixed(1)} ${(y + 110).toFixed(1)}` }).join('') }
export const samples = { './sheets': [
  { name: 'Blue clover', curves: [{ ring: 96, wheel: 36, hole: 0.8, pen: 0 }, { ring: 96, wheel: 36, hole: 0.55, pen: 0 }] },
  { name: 'Rosette', curves: [{ ring: 105, wheel: 45, hole: 0.9, pen: 1 }, { ring: 105, wheel: 30, hole: 0.7, pen: 4 }] },
  { name: 'Lace', curves: [{ ring: 96, wheel: 52, hole: 0.85, pen: 2 }] },
] }
const teeth = (cx, cy, r, n, turn = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = turn + i * Math.PI / n, q = r + (i % 2 ? 2.2 : 0); return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}` }).join('') + 'Z'

export default function GearDrawing() {
  const sheets = useRecords('./sheets')
  const [set, setSet] = useSaved('set', { ring: 105, wheel: 63, hole: 0.72, pen: 1 })
  const [curves, setCurves] = useSaved('curves', [{ ring: 105, wheel: 80, hole: 0.86, pen: 0 }, { ring: 105, wheel: 40, hole: 0.5, pen: 4 }])
  const [part, setPart] = useState(null)
  const slim = screen.narrow, size = slim ? screen.width - 24 : Math.min(720, screen.height - 60)
  useInterval(() => { const next = part + Math.max(0.006, 0.05 / turns(set)); if (next >= 1) { setCurves(c => [...c, set]); setPart(null) } else setPart(next) }, part === null ? null : 33)
  const change = f => { setPart(null); setSet(s => ({ ...s, ...f })) }
  const t = (part ?? 0) * turns(set) * 2 * Math.PI, r = 100 * set.wheel / set.ring, wx = 110 + (100 - r) * Math.cos(t), wy = 110 + (100 - r) * Math.sin(t), [px, py] = point(set, t)
  const done = useMemo(() => curves.map(c => curve(c)), [curves])
  const sheet = (
    <Draw w={size} h={size} view={[220, 220]} label="Drawing">
      <Circle cx={110} cy={110} r={109} fill="surface" stroke="line" strokeW={0.6} /><Path d={teeth(110, 110, 100, set.ring)} stroke="line" strokeW={0.5} />
      {done.map((d, i) => <Path key={i} d={d} stroke={PENS[curves[i].pen]} strokeW={0.55} />)}
      {part !== null && <Path d={curve(set, part)} stroke={PENS[set.pen]} strokeW={0.6} />}
      <Path d={teeth(wx, wy, r - 2.4, set.wheel, -(100 - r) / r * t)} fill="#2a262212" stroke="muted" strokeW={0.5} /><Circle cx={wx} cy={wy} r={1.4} fill="muted" /><Line x1={wx} y1={wy} x2={px + 110} y2={py + 110} stroke="muted" strokeW={0.4} />
      <Circle cx={px + 110} cy={py + 110} r={2.6} fill={PENS[set.pen]} />
    </Draw>
  )
  const tools = (
    <Col w={slim ? 'fill' : 330} gap={slim ? 18 : 24}>
      <Row w="fill" align="end"><Col grow gap={0}><Text size={slim ? 26 : 34} weight={700} leading={1.1}>{`${petals(set)} petals`}</Text><Text color="muted">{`${turns(set)} ${turns(set) === 1 ? 'turn' : 'turns'} around the ring`}</Text></Col>
        <Button kind="primary" size="lg" icon={part === null ? 'play' : 'stop'} onPress={() => setPart(part === null ? 0 : null)}>{part === null ? 'Draw' : 'Stop'}</Button></Row>
      <Row w="fill" gap={10}><Text size="sm" weight={600} w={52}>Ring</Text>{RINGS.map(n => <Button key={n} kind={set.ring === n ? 'primary' : 'outline'} onPress={() => change({ ring: n })}>{n}</Button>)}<Text size="sm" color="muted">teeth</Text></Row>
      <Grid cols={5} gap={8}>{WHEELS.map(n => { const z = 14 + n * 0.22; return (
        <Draw key={n} w={slim ? 66 : 58} h={slim ? 66 : 58} view={[64, 64]} label={`Wheel with ${n} teeth`} onPress={() => change({ wheel: n })}><Path d={teeth(32, 32, z - 2, Math.round(n / 2))} fill={set.wheel === n ? 'accent' : 'raised'} stroke={set.wheel === n ? 'accent' : 'line'} strokeW={1} /><Label x={32} y={32.5} anchor="center" base="middle" size={12} weight={700} color={set.wheel === n ? 'onAccent' : 'text'}>{n}</Label></Draw>) })}</Grid>
      <Row w="fill" gap={10}><Text size="sm" weight={600} w={52}>Hole</Text><Col grow><Slider label="Pen hole" min={0.1} max={0.95} step={0.05} value={set.hole} onChange={hole => change({ hole })} /></Col></Row>
      <Row w="fill" justify="between">{PENS.map((c, i) => <Stack key={c} w={44} h={44} radius={22} align="center" justify="center" border={set.pen === i ? c : 'line'} borderW={set.pen === i ? 3 : 1} label={`Pen ${i + 1}`} onPress={() => change({ pen: i })}><Col w={24} h={24} radius={12} bg={c} /></Stack>)}</Row>
      <Row w="fill" gap={8}><Button icon="undo" off={!curves.length} onPress={() => setCurves(curves.slice(0, -1))}>Last line</Button><Button kind="quiet" onPress={() => setCurves([])}>Clear</Button><Space /><Button icon="plus" off={!curves.length} onPress={() => sheets.add({ name: `Sheet ${sheets.length + 1}`, curves })}>Keep</Button></Row>
      <Grid cols={4} gap={10}>{sheets.map(s => <Col key={s.id} gap={4} align="center"><Draw w={68} h={68} view={[220, 220]} label={`Open ${s.name}`} onPress={() => setCurves(s.curves)}><Circle cx={110} cy={110} r={109} fill="surface" />{s.curves.map((c, i) => <Path key={i} d={curve(c)} stroke={PENS[c.pen]} strokeW={1.6} />)}</Draw><Row gap={2}><Text size="xs" color="muted" lines={1}>{s.name}</Text><Icon name="close" size={13} color="muted" label={`Remove ${s.name}`} onPress={() => sheets.remove(s.id)} /></Row></Col>)}</Grid>
    </Col>
  )
  return slim ? <Col w="fill" align="center" gap={16} pad={[12, 14]}>{sheet}<Col pad={[8, 0]}>{tools}</Col></Col> : <Row w="fill" minH={screen.height} justify="center" gap={56} pad={24}>{sheet}{tools}</Row>
}
