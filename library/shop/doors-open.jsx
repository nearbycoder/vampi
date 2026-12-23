export const page = { title: 'Doors Open', icon: 'users', about: 'Check guests in and watch the room fill', style: {
  dark: false, colors: { bg: '#ffd9ec', surface: '#fff4fa', raised: '#ffc2e0', line: '#e58bb8', text: '#1c0713', muted: '#7a3a5b', accent: '#1c0713', onAccent: '#ffd9ec', fill: '#ff5fae' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 0, card: 0 }, control: { h: 44, touch: 52, pad: 18 } } }
export const samples = { './guests': [['Adaeze Obi', 2, 'Speaker', '18:52'], ['Bruno Keller', 1, ''], ['Celia Marín', 3, 'Table 4'], ['Dana Whitcombe', 2, '', '19:04'], ['Emeka Sands', 1, 'Press'], ['Freya Holt', 4, 'Table 2', '19:01'], ['Gustav Lie', 1, ''], ['Hana Suzuki', 2, 'Allergic to nuts'], ['Ilse de Wit', 2, '', '18:47'], ['Jamal Reed', 6, 'Table 1', '18:58'], ['Kira Novak', 1, 'Photographer', '18:30'], ['Louis Amar', 2, ''], ['Mei Tan', 3, 'Table 4'], ['Nils Aberg', 1, '', '19:06'], ['Orla Quinn', 2, 'Knows the host'], ['Pablo Rivas', 5, 'Table 3']].map(([name, n, note, at]) => ({ name, n, note, at: at ?? null, came: at ? n : 0 })) }
const clock = () => { const d = new Date(now()); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }

export default function DoorsOpen() {
  const guests = useRecords('./guests').by('name')
  const [room, setRoom] = useSaved('room', 45)
  const [walk, setWalk] = useSaved('walkins', 3)
  const [q, setQ] = useState('')
  const [last, setLast] = useState(null)
  const narrow = screen.narrow, came = guests.reduce((a, g) => a + g.came, 0) + walk, due = guests.reduce((a, g) => a + g.n - g.came, 0), full = came >= room
  const word = q.trim().toLowerCase(), list = guests.filter(g => g.name.toLowerCase().includes(word)).toSorted((a, b) => (a.came > 0) - (b.came > 0)), k = Math.min(1, came / room)
  const letIn = (g, d) => { const n = Math.max(0, Math.min(g.n, g.came + d)); guests.put(g.id, { came: n, at: n ? g.at ?? clock() : null }); setLast(n > g.came ? { id: g.id, name: g.name, n, note: g.note } : null) }
  const add = () => { if (!word) return; const id = guests.add({ name: q.trim(), n: 1, note: 'Added at the door', at: clock(), came: 1 }); setLast({ id, name: q.trim(), n: 1, note: '' }); setQ('') }
  const enter = () => { const g = list.find(x => x.came < x.n); if (word && g) { letIn(g, g.n); setQ('') } else if (word && !list.length) add() }
  const pw = narrow ? screen.width : 500, ph = narrow ? 268 : screen.height
  // The whole panel is the room. It fills from the floor.
  const room2 = (
    <Stack w={narrow ? 'fill' : pw} h={ph} bg="raised" clip>
      <Draw x={0} y={0} w={pw} h={ph}><Path d={`M0 ${ph * (1 - k)}` + Array.from({ length: 8 }, (_, i) => `q${pw / 32} ${i % 2 ? 9 : -9} ${pw / 16} 0t${pw / 16} 0`).join('') + `V${ph}H0Z`} fill="fill" motion="smooth" /></Draw>
      <Col w="fill" h="fill" pad={narrow ? [16, 16] : [40, 36]} justify="between">
        <Row w="fill"><Text weight={600} grow>{full ? 'The room is full' : 'In the room'}</Text><Text weight={600}>{room - came >= 0 ? `${room - came} more fit` : `${came - room} too many`}</Text></Row>
        <Col w="fill" gap={narrow ? 0 : 8}>
          <Text font="title" size={narrow ? 128 : 260} leading={0.95} track={narrow ? -4 : -10}>{came}</Text>
          <Row w="fill" gap={10} align="end"><Row gap={2}><Button size="sm" kind="quiet" icon="minus" color="text" label="Smaller room" onPress={() => setRoom(Math.max(5, room - 5))} /><Text weight={600} size="lg">of {room}</Text><Button size="sm" kind="quiet" icon="plus" color="text" label="Larger room" onPress={() => setRoom(room + 5)} /></Row><Space /><Text weight={600}>{due} expected</Text></Row>
        </Col>
      </Col>
    </Stack>
  )
  const names = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} h={narrow ? undefined : screen.height} gap={0}>
      <Row w="fill" gap={0} border="text" borderW={2} borders="b" align="stretch">
        <Entry grow size={narrow ? 22 : 30} weight={600} pad={[20, narrow ? 16 : 26]} placeholder="Name on the list" label="Find a guest" focus={!narrow} value={q} onChange={setQ} onEnter={enter} />
        <Row pad={[narrow ? 14 : 22, 0]} gap={8} bg="text" onPress={() => setWalk(walk + 1)} label="One walk-in"><Icon name="plus" size={18} color="bg" /><Text color="bg" weight={600}>Walk-in{narrow ? '' : `, ${walk}`}</Text></Row>
      </Row>
      {last && <Row w="fill" bg="text" pad={[20, 14]} gap={12} enter="rise"><Icon name="check" size={22} color="fill" /><Text grow color="bg" weight={600}>{last.name}, {last.n} in{last.note ? `. ${last.note}` : ''}</Text><Button size="sm" kind="quiet" color="bg" icon="undo" onPress={() => { const g = guests.get(last.id); if (g) guests.put(g.id, { came: 0, at: null }); setLast(null) }}>Undo</Button></Row>}
      <Scroll w="fill" gap={0} grow={!narrow}>
        {list.map(g => { const some = g.came > 0, all = g.came >= g.n; return (
          <Row key={g.id} w="fill" minH={narrow ? 66 : 64} gap={14} pad={[20, 8]} border="line" borders="b" bg={some ? undefined : 'surface'} motion="smooth">
            <Col grow gap={0}><Text size={19} weight={600} color={all ? 'muted' : 'text'} lines={1}>{g.name}</Text><Text size="sm" color="muted" lines={1}>{some ? `Came at ${g.at}` : g.note || (g.n > 1 ? `Party of ${g.n}` : 'On their own')}{!some && g.note && g.n > 1 ? `, ${g.n} people` : ''}</Text></Col>
            <Row gap={4} onPress={some ? () => letIn(g, -1) : undefined} label={some ? `One of ${g.name}’s party left` : undefined}>{Array.from({ length: g.n }, (_, i) => <Col key={i} w={10} h={26} bg={i < g.came ? 'fill' : 'line/50'} motion="smooth" />)}</Row>
            {all ? <Text w={98} align="center" weight={600} color="muted">In</Text> : <Row gap={6}>{g.n > 1 && <Button kind="outline" border="text" label={`One of ${g.name}’s party`} onPress={() => letIn(g, 1)}>1</Button>}<Button kind="primary" w={g.n > 1 ? 54 : 98} label={`Let ${g.name} in`} onPress={() => letIn(g, g.n)}>{g.n > 1 ? 'All' : 'Let in'}</Button></Row>}
          </Row>) })}
        {!list.length && <Col w="fill" pad={24} gap={14}><Text size="lg" weight={600}>{word ? `${q.trim()} is not on the list` : 'The list is empty'}</Text>{word && <Button kind="primary" icon="plus" onPress={add}>Add and let in</Button>}</Col>}
      </Scroll>
    </Col>
  )
  return narrow ? <Col w="fill" gap={0}>{room2}{names}</Col> : <Row w="fill" gap={0} align="start">{room2}{names}</Row>
}
