export const page = { title: 'Seat plan', icon: 'train', about: 'Put your party into a train coach', style: {
  dark: false, colors: { bg: '#d3dccf', surface: '#f7f8f2', raised: '#e4e9dd', line: '#aab6a5', text: '#1d2b23', muted: '#566a5c', accent: '#1f5c42', onAccent: '#f4fbf2', good: '#1f6b46', warn: '#94600b', bad: '#ab3524' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 10, card: 20 } } }
export const samples = {
  './people': [{ name: 'Ines', wish: 'window', seat: 13 }, { name: 'Tomas', wish: 'aisle', seat: 14 }, { name: 'Ada', wish: 'window', seat: 17 }, { name: 'Jonah', wish: '', seat: 18 }, { name: 'Grandpa', wish: 'aisle', seat: 0 }, { name: 'Mirel', wish: '', seat: 0 }],
  './taken': [2, 3, 5, 9, 10, 16, 21, 24, 26, 27, 33, 38, 39, 44].map(n => ({ id: String(n) })) }
// Seats run 1 to 48 in rows of four. Rows 4 and 5, 8 and 9 face each other over a table.
const ROWS = 12, INKS = ['#d9573b', '#2f6fb0', '#e0a526', '#7c4f9e', '#2b8a72', '#c2467c', '#5b6b2f', '#8a5636']
const sideOf = n => (n - 1) % 4, rowOf = n => Math.floor((n - 1) / 4), isWindow = n => sideOf(n) === 0 || sideOf(n) === 3
const table = r => r === 3 || r === 7

export default function Coach() {
  const people = useRecords('./people'), taken = useRecords('./taken'), small = screen.narrow
  const [hand, setHand] = useState(null)
  const [name, setName] = useState('')
  const [marking, setMarking] = useState(false)
  const S = small ? 48 : Math.min(62, (screen.width - 230) / (ROWS + 2.6)), G = small ? 6 : 8, gapAt = r => (r > 3 ? S * .55 : 0) + (r > 7 ? S * .55 : 0)
  // Along the coach and across it; a phone holds the coach upright.
  const spot = n => { const r = rowOf(n), a = 26 + r * (S + G) + gapAt(r), c = 14 + sideOf(n) * (S + G) + (sideOf(n) > 1 ? S * .7 : 0); return small ? [c, a] : [a, 14 + (4 * (S + G) + S * .7) - (c - 14) - S - G] }
  const long = 52 + ROWS * (S + G) + gapAt(11) - G, wide = 28 + 4 * (S + G) + S * .7 - G, held = people.get(hand)
  const free = n => !taken.get(String(n)) && !people.some(p => p.seat === n)
  const press = n => {
    const who = people.find(p => p.seat === n)
    if (marking) { if (who) return; taken.get(String(n)) ? taken.remove(String(n)) : taken.put(String(n), {}); return }
    if (held && who && who !== held) { people.put(who.id, { seat: held.seat }); people.put(held.id, { seat: n }); setHand(null) }
    else if (held && !taken.get(String(n))) { people.put(held.id, { seat: who ? 0 : n }); setHand(null) }
    else if (who) setHand(who.id)
  }
  // The free seats nearest to where the others sit, keeping to each person's wish.
  const place = () => {
    const open = Array.from({ length: 48 }, (_, i) => i + 1).filter(free), sat = people.filter(p => p.seat).map(p => p.seat)
    for (const p of people.filter(p => !p.seat)) {
      if (!open.length) break
      const cost = n => sat.reduce((a, s) => a + Math.abs(rowOf(s) - rowOf(n)) * 2 + Math.abs(sideOf(s) - sideOf(n)), 0) / Math.max(1, sat.length) + (p.wish === 'window' && !isWindow(n) || p.wish === 'aisle' && isWindow(n) ? 3 : 0)
      const best = [...open].sort((a, b) => cost(a) - cost(b))[0]
      people.put(p.id, { seat: best }); sat.push(best); open.splice(open.indexOf(best), 1)
    } }
  const seated = people.filter(p => p.seat), apart = seated.filter(p => !seated.some(q => q !== p && Math.abs(rowOf(q.seat) - rowOf(p.seat)) <= 1 && Math.abs(sideOf(q.seat) - sideOf(p.seat)) <= 1))
  const wishes = seated.filter(p => p.wish && (p.wish === 'window') !== isWindow(p.seat))
  const say = !people.length ? 'Add the first traveller' : seated.length < people.length ? `${people.length - seated.length} still to seat` : apart.length ? `${apart[0].name} sits alone` : wishes.length ? `${wishes[0].name} wanted ${wishes[0].wish === 'window' ? 'a window' : 'the aisle'}` : 'Everyone sits together'
  return (
    <Col w="fill" minH={screen.height} justify={small ? 'start' : 'center'} align="center" gap={small ? 20 : 34} pad={small ? [16, 22] : [40, 30]}>
      <Row w={small ? 'fill' : long} gap={16} wrap={small}><Text size={small ? 34 : 42} weight={800} leading={1.05} grow minW={small ? 340 : 0}>{say}</Text>
        <Button kind={marking ? 'primary' : 'outline'} icon="lock" onPress={() => { setMarking(!marking); setHand(null) }}>{marking ? 'Done marking' : 'Mark taken'}</Button><Button kind="primary" icon="users" off={seated.length === people.length} onPress={place}>Seat the rest</Button></Row>
      <Stack w={small ? wide : long} h={small ? long : wide} bg="surface" radius={small ? 34 : 40} border="text" borderW={3}>
        <Draw x={0} y={0} w={(small ? wide : long) - 6} h={(small ? long : wide) - 6}>
          {[3, 7].map(r => { const a = 26 + (r + 1) * (S + G) + gapAt(r) - G + 3; return [14, 14 + 2 * (S + G) + S * .7].map(c => small ? <Rect key={r + '' + c} x={c + 4} y={a} w={2 * S + G - 8} h={S * .55} r={6} fill="line" /> : <Rect key={r + '' + c} x={a} y={c + 4} w={S * .55} h={2 * S + G - 8} r={6} fill="line" />) })}
        </Draw>
        {Array.from({ length: 48 }, (_, i) => i + 1).map(n => {
          const [x, y] = spot(n), p = people.find(q => q.seat === n), gone = taken.get(String(n)), ink = p && INKS[people.indexOf(p) % 8], back = table(rowOf(n)) || rowOf(n) < 3 || rowOf(n) === 5 || rowOf(n) === 6
          return (
            <Stack key={n} x={x - 3} y={y - 3} w={S} h={S} radius={small ? (back ? [18, 18, 8, 8] : [8, 8, 18, 18]) : back ? [18, 8, 8, 18] : [8, 18, 18, 8]} align="center" justify="center" bg={ink ?? (gone ? 'line' : 'raised')} border={p && p.id === hand ? 'text' : ink ?? (gone ? 'line' : held ? 'accent' : 'line')} borderW={p && p.id === hand ? 4 : 2}
              onPress={() => press(n)} label={`Seat ${n}${p ? ', ' + p.name : gone ? ', taken' : ''}`} motion="smooth">
              {p ? <Text weight={800} size={S > 50 ? 20 : 17} color="#ffffff">{p.name.slice(0, 2)}</Text> : gone ? <Icon name="user" size={17} color="muted" /> : <Text size={13} color="muted">{n}</Text>}
            </Stack>) })}
      </Stack>
      <Row w={small ? 'fill' : long} gap={10} wrap>
        {people.map((p, i) => (
          <Row key={p.id} h={48} pad={[0, 14, 0, 7]} gap={10} radius={24} bg={p.id === hand ? 'text' : 'surface'} onPress={() => setHand(p.id === hand ? null : p.id)} label={p.name} motion="smooth">
            <Stack w={34} h={34} radius={17} bg={INKS[i % 8]} align="center" justify="center"><Text weight={800} color="#ffffff" size={13}>{p.seat || '–'}</Text></Stack>
            <Text weight={700} size={16} color={p.id === hand ? 'bg' : 'text'}>{p.name}</Text>
            <Icon name={p.wish === 'window' ? 'sun' : p.wish === 'aisle' ? 'walk' : 'help'} size={16} color={p.id === hand ? 'bg' : 'muted'} tip="Change the wish" label={`Wish of ${p.name}: ${p.wish || 'none'}`} onPress={() => people.put(p.id, { wish: p.wish === 'window' ? 'aisle' : p.wish ? '' : 'window' })} />
            <Icon name="close" size={16} color={p.id === hand ? 'bg' : 'muted'} label={`Remove ${p.name}`} onPress={() => { people.remove(p.id); setHand(null) }} />
          </Row>))}
        <Input w={170} icon="plus" placeholder="Add a traveller" value={name} onChange={setName} onEnter={() => { if (name.trim()) people.add({ name: name.trim(), wish: '', seat: 0 }); setName('') }} />
      </Row>
    </Col>
  )
}
