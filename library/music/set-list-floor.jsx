export const page = { title: 'Floor set list', icon: 'list', about: 'The set in letters you can read from your feet', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#ececec', line: '#d5d5d5', text: '#0a0a0a', muted: '#666666', accent: '#0a0a0a', onAccent: '#ffffff', bad: '#d3180c', good: '#0b7a3b' },
  fonts: { body: 'condensed', title: 'display' }, sizes: { sm: 16, md: 18, lg: 22 }, radius: { control: 0, card: 0 } } }
export const samples = { './songs': [
  { title: 'Paper Lanterns', key: 'E', secs: 214, at: 1 }, { title: 'Northbound', key: 'Am', secs: 251, at: 2 }, { title: 'Salt', key: 'G', secs: 198, at: 3, note: 'capo 3' }, { title: 'Second Shift', key: 'D', secs: 276, at: 4 },
  { title: 'Glasshouse', key: 'F#m', secs: 305, at: 5, note: 'drop D' }, { title: 'Harbour Road', key: 'C', secs: 233, at: 6 }, { title: 'Old Weather', key: 'Bm', secs: 341, at: 7, encore: true } ] }
const time = s => `${s < 0 ? '-' : ''}${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s)) % 60).padStart(2, '0')}`
const secsOf = t => { const [m, s] = t.split(':').map(Number); return Math.round((m || 0) * 60 + (s || 0)) }

function Stage({ songs, slot, onEnd }) {
  const now = useNow(500), n = screen.narrow
  const [start] = useState(() => now)
  const [at, setAt] = useState(0)
  const [since, setSince] = useState(() => now)
  const gone = (now - start) / 1000, plan = songs.slice(0, at).reduce((a, s) => a + s.secs, 0) + Math.min(songs[at].secs, (now - since) / 1000), late = Math.round(gone - plan), left = slot * 60 - gone
  const go = d => { const to = at + d; if (to >= songs.length) onEnd(); else if (to >= 0) { setAt(to); setSince(now) } }
  useKey('right', () => go(1)); useKey('left', () => go(-1)); useKey('space', () => go(1))
  return (
    <Col w="fill" minH={screen.height} bg="#000000" color="#ffffff" pad={n ? 20 : 40} gap={16}>
      <Row w="fill" gap={20}>
        <Text size={n ? 40 : 56} font="title" color={left < 300 ? '#ff4a3d' : '#ffffff'} leading={1}>{time(left)}</Text><Text color="#b5b5b5" grow>left of {slot} min</Text>
        <Button kind="outline" color="#ffffff" border="#777777" hover={{ bg: '#222222' }} onPress={onEnd}>End</Button>
      </Row>
      <Col w="fill" grow justify="center" gap={14} onPress={() => go(1)} label="Next song">
        <Text upper font="title" size={n ? 76 : songs[at].title.length > 12 ? 150 : 190} leading={1}>{songs[at].title}</Text>
        <Text size={n ? 26 : 36} weight={600} color="#ffd83d">{songs[at].key}{songs[at].note ? ', ' + songs[at].note : ''}   {time((now - since) / 1000)} / {time(songs[at].secs)}</Text>
      </Col>
      <Row w="fill" gap={12} align="end">
        <Col grow gap={0}><Text color="#b5b5b5">Next</Text><Text size={n ? 28 : 44} weight={600} upper lines={1} leading={1.1}>{songs[at + 1]?.title ?? 'Last one'}</Text></Col>
        <Text size="lg" color={late > 20 ? '#ff4a3d' : '#b5b5b5'}>{late > 5 ? `${time(late)} behind` : 'On time'}</Text>
      </Row>
    </Col>
  )
}
export default function FloorSetList() {
  const all = useRecords('./songs', { sort: 'at' }), n = screen.narrow
  const songs = [...all.filter(s => !s.encore), ...all.filter(s => s.encore)]
  const [slot, setSlot] = useSaved('slot', 40)
  const [live, setLive] = useState(false)
  const [edit, setEdit] = useState(null)
  const [title, setTitle] = useState('')
  const [length, setLength] = useState('3:30')
  const total = songs.reduce((a, s) => a + s.secs, 0), over = total - slot * 60
  if (live && songs.length) return <Stage songs={songs} slot={slot} onEnd={() => setLive(false)} />
  const add = () => { if (!title.trim()) return; all.add({ title: title.trim(), key: '', secs: secsOf(length) || 210, at: Math.max(0, ...all.map(s => s.at)) + 1 }); setTitle('') }
  const swap = (a, b) => { if (a && b) { all.put(a.id, { at: b.at, encore: b.encore }); all.put(b.id, { at: a.at, encore: a.encore }) } }
  const size = n ? 38 : Math.max(44, Math.min(74, Math.floor((screen.height - 190) / Math.max(1, songs.length) / 1.12)))
  const Box = n ? Col : Row
  return (
    <Box w="fill" minH={screen.height} align="stretch" gap={0}>
      <Col grow={!n} pad={n ? [18, 16] : [48, 30]} gap={0}>
        {songs.length === 0 && <Empty icon="list" title="The paper is empty">Write the first song below.</Empty>}
        {songs.map((s, i) => (
          <Fragment key={s.id}>
            {s.encore && !songs[i - 1]?.encore && <Row w="fill" gap={14} pad={[0, 8]}><Col grow h={4} bg="text" /><Text weight={600}>Encore</Text><Col grow h={4} bg="text" /></Row>}
            <Row w="fill" gap={n ? 10 : 20} onPress={() => setEdit(edit === s.id ? null : s.id)} label={s.title}>
              <Text grow upper font="title" size={size} leading={1.14} lines={1}>{s.title}</Text>
              {!n && s.note && <Row h={30} pad={[10, 0]} bg="#ffd83d"><Text weight={600} lines={1}>{s.note}</Text></Row>}
              <Text size={n ? 24 : 34} weight={600} w={n ? 44 : 70} align="right" lines={1}>{s.key}</Text>
            </Row>
            {edit === s.id && <Row w="fill" gap={6} pad={[0, 8]} wrap enter="fade">
              <Input w={76} label="Key" placeholder="Key" value={s.key} onChange={key => all.put(s.id, { key })} /><Input w={n ? 110 : 160} placeholder="Note" value={s.note ?? ''} onChange={note => all.put(s.id, { note })} />
              <Row gap={2}><Button icon="minus" label="Shorter" onPress={() => all.put(s.id, { secs: Math.max(15, s.secs - 15) })} /><Text w={48} align="center" weight={600}>{time(s.secs)}</Text><Button icon="plus" label="Longer" onPress={() => all.put(s.id, { secs: s.secs + 15 })} /></Row>
              <Button icon="chevron-up" label="Earlier" off={!i} onPress={() => swap(s, songs[i - 1])} /><Button icon="chevron-down" label="Later" off={i === songs.length - 1} onPress={() => swap(s, songs[i + 1])} />
              <Button onPress={() => all.put(s.id, { encore: !s.encore })}>{s.encore ? 'Into the set' : 'Encore'}</Button><Button icon="trash" label="Remove song" onPress={() => all.remove(s.id)} />
            </Row>}
          </Fragment>
        ))}
        <Row w="fill" gap={8} pad={[18, 0, 0, 0]}><Input grow placeholder="Add a song" value={title} onChange={setTitle} onEnter={add} /><Input w={84} label="Length" value={length} onChange={setLength} onEnter={add} /><Button kind="primary" icon="plus" label="Add" onPress={add} /></Row>
      </Col>
      <Col w={n ? 'fill' : 250} bg={over > 0 ? 'bad' : 'text'} color="#ffffff" pad={n ? 20 : [26, 34]} gap={18} motion="smooth">
        <Col gap={0}><Text size={n ? 64 : 92} font="title" leading={1.05}>{time(total)}</Text><Text>{over > 0 ? `${time(over)} over the slot` : `${time(-over)} to spare for talk`}</Text></Col>
        <Col gap={6}><Text>Our slot, minutes</Text><Row gap={8}><Button icon="minus" label="Shorter slot" onPress={() => setSlot(Math.max(10, slot - 5))} /><Text size={32} weight={600} w={48} align="center">{slot}</Text><Button icon="plus" label="Longer slot" onPress={() => setSlot(slot + 5)} /></Row></Col>
        {!n && <Space />}
        <Button size="lg" wide icon="play" off={!songs.length} bg="#ffffff" color="#0a0a0a" onPress={() => setLive(true)}>On stage</Button>
      </Col>
    </Box>
  )
}
