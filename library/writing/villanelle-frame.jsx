export const page = { title: 'Fixed forms', icon: 'repeat', about: 'Villanelle, triolet, pantoum: the lines that return write themselves', style: {
  dark: true, colors: { bg: '#141210', surface: '#1f1c19', raised: '#2b2723', line: '#443e37', text: '#efe7da', muted: '#a1978a', accent: '#ff7b61', onAccent: '#141210' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 22, card: 0 } } }
// One string for each stanza. A capital with a number comes back word for word; small letters only have to rhyme.
const FORMS = {
  Villanelle: { plan: ['A1 b A2', 'a b A1', 'a b A2', 'a b A1', 'a b A2', 'a b A1 A2'], about: 'Nineteen lines, two rhymes, and two lines that will not leave.' },
  Triolet: { plan: ['A1 B1 a A1 a b A1 B1'], about: 'Eight lines, and you only write five.' },
  Rondel: { plan: ['A1 B1 b a', 'a b A1 B1', 'a b b a A1'], about: 'It opens a door and then keeps coming back through it.' },
  Pantoum: { plan: ['Z1 A1 Z2 A2', 'A1 B1 A2 B2', 'B1 C1 B2 C2', 'C1 Z2 C2 Z1'], about: 'Each stanza hands two lines on to the next.' } }
const INKS = ['#ff7b61', '#6fd3c7', '#f3c04b', '#b9a2ff', '#8fd16f', '#ff9ec4', '#7fb4ff', '#e8a36b']
export const samples = { './poems': [{ form: 'Villanelle', title: 'Night ferry', lines: { A1: 'The harbour lights are going, one by one,', '0.1': 'and still the water holds the shape of day.', A2: 'We never said the leaving would be done.', '1.0': 'You packed the coat you wore when we were young,', '1.1': 'the good shoes, and the book you gave away.', '2.0': 'A gull is asking something of the sun' } }, { form: 'Triolet', title: 'Kettle', lines: { A1: 'I put the kettle on for two', B1: 'and drink the second cup as well.', '0.2': 'It is a foolish thing to do:' } }] }

export default function FixedForms() {
  const poems = useRecords('./poems')
  const [open, setOpen] = useState(null)
  const [read, setRead] = useState(false)
  const [at, setAt] = useState(null)
  const p = poems.get(open) ?? poems[0], form = FORMS[p?.form] ?? FORMS.Villanelle, size = screen.narrow ? 18 : 24
  // Every line of the form: its mark, the place its words are kept, and whether it is the first time they are heard.
  const seen = new Set(), stanzas = form.plan.map((s, i) => s.split(' ').map((m, j) => { const back = /\d/.test(m), key = back ? m : `${i}.${j}`, fresh = !seen.has(key); seen.add(key); return { m, key, back, fresh, rhyme: m[0].toUpperCase() } })), all = stanzas.flat()
  const marks = [...new Set(all.filter(l => l.back).map(l => l.key))], inkOf = l => l.back ? INKS[marks.indexOf(l.key) % INKS.length] : undefined, wordOf = k => p?.lines[k]?.trim() ?? '', wrote = [...seen].filter(k => wordOf(k)).length
  const lastWord = k => wordOf(k).split(/\s+/).at(-1)?.replace(/[^\p{L}’'-]/gu, '') ?? '', rhymes = l => [...new Set(all.filter(x => x.rhyme === l.rhyme && x.key !== l.key).map(x => lastWord(x.key)).filter(Boolean))]
  const write = (key, v) => poems.put(p.id, { lines: { ...p.lines, [key]: v } }), text = () => stanzas.map(s => s.map(l => wordOf(l.key)).join('\n')).join('\n\n')
  const start = f => { const blank = poems.find(x => !Object.values(x.lines).some(Boolean)); if (blank) { poems.put(blank.id, { form: f }); setOpen(blank.id) } else setOpen(poems.add({ form: f, title: '', lines: {} })); setRead(false) }
  const next = key => setAt([...seen][[...seen].indexOf(key) + 1] ?? key)
  const Side = screen.narrow ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="start" pad={screen.narrow ? [16, 20, 40, 16] : [48, 56, 60, 56]} gap={screen.narrow ? 26 : 64}>
      <Col w={screen.narrow ? 'fill' : 300} gap={screen.narrow ? 16 : 26}>
        <Row w="fill" gap={screen.narrow ? 8 : 0} wrap>{Object.keys(FORMS).map(f => <Col key={f} w={screen.narrow ? undefined : 300} onPress={() => start(f)} label={`A new ${f.toLowerCase()}`}><Text size={screen.narrow ? 22 : 44} leading={1.2} weight={p?.form === f ? 600 : 300} italic={p?.form !== f} color={p?.form === f ? 'text' : '#7d7469'}>{f}</Text></Col>)}</Row>
        <Text size={17} leading={1.45} color="muted">{form.about}</Text>
        <Row gap={screen.narrow ? 12 : 16} align="start" wrap>{stanzas.map((s, i) => <Col key={i} gap={4}>{s.map((l, j) => <Col key={j} w={screen.narrow ? 24 : 30} h={7} bg={wordOf(l.key) ? inkOf(l) ?? 'text' : 'raised'} motion="smooth" />)}</Col>)}</Row>
        <Col w="fill" gap={0}>{poems.map(x => <Row key={x.id} w="fill" h={42} border="line" borders="t" gap={8} onPress={() => setOpen(x.id)}><Text grow size={16} weight={x.id === p?.id ? 700 : 400}>{x.title || 'Untitled'}</Text><Text size={14} color="muted">{x.form}</Text></Row>)}</Col>
      </Col>
      {p ? <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} maxW={720} gap={screen.narrow ? 20 : 24}>
        <Row w="fill" gap={6}><Entry grow size={screen.narrow ? 24 : 30} weight={600} value={p.title} onChange={title => poems.put(p.id, { title })} label="Title" placeholder="Untitled" /><Button kind="quiet" icon={read ? 'edit' : 'eye'} label={read ? 'Write' : 'Read it plain'} onPress={() => setRead(!read)} /><Button kind="quiet" icon="copy" label="Copy the poem" onPress={() => app.copy(text())} /><Button kind="quiet" icon="trash" label="Remove poem" onPress={() => { poems.remove(p.id); setOpen(null) }} /></Row>
        {stanzas.map((s, i) => <Col key={i} w="fill" gap={read ? 4 : 2}>{s.map((l, j) => {
          const ink = inkOf(l), words = wordOf(l.key), hint = rhymes(l)
          if (read) return <Text key={j} size={size} leading={1.45}>{words || '·'}</Text>
          return l.fresh ? (
            <Row key={j} w="fill" gap={14} minH={44} border={ink ?? 'line'} borders="b">
              <Text w={26} size={14} weight={700} color={ink ?? 'muted'}>{l.m}</Text>
              <Entry grow focus={at === l.key} lines={screen.narrow ? Math.max(1, Math.ceil((p.lines[l.key]?.length ?? 0) / 31)) : undefined} size={size} color={ink ?? 'text'} value={p.lines[l.key] ?? ''} onChange={v => write(l.key, v)} onEnter={() => next(l.key)} label={`Stanza ${i + 1}, line ${j + 1}`} placeholder={hint.length ? `… ${hint.slice(0, 2).join(', ')}` : l.back ? 'This line will come back' : 'A line'} />
            </Row>
          ) : <Row key={j} w="fill" gap={14} minH={44}><Icon name="repeat" size={15} color={ink} /><Space w={3} /><Text grow size={size} leading={1.35} color={words ? ink : 'muted'} opacity={0.75}>{words || `${l.m} returns here`}</Text></Row>
        })}</Col>)}
        <Text size={15} color="muted">{wrote === seen.size ? 'Every line is written.' : `${wrote} of ${seen.size} lines to write. The form supplies the other ${all.length - seen.size}.`}</Text>
      </Col> : <Text size={24} italic color="muted">Choose a form on the left. It already knows where the lines go.</Text>}
    </Side>
  )
}
