export const page = { title: 'Minute book', icon: 'clipboard', about: 'What was said, what was decided, and who must do it', style: {
  dark: false, colors: { bg: '#e9efe9', surface: '#fbfdf9', raised: '#d9e4db', line: '#b9cdbf', text: '#1c2a24', muted: '#5a6d63', accent: '#8f1f3b', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 3, card: 0 } } }
const KINDS = { noted: 'Noted', decided: 'Decided', action: 'Action' }
const PEOPLE = ['Ada Quist', 'Ben Oduya', 'Clara Voss', 'Dev Rao', 'Elin Moe']
export const samples = {
  './meetings': [{ id: 'm48', no: 48, day: today(), name: 'Allotment committee', here: ['Ada Quist', 'Ben Oduya', 'Dev Rao', 'Elin Moe'], topics: ['The water tank', 'Plot 17', 'Open day in June'] }, { id: 'm47', no: 47, day: today(-28), name: 'Allotment committee', here: ['Ada Quist', 'Clara Voss', 'Ben Oduya'], topics: ['Fees for next year'] }],
  './minutes': [
    ['m48', 0, 'noted', 'The tank has lost a third of its water since October. The crack is on the north side.'], ['m48', 0, 'decided', 'Repair it rather than replace it, up to 400.'], ['m48', 0, 'action', 'Get two quotes for the repair.', 'Ben Oduya', today(9)],
    ['m48', 1, 'noted', 'Nobody has worked plot 17 since May. Two letters have come back.'], ['m48', 1, 'decided', 'Offer it to the first name on the waiting list.'], ['m48', 1, 'action', 'Write to the first three on the list.', 'Elin Moe', today(5)], ['m48', 2, 'action', 'Ask the school about tables.', 'Dev Rao', today(20)],
    ['m47', 0, 'decided', 'Fees stay as they are.'], ['m47', 0, 'action', 'Print the new rent cards.', 'Clara Voss', today(-3)],
  ].map(([meeting, topic, kind, text, who, due], i) => ({ meeting, topic, kind, text, who: who ?? '', due: due ?? '', done: false, place: i })) }
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), dateOf = d => d ? `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}` : ''

export default function MinuteBook() {
  const meetings = useRecords('./meetings').by('-no'), all = useRecords('./minutes').by('place')
  const [open, setOpen] = useState(null)
  const [form, setForm] = useState(null)
  const [topic, setTopic] = useState('')
  const m = meetings.get(open) ?? meetings[0], mine = all.where({ meeting: m?.id }), people = [...new Set([...PEOPLE, ...(m?.here ?? [])])], owed = all.filter(x => x.kind === 'action' && !x.done).sort((a, b) => a.due < b.due ? -1 : 1)
  const set = f => meetings.put(m.id, f), start = () => { const no = (meetings[0]?.no ?? 0) + 1; setOpen(meetings.add({ no, day: today(), name: m?.name ?? 'Committee', here: [], topics: ['Minutes of the last meeting'] })) }
  const save = () => { if (!form.text.trim()) return; const { id, ...f } = form; const g = f.kind === 'action' ? { ...f, who: f.who || m.here[0] || '', due: f.due || today(7) } : { ...f, who: '', due: '' }; if (id) all.put(id, g); else all.add({ ...g, meeting: m.id, done: false, place: (all.at(-1)?.place ?? 0) + 1 }); setForm(null) }
  const addTopic = () => { if (topic.trim()) set({ topics: [...m.topics, topic.trim()] }); setTopic('') }
  const text = () => [`${m.name}, meeting ${m.no}, ${m.day}`, `Present: ${m.here.join(', ')}`, ...m.topics.flatMap((t, i) => ['', `${i + 1}. ${t}`, ...mine.where({ topic: i }).map((x, k) => `${i + 1}.${k + 1} ${KINDS[x.kind]}: ${x.text}${x.who ? ` (${x.who}, by ${dateOf(x.due)})` : ''}`)])].join('\n')
  const Side = screen.narrow ? Col : Row, gutter = screen.narrow ? 0 : 118
  if (!m) return <Col w="fill" h={screen.height} align="center" justify="center" gap={14}><Text size={24}>The book is new.</Text><Button kind="primary" onPress={start}>Open the first meeting</Button></Col>
  return (
    <Side w="fill" minH={screen.height} align="stretch" gap={0}>
      <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} bg="surface" pad={screen.narrow ? [22, 18, 30, 18] : [40, 60, 60, 40]} gap={0}>
        <Row w="fill" gap={8} wrap pad={[0, 0, 18, gutter]}>
          <Col grow minW={240} gap={0}><Entry size={screen.narrow ? 27 : 36} weight={700} value={m.name} onChange={name => set({ name })} label="Name of the body" placeholder="Committee" /><Text size={17} color="muted">Meeting {m.no}, held on {dateOf(m.day)} {m.day.slice(0, 4)}</Text></Col>
          <Button kind="outline" icon="copy" onPress={() => app.copy(text())}>Copy</Button><Button kind="primary" icon="plus" onPress={start}>Next meeting</Button>
        </Row>
        <Row w="fill" gap={6} wrap pad={[0, 0, 22, gutter]}>{people.map(p => { const on = m.here.includes(p); return <Row key={p} h={34} pad={[12, 0]} gap={6} radius={3} bg={on ? 'raised' : undefined} border="line" onPress={() => set({ here: on ? m.here.filter(x => x !== p) : [...m.here, p] })} label={`${p}, ${on ? 'present' : 'absent'}`}>{on && <Icon name="check" size={14} />}<Text size={15} color={on ? 'text' : 'muted'}>{p}</Text></Row> })}</Row>
        {m.topics.map((t, i) => (
          <Col key={i} w="fill" gap={0} pad={[0, 0, 20, 0]}>
            <Row w="fill" gap={0} pad={[0, 7]} border="accent" borders="t" borderW={2}><Text w={screen.narrow ? 34 : gutter} size={21} weight={700} color="accent">{i + 1}</Text><Entry grow size={21} weight={700} value={t} onChange={v => set({ topics: m.topics.with(i, v) })} label={`Item ${i + 1}`} placeholder="Item" /></Row>
            {mine.where({ topic: i }).map((x, k) => (
              <Row key={x.id} w="fill" align="start" gap={0} pad={[0, 9]} border="line" borders="t" onPress={() => setForm(x)} label={`Edit ${i + 1}.${k + 1}`}>
                {!screen.narrow && <Text w={gutter} size={15} color={x.kind === 'noted' ? 'muted' : 'accent'} weight={x.kind === 'noted' ? 400 : 700}>{KINDS[x.kind]}</Text>}
                <Text w={38} size={15} color="muted">{i + 1}.{k + 1}</Text>
                <Col grow gap={2}>{screen.narrow && x.kind !== 'noted' && <Text size={14} color="accent" weight={700}>{KINDS[x.kind]}</Text>}<Text size={17} leading={1.45} strike={x.done} weight={x.kind === 'decided' ? 700 : 400}>{x.text}</Text>{!!x.who && <Text size={15} color="muted">{x.who}, by {dateOf(x.due)}</Text>}</Col>
              </Row>))}
            <Row gap={4} pad={[0, 4, 0, gutter]}>{Object.entries(KINDS).map(([k, n]) => <Button key={k} size="sm" kind="quiet" icon="plus" onPress={() => setForm({ topic: i, kind: k, text: '', who: '', due: '' })}>{n}</Button>)}</Row>
          </Col>))}
        <Row w="fill" gap={8} pad={[0, 0, 0, gutter]}><Input grow placeholder="Next item on the agenda" value={topic} onChange={setTopic} onEnter={addTopic} /><Button icon="plus" label="Add item" off={!topic.trim()} onPress={addTopic} /></Row>
      </Col>
      <Col w={screen.narrow ? 'fill' : 330} pad={screen.narrow ? [18, 24] : [28, 44]} gap={26}>
        <Col w="fill" gap={0}><Text size={42} weight={700} leading={1} color="accent">{owed.length}</Text><Text size={17}>things still owed</Text><Space h={10} />
          {owed.map(x => <Row key={x.id} w="fill" gap={10} align="start" pad={[0, 10]} border="line" borders="t"><Check label={`Done: ${x.text}`} onChange={() => all.put(x.id, { done: true })} /><Col grow gap={1}><Text size={16} leading={1.35}>{x.text}</Text><Text size={14} color={x.due < today() ? 'accent' : 'muted'} weight={x.due < today() ? 700 : 400}>{x.who}, {x.due < today() ? 'late since' : 'by'} {dateOf(x.due)}</Text></Col></Row>)}</Col>
        <Col w="fill" gap={0}>{meetings.map(x => <Row key={x.id} w="fill" h={42} border="line" borders="t" onPress={() => setOpen(x.id)} label={`Meeting ${x.no}`}><Text grow size={16} weight={x.id === m.id ? 700 : 400}>Meeting {x.no}</Text><Text size={14} color="muted">{dateOf(x.day)}</Text></Row>)}</Col>
      </Col>
      {form && (
        <Dialog title={KINDS[form.kind]} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { all.remove(form.id); setForm(null) }}>Strike out</Button>}<Button kind="primary" off={!form.text.trim()} onPress={save}>Enter it</Button></>}>
          <Input focus lines={3} placeholder={{ noted: 'What was said', decided: 'What was agreed', action: 'What has to be done' }[form.kind]} value={form.text} onChange={text => setForm({ ...form, text })} />
          {form.kind === 'action' && <Row w="fill" gap={8}><Select w={190} label="Who" placeholder="Who" value={form.who} options={people} onChange={who => setForm({ ...form, who })} /><Input grow type="date" label="By" value={form.due || today(7)} onChange={due => setForm({ ...form, due })} /></Row>}
        </Dialog>)}
    </Side>
  )
}
