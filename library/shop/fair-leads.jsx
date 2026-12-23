export const page = { title: 'Fair Leads', icon: 'target', about: 'People met at a trade fair, nearest the middle first' }
export const samples = { './leads': [
  { name: 'Petra Holm', firm: 'Northlight Interiors', a: 20, r: 0.2, want: 'Forty chairs by April', next: 'Send the price list', met: today(-2) }, { name: 'Samir Haddad', firm: 'Quay Street Hotel', a: 75, r: 0.34, want: 'Lobby tables', next: 'Ring about sizes', met: today(-2) }, { name: 'Lucía Ferrer', firm: 'Studio Ferrer', a: 140, r: 0.62, want: 'Samples of the oak', next: 'Post samples', met: today(-3) },
  { name: 'Jonas Weller', firm: 'Weller and Daughters', a: 205, r: 0.45, want: 'To stock two lines', next: 'Offer terms', met: today(-1) }, { name: 'Mei Tanaka', firm: 'Paperhouse', a: 260, r: 0.88, want: 'Took a brochure', next: '', met: today(-3) }, { name: 'Owen Price', firm: 'Harbour Council', a: 310, r: 0.7, want: 'Benches, next budget', next: 'Write in March', met: today(-1) }, { name: 'Dana Kovač', firm: 'Kiosk 9', a: 345, r: 0.93, want: 'One stool', next: '', met: today(-2) }] }
const RINGS = [[0.33, 'Now'], [0.66, 'Soon'], [1, 'Some day']], heat = r => RINGS.findIndex(([m]) => r <= m), days = iso => Math.round((Date.parse(today()) - Date.parse(iso)) / 864e5), ago = n => n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`

function Board({ leads, at, size, onPick, onMove }) {
  const c = size / 2, R = c - 14, held = useRef(null)
  const xy = l => [c + Math.cos(l.a * Math.PI / 180) * l.r * R, c + Math.sin(l.a * Math.PI / 180) * l.r * R]
  const near = e => leads.map(l => { const [x, y] = xy(l); return [l, Math.hypot(e.x - x, e.y - y)] }).sort((p, q) => p[1] - q[1])[0]
  const drag = e => { if (e.phase === 'start') { const n = near(e); held.current = n && n[1] < 40 ? n[0].id : null; if (held.current) onPick(held.current) } if (held.current) onMove(held.current, { a: Math.round((Math.atan2(e.y - c, e.x - c) * 180 / Math.PI + 360) % 360), r: Math.max(0.07, Math.min(1, +(Math.hypot(e.x - c, e.y - c) / R).toFixed(3))) }) }
  return (
    <Draw w={size} h={size} label="Drag a person nearer the middle when they are warmer" onDrag={drag} onPress={e => { const n = near(e); onPick(n && n[1] < 40 ? n[0].id : null) }} cursor="grab">
      <Circle cx={c} cy={c} r={R} fill="raised" /><Circle cx={c} cy={c} r={R * 0.66} fill="bg" /><Circle cx={c} cy={c} r={R * 0.33} fill="accent" />
      {RINGS.map(([m, t], i) => <Label key={t} x={c} y={c + R * m - 10} anchor="center" size={12} weight={600} color={i ? 'muted' : 'onAccent'}>{t}</Label>)}
      {leads.map(l => { const [x, y] = xy(l), me = l.id === at, hot = l.r < 0.36, left = x > size * 0.68; return (
        <Fragment key={l.id}>
          <Circle cx={x} cy={y} r={me ? 11 : 8} fill={hot ? 'onAccent' : 'text'} stroke={me ? (hot ? 'text' : 'accent') : undefined} strokeW={me ? 4 : 0} />
          <Label x={left ? x - 16 : x + 16} y={y + 5} anchor={left ? 'end' : 'start'} size={size < 400 ? 12 : 14} weight={me ? 700 : 500} color={hot ? 'onAccent' : 'text'}>{l.name.split(' ')[0]}</Label>
        </Fragment>) })}
    </Draw>
  )
}

export default function FairLeads() {
  const leads = useRecords('./leads')
  const [at, setAt] = useSaved('at', null)
  const [name, setName] = useState('')
  const [target, setTarget] = useSaved('target', 12)
  const narrow = screen.narrow, order = leads.toSorted((a, b) => a.r - b.r), cur = leads.get(at) ?? order[0], size = narrow ? screen.width - 28 : Math.min(screen.height - 80, screen.width * 0.56)
  // Five new names in a row land at different angles, so nobody hides another.
  const add = () => { if (!name.trim()) return; setAt(leads.add({ name: name.trim(), firm: '', a: (leads.length * 137) % 360, r: 0.8, want: '', next: '', met: today() })); setName('') }
  const put = f => leads.put(cur.id, f), todo = order.filter(l => l.next), field = (k, ph) => <Row w="fill" h={46} border="line" borders="b"><Entry w="fill" placeholder={ph} label={ph} value={cur[k]} onChange={v => put({ [k]: v })} /></Row>
  const card = cur ? (
    <Col w="fill" gap={6}>
      <Row w="fill" gap={10}><Entry grow font="title" size={narrow ? 30 : 38} weight={600} h={narrow ? 46 : 56} label="Name" value={cur.name} onChange={v => put({ name: v })} /><Button kind="quiet" icon="trash" label="Remove this person" onPress={() => { leads.remove(cur.id); setAt(null) }} /></Row>
      <Text color="muted">{RINGS[heat(cur.r)][1]}. Met {ago(days(cur.met))}.{heat(cur.r) === 0 && days(cur.met) >= 2 ? ' Two days is long for somebody this warm.' : ''}</Text>
      {field('firm', 'Company')}{field('want', 'What they asked for')}{field('next', 'What you promised')}
      <Row w="fill" gap={8} pad={[0, 10]}><Button kind="primary" icon="check" off={!cur.next} onPress={() => put({ next: '', met: today(), r: Math.max(0.08, +(cur.r * 0.8).toFixed(3)) })}>Done, nearer now</Button><Button onPress={() => put({ r: Math.min(1, +(cur.r + 0.2).toFixed(3)) })}>Gone quiet</Button></Row>
    </Col>
  ) : <Text color="muted" size="lg">Nobody yet. Write down the first name you hear.</Text>
  const list = (
    <Col w="fill" gap={0}>
      <Row h={36}><Text weight={600}>{todo.length ? `${todo.length} ${todo.length === 1 ? 'promise' : 'promises'} to keep` : 'Every promise is kept'}</Text></Row>
      {todo.slice(0, 5).map(l => <Row key={l.id} w="fill" gap={12} h={40} onPress={() => setAt(l.id)} label={l.name}><Col w={8} h={8} radius={4} bg={heat(l.r) === 0 ? 'accent' : 'line'} /><Text grow lines={1}>{l.next}</Text><Text color="muted">{l.name}</Text></Row>)}
    </Col>
  )
  const top = <Row w="fill" gap={8}><Input placeholder="Just met…" grow value={name} onChange={setName} onEnter={add} /><Button icon="plus" label="Add this person" onPress={add} /></Row>
  const goal = <Row w="fill" gap={12}><Col grow h={6} radius={3} bg="raised"><Col w={`${Math.min(100, leads.length / target * 100)}%`} h={6} radius={3} bg="accent" /></Col><Text color="muted">{leads.length} of</Text><Stepper value={target} min={1} max={99} onChange={setTarget} /></Row>
  const board = <Board leads={leads} at={cur?.id} size={size} onPick={setAt} onMove={(id, f) => leads.put(id, f)} />
  return narrow
    ? <Col w="fill" minH={screen.height} pad={[14, 16]} gap={20}>{top}{board}{card}{list}{goal}</Col>
    : <Row w="fill" minH={screen.height} pad={[44, 40]} gap={52} align="center">{board}<Col grow gap={30}>{top}{card}{list}{goal}</Col></Row>
}
