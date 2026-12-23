export const page = { title: 'Tailor’s Measures', icon: 'ruler', about: 'Measures chalked on cloth, with the last fitting beside them', style: {
  dark: true, colors: { bg: '#1c2540', surface: '#243052', raised: '#2d3a61', line: '#3d4b77', text: '#f4f1e8', muted: '#aab2cf', accent: '#f2d16b', onAccent: '#1c2540', chalk: '#f4f1e8' },
  fonts: { body: 'geo', title: 'hand' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 20, card: 4 }, control: { h: 40, touch: 48, pad: 18 } } }
export const samples = { './people': [
  { name: 'August Lindqvist', cloth: 'Grey flannel, two-piece', now: { neck: 39, chest: 98, waist: 86, hip: 100, shoulder: 46, sleeve: 64, leg: 81 }, was: { neck: 39, chest: 97, waist: 83, hip: 99, shoulder: 46, sleeve: 64, leg: 81 }, on: today(-210), left: 'Left shoulder sits 1 cm lower' },
  { name: 'Nadia Farouk', cloth: 'Navy wool, long coat', now: { neck: 35, chest: 90, waist: 72, hip: 98, shoulder: 40, sleeve: 59, leg: 78 }, was: null, on: today(-95), left: '' },
  { name: 'Bertrand Hale', cloth: 'Brown tweed, jacket', now: { neck: 43, chest: 116, waist: 112, hip: 116, shoulder: 50, sleeve: 63, leg: 76 }, was: { neck: 42, chest: 114, waist: 107, hip: 114, shoulder: 50, sleeve: 63, leg: 76 }, on: today(-400), left: '' }] }
// name, least, most, ease added for the cut
const M = { neck: ['Neck', 30, 52, 1], shoulder: ['Shoulders', 34, 60, 1], chest: ['Chest', 70, 140, 10], waist: ['Waist', 55, 145, 8], hip: ['Hip', 75, 145, 8], sleeve: ['Sleeve', 45, 75, 0], leg: ['Inside leg', 60, 95, 0] }
const half = v => `${Math.floor(v)}${v % 1 ? ' ½' : ''}`

// The figure is drawn from the measures themselves, so it changes as they do.
function Figure({ m, on, w, h, pick }) {
  const s = h / 192, cx = w / 2, W = c => c / 3.0 / 2 * s * 1.06, nk = W(m.neck) * 1.05, sh = m.shoulder / 2 * s, ch = W(m.chest), wa = W(m.waist), hi = W(m.hip) * 1.04
  const y = { top: 6 * s, chin: 27 * s, neck: 33 * s, sh: 39 * s, chest: 57 * s, waist: 79 * s, hip: 98 * s, crotch: (184 - m.leg - 6) * s, foot: 184 * s }, arm = m.sleeve * s, ax = sh + 9 * s, ay = y.sh + arm * 0.96
  const line = `M${cx - nk} ${y.chin}V${y.neck}Q${cx - nk * 1.2} ${y.sh - 2 * s} ${cx - sh} ${y.sh + 2 * s}Q${cx - sh - 5 * s} ${y.sh + 5 * s} ${cx - sh - 5 * s} ${y.chest - 4 * s}L${cx - ax - 5 * s} ${ay}Q${cx - ax - 2 * s} ${ay + 8 * s} ${cx - ax + 2 * s} ${ay}L${cx - Math.max(ch, sh - 5 * s)} ${y.chest + 3 * s}Q${cx - wa} ${y.waist - 6 * s} ${cx - wa} ${y.waist}Q${cx - hi} ${y.hip - 8 * s} ${cx - hi} ${y.hip}Q${cx - hi} ${y.crotch + 22 * s} ${cx - 9 * s} ${y.foot}H${cx - 2.5 * s}L${cx - 1 * s} ${y.crotch}`
  const flip = d => d.replace(/([MLQVH])([^MLQVH]*)/g, (_, c, n) => c + (n.match(/-?[\d.]+/g) ?? []).map((v, i) => c === 'V' ? v : c === 'H' || i % 2 === 0 ? 2 * cx - v : v).join(' '))
  const spots = { neck: [cx, y.neck - 2 * s, nk], shoulder: [cx, y.sh - 1 * s, sh], chest: [cx, y.chest, Math.max(ch, sh - 5 * s)], waist: [cx, y.waist, wa], hip: [cx, y.hip, hi] }
  return (
    <Draw w={w} h={h} label="Figure with its measures" onPress={e => { const yy = e.y / s, xx = Math.abs(e.x - cx) / s; pick(xx > m.shoulder / 2 + 1 && yy < 110 ? 'sleeve' : yy < 35 ? 'neck' : yy < 47 ? 'shoulder' : yy < 68 ? 'chest' : yy < 88 ? 'waist' : yy < 104 ? 'hip' : 'leg') }}>
      <Path d={`M${cx - 9 * s} ${15 * s}a${9 * s} ${11 * s} 0 1 1 ${18 * s} 0a${9 * s} ${12 * s} 0 1 1 ${-18 * s} 0`} stroke="chalk" strokeW={2} opacity={0.85} />
      <Path d={line + flip(line)} stroke="chalk" strokeW={2.2} opacity={0.9} /><Line x1={cx} x2={cx} y1={y.sh} y2={y.crotch - 4 * s} stroke="chalk" strokeW={1} dash={[3, 7]} opacity={0.5} />
      {Object.entries(spots).map(([k, [x, yy, r]]) => <Path key={k} d={k === 'shoulder' ? `M${x - r} ${yy + 3 * s}Q${x} ${yy - 2 * s} ${x + r} ${yy + 3 * s}` : `M${x - r} ${yy}Q${x} ${yy + 5 * s} ${x + r} ${yy}`} stroke={on === k ? 'accent' : 'muted'} strokeW={on === k ? 3.5 : 1.4} dash={on === k ? undefined : [5, 5]} />)}
      {[['sleeve', cx + sh + 13 * s, y.sh + 3 * s, cx + ax + 10 * s, ay], ['leg', cx + 1.5 * s, y.crotch + 2 * s, cx + 3 * s, y.foot - s]].map(([k, a, b, c, d]) => <Line key={k} x1={a} y1={b} x2={c} y2={d} stroke={on === k ? 'accent' : 'muted'} strokeW={on === k ? 3.5 : 1.4} dash={on === k ? undefined : [5, 5]} />)}
    </Draw>
  )
}

export default function TailorMeasures() {
  const people = useRecords('./people').by('name')
  const [at, setAt] = useSaved('at', null)
  const [on, setOn] = useState('waist')
  const narrow = screen.narrow, p = people.get(at) ?? people[0], fresh = () => setAt(people.add({ name: 'New customer', cloth: '', now: { neck: 38, chest: 96, waist: 82, hip: 98, shoulder: 44, sleeve: 62, leg: 79 }, was: null, on: today(), left: '' }))
  const set = v => people.put(p.id, { now: { ...p.now, [on]: Math.max(M[on][1], Math.min(M[on][2], v)) } })
  if (!p) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={16}><Text font="title" size={40}>Nobody on the book</Text><Button kind="primary" icon="plus" onPress={fresh}>First customer</Button></Col>
  const v = p.now[on], diff = k => p.was ? p.now[k] - p.was[k] : 0, [title, lo, hi, ease] = M[on], names = Object.keys(M)
  // The value stands still and the tape is pulled through.
  const tape = (
    <Draw w="fill" h={74} label={`${title}, pull the tape`} cursor="ew-resize" onDrag={e => set(Math.round((lo + e.x / e.w * (hi - lo)) * 2) / 2)} onPress={e => set(v + (e.x > e.w / 2 ? 0.5 : -0.5))}>
      {({ w }) => { const px = 26, n = Math.ceil(w / px / 2) + 1, mid = Math.floor(v); return <><Rect x={0} y={8} w={w} h={46} fill="accent" />{Array.from({ length: n * 2 + 1 }, (_, i) => { const c = mid - n + i, x = w / 2 + (c - v) * px; return <Fragment key={c}><Line x1={x} x2={x} y1={8} y2={c % 5 ? 22 : 30} stroke="onAccent" strokeW={1.5} /><Line x1={x + px / 2} x2={x + px / 2} y1={8} y2={16} stroke="onAccent" strokeW={1} />{c % 5 === 0 && <Label x={x} y={47} anchor="center" size={15} weight={600} color="onAccent" font="geo">{c}</Label>}</Fragment> })}<Path d={`M${w / 2} 4V60M${w / 2 - 6} 66L${w / 2} 58L${w / 2 + 6} 66Z`} stroke="text" strokeW={3} fill="text" /></> }}
    </Draw>
  )
  const table = (
    <Col w="fill" gap={0}>
      {names.map(k => { const d = diff(k); return <Row key={k} w="fill" h={narrow ? 46 : 48} gap={12} border="line" borders="b" onPress={() => setOn(k)} label={M[k][0]}><Text grow weight={on === k ? 700 : 400} color={on === k ? 'accent' : 'text'}>{M[k][0]}</Text>{d !== 0 && <Text size="sm" color="muted">{d > 0 ? 'up' : 'down'} {half(Math.abs(d))}</Text>}<Text font="title" size={30} weight={700} leading={1.1} w={62} align="right" color={on === k ? 'accent' : 'text'}>{half(p.now[k])}</Text></Row> })}
    </Col>
  )
  const side = (
    <Col w={narrow ? 'fill' : 400} gap={narrow ? 18 : 22}>
      <Row w="fill" align="end" gap={14}><Text font="title" size={narrow ? 84 : 112} weight={700} leading={0.85} color="accent">{half(v)}</Text><Col grow gap={0}><Text weight={600} size="lg">{title}</Text><Text size="sm" color="muted">{ease ? `Cut at ${half(v + ease)} with ${ease} of ease` : 'Cut as measured'}</Text></Col><Button kind="outline" icon="minus" label="Less" onPress={() => set(v - 0.5)} /><Button kind="outline" icon="plus" label="More" onPress={() => set(v + 0.5)} /></Row>
      {tape}{table}
      <Input placeholder="Something to remember" value={p.left} onChange={t => people.put(p.id, { left: t })} />
      <Row gap={8}><Button kind="primary" onPress={() => { people.put(p.id, { was: { ...p.now }, on: today() }); app.notify('Fitting kept') }}>Keep this fitting</Button><Button kind="quiet" icon="trash" label="Take off the book" onPress={() => { people.remove(p.id); setAt(null) }} /></Row>
    </Col>
  )
  const book = <Col w={narrow ? 'fill' : 230} gap={narrow ? 8 : 6}>{people.map(q => <Text key={q.id} font="title" size={narrow ? 25 : 30} weight={q.id === p.id ? 700 : 400} leading={1.15} color={q.id === p.id ? 'text' : 'muted'} onPress={() => setAt(q.id)} label={q.name}>{q.name}</Text>)}<Row pad={[0, 8]}><Button kind="outline" size="sm" icon="plus" onPress={fresh}>New customer</Button></Row></Col>
  const head = <Col w="fill" gap={0}><Entry w="fill" font="title" size={narrow ? 38 : 46} weight={700} h={narrow ? 50 : 60} label="Name" value={p.name} onChange={t => people.put(p.id, { name: t })} /><Entry w="fill" color="muted" placeholder="Cloth and garment" label="Cloth and garment" value={p.cloth} onChange={t => people.put(p.id, { cloth: t })} />{p.was && <Text size="sm" color="muted">Fitted on {p.on}</Text>}</Col>
  const fh = narrow ? 440 : screen.height - 196, fig = <Figure m={p.now} on={on} w={narrow ? 350 : 360} h={fh} pick={setOn} />
  return narrow ? <Col w="fill" pad={[20, 20]} gap={20}>{head}{fig}{side}{book}</Col>
    : <Row w="fill" minH={screen.height} pad={[48, 34]} gap={40} align="start"><Col grow gap={14}>{head}<Row w="fill" gap={24} align="start">{book}{fig}</Row></Col>{side}</Row>
}
