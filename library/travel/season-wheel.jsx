export const page = { title: 'Season wheel', icon: 'compass', about: 'Which month suits which place', style: {
  dark: false, colors: { bg: '#fdfaf3', surface: '#ffffff', raised: '#f0eadb', line: '#d9d0ba', text: '#1f2a24', muted: '#6a7067', accent: '#1f7a5c', onAccent: '#ffffff', good: '#1f7a5c', warn: '#9a6500', bad: '#b63b22' },
  fonts: { body: 'geo', title: 'slab' }, radius: { control: 18, card: 12 } } }
const TONE = ['#efe6d2', '#f4c95d', '#7cc39a', '#1f7a5c'],
  WORDS = ['Not then', 'If you must', 'Good', 'The best time'],
  MONTHS = 'January February March April May June July August September October November December'.split(' ')
// Twelve figures from January: 0 not then to 3 the best.
export const samples = { './places': [{ name: 'Patagonia', year: '332100000123', why: 'Long days, wind all summer', n: 1 },
  { name: 'Kyoto', year: '112321001331', why: 'Blossom, then the maples', n: 2 },
    { name: 'Lofoten', year: '022112332110', why: 'Midnight sun or northern lights', n: 3 },
  { name: 'Oaxaca', year: '332210001333', why: 'Dry and clear after the rains', n: 4 },
    { name: 'Andalusia', year: '123332112321', why: 'Wild flowers, not yet hot', n: 5 },
      { name: 'Zanzibar', year: '331003333212', why: 'Between the two rains', n: 6 }] }
const pt = (c, r, a) => [c + Math.cos(a * Math.PI / 180) * r, c + Math.sin(a * Math.PI / 180) * r]
const wedge = (c, r1, r2, a, b) => { const [x1, y1] = pt(c, r1, a), [x2, y2] = pt(c, r2, a), [x3, y3] = pt(c, r2, b), [x4, y4] = pt(c, r1, b)
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r2} ${r2} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)}L${x4.toFixed(1)} ${y4.toFixed(1)}A${r1} ${r1} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)}Z` }

export default function Seasons() {
  const places = useRecords('./places', { sort: 'n' }), small = screen.narrow
  const [month, setMonth] = useState(Number(today().slice(5, 7)) % 12)
  const [on, setOn] = useState(null)
  const [name, setName] = useState('')
  const D = small ? screen.width - 24 : Math.min(screen.height - 48, screen.width - 480), c = D / 2,
    out = c - 32, inn = D * .15, ring = (out - inn) / Math.max(1, places.length), pick = places.get(on)
  const order = [...places].sort((a, b) => b.year[month] - a.year[month] || a.n - b.n),
    best = order.filter(p => p.year[month] === '3')
  const press = e => { const x = e.x - c, y = e.y - c, r = Math.hypot(x, y), m = Math.floor((((Math.atan2(y, x) * 180 / Math.PI + 105) % 360) + 360) % 360 / 30), i = Math.floor((out - r) / ring)
    setMonth(m)
    if (r < out && r > inn && places[i]) { const p = places[i]; if (on === p.id && m === month) places.put(p.id, { year: [...p.year].map((v, k) => k === m ? (Number(v) + 1) % 4 : v).join('') }); setOn(p.id) } }
  const run = p => { const good = [...p.year].map((v, i) => v === '3' ? MONTHS[i].slice(0, 3) : '').filter(Boolean); return good.length ? good.join(', ') : 'No best month yet' }
  const add = () => { if (!name.trim()) return
    const id = `p${now()}`; places.put(id, { name: name.trim(), year: '111111111111', why: '', n: (places.at(-1)?.n ?? 0) + 1 }); setOn(id); setName('') }
  useKey('right', () => setMonth((month + 1) % 12)); useKey('left', () => setMonth((month + 11) % 12))
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 14 : 60} pad={small ? 12 : 24}>
      <Draw w={D} h={D} onPress={press} label="Wheel of months. Press a field to choose it, again to change it">
        <Path d={wedge(c, inn - 6, c - 2, month * 30 - 105, month * 30 - 75)} fill="text" />
        {places.map((p, i) => [...p.year].map((v, m) => <Path key={p.id + m} d={wedge(c, out - (i + 1) * ring + 1.5, out - i * ring - 1.5, m * 30 - 104.2, m * 30 - 75.8)} fill={TONE[v]} opacity={on && on !== p.id ? 0.55 : 1} motion="smooth" />))}
        {MONTHS.map((m, i) => { const [x, y] = pt(c, out + 15, i * 30 - 90); return <Label key={m} x={x} y={y} anchor="center" base="middle" size={14} weight={i === month ? 700 : 500} color={i === month ? 'bg' : 'muted'}>{m.slice(0, 3)}</Label> })}
        {places.map((p, i) => ring > 20 && <Fragment key={p.id}><Rect x={c - p.name.length * 3.7 - 8} y={c - out + (i + .5) * ring - 11} w={p.name.length * 7.4 + 16} h={22} r={11} fill={p.id === on ? 'text' : 'bg'} />
          <Label x={c} y={c - out + (i + .5) * ring + 1} anchor="center" base="middle" size={13} weight={600} color={p.id === on ? 'bg' : 'text'}>{p.name}</Label></Fragment>)}
        <Label x={c} y={c - 6} anchor="center" base="middle" size={small ? 17 : 26} weight={600} font="title">{small ? MONTHS[month].slice(0, 3) : MONTHS[month]}</Label>
          <Label x={c} y={c + 17} anchor="center" base="middle" size={13} color="muted">{best.length} at best</Label>
      </Draw>
      <Col w={small ? 'fill' : 360} gap={22} pad={small ? 8 : 0}>
        <Text font="title" size={small ? 30 : 38} weight={600} leading={1.12}>{best.length ? `${MONTHS[month]} is for ${best.slice(0, 2).map(p => p.name).join(' and ')}` : order[0] ? `${MONTHS[month]}: ${order[0].name}, at a stretch` : 'Name a place you want to see'}</Text>
        <Col gap={0}>
          {order.map(p => <Row key={p.id} w="fill" minH={54} gap={14} border="line" borders="t" onPress={() => setOn(on === p.id ? null : p.id)} label={p.name} motion="smooth"><Col w={14} h={34} radius={7} bg={TONE[p.year[month]]} motion="smooth" />
            <Col grow gap={0}><Text size={17} weight={600}>{p.name}</Text>
              <Text color="muted" size="sm" lines={1}>{on === p.id ? run(p) : p.why || run(p)}</Text></Col>
              <Text size="sm" color="muted">{WORDS[p.year[month]]}</Text></Row>)}
        </Col>
        {pick && <Col gap={10} bg="raised" radius={12} pad={16} enter="fade"><Row w="fill"><Text weight={600} grow>{pick.name} in {MONTHS[month]}</Text>
          <Button size="sm" kind="quiet" icon="trash" label={`Remove ${pick.name}`} onPress={() => { places.remove(pick.id); setOn(null) }} /></Row>
          <Row w="fill" gap={6}>{TONE.map((t, v) => <Col key={v} grow h={44} radius={8} bg={t} border={pick.year[month] === String(v) ? 'text' : t} borderW={3} onPress={() => places.put(pick.id, { year: [...pick.year].map((o, k) => k === month ? v : o).join('') })} label={WORDS[v]} />)}</Row>
          <Input label="Why then" placeholder="Why then?" value={pick.why} onChange={why => places.put(pick.id, { why })} /></Col>}
        <Input icon="plus" placeholder="Another place" value={name} onChange={setName} onEnter={add} />
      </Col>
    </Row>
  )
}
