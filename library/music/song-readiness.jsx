export const page = { title: 'Song readiness', icon: 'check', about: 'Who knows what before rehearsal', style: {
  dark: false, colors: { bg: '#f3f3f1', surface: '#ffffff', raised: '#e6e6e3', line: '#d4d4cf', text: '#14215e', muted: '#6470a0', accent: '#ff4f81', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { md: 15 }, radius: { control: 0, card: 0 } } }
const WHO = ['Noor', 'Elif', 'Jonas', 'Mara', 'Sam'], STEPS = ['Not begun', 'Learning', 'Nearly', 'Solid']
export const samples = { './songs': [['Harbour Road', [3, 3, 3, 3, 2], 0], ['Glasshouse', [3, 2, 3, 2, 3], 0], ['Old Weather', [2, 2, 1, 3, 1], 1], ['Second Shift', [3, 3, 2, 3, 3], 0], ['Salt', [1, 3, 0, 2, 2], 1], ['Northbound', [2, 1, 1, 1, 0], 0], ['Paper Lanterns', [3, 3, 3, 3, 3], 0]].map(([name, know, first]) => ({ name, know, first: !!first })) }

// Overprint: blue for what is learnt, pink for the hole that is left. A solid square is plain blue.
function Mark({ v, size }) {
  const s = size, k = v / 3
  return <Draw w={s} h={s}>{v < 3 && <Circle cx={s / 2} cy={s / 2} r={s * 0.42} fill="accent" opacity={0.28 + (1 - k) * 0.72} />}{v > 0 && <Rect x={s / 2 - s * 0.46 * k} y={s / 2 - s * 0.46 * k} w={s * 0.92 * k} h={s * 0.92 * k} fill="text" opacity={0.92} />}</Draw>
}
export default function SongReadiness() {
  const songs = useRecords('./songs'), n = screen.narrow
  const [who, setWho] = useSaved('who', WHO)
  const [only, setOnly] = useState(null)
  const [name, setName] = useState('')
  const [open, setOpen] = useState(null)
  const of = s => who.reduce((a, _, i) => a + (s.know[i] ?? 0), 0) / (who.length * 3), all = songs.length ? songs.reduce((a, s) => a + of(s), 0) / songs.length : 0
  // Tonight's order: songs marked first, then the weakest, because the solid ones look after themselves.
  const order = [...songs].sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0) || of(a) - of(b)), shown = only === null ? order : order.filter(s => (s.know[only] ?? 0) < 3)
  const add = () => { if (name.trim()) { songs.add({ name: name.trim(), know: who.map(() => 0), first: false }); setName('') } }
  const cell = n ? 40 : 62
  return (
    <Col w="fill" minH={screen.height} pad={n ? [14, 18] : [56, 40]} gap={n ? 16 : 26}>
      <Row w="fill" align="end" gap={16}>
        <Col grow gap={2}><Text font="title" size={n ? 54 : 104} leading={0.95}>{Math.round(all * 100)}%</Text><Text>{only === null ? `ready across ${songs.length} song${songs.length === 1 ? '' : 's'}` : `${who[only]} still has ${shown.length} to finish`}</Text></Col>
        {!n && <Row gap={18}>{STEPS.map((s, i) => <Row key={s} gap={8}><Mark v={i} size={26} /><Text size="sm">{s}</Text></Row>)}</Row>}
      </Row>
      <Col w="fill" gap={0}>
        <Row w="fill" gap={n ? 4 : 10} h={34}>
          <Text grow color="muted" size="sm">{only === null ? 'Weakest first' : 'Press the name again for all'}</Text>
          {who.map((w, i) => <Col key={i} w={cell} align="center" onPress={() => setOnly(only === i ? null : i)} label={`Only ${w}`}><Text size={n ? 12 : 15} weight={700} lines={1} color={only === null || only === i ? 'text' : 'muted'}>{w}</Text></Col>)}
          {!n && <Text w={70} align="right" size="sm" color="muted">Ready</Text>}
        </Row>
        {shown.length > 120 && <Text color="muted">The first 120 of {shown.length}</Text>}{shown.slice(0, 120).map(s => (
          <Col key={s.id} w="fill" gap={0} border="text" borders="t" motion="smooth">
            <Row w="fill" gap={n ? 4 : 10} h={n ? 52 : 70}>
              <Row grow gap={8} onPress={() => setOpen(open === s.id ? null : s.id)} label={s.name}>{s.first && <Col w={8} h={n ? 26 : 34} bg="accent" />}<Text grow lines={n ? 2 : 1} size={n ? 15 : 24} weight={600} leading={1.15}>{s.name}</Text></Row>
              {who.map((w, i) => <Col key={i} w={cell} h={cell} align="center" justify="center" opacity={only === null || only === i ? 1 : 0.25} onPress={() => songs.put(s.id, { know: who.map((_, k) => k === i ? ((s.know[k] ?? 0) + 1) % 4 : s.know[k] ?? 0) })} label={`${w}, ${s.name}: ${STEPS[s.know[i] ?? 0]}`}><Mark v={s.know[i] ?? 0} size={cell - 6} /></Col>)}
              {!n && <Text w={70} align="right" size={20} weight={600}>{Math.round(of(s) * 100)}%</Text>}
            </Row>
            {open === s.id && <Row w="fill" gap={8} pad={[0, 0, 12, 0]} wrap enter="fade"><Input w={n ? 190 : 280} label="Song" value={s.name} onChange={v => songs.put(s.id, { name: v })} /><Button kind={s.first ? 'primary' : 'plain'} onPress={() => songs.put(s.id, { first: !s.first })}>{s.first ? 'On the list' : 'Do it first'}</Button><Button icon="trash" label="Remove song" onPress={() => songs.remove(s.id)} /></Row>}
          </Col>
        ))}
        {!shown.length && <Col w="fill" border="text" borders="t" pad={[0, 26]}><Text size="xl" weight={600}>{songs.length ? 'Nothing left to learn.' : 'No songs yet. Write the first one below.'}</Text></Col>}
      </Col>
      <Row w="fill" gap={8} wrap><Input w={n ? 260 : 300} placeholder="Add a song" value={name} onChange={setName} onEnter={add} /><Button kind="primary" icon="plus" label="Add song" onPress={add} />{!n && <Space />}
        <Text size="sm" color="muted">Band</Text>{who.map((w, i) => <Input key={i} size={n ? 13 : undefined} w={n ? 78 : 84} label={`Player ${i + 1}`} value={w} onChange={v => setWho(who.map((x, k) => k === i ? v : x))} />)}</Row>
    </Col>
  )
}
