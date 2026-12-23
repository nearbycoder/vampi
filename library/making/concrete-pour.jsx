export const page = { title: 'Concrete pour', icon: 'box', about: 'Volumes, mixes and barrows for everything you cast', style: {
  dark: false, colors: { bg: '#b9b8b3', surface: '#c9c8c3', raised: '#a5a49e', line: '#8a8983', text: '#1c1c1a', muted: '#494843', accent: '#ffd60a', onAccent: '#1c1c1a' },
  fonts: { body: 'condensed', title: 'display' }, radius: { control: 0, card: 0 }, line: 2, sizes: { sm: 15, md: 17, lg: 20 } } }
export const samples = { './casts': [{ kind: 'slab', name: 'Shed base', a: 3000, b: 2400, c: 100, n: 1 }, { kind: 'strip', name: 'Wall footing', a: 5200, b: 450, c: 225, n: 1 }, { kind: 'post', name: 'Pergola posts', a: 300, b: 300, c: 600, n: 6 }] }
const KINDS = { slab: ['Slab', ['long', 'wide', 'thick']], strip: ['Footing', ['long', 'wide', 'deep']], post: ['Round hole', ['across', '', 'deep']], step: ['Steps', ['wide', 'going', 'rise']] }
// By volume, and roughly what a cubic metre of finished concrete drinks: dry stuff shrinks by a third as it is mixed.
const MIXES = [['1 : 3 : 6', 'Under paths, blinding', 1, 3, 6], ['1 : 2 : 4', 'Slabs, posts, paths', 1, 2, 4], ['1 : 1½ : 3', 'Footings, steel inside', 1, 1.5, 3]]
const volume = p => (p.kind === 'post' ? Math.PI * p.a * p.a / 4 * p.c : p.kind === 'step' ? p.a * p.b * p.c * p.n * (p.n + 1) / 2 / p.n : p.a * p.b * p.c) * p.n / 1e9

function Solid({ p }) {
  const s = p.kind === 'step' ? { x: p.b * Math.min(p.n, 6), y: p.a, z: p.c * Math.min(p.n, 6) } : { x: p.a, y: p.kind === 'post' ? p.a : p.b, z: p.c },
    W = 150, H = 96
  const k = Math.min((W - 6) / Math.max(1, (s.x + s.y) * .866), (H - 6) / Math.max(1, (s.x + s.y) * .5 + s.z)),
    ox = 3 + s.y * .866 * k + (W - 6 - (s.x + s.y) * .866 * k) / 2, oy = 3 + s.z * k + (H - 6 - ((s.x + s.y) * .5 + s.z) * k) / 2,
    at = (x, y, z) => [ox + (x - y) * .866 * k, oy + ((x + y) * .5 - z) * k]
  const box = (x, y, z, w, d, h, i) => <Fragment key={i}><Poly closed points={[at(x, y + d, z + h), at(x + w, y + d, z + h), at(x + w, y + d, z), at(x, y + d, z)]} fill="#7d7c76" /><Poly closed points={[at(x + w, y, z + h), at(x + w, y + d, z + h), at(x + w, y + d, z), at(x + w, y, z)]} fill="#96958f" /><Poly closed points={[at(x, y, z + h), at(x + w, y, z + h), at(x + w, y + d, z + h), at(x, y + d, z + h)]} fill="#e6e5e0" /></Fragment>
  const c = at(s.x / 2, s.y / 2, s.z), rx = p.a * .61 * k
  return <Draw w={W} h={H} label={p.name}>{p.kind === 'post' ? <><Path d={`M${c[0] - rx} ${c[1]}v${s.z * k}a${rx} ${rx * .58} 0 0 0 ${rx * 2} 0v${-s.z * k}Z`} fill="#8b8a84" /><Path d={`M${c[0] - rx} ${c[1]}a${rx} ${rx * .58} 0 0 1 ${rx * 2} 0a${rx} ${rx * .58} 0 0 1 ${-rx * 2} 0Z`} fill="#e6e5e0" /></> : p.kind === 'step' ? Array.from({ length: Math.min(p.n, 6) }, (_, i) => { const m = Math.min(p.n, 6); return box(i * p.b, 0, 0, p.b, p.a, p.c * (m - i), i) }) : box(0, 0, 0, s.x, s.y, s.z, 0)}</Draw>
}
function Num({ value, onChange, label }) {
  const [t, setT] = useState('')
  return <Entry label={label} type="number" w={62} h={34} align="end" size={20} weight={600} value={t !== '' && Number(t) === value ? t : value ? String(value) : ''} onChange={v => { setT(v); onChange(Math.max(0, Math.min(30000, Number(v) || 0))) }} />
}
export default function ConcretePour() {
  const casts = useRecords('./casts'), n = screen.narrow, [mix, setMix] = useSaved('mix', 1),
    [spare, setSpare] = useSaved('spare', 10)
  const net = casts.reduce((s, p) => s + volume(p), 0), all = net * (1 + spare / 100), m = MIXES[mix] ?? MIXES[1],
    dry = all * 1.54 / (m[2] + m[3] + m[4]), cement = Math.ceil(dry * 1440 / 25), barrows = Math.ceil(all / .06)
  const way = all < .25 ? 'Bags and a mixing tray will do.' : all < 1.2 ? 'A day with a small mixer.' : 'Order a truck: too much to mix by hand.'
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 20] : [48, 34]} gap={n ? 20 : 26}>
      <Row w="fill" wrap={n} align="end" gap={n ? 6 : 36}>
        <Row align="baseline" gap={10} minW={n ? 300 : 0}><Text font="display" size={n ? 120 : 210} leading={.84} track={-2}>{all.toFixed(2)}</Text><Text font="display" size={n ? 34 : 54}>m³</Text></Row>
        <Col grow minW={260} gap={12}>
          <Text size={n ? 21 : 26} weight={600} leading={1.2}>{way}</Text>
          <Row w="fill" gap={4} wrap>{Array.from({ length: Math.min(barrows, 60) }, (_, i) => <Col key={i} w={n ? 13 : 15} h={11} bg="text" radius={[1, 1, 6, 6]} />)}</Row>
          <Text>{barrows} barrows of 60 litres, {Math.round(all * 2400)} kg in all</Text>
        </Col>
      </Row>
      <Col w="fill" h={n ? 12 : 16} clip><Draw w="fill" h={16}>{({ w }) => <><Rect x={0} y={0} w={w} h={16} fill="accent" /><Path d={Array.from({ length: Math.ceil(w / 32) + 1 }, (_, i) => `M${i * 32} 16l16 -16h-16l-16 16Z`).join('')} fill="text" /></>}</Draw></Col>
      <Row w="fill" wrap={n} align="start" gap={n ? 26 : 44}>
        <Col grow minW={300} gap={0}>
          {casts.length > 120 && <Text color="muted">The first 120 of {casts.length}</Text>}{casts.slice(0, 120).map(p => { const names = (KINDS[p.kind] ?? KINDS.slab)[1]; return <Row key={p.id} w="fill" gap={n ? 10 : 20} pad={[0, 8]} border="line" borders="b" borderW={2}>
            {!n && <Solid p={p} />}
            <Col grow gap={4}>
              <Row w="fill" gap={8}><Entry grow label="Name" value={p.name} size={21} weight={600} onChange={name => casts.put(p.id, { name })} /><Text size={21} weight={600}>{volume(p).toFixed(2)} m³</Text><Icon name="close" size={18} label={`Remove ${p.name}`} onPress={() => casts.remove(p.id)} /></Row>
              <Row w="fill" wrap gap={n ? 8 : 18}>{['a', 'b', 'c'].map((k, i) => names[i] && <Row key={k} gap={4}><Num label={`${p.name}: ${names[i]}`} value={p[k]} onChange={v => casts.put(p.id, { [k]: v })} /><Text color="muted">{names[i]}</Text></Row>)}<Space /><Stepper value={p.n} min={1} max={40} onChange={v => casts.put(p.id, { n: v })} /></Row>
            </Col></Row> })}
          <Row w="fill" wrap gap={8} pad={[0, 14]}>{Object.entries(KINDS).map(([k, v]) => <Button key={k} icon="plus" kind="outline" onPress={() => casts.add({ kind: k, name: v[0], ...{ slab: { a: 2000, b: 1000, c: 100, n: 1 }, strip: { a: 3000, b: 450, c: 200, n: 1 }, post: { a: 250, b: 250, c: 500, n: 2 }, step: { a: 1000, b: 280, c: 170, n: 3 } }[k] })}>{v[0]}</Button>)}</Row>
        </Col>
        <Col w={n ? 'fill' : 360} minW={280} gap={14}>
          <Col gap={0}>{MIXES.map((x, i) => <Row key={x[0]} w="fill" h={46} pad={[10, 0]} gap={12} bg={i === mix ? 'text' : undefined} color={i === mix ? '#f0efe9' : 'text'} onPress={() => setMix(i)} label={`Mix ${x[0]}`}><Text size={21} weight={700} w={92}>{x[0]}</Text><Text grow>{x[1]}</Text></Row>)}</Col>
          <Row w="fill" gap={22} pad={[0, 4]}>{[[cement, 'bags of cement, 25 kg'], [(dry * m[3]).toFixed(2), 'm³ of sand'], [(dry * m[4]).toFixed(2), 'm³ of gravel']].map(([a, b]) => <Col key={b} gap={0} grow><Text font="display" size={36} leading={1.05}>{a}</Text><Text size="sm" leading={1.25}>{b}</Text></Col>)}</Row>
          <Row w="fill"><Text grow>Spare for spills and low ground, %</Text><Stepper value={spare} min={0} max={25} step={5} onChange={setSpare} /></Row>
          <Text leading={1.4} color="muted">Walk on it after a day or two, load it after seven, and count on its full strength after 28. Rules of thumb: anything that holds up a building needs an engineer.</Text>
        </Col>
      </Row>
    </Col>
  )
}
