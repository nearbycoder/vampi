export const page = { title: 'Stamp Card', icon: 'coffee', about: 'Ten stamps and the next one is on the house', style: {
  dark: false, colors: { bg: '#f26b4e', surface: '#fff4e4', raised: '#ffe3c6', line: '#f0c9a4', text: '#2a1a16', muted: '#7c574a', accent: '#1f3f8f', onAccent: '#fff4e4', pale: '#ffd9c7' },
  fonts: { body: 'rounded', title: 'black' }, sizes: { sm: 14, md: 16 }, weights: { title: 800, label: 700 }, radius: { control: 24, card: 18 }, control: { h: 42, touch: 48, pad: 18 } } }
export const samples = { './cards': [
  { name: 'Margot Ellery', stamps: 8, free: 3, last: today(-1) }, { name: 'Dev Raman', stamps: 3, free: 0, last: today() }, { name: 'Joost Bakker', stamps: 10, free: 5, last: today(-2) }, { name: 'Lina Okafor', stamps: 5, free: 1, last: today(-9) }, { name: 'Theo Winter', stamps: 1, free: 0, last: today(-31) }, { name: 'Carmen Ruiz', stamps: 6, free: 2, last: today(-4) }] }
const GOAL = 10, wob = i => { const x = Math.sin(i * 91.7) * 4375.3; return (x - Math.floor(x) - 0.5) * 2 }

// A cup in a ring, pressed a little crooked each time.
function Mark({ i, on, size, onPress }) {
  const a = wob(i + 1) * 16 * Math.PI / 180, px = wob(i + 7) * 4, py = wob(i + 13) * 4
  const at = (x, y) => `${(50 + px + (x - 50) * Math.cos(a) - (y - 50) * Math.sin(a)).toFixed(1)} ${(50 + py + (x - 50) * Math.sin(a) + (y - 50) * Math.cos(a)).toFixed(1)}`
  const last = i === GOAL - 1
  return (
    <Draw w={size} h={size} view={[100, 100]} onPress={onPress} label={on ? `Stamp ${i + 1}` : `Give stamp ${i + 1}`}>
      <Circle cx={50} cy={50} r={43} fill={last ? 'raised' : undefined} stroke="muted" strokeW={1.6} dash={[3, 6]} opacity={on ? 0.35 : 0.8} />
      {!on && <Label x={50} y={51} anchor="center" base="middle" size={last ? 20 : 26} weight={800} color="muted" font="rounded">{last ? 'free' : i + 1}</Label>}
      {on && <><Circle cx={50 + px} cy={50 + py} r={40} stroke="accent" strokeW={5} opacity={0.88 + wob(i) * 0.1} /><Path d={`M${at(28, 36)}L${at(66, 36)}L${at(63, 62)}Q${at(61, 70)} ${at(53, 70)}L${at(41, 70)}Q${at(33, 70)} ${at(31, 62)}Z`} fill="accent" /><Path d={`M${at(66, 42)}Q${at(80, 42)} ${at(77, 53)}Q${at(74, 61)} ${at(63, 59)}M${at(40, 29)}Q${at(36, 24)} ${at(41, 19)}M${at(53, 29)}Q${at(49, 24)} ${at(54, 19)}`} stroke="accent" strokeW={4.5} /></>}
    </Draw>
  )
}
const seen = iso => { const d = Math.round((Date.parse(today()) - Date.parse(iso)) / 864e5); return d <= 0 ? 'here today' : d === 1 ? 'yesterday' : d < 14 ? `${d} days ago` : `${Math.round(d / 7)} weeks ago` }

export default function StampCard() {
  const cards = useRecords('./cards')
  const [at, setAt] = useSaved('card', null)
  const [q, setQ] = useState('')
  const narrow = screen.narrow, word = q.trim().toLowerCase()
  const list = cards.by('-last').filter(c => c.name.toLowerCase().includes(word)), cur = cards.get(at) ?? cards.by('-last')[0]
  const known = cards.some(c => c.name.toLowerCase() === word)
  const add = () => { if (!q.trim() || known) return; setAt(cards.add({ name: q.trim(), stamps: 0, free: 0, last: today() })); setQ('') }
  const full = cur && cur.stamps >= GOAL, stamp = d => cards.put(cur.id, { stamps: Math.max(0, Math.min(GOAL, cur.stamps + d)), last: today() })
  const size = narrow ? 60 : 100
  const card = cur ? (
    <Col w="fill" maxW={640} bg="surface" radius={narrow ? 20 : 28} pad={narrow ? [18, 22] : [44, 40]} gap={narrow ? 20 : 30} shadow={{ y: 16, blur: 0, color: '#c8482f' }}>
      <Row w="fill" gap={12} align="start">
        <Col grow gap={0}><Text font="title" size={narrow ? 28 : 46} leading={1.1}>{cur.name}</Text><Text color="muted" weight={600}>{full ? 'The next cup is on the house' : `${GOAL - cur.stamps} more and one is free`}</Text></Col>
        <Menu items={[{ label: 'Take a stamp back', icon: 'undo', onPress: () => stamp(-1) }, { label: 'Tear up the card', icon: 'trash', danger: true, onPress: () => cards.remove(cur.id) }]} />
      </Row>
      <Grid cols={5} gap={narrow ? 6 : 12}>{Array.from({ length: GOAL }, (_, i) => <Mark key={i} i={i} on={i < cur.stamps} size={size} onPress={() => { if (i >= cur.stamps && !full) stamp(1) }} />)}</Grid>
      <Row w="fill" gap={12} wrap={narrow}>
        {full ? <Button kind="primary" size="lg" icon="gift" grow onPress={() => cards.put(cur.id, { stamps: 0, free: cur.free + 1, last: today() })}>Hand over the free cup</Button> : <><Button kind="primary" size="lg" grow onPress={() => stamp(1)}>Stamp</Button><Button size="lg" onPress={() => stamp(2)}>Two cups</Button></>}
      </Row>
      <Text size="sm" color="muted" weight={600}>{cur.free ? `${cur.free} free so far, ` : ''}last seen {seen(cur.last)}</Text>
    </Col>
  ) : <Col w="fill" maxW={640} bg="surface" radius={28} pad={40}><Text font="title" size={26}>No cards yet</Text><Text color="muted">Type a name to hand out the first one.</Text></Col>
  const box = (
    <Col w={narrow ? 'fill' : 380} gap={16}>
      <Input icon="search" placeholder="Name, or a new one" value={q} onChange={setQ} onEnter={() => list[0] && word ? (setAt(list[0].id), setQ('')) : add()} h={50} />
      {q.trim() && !known && <Button kind="primary" icon="plus" wide onPress={add}>New card for {q.trim()}</Button>}
      <Col w="fill" gap={0}>
        {list.slice(0, 8).map(c => { const me = c.id === cur?.id; return (
          <Row key={c.id} w="fill" h={58} gap={12} pad={[18, 0]} bg={me ? 'surface' : c.stamps >= GOAL ? 'pale' : '#ffffff'} radius={me ? 14 : 0} opacity={me ? 1 : 0.94} border="#f4c5b2" borders="b" onPress={() => { setAt(c.id); setQ('') }} label={c.name} motion="smooth">
            <Text weight={800} grow lines={1} color="text">{c.name}</Text>
            <Row gap={3}>{Array.from({ length: GOAL }, (_, i) => <Col key={i} w={7} h={i < c.stamps ? 18 : 7} radius={4} bg={i < c.stamps ? 'accent' : '#e5b9a5'} />)}</Row>
          </Row>) })}
      </Col>
    </Col>
  )
  return narrow
    ? <Col w="fill" minH={screen.height} pad={[16, 18]} gap={34}>{card}{box}</Col>
    : <Row w="fill" minH={screen.height} pad={[60, 40]} gap={64} justify="center">{card}{box}</Row>
}
