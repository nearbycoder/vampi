export const page = { title: 'Mandala rings', icon: 'flower', about: 'Built outwards, one ring at a time', style: {
  dark: false, colors: { bg: '#faf3e4', surface: '#fffaf0', raised: '#f1e4c8', line: '#dcc9a3', text: '#3a2418', muted: '#7d634d', accent: '#a63a24', onAccent: '#fffaf0' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 8, card: 14 } } }

const DYES = [['Madder', '#a63a24'], ['Turmeric', '#dc9a1f'], ['Indigo', '#2f4b7c'], ['Leaf', '#5f7f4c'], ['Rose', '#d98a86'], ['Soot', '#3a2418']]
const SHAPES = ['petal', 'lotus', 'arch', 'dot', 'diamond', 'ray', 'leaf', 'plain']
const f = v => v.toFixed(1)
// One motif between two radii, standing at an angle. `u` is half of its share of the circle.
const motif = (kind, r0, r1, a, u) => {
  const p = (r, t) => `${f(200 + r * Math.cos(a + t))} ${f(200 + r * Math.sin(a + t))}`, m = (r0 + r1) / 2, h = r1 - r0
  if (kind === 'petal') return `M${p(r0, 0)}C${p(r0 + h * 0.3, u)} ${p(r0 + h * 0.8, u * 0.9)} ${p(r1, 0)}C${p(r0 + h * 0.8, -u * 0.9)} ${p(r0 + h * 0.3, -u)} ${p(r0, 0)}Z`
  if (kind === 'lotus') return `M${p(r0, -u)}C${p(m, -u * 1.2)} ${p(r0 + h * 0.8, -u * 0.35)} ${p(r1, 0)}C${p(r0 + h * 0.8, u * 0.35)} ${p(m, u * 1.2)} ${p(r0, u)}Z`
  if (kind === 'arch') return `M${p(r0, -u * 0.86)}L${p(m, -u * 0.86)}C${p(r1, -u * 0.8)} ${p(r1, u * 0.8)} ${p(m, u * 0.86)}L${p(r0, u * 0.86)}Z`
  if (kind === 'diamond') return `M${p(r0, 0)}L${p(m, u * 0.8)}L${p(r1, 0)}L${p(m, -u * 0.8)}Z`
  if (kind === 'ray') return `M${p(r0, -u * 0.7)}L${p(r1, 0)}L${p(r0, u * 0.7)}Z`
  if (kind === 'leaf') return `M${p(r0, -u * 0.5)}C${p(m, -u)} ${p(r1, -u * 0.2)} ${p(r1, u * 0.7)}C${p(m, u * 0.9)} ${p(r0, u * 0.5)} ${p(r0, -u * 0.5)}Z`
  if (kind === 'dot') { const q = Math.min(h * 0.32, m * Math.sin(Math.min(u, 1)) * 0.8), x = 200 + m * Math.cos(a), y = 200 + m * Math.sin(a); return `M${f(x - q)} ${f(y)}A${f(q)} ${f(q)} 0 1 1 ${f(x + q)} ${f(y)}A${f(q)} ${f(q)} 0 1 1 ${f(x - q)} ${f(y)}Z` }
  return ''
}
const FIRST = [{ kind: 'petal', n: 8, h: 34, dye: 0, bed: 1 }, { kind: 'dot', n: 16, h: 18, dye: 2, bed: 6 }, { kind: 'lotus', n: 12, h: 42, dye: 4, bed: 0 }, { kind: 'diamond', n: 24, h: 20, dye: 1, bed: 2 }, { kind: 'arch', n: 16, h: 36, dye: 3, bed: 6 }, { kind: 'ray', n: 48, h: 16, dye: 0, bed: 6 }]
const colour = i => DYES[i]?.[1] ?? '#fffaf0'

function Mandala({ rings, size, on, onRing }) {
  const sum = 14 + rings.reduce((a, r) => a + r.h, 0), k = 194 / sum
  let at = 14 * k
  const made = rings.map(r => { const r0 = at; at += r.h * k; return { ...r, r0, r1: at } })
  return (
    <Draw w={size} h={size} view={[400, 400]} label="Mandala. Press a ring to change it" onPress={onRing && (e => { const d = Math.hypot(e.x / e.w * 400 - 200, e.y / e.h * 400 - 200), i = made.findIndex(r => d < r.r1); if (i >= 0) onRing(i) })}>
      {made.toReversed().map((r, j) => { const i = rings.length - 1 - j, u = Math.PI / r.n; return (
        <Fragment key={i}><Circle cx={200} cy={200} r={r.r1} fill={colour(r.bed)} stroke="text" strokeW={on === i ? 2.6 : 0.7} />
          {r.kind !== 'plain' && <Path d={Array.from({ length: r.n }, (_, q) => motif(r.kind, r.r0 + 1.2, r.r1 - 1.2, q * 2 * u - Math.PI / 2 + (i % 2 ? u : 0), u)).join('')} fill={colour(r.dye)} stroke="text" strokeW={0.7} />}</Fragment>) })}
      <Circle cx={200} cy={200} r={14 * k} fill={colour(rings[0]?.dye ?? 1)} stroke="text" strokeW={0.7} /><Circle cx={200} cy={200} r={5.5 * k} fill="surface" stroke="text" strokeW={0.7} />
    </Draw>
  )
}

export default function MandalaRings() {
  const [rings, setRings] = useSaved('rings', FIRST)
  const [on, setOn] = useState(2)
  const kept = useRecords('./kept')
  const slim = screen.narrow, size = slim ? 362 : Math.min(690, screen.height - 80), r = rings[on]
  const set = q => setRings(rings.map((x, i) => (i === on ? { ...x, ...q } : x)))
  const swap = d => { const to = on + d; if (to < 0 || to >= rings.length) return; const l = [...rings]; [l[on], l[to]] = [l[to], l[on]]; setRings(l); setOn(to) }
  const Dyes = ({ value, onChange, name }) => <Row w="fill" gap={8}><Text color="muted" w={64}>{name}</Text>{[...DYES, ['Paper', '#fffaf0']].map(([n, c], i) => <Col key={n} w={slim ? 34 : 28} h={slim ? 34 : 28} radius={17} bg={c} border={value === i ? 'text' : 'line'} borderW={value === i ? 3 : 1} label={`${name}: ${n}`} tip={n} onPress={() => onChange(i)} />)}</Row>
  const editor = r ? (
    <Col w="fill" gap={16}>
      <Row w="fill" align="end"><Col grow gap={0}><Text size={26} font="title" italic>{`Ring ${on + 1} of ${rings.length}`}</Text><Text size="sm" color="muted">Counted from the middle</Text></Col>
        <Button kind="quiet" icon="minimize" label="Move inwards" off={on === 0} onPress={() => swap(-1)} /><Button kind="quiet" icon="maximize" label="Move outwards" off={on === rings.length - 1} onPress={() => swap(1)} /><Button kind="quiet" icon="trash" label="Remove ring" onPress={() => { setRings(rings.filter((_, i) => i !== on)); setOn(Math.max(0, on - 1)) }} /></Row>
      <Grid cols={4} gap={8}>{SHAPES.map(k => <Col key={k} h={64} align="center" justify="center" gap={2} radius="control" bg={r.kind === k ? 'raised' : undefined} border={r.kind === k ? 'text' : 'line'} onPress={() => set({ kind: k })} label={k}>
        <Draw w={34} h={34} view={[34, 34]}>{k === 'plain' ? <Circle cx={17} cy={17} r={11} stroke="muted" strokeW={1.4} /> : k === 'dot' ? <Circle cx={17} cy={17} r={8} fill={colour(r.dye)} stroke="text" strokeW={0.8} /> : <Path d={motif(k, 30, 60, -Math.PI / 2, 0.36).replace(/-?[\d.]+ -?[\d.]+/g, (s, at, all) => { const [x, y] = s.split(' ').map(Number); return all[at - 1] === 'A' ? s : `${(x - 183).toFixed(1)} ${(y - 138).toFixed(1)}` })} fill={colour(r.dye)} stroke="text" strokeW={0.8} />}</Draw>
        <Text size="xs" color={r.kind === k ? 'text' : 'muted'}>{k}</Text></Col>)}</Grid>
      <Row w="fill" gap={12}><Text color="muted" w={56}>Repeats</Text><Col grow><Slider label="Repeats" min={4} max={60} step={2} value={r.n} onChange={n => set({ n })} /></Col><Text w={24} align="end">{r.n}</Text></Row>
      <Row w="fill" gap={12}><Text color="muted" w={56}>Width</Text><Col grow><Slider label="Width" min={8} max={60} step={2} value={r.h} onChange={h => set({ h })} /></Col><Text w={24} align="end">{r.h}</Text></Row>
      <Dyes name="Figure" value={r.dye} onChange={dye => set({ dye })} /><Dyes name="Ground" value={r.bed} onChange={bed => set({ bed })} />
    </Col>
  ) : <Text color="muted">Only the seed is left. Add a ring to grow it.</Text>
  const foot = (
    <Col w="fill" gap={14}>
      <Row w="fill" gap={8}><Button kind="primary" icon="plus" off={rings.length > 11} onPress={() => { setRings([...rings, { kind: SHAPES[rings.length % 7], n: 24, h: 24, dye: rings.length % 6, bed: 6 }]); setOn(rings.length) }}>Add a ring</Button><Button onPress={() => kept.add({ rings, day: today() })}>Keep a copy</Button></Row>
      {kept.length > 0 && <Row w="fill" gap={12} wrap>{kept.map(k => <Col key={k.id} align="center" gap={4}><Col label="Open copy" onPress={() => { setRings(k.rings); setOn(0) }}><Mandala rings={k.rings} size={58} /></Col><Icon name="close" size={14} color="muted" label="Delete copy" onPress={() => kept.remove(k.id)} /></Col>)}</Row>}
    </Col>
  )
  const art = <Mandala rings={rings} size={size} on={on} onRing={setOn} />
  return slim ? <Col w="fill" align="center" gap={18} pad={[14, 14]}>{art}{editor}{foot}</Col> : <Row w="fill" minH={screen.height} justify="center" gap={60} pad={32}>{art}<Col w={340} gap={26}>{editor}{foot}</Col></Row>
}
