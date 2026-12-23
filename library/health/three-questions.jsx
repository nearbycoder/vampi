export const page = { title: 'Three questions', icon: 'stethoscope', about: 'What to ask at the next appointment', style: {
  dark: true, colors: { bg: '#1f4a3a', surface: '#285c49', raised: '#326b56', line: '#4a8570', text: '#f3f0e2', muted: '#b9d1c4', accent: '#f3f0e2', onAccent: '#1f4a3a', bad: '#ffc4b5' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 8, card: 4 } } }

const INK = '#22365c', RED = '#d8685f', RULE = '#a9c4dd'
export const samples = { './questions': [
  { rank: 1, ask: 'Is it all right to take the tablets in the evening instead?', answer: '' }, { rank: 2, ask: 'What did the blood test in November show?', answer: '' }, { rank: 3, ask: 'My knee clicks on stairs. Should someone look at it?', answer: '' },
  { rank: 4, ask: 'Can I get the repeat for three months at once?', answer: '' }, { rank: 5, ask: 'Letter for the travel insurance', answer: '' }] }

function Sheet3({ q, n, w, h, asking, onAnswer, onEdit, turn }) {
  return (
    <Stack w={w} h={h} bg="#fbf8ec" radius={5} clip shadow={{ x: turn, y: 12, blur: 26, color: '#0b1f1788' }}>
      <Draw x={0} y={0} w={w} h={h}>
        <Line x1={0} x2={w} y1={52} y2={52} stroke={RED} strokeW={1.6} />
        {Array.from({ length: Math.floor((h - 60) / 30) }, (_, i) => <Line key={i} x1={0} x2={w} y1={82 + i * 30} y2={82 + i * 30} stroke={RULE} strokeW={1} />)}
      </Draw>
      <Col w={w} h={h} pad={[20, 12]} gap={0}>
        <Row w="fill" h={36}><Text grow font="hand" size={26} weight={700} color={RED}>{n}</Text>{q && <Button kind="quiet" icon="edit" label={`Change question ${n}`} color={INK} hover={{ bg: '#22365c18' }} onPress={() => onEdit(q)} />}</Row>
        <Text font="hand" size={27} weight={600} leading={1.11} color={INK} w="fill">{q ? q.ask : 'An empty card. Add a question below.'}</Text>
        <Col grow />
        {q && (asking ? <Entry w="fill" lines={3} font="hand" size={24} color="#8a2f28" placeholder="What did they say?" label={`Answer ${n}`} value={q.answer} onChange={onAnswer} />
          : q.answer ? <Text font="hand" size={24} leading={1.25} color="#8a2f28" w="fill">{q.answer}</Text> : null)}
      </Col>
    </Stack>
  )
}

export default function ThreeQuestions() {
  const questions = useRecords('./questions'), list = questions.by('rank')
  const [who, setWho] = useSaved('who', 'Dr. Okafor')
  const [when, setWhen] = useSaved('when', 'Thursday, 10:20')
  const [asking, setAsking] = useState(false)
  const [text, setText] = useState('')
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, top = [0, 1, 2].map(i => list[i]), rest = list.slice(3), answered = list.filter(q => q.answer.trim()).length
  const gap = narrow ? 16 : 30, w = narrow ? screen.width - 32 : Math.floor((Math.min(1140, screen.width - 100) - gap * 2) / 3), h = narrow ? 232 : 352
  const add = () => { if (text.trim()) { questions.add({ rank: (list.at(-1)?.rank ?? 0) + 1, ask: text.trim(), answer: '' }); setText('') } }
  const raise = q => { const i = list.findIndex(x => x.id === q.id), to = i > 2 ? 2 : i - 1; if (to < 0) return; questions.put(q.id, { rank: list[to].rank }); for (let k = to; k < i; k++) questions.put(list[k].id, { rank: list[k + 1].rank }) }
  const copy = () => app.copy([`${who}, ${when}`, ...list.map((q, i) => `${i + 1}. ${q.ask}${q.answer ? `\n   ${q.answer}` : ''}`)].join('\n'))
  const Flow = narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 22] : [50, 40]} gap={narrow ? 22 : 34} bg={{ from: '#24543f', to: '#173a2d', angle: 160 }}>
      <Flow w="fill" gap={14} align={narrow ? 'start' : 'end'}>
        <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={0}>
          <Entry w="fill" size={narrow ? 30 : 42} font="serif" label="Who you are seeing" value={who} onChange={setWho} />
          <Entry w="fill" color="muted" label="When" value={when} onChange={setWhen} />
        </Col>
        <Row w="hug" gap={8}>
          <Button kind="outline" icon="copy" onPress={copy}>Copy all</Button>
          <Button kind="primary" onPress={() => setAsking(!asking)}>{asking ? 'Put the pen down' : 'I am in the room'}</Button>
        </Row>
      </Flow>
      <Flow w="fill" gap={gap}>{top.map((q, i) => <Sheet3 key={q?.id ?? i} q={q} n={i + 1} w={w} h={h} turn={(i - 1) * 6} asking={asking} onEdit={x => setForm({ ...x })} onAnswer={answer => questions.put(q.id, { answer })} />)}</Flow>
      <Col w="fill" gap={0}>
        <Row w="fill" pad={[0, 0, 10, 0]}><Text grow weight={600}>If there is time</Text><Text size="sm" color="muted">{answered} of {list.length} answered</Text></Row>
        {rest.map(q => (
          <Row key={q.id} w="fill" gap={10} minH={46} border="line" borders="t">
            <Text grow>{q.ask}{q.answer ? <Text color="muted">  {q.answer}</Text> : ''}</Text>
            <Button kind="quiet" icon="arrow-up" label="Move to a card" onPress={() => raise(q)} /><Button kind="quiet" icon="edit" label="Change" onPress={() => setForm({ ...q })} />
          </Row>))}
        <Row w="fill" gap={8} minH={52} border="line" borders="tb"><Entry grow placeholder="Another question" label="Another question" value={text} onChange={setText} onEnter={add} /><Button kind="quiet" icon="plus" onPress={add}>Add</Button></Row>
      </Col>
      {form && <Dialog title="Question" onClose={() => setForm(null)} actions={<><Button kind="danger" onPress={() => { questions.remove(form.id); setForm(null) }}>Remove</Button><Button kind="primary" onPress={() => { if (form.ask.trim()) questions.put(form.id, { ask: form.ask.trim(), answer: form.answer }); setForm(null) }}>Save</Button></>}>
        <Input lines={3} label="Question" value={form.ask} onChange={ask => setForm({ ...form, ask })} />
        <Input lines={3} label="Answer" placeholder="Answer" value={form.answer} onChange={answer => setForm({ ...form, answer })} />
        <Button icon="arrow-up" onPress={() => { raise(form); setForm(null) }}>Ask this one sooner</Button>
      </Dialog>}
    </Col>
  )
}
