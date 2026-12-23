export const page = { title: 'Interview tape', icon: 'mic', about: 'A transcript with two voices and a running clock', style: {
  dark: true, colors: { bg: '#1a1816', surface: '#24211e', raised: '#322e29', line: '#433d36', text: '#f3ede4', muted: '#a69d90', accent: '#ff7a1a', onAccent: '#1a1816', good: '#6fc2b4' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 6, card: 6 } } }
export const samples = { './lines': [
  ['Q', 'When did you first come up here?'], ['A', 'Seventy-one. I was nineteen and somebody’s cousin had said there was work on the boats, which there was not.'], ['Q', 'But you stayed.'], ['A', 'I’d spent the money for the ticket back. So, yes, I stayed. People make it sound like a decision.'],
  ['Q', 'What did the harbour sound like then?'], ['A', 'Loud before six and dead by ten. You could tell the day of the week with your eyes shut. Fridays they burned the old rope.'], ['Q', 'And now?'], ['A', 'Now it’s halyards. All night. Tick, tick, tick, like a thousand people being impatient.'], ['Q', 'Do you miss the rope?'], ['A', 'I miss knowing what day it was.'],
].map(([who, text], i) => ({ who, text, place: i + 1, mark: i === 7 || i === 9 })), }
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`
const long = t => Math.max(1.5, t.split(/\s+/).filter(Boolean).length / 2.4 + 0.8)

export default function InterviewTape() {
  const lines = useRecords('./lines').by('place')
  const [names, setNames] = useSaved('names', { Q: 'Mara', A: 'Joe Tallis' })
  const [at, setAt] = useState(0)
  const [on, setOn] = useState(false)
  const [edit, setEdit] = useState(null)
  let end = 0
  const set = lines.map(l => { const from = end; end += long(l.text); return { ...l, from, to: end } }), here = set.find(l => at >= l.from && at < l.to), marks = set.filter(l => l.mark)
  useInterval(() => setAt(t => { if (t + 0.2 >= end) { setOn(false); return 0 } return t + 0.2 }), on ? 200 : null)
  useKey('space', () => edit === null && setOn(!on))
  const seek = e => setAt(Math.max(0, Math.min(end - 0.1, e.x / e.w * end)))
  const ink = { Q: 'good', A: 'accent' }, share = end ? Math.round(set.filter(l => l.who === 'A').reduce((n, l) => n + l.to - l.from, 0) / end * 100) : 0
  const add = who => { const blank = lines.find(l => !l.text); if (blank) { lines.put(blank.id, { who }); return setEdit(blank.id) } setEdit(lines.add({ who, text: '', place: (lines.at(-1)?.place ?? 0) + 1, mark: false })) }
  const high = screen.narrow ? 120 : 190, Side = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Col w="fill" bg="surface" pad={screen.narrow ? [16, 16] : [44, 26]} gap={14}>
        <Row w="fill" gap={screen.narrow ? 12 : 20}>
          <Col w={56} h={56} radius={28} bg="accent" align="center" justify="center" onPress={() => end && setOn(!on)} label={on ? 'Pause' : 'Play'} hover={{ opacity: 0.85 }}><Icon name={on ? 'pause' : 'play'} size={24} color="onAccent" /></Col>
          <Text size={screen.narrow ? 38 : 54} weight={500} mono leading={1}>{clock(at)}</Text>
          <Text grow size={15} color="muted">of {clock(end)}</Text>
          {!screen.narrow && <Text size={15} color="muted">{names.A} talks {share}% of the time</Text>}
        </Row>
        <Draw w="fill" h={high} onPress={seek} onDrag={seek} cursor="pointer" label="The recording. Press to move the head">{({ w }) => {
          const n = Math.floor(w / 5), mid = high / 2
          return (
            <>
              {marks.map(l => <Rect key={l.id} x={l.from / end * w} y={0} w={(l.to - l.from) / end * w} h={high} fill="text/10" />)}
              {end > 0 && Array.from({ length: n }, (_, i) => {
                const t = (i + 0.5) / n * end, l = set.find(x => t >= x.from && t < x.to) ?? set[0], p = (t - l.from) / (l.to - l.from), swell = Math.sin(Math.PI * Math.min(1, p * 1.05)) ** 0.5 || 0.1
                const amp = mid * (0.12 + 0.8 * swell * Math.abs(Math.sin(i * 1.7) * 0.6 + Math.sin(i * 0.61 + l.place) * 0.4))
                return <Line key={i} x1={i * 5 + 2.5} x2={i * 5 + 2.5} y1={mid} y2={l.who === 'Q' ? mid - amp : mid + amp} stroke={ink[l.who]} strokeW={3} opacity={t <= at ? 1 : 0.42} />
              })}
              <Line x1={at / (end || 1) * w} x2={at / (end || 1) * w} y1={0} y2={high} stroke="text" strokeW={2} />
            </>)
        }}</Draw>
      </Col>
      <Side w="fill" align="start" gap={screen.narrow ? 30 : 60} pad={screen.narrow ? [16, 22] : [44, 34]}>
        <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={0}>
          {set.map(l => (
            <Row key={l.id} w="fill" gap={screen.narrow ? 10 : 18} align="start" pad={[10, 10]} radius={6} bg={here?.id === l.id && at ? 'raised' : undefined} motion="smooth">
              <Text w={42} mono size={13} color="muted" leading={1.9} onPress={() => setAt(l.from)} label={`Go to ${clock(l.from)}`}>{clock(l.from)}</Text>
              <Col grow gap={2}>
                <Text size={14} weight={700} color={ink[l.who]} onPress={() => lines.put(l.id, { who: l.who === 'Q' ? 'A' : 'Q' })} label="Change the speaker">{names[l.who]}</Text>
                {edit === l.id ? <Entry focus lines={Math.max(2, Math.ceil(l.text.length / (screen.narrow ? 30 : 62)))} size={17} value={l.text} onChange={text => lines.put(l.id, { text })} label="What was said" placeholder="What was said" />
                  : <Text size={17} leading={1.5} weight={l.who === 'Q' ? 400 : 500} color={l.text ? 'text' : 'muted'} onPress={() => { setEdit(l.id); setOn(false) }}>{l.text || 'Nothing yet'}</Text>}
                {edit === l.id && <Row gap={6}><Button size="sm" onPress={() => setEdit(null)}>Done</Button><Button size="sm" kind="quiet" icon="trash" label="Remove line" onPress={() => { lines.remove(l.id); setEdit(null) }} /></Row>}
              </Col>
              <Icon name="bookmark" size={18} color={l.mark ? 'accent' : 'line'} label={l.mark ? 'Unmark' : 'Mark as a quote'} onPress={() => lines.put(l.id, { mark: !l.mark })} />
            </Row>))}
          <Row gap={8} pad={[10, 14]} wrap><Button icon="plus" onPress={() => add('Q')}>{names.Q} asks</Button><Button icon="plus" onPress={() => add('A')}>{names.A} says</Button></Row>
        </Col>
        <Col w={screen.narrow ? 'fill' : 340} gap={22}>
          <Row w="fill" gap={8}><Input grow label="Who asks" placeholder="Who asks" value={names.Q} onChange={Q => setNames({ ...names, Q })} /><Input grow label="Who answers" placeholder="Who answers" value={names.A} onChange={A => setNames({ ...names, A })} /></Row>
          {marks.map(l => <Col key={l.id} w="fill" gap={8} border={ink[l.who]} borders="l" borderW={3} pad={[0, 0, 0, 18]}><Text size={22} weight={500} leading={1.3} onPress={() => setAt(l.from)}>“{l.text}”</Text><Row w="fill" gap={8}><Text grow size={14} color="muted">{names[l.who]}, {clock(l.from)}</Text><Icon name="copy" size={16} color="muted" label="Copy quote" onPress={() => app.copy(`“${l.text}” (${names[l.who]}, ${clock(l.from)})`)} /></Row></Col>)}
          {!marks.length && <Text color="muted" size={16}>Mark a line and it is set here as a pull quote.</Text>}
        </Col>
      </Side>
    </Col>
  )
}
