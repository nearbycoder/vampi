export const page = { title: 'Euclid rings', icon: 'target', about: 'Beats spread as evenly as they will go', style: {
  dark: true, colors: { bg: '#0a0f1e', surface: '#121a30', raised: '#1b2542', line: '#2c3a61', text: '#eef1fb', muted: '#8f9bbf', accent: '#c9f26b', onAccent: '#10180a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 10, card: 14 } } }
const INKS = ['#c9f26b', '#ff8a5c', '#7cc7ff', '#f3a8dc']
export const samples = { './sets': [
  { name: 'Cuban street', rings: [[16, 4, 0], [16, 5, 3], [8, 5, 0], [16, 7, 1]] }, { name: 'Slow machine', rings: [[12, 3, 0], [8, 3, 2], [5, 2, 0], [16, 9, 0]] }, { name: 'Bell in seven', rings: [[7, 2, 0], [7, 4, 1], [14, 5, 0], [12, 7, 5]] } ] }
const KNOWN = { '3 8': 'Tresillo', '5 8': 'Cinquillo', '7 12': 'West African bell', '5 16': 'Bossa nova', '2 5': 'Khafif-e-ramal', '4 7': 'Ruchenitza', '7 16': 'Samba', '4 9': 'Aksak', '5 12': 'Venda clapping', '9 16': 'Central African', '2 3': 'Swing', '3 4': 'Cumbia', '5 7': 'Nawakhat', '4 16': 'Four on the floor', '3 7': 'Ruchenitza' }
// Bjorklund's answer, reached with one sum: a beat falls wherever the running total wraps.
const beat = ([steps, hits, turn], i) => ((i - turn + steps * 4) * hits) % steps < hits

export default function EuclidRings() {
  const sets = useRecords('./sets'), n = screen.narrow, Box = n ? Col : Row, size = n ? 362 : 660, c = size / 2
  const [open, setOpen] = useSaved('open', 's1')
  const [ring, setRing] = useState(1)
  const [bpm, setBpm] = useSaved('bpm', 34)
  const [since, setSince] = useState(null)
  const [off, setOff] = useState(0)
  const one = sets.get(open) ?? sets[0], rings = one?.rings ?? []
  useInterval(() => setOff((now() - since) / 60000 * bpm % 1), since === null ? null : 33)
  const run = () => { if (since === null) setSince(now() - off * 60000 / bpm); else setSince(null) }
  useKey('space', run)
  const radius = k => c * (0.93 - k * 0.185), spot = (r, a) => [c + r * Math.sin(a * 2 * Math.PI), c - r * Math.cos(a * 2 * Math.PI)]
  const set = (k, i, v) => sets.put(one.id, { rings: rings.map((r, j) => { if (j !== k) return r; const x = r.map((y, m) => m === i ? v : y); return [x[0], Math.min(x[1], x[0]), ((x[2] % x[0]) + x[0]) % x[0]] }) })
  const press = e => {
    const x = e.x - e.w / 2, y = e.y - e.h / 2, d = Math.hypot(x, y), k = [0, 1, 2, 3].sort((a, b) => Math.abs(radius(a) - d) - Math.abs(radius(b) - d))[0]
    if (d < c * 0.2) { run(); return } if (!rings[k]) return
    if (k === ring) { const [s] = rings[k], i = Math.round((Math.atan2(x, -y) / 2 / Math.PI + 1) * s) % s; set(k, 2, i) } else setRing(k)
  }
  return (
    <Box w="fill" minH={screen.height} gap={n ? 14 : 40} pad={n ? [14, 16] : [48, 20]} align="center" justify="center">
      <Draw w={size} h={size} onPress={press} cursor="pointer" label="Rings of beats">
        {rings.map((r, k) => { const R = radius(k), hits = Array.from({ length: r[0] }, (_, i) => i).filter(i => beat(r, i)); return (
          <Fragment key={k}>
            <Circle cx={c} cy={c} r={R} stroke={k === ring ? 'muted' : 'line'} strokeW={k === ring ? 1.6 : 1} />
            {hits.length > 1 && <Poly closed points={hits.map(i => spot(R, i / r[0]))} fill={INKS[k] + '/7'} stroke={INKS[k] + '/70'} strokeW={k === ring ? 2 : 1.2} />}
            {Array.from({ length: r[0] }, (_, i) => { const [x, y] = spot(R, i / r[0]), on = beat(r, i), d = ((off - i / r[0]) % 1 + 1) % 1, hot = since !== null && on && d < 0.05; return <Circle key={i} cx={x} cy={y} r={on ? (n ? 7 : 11) * (hot ? 1.5 : 1) : n ? 2.5 : 3.5} fill={on ? hot ? '#ffffff' : INKS[k] : 'muted'} stroke="bg" strokeW={on ? 3 : 0} /> })}
          </Fragment>) })}
        <Line x1={c} y1={c} x2={spot(c * 0.99, off)[0]} y2={spot(c * 0.99, off)[1]} stroke="text" strokeW={1.5} opacity={since === null ? 0.35 : 0.9} />
        <Circle cx={c} cy={c} r={c * 0.15} fill="raised" />{since === null ? <Path d={`M${c - 7} ${c - 11}L${c + 12} ${c}L${c - 7} ${c + 11}Z`} fill="text" /> : <Rect x={c - 9} y={c - 9} w={18} h={18} fill="text" />}
      </Draw>
      <Col grow={!n} w={n ? 'fill' : undefined} gap={n ? 14 : 20}>
        {one ? <Row w="fill" gap={8}><Entry grow value={one.name} label="Name" onChange={name => sets.put(one.id, { name })} size={n ? 28 : 40} weight={600} /><Button kind="quiet" icon="trash" label="Remove set" onPress={() => sets.remove(one.id)} /></Row> : <Text size={28} weight={600}>No rings yet</Text>}
        <Col w="fill" gap={6}>
          {rings.map((r, k) => { const on = k === ring; return (
            <Col key={k} w="fill" gap={12} pad={[14, 12]} radius="card" bg={on ? 'surface' : undefined} onPress={on ? undefined : () => setRing(k)} label={`Ring ${k + 1}`} motion="smooth">
              <Row w="fill" gap={12}><Col w={12} h={12} radius={6} bg={INKS[k]} /><Text size="lg" weight={600} grow lines={1}>{r[1]} in {r[0]}  <Text color="muted" weight={400}>{KNOWN[`${r[1]} ${r[0]}`] ?? ''}</Text></Text>{!n && <Text mono size={12} color="muted">{Array.from({ length: r[0] }, (_, i) => beat(r, i) ? 'x' : '.').join('')}</Text>}</Row>
              {on && <Row w="fill" gap={n ? 4 : 20} justify="between">{[['Beats', 1, 1, r[0]], ['Steps', 0, 2, 16], ['Turn', 2, 0, r[0] - 1]].map(([label, i, min, max]) => <Col key={label} gap={2} align="center"><Text size="sm" color="muted">{label}</Text><Stepper value={r[i]} min={min} max={max} onChange={v => set(k, i, v)} /></Col>)}</Row>}
            </Col>) })}
        </Col>
        <Row w="fill" gap={10}><Text color="muted" grow>Turns a minute</Text><Stepper value={bpm} min={6} max={90} step={2} onChange={v => { setBpm(v); if (since !== null) setSince(now() - off * 60000 / v) }} /></Row>
        <Row w="fill" gap={6} wrap>{sets.map(s => <Button key={s.id} size="sm" kind={s.id === one?.id ? 'primary' : 'plain'} onPress={() => setOpen(s.id)}>{s.name || 'Untitled'}</Button>)}<Button size="sm" icon="plus" label="New set" onPress={() => setOpen(sets.add({ name: 'New set', rings: [[16, 4, 0], [8, 3, 0], [12, 5, 0], [16, 9, 0]] }))} /></Row>
        {!n && <Text size="sm" color="muted">Press a ring to choose it, press it again to turn it to that step.</Text>}
      </Col>
    </Box>
  )
}
