export const page = { title: 'Door list', icon: 'door', about: 'Who is expected, who is inside, and how many more the room can hold', style: {
  dark: true, colors: { bg: '#000000', surface: '#141414', raised: '#1f1f1f', line: '#333333', text: '#ffffff', muted: '#a3a3a3', accent: '#ff4f8b', onAccent: '#000000', good: '#ffffff', warn: '#ff4f8b', bad: '#ff7a7a' },
  fonts: { body: 'sans', title: 'condensed' }, radius: { control: 0, card: 0 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './guests': [['Abara, Chinedu', 2, 2, ''], ['Bakker, Saskia', 1, 1, ''], ['Castellanos, Rocío', 4, 1, 'Three come later'], ['Delacroix, Yves', 2, 0, 'Plays second. Case goes backstage.'], ['Eriksen, Malthe', 1, 0, ''], ['Farah, Idil', 3, 3, ''], ['Goh, Wei Ling', 2, 0, 'Paid at the shop'], ['Hosseini, Dariush', 1, 1, ''], ['Ivanova, Stefka', 2, 0, ''], ['Jónsdóttir, Hildur', 1, 0, 'Press, wants a word with Yves'], ['Kamau, Njeri', 5, 5, 'Birthday table'], ['Lefebvre, Colette', 2, 0, 'Wheelchair, use the side door'], ['Moreira, Duarte', 2, 2, ''], ['Nakagawa, Emi', 1, 0, '']].map(([name, party, inside, note]) => ({ name, party, inside, note })) }
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), sum = (l, k) => l.reduce((n, x) => n + x[k], 0)

export default function Door() {
  const guests = useRecords('./guests', { sort: 'name' }), small = screen.narrow
  const [walk, setWalk] = useSaved('walkins', 11)
  const [room, setRoom] = useSaved('room', 60)
  const [q, setQ] = useState('')
  const [show, setShow] = useState('Expected')
  const [on, setOn] = useState(null)
  const inside = sum(guests, 'inside') + walk, due = guests.reduce((n, g) => n + Math.max(0, g.party - g.inside), 0), free = room - inside, spare = free - due
  const list = guests.filter(g => (q.trim() ? q.trim().split(/\s+/).every(w => plain(g.name).includes(plain(w))) : show === 'All' || (show === 'Expected') === g.inside < g.party))
  const let1 = (g, n) => { if (n > 0 && free < n) { app.notify(free > 0 ? `Room for ${free} only` : 'The room is full'); return } guests.put(g.id, { inside: Math.max(0, Math.min(g.party, g.inside + n)) }); if (n > 0 && q) setQ('') }
  const guest1 = () => { const w = q.trim().split(/\s+/), name = w.length > 1 ? `${w.at(-1)}, ${w.slice(0, -1).join(' ')}` : w[0]; setOn(guests.add({ name, party: 1, inside: 0, note: '' })); setQ(''); setShow('Expected') }
  const big = small ? 128 : 300, full = Math.min(1, inside / Math.max(1, room)), promised = Math.min(1 - full, due / Math.max(1, room)), barW = small ? screen.width - 32 : 340
  const count = (
    <Col w={small ? 'fill' : 420} h={small ? undefined : screen.height} gap={small ? 10 : 18} justify="between" pad={small ? [14, 16, 0, 16] : [40, 36]} border={small ? undefined : 'line'} borders="r">
      <Row w="fill" align="end" gap={16}><Text font="title" size={big} weight={700} leading={.95} track={-big * .02} color={free <= 0 ? 'accent' : 'text'}>{inside}</Text>{small && <Col grow gap={0} pad={[0, 0, 12, 0]}><Text size={19} weight={600}>{free > 0 ? 'inside' : 'inside, full'}</Text><Text color="muted" size="sm">{due} expected, room for {Math.max(0, spare)} more</Text></Col>}</Row>
      {!small && <Col gap={4}><Text size={30} weight={600} leading={1.15}>{free > 0 ? `inside, of ${room}` : 'inside. The room is full.'}</Text><Text size={18} color={spare < 0 ? 'accent' : 'muted'} leading={1.4}>{due} more expected. {spare > 0 ? `That leaves ${spare} for people at the door.` : spare < 0 ? `${-spare} too many if all of them come.` : 'Nobody else fits.'}</Text></Col>}
      <Draw w={barW} h={small ? 14 : 22} label={`${inside} of ${room}`}><Rect x={0} y={0} w={barW} h={small ? 14 : 22} fill="raised" /><Rect x={barW * full} y={0} w={Math.max(0, barW * promised)} h={small ? 14 : 22} fill="#6e2440" /><Rect x={0} y={0} w={barW * full} h={small ? 14 : 22} fill="accent" /></Draw>
      <Row w="fill" gap={8}><Text grow color="muted" lines={1}>Walked in: {walk}</Text><Button w={48} h={44} icon="minus" label="One of them left" off={!walk} onPress={() => setWalk(walk - 1)} /><Button w={small ? 90 : 120} h={44} kind="primary" icon="plus" label="Somebody without a name on the list" off={free <= 0} onPress={() => setWalk(walk + 1)} /></Row>
    </Col>)
  const row = g => { const all = g.inside >= g.party, open = on === g.id, [last, first] = g.name.split(', '); return (
    <Col key={g.id} w="fill" gap={0} border="line" borders="b" bg={open ? 'surface' : undefined}>
      <Row w="fill" minH={small ? 68 : 66} gap={12} pad={[small ? 16 : 28, 8]}>
        <Col grow gap={0} onPress={() => setOn(open ? null : g.id)} label={`More about ${g.name}`}><Text font="title" size={small ? 24 : 29} weight={700} leading={1.15} lines={1} color={all ? 'muted' : 'text'}>{last}{first ? <Text weight={400}>, {first}</Text> : ''}</Text>{g.note ? <Text size="sm" color="accent" lines={1}>{g.note}</Text> : null}</Col>
        <Text font="title" size={24} color={all ? 'muted' : 'text'}>{g.party > 1 ? `${g.inside}/${g.party}` : ''}</Text>
        <Button w={small ? 62 : 84} h={48} size="lg" kind={all ? 'quiet' : 'outline'} icon={all ? 'check' : undefined} label={all ? `${g.name} is inside` : `Let in ${g.name}`} onPress={() => (all ? setOn(open ? null : g.id) : let1(g, g.party - g.inside))}>{all ? undefined : 'In'}</Button></Row>
      {open && <Col w="fill" gap={10} pad={[small ? 16 : 28, 12]}><Input w="fill" value={g.note} placeholder="A note for the door" onChange={note => guests.put(g.id, { note })} /><Row gap={8} wrap><Button h={44} off={all} onPress={() => let1(g, 1)}>One comes in</Button><Button h={44} off={!g.inside} onPress={() => let1(g, -1)}>One goes out</Button><Row gap={8} h={44}><Text color="muted">Party of</Text><Stepper value={g.party} min={Math.max(1, g.inside)} max={30} onChange={party => guests.put(g.id, { party })} /></Row><Button h={44} kind="danger" icon="trash" label={`Strike ${g.name}`} onPress={() => { guests.remove(g.id); setOn(null) }} /></Row></Col>}
    </Col>) }
  const names = (
    <Col w={small ? 'fill' : screen.width - 420} gap={0}>
      <Row w="fill" h={small ? 76 : 96} gap={12} pad={[small ? 16 : 28, 0]} border="line" borders="b"><Icon name="search" size={small ? 22 : 28} color="muted" /><Entry grow value={q} onChange={setQ} placeholder="Name?" label="Find a name" font="title" size={small ? 34 : 46} weight={700} />{q ? <Button h={44} kind="quiet" icon="close" label="Clear" onPress={() => setQ('')} /> : null}</Row>
      {!q && <Row w="fill" h={60} gap={12} pad={[small ? 16 : 28, 0]}><Choice options={['Expected', 'Inside', 'All']} value={show} onChange={setShow} /><Space />{!small && <Row gap={8}><Text color="muted">Room for</Text><Stepper value={room} min={5} max={2000} step={5} onChange={setRoom} /></Row>}</Row>}
      {list.map(row)}
      {!list.length && <Col w="fill" gap={12} pad={[small ? 16 : 28, 26]}><Text font="title" size={28} weight={700}>{q ? `No ${q} on the list` : show === 'Expected' ? 'Everybody has come' : 'Nobody yet'}</Text>{q ? <Button size="lg" kind="outline" icon="plus" onPress={guest1}>Write the name down</Button> : null}</Col>}
      {small && <Row w="fill" gap={8} pad={16}><Text grow color="muted">Room for</Text><Stepper value={room} min={5} max={2000} step={5} onChange={setRoom} /></Row>}
    </Col>)
  return small ? <Col w="fill" minH={screen.height} gap={4}>{count}{names}</Col> : <Row w="fill" minH={screen.height} align="start" gap={0}>{count}{names}</Row>
}
