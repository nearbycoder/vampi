export const page = { title: 'Scent Finder', icon: 'drop', about: 'Ask by feeling, answer with a bottle', style: {
  dark: true, colors: { bg: '#1c1410', surface: '#281d17', raised: '#35271f', line: '#4b382c', text: '#f6e9d8', muted: '#b49c86', accent: '#e2a04a', onAccent: '#241507' },
  fonts: { body: 'geo', title: 'didone' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 22, card: 6 }, control: { h: 42, touch: 48, pad: 20 } } }
const NOTES = [['Citrus', '#e8c23a'], ['Green', '#8fae4a'], ['Sea', '#5fa5a8'], ['Flowers', '#dd8a97'], ['Powder', '#c9a9c4'], ['Vanilla', '#e6c48c'], ['Spice', '#c4552b'], ['Resin', '#a8671f'], ['Wood', '#8a5a3a'], ['Smoke', '#7d7a78']], N = NOTES.length
const S = (name, notes, top, heart, base, ml, price, stock) => ({ name, notes, top, heart, base, ml, price, stock })
export const samples = { './scents': [
  S('Low Tide', [3, 1, 5, 0, 0, 0, 0, 1, 3, 1], 'Lemon peel, salt', 'Seaweed, sage', 'Driftwood', 50, 78, 6), S('Orchard Wall', [2, 5, 0, 3, 0, 0, 0, 0, 2, 0], 'Pear leaf', 'Fig, white rose', 'Dry earth', 50, 72, 9), S('Second Winter', [0, 0, 0, 0, 1, 3, 4, 4, 3, 2], 'Clove', 'Labdanum', 'Vanilla, cedar', 50, 96, 3), S('Clean Shirt', [4, 1, 1, 2, 4, 0, 0, 0, 0, 0], 'Bergamot', 'Iris, cotton', 'Soft musk', 100, 64, 14),
  S('Late Train', [0, 0, 0, 0, 0, 1, 2, 3, 4, 5], 'Black pepper', 'Birch tar', 'Leather, oud', 50, 110, 2), S('Garden at Six', [1, 3, 0, 5, 2, 0, 0, 0, 1, 0], 'Wet leaves', 'Jasmine, rose', 'White wood', 50, 84, 0), S('Market Street', [4, 0, 0, 0, 0, 2, 5, 1, 1, 0], 'Mandarin', 'Cardamom, saffron', 'Tonka bean', 50, 88, 5)] }
const MOODS = [['Fresh', [5, 3, 4, 0, 1, 0, 0, 0, 0, 0]], ['Soft', [0, 0, 0, 3, 5, 3, 0, 0, 0, 0]], ['Warm', [0, 0, 0, 0, 0, 4, 4, 4, 2, 0]], ['Dark', [0, 0, 0, 0, 0, 0, 2, 3, 4, 5]]]
// How alike two smells are, whatever their strength: the angle between them.
const like = (a, b) => { const dot = a.reduce((s, v, i) => s + v * b[i], 0), len = v => Math.hypot(...v) || 1; return dot / len(a) / len(b) }, xy = (c, r, i) => { const a = i / N * Math.PI * 2 - Math.PI / 2; return [c + Math.cos(a) * r, c + Math.sin(a) * r] }
const blob = (v, c, r0, R) => { const p = v.map((x, i) => xy(c, r0 + (R - r0) * x / 5, i)), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], f = q => q.map(n => n.toFixed(1)).join(' '); return `M${f(mid(p[N - 1], p[0]))}` + p.map((q, i) => `Q${f(q)} ${f(mid(q, p[(i + 1) % N]))}`).join('') + 'Z' }

function Wheel({ want, scent, size, onWant }) {
  const c = size / 2, R = size > 200 ? c - (size > 420 ? 88 : 66) : c * 0.9, r0 = R * 0.2, big = size > 200
  const set = e => { const d = Math.hypot(e.x - c, e.y - c), i = Math.round(((Math.atan2(e.y - c, e.x - c) + Math.PI / 2) / (Math.PI * 2) + 1) % 1 * N) % N; onWant(want.with(i, Math.max(0, Math.min(5, Math.round((d - r0) / (R - r0) * 5))))) }
  return (
    <Draw w={size} h={size} label="Wheel of notes, pull a note outwards" cursor={onWant && 'pointer'} onPress={onWant && set} onDrag={onWant && set}>
      {big && [1, 2, 3, 4, 5].map(k => <Circle key={k} cx={c} cy={c} r={r0 + (R - r0) * k / 5} stroke="line" strokeW={1} opacity={0.7} />)}
      {NOTES.map(([n, col], i) => { const [x, y] = xy(c, R, i), [x0, y0] = xy(c, r0, i), v = (big ? want : scent.notes)[i], [px, py] = xy(c, r0 + (R - r0) * v / 5, i), [lx, ly] = xy(c, R + 20, i); return <Fragment key={n}>{big && <Line x1={x0} y1={y0} x2={x} y2={y} stroke="line" strokeW={1} />}{v > 0 && <Line x1={x0} y1={y0} x2={px} y2={py} stroke={col} strokeW={big ? size * 0.035 : 6} cap="round" />}{big && <Label x={lx} y={ly} base="middle" anchor={Math.abs(lx - c) < 20 ? 'center' : lx > c ? 'start' : 'end'} size={size > 420 ? 16 : 13} color={v ? 'text' : 'muted'}>{n}</Label>}</Fragment> })}
      {big && scent && <Path d={blob(scent.notes, c, r0, R)} fill="accent/10" stroke="accent" strokeW={2} dash={[2, 5]} cap="round" />}
    </Draw>
  )
}

export default function ScentFinder() {
  const scents = useRecords('./scents')
  const [want, setWant] = useSaved('want', [1, 0, 0, 0, 0, 2, 4, 3, 2, 0])
  const [at, setAt] = useState(null)
  const [tried, setTried] = useSaved('tried', [])
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, any = want.some(Boolean), order = scents.map(s => ({ s, m: any ? like(want, s.notes) : 0 })).sort((a, b) => b.m - a.m), cur = scents.get(at) ?? order[0]?.s, m = order.find(o => o.s === cur)?.m ?? 0
  const save = () => { if (!form.name.trim()) return; setAt(scents.add({ ...form, name: form.name.trim(), notes: want, ml: 50, price: parseFloat(form.price) || 80, stock: 6 })); setForm(null) }
  const wheel = <Wheel want={want} scent={cur} size={narrow ? screen.width - 24 : Math.min(620, screen.height - 150)} onWant={v => { setWant(v); setAt(null) }} />
  const moods = <Row w="fill" gap={8} justify="center" wrap>{MOODS.map(([t, v]) => <Button key={t} size={narrow ? 'sm' : undefined} kind={v.join() === want.join() ? 'primary' : undefined} onPress={() => { setWant(v); setAt(null) }}>{t}</Button>)}<Button kind="quiet" size={narrow ? 'sm' : undefined} onPress={() => { setWant(want.map(() => 0)); setAt(null) }}>Clear</Button></Row>
  const card = cur && (
    <Col w="fill" gap={narrow ? 14 : 20}>
      <Col w="fill" gap={2}><Text color="accent">{!any ? 'Pull a note outwards to begin' : m > 0.9 ? 'Very close' : m > 0.7 ? 'Close' : m > 0.45 ? 'In that direction' : 'Rather different'}</Text><Text font="title" size={narrow ? 42 : 64} leading={1.12}>{cur.name}</Text></Col>
      <Col w="fill" gap={0}>{[['First', cur.top], ['Then', cur.heart], ['What stays', cur.base]].map(([t, v]) => <Row key={t} w="fill" h={42} border="line" borders="b"><Text w={110} color="muted">{t}</Text><Text grow lines={1}>{v}</Text></Row>)}</Col>
      <Row w="fill" gap={12} wrap><Text grow minW={130} size="lg">€{cur.price}, {cur.ml} ml</Text><Button onPress={() => setTried(tried.includes(cur.id) ? tried.filter(x => x !== cur.id) : [...tried, cur.id])}>{tried.includes(cur.id) ? 'Off the strip' : 'On a strip'}</Button><Button kind="primary" off={!cur.stock} onPress={() => scents.put(cur.id, { stock: cur.stock - 1 })}>{cur.stock ? `Sell, ${cur.stock} left` : 'Sold out'}</Button></Row>
    </Col>
  )
  const shelf = (
    <Col w="fill" gap={2}>
      {order.slice(0, 40).map(({ s, m }) => <Row key={s.id} w="fill" h={48} gap={12} onPress={() => setAt(s.id)} label={s.name} motion="smooth"><Wheel scent={s} want={want} size={44} /><Text grow lines={1} color={s.id === cur?.id ? 'accent' : 'text'}>{s.name}{tried.includes(s.id) ? ', on a strip' : ''}</Text><Col w={narrow ? 70 : 110} h={3} bg="raised"><Col w={`${Math.round(m * 100)}%`} h={3} bg="accent" motion="smooth" /></Col><Icon name="close" size={14} color="muted" label={`Remove ${s.name}`} onPress={() => scents.remove(s.id)} /></Row>)}
      {order.length > 40 && <Text color="muted">The nearest 40 of {order.length}</Text>}
      <Row><Button kind="quiet" icon="plus" off={!any} onPress={() => setForm({ name: '', top: '', heart: '', base: '', price: '' })}>Keep this wheel as a new scent</Button></Row>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [12, 16] : [48, 32]} justify="center">
      {narrow ? <Col w="fill" gap={18}>{moods}{wheel}{card}{shelf}</Col> : <Row w="fill" gap={48} align="center"><Col gap={8}>{wheel}{moods}</Col><Col grow gap={22}>{card}{shelf}</Col></Row>}
      {form && <Dialog title="A new scent" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Keep it</Button>}>{[['name', 'Name'], ['top', 'First'], ['heart', 'Then'], ['base', 'What stays'], ['price', 'Price']].map(([k, t]) => <Field key={k} label={t} value={form[k]} onChange={v => setForm({ ...form, [k]: v })} />)}</Dialog>}
    </Col>
  )
}
