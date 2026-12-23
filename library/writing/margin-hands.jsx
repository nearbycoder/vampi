export const page = { title: 'Margins', icon: 'book', about: 'Read closely, and write in the margin like a monk', style: {
  dark: false, colors: { bg: '#ead9b5', surface: '#f3e7ca', raised: '#dfca9c', line: '#b89c66', text: '#33220f', muted: '#7a6038', accent: '#a62a1c', onAccent: '#f8eed6', good: '#22476e' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 2, card: 0 } } }
const STUDIES = 'Studies serve for delight, for ornament, and for ability. Their chief use for delight is in privateness and retiring; for ornament, is in discourse; and for ability, is in the judgment and disposition of business. To spend too much time in studies is sloth; to use them too much for ornament is affectation; to make judgment wholly by their rules is the humour of a scholar. Read not to contradict and confute, nor to believe and take for granted, nor to find talk and discourse, but to weigh and consider. Some books are to be tasted, others to be swallowed, and some few to be chewed and digested. Reading maketh a full man, conference a ready man, and writing an exact man.'
export const samples = {
  './texts': [{ id: 't1', title: 'Of Studies', by: 'Francis Bacon', text: STUDIES }],
  './notes': [{ text: 't1', at: 1, note: 'Three uses, three places: alone, in company, at work. He never says which he prefers.' }, { text: 't1', at: 3, note: 'The best sentence here. Weigh and consider: as if a book were a coin.' }, { text: 't1', at: 4, note: 'Which few have I chewed? Montaigne. Middlemarch, twice.' }] }
const cut = t => t.match(/[^.!?]+[.!?]+["”’]?\s*|[^.!?]+$/g)?.filter(s => s.trim()) ?? []

// A pointing hand, as readers once drew beside a line worth finding again.
const Hand = ({ flip, color = 'accent' }) => { const x = v => flip ? 46 - v : v; return (
  <Draw w={46} h={26}>
    <Path d={`M${x(1)} 6H${x(12)}V21H${x(1)}`} stroke={color} strokeW={1.6} /><Line x1={x(4)} x2={x(4)} y1={9} y2={18} stroke={color} strokeW={1.2} />
    <Path d={`M${x(12)} 7C${x(17)} 4 ${x(20)} 6 ${x(24)} 7H${x(42)}Q${x(45)} 9 ${x(42)} 11H${x(27)}M${x(29)} 11Q${x(32)} 14 ${x(28)} 15Q${x(30)} 18 ${x(26)} 18Q${x(26)} 21 ${x(12)} 21`} stroke={color} strokeW={1.6} />
  </Draw>) }
function Initial({ letter, size }) {
  return (
    <Stack w={size} h={size} align="center" justify="center">
      <Draw x={0} y={0} w={size} h={size} view={[100, 100]}><Rect x={0} y={0} w={100} h={100} fill="good" /><Rect x={6} y={6} w={88} h={88} stroke="#d9b24c" strokeW={2.5} />
        {[[14, 14, 1, 1], [86, 14, -1, 1], [14, 86, 1, -1], [86, 86, -1, -1]].map(([x, y, a, b], i) => <Path key={i} d={`M${x} ${y}q${a * 20} ${b * 2} ${a * 18} ${b * 18}q${-a * 12} ${b * 2} ${-a * 8} ${-b * 8}M${x} ${y}q${a * 2} ${b * 20} ${a * 10} ${b * 30}`} stroke="#d9b24c" strokeW={2.2} />)}</Draw>
      <Text font="didone" weight={900} size={size * 0.72} leading={1} color="#f8eed6">{letter}</Text>
    </Stack>
  )
}
export default function Margins() {
  const texts = useRecords('./texts'), all = useRecords('./notes').by('at')
  const [open, setOpen] = useState(null)
  const [on, setOn] = useState(null)
  const [form, setForm] = useState(null)
  const t = texts.get(open) ?? texts[0], parts = t ? cut(t.text) : [], notes = all.where({ text: t?.id }), noted = new Map(notes.map((n, i) => [n.at, i + 1])), size = screen.narrow ? 19 : 25
  const press = i => { if (!noted.has(i)) all.add({ text: t.id, at: i, note: '' }); setOn(i) }
  const Note = ({ n, left }) => (
    <Col w="fill" gap={4} align={left ? 'end' : 'start'} enter="fade">
      <Row gap={8}>{!left && <Hand flip />}<Text size={17} weight={700} color="accent">{noted.get(n.at)}</Text>{left && <Hand />}</Row>
      {on === n.at ? <Col w="fill" gap={6}><Entry focus lines={4} size={17} bg="surface" pad={[10, 7]} value={n.note} onChange={note => all.put(n.id, { note })} label="Note" placeholder="What does it make you think of?" /><Row gap={14} h={32}><Text size={15} color="accent" onPress={() => setOn(null)}>Done</Text><Text size={15} color="muted" onPress={() => { all.remove(n.id); setOn(null) }}>Scrape it off</Text></Row></Col>
        : <Text size={16} italic leading={1.4} align={left ? 'right' : 'left'} color={n.note ? 'text' : 'muted'} onPress={() => setOn(n.at)}>{n.note || 'An empty note'}</Text>}
    </Col>)
  const save = () => { if (!form.text.trim()) return; const id = texts.add({ title: form.title.trim() || 'Untitled', by: form.by.trim(), text: form.text.trim() }); setOpen(id); setOn(null); setForm(null) }
  const sentence = i => <Text key={i} bg={on === i ? 'raised' : undefined} underline={noted.has(i) && on !== i} onPress={() => press(i)}>{i === 0 ? parts[0].trimStart().slice(1) : parts[i]}</Text>
  const first = Math.min(parts.length, 1 + (parts[0]?.length < 70 && parts.length > 1 ? 1 : 0))
  return (
    <Col w="fill" minH={screen.height} align="center" pad={screen.narrow ? [18, 18, 40, 18] : [40, 44, 60, 44]} gap={screen.narrow ? 20 : 34}>
      <Row w="fill" gap={16} wrap><Row grow gap={18} minW={200} wrap>{texts.map(x => <Text key={x.id} size={17} color={x.id === t?.id ? 'accent' : 'muted'} weight={x.id === t?.id ? 700 : 400} onPress={() => { setOpen(x.id); setOn(null) }}>{x.title}</Text>)}</Row>
        <Button kind="outline" icon="plus" onPress={() => setForm({ title: '', by: '', text: '' })}>A page to read</Button>{t && <Button kind="quiet" icon="trash" label="Remove this page" onPress={() => { notes.forEach(n => all.remove(n.id)); texts.remove(t.id); setOpen(null) }} />}</Row>
      {t ? (
        <Row w="fill" maxW={1160} align="start" gap={screen.narrow ? 0 : 38}>
          {!screen.narrow && <Col w={230} gap={34} pad={[210, 0, 0, 0]}>{notes.filter((_, i) => i % 2).map(n => <Note key={n.id} n={n} left />)}</Col>}
          <Col grow gap={screen.narrow ? 14 : 20}>
            <Col w="fill" align="center" gap={2}><Text size={screen.narrow ? 28 : 40} color="accent" leading={1.1} align="center">{t.title}</Text>{!!t.by && <Text size={17} italic color="muted">{t.by}</Text>}</Col>
            <Row w="fill" gap={16} align="start"><Initial letter={parts[0]?.trimStart()[0] ?? 'A'} size={screen.narrow ? 88 : 136} /><Text grow size={size} leading={1.42}>{parts.slice(0, first).map((_, i) => sentence(i))}</Text></Row>
            <Text size={size} leading={1.42}>{parts.slice(first).map((_, i) => sentence(i + first))}</Text>
            <Row w="fill" gap={10} justify="center"><Col w={60} h={1} bg="line" /><Text size={15} color="muted">{notes.length ? `${notes.length} in the margin` : 'Press a sentence to write beside it'}</Text><Col w={60} h={1} bg="line" /></Row>
            {screen.narrow && <Col w="fill" gap={22}>{notes.map(n => <Note key={n.id} n={n} />)}</Col>}
          </Col>
          {!screen.narrow && <Col w={230} gap={34} pad={[100, 0, 0, 0]}>{notes.filter((_, i) => i % 2 === 0).map(n => <Note key={n.id} n={n} />)}</Col>}
        </Row>
      ) : <Text size={22} italic color="muted">The desk is bare. Bring a page worth reading twice.</Text>}
      {form && <Dialog title="A page to read" onClose={() => setForm(null)} actions={<Button kind="primary" off={!form.text.trim()} onPress={save}>Copy it out</Button>}><Row w="fill" gap={8}><Input grow placeholder="Title" value={form.title} onChange={title => setForm({ ...form, title })} /><Input grow placeholder="By" value={form.by} onChange={by => setForm({ ...form, by })} /></Row><Input lines={8} placeholder="A paragraph or two" value={form.text} onChange={text => setForm({ ...form, text: text.slice(0, 3000) })} /></Dialog>}
    </Col>
  )
}
