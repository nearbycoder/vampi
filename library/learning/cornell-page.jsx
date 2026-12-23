export const page = { title: 'Lecture notes', icon: 'note', about: 'Notes on the right, questions on the left, then cover and recall', style: {
  dark: false, colors: { bg: '#6f7d57', surface: '#fff8c9', raised: '#f3e9a8', line: '#a9bfd6', text: '#26251c', muted: '#7b7650', accent: '#c4362f', onAccent: '#fff8c9', good: '#2d6b3f' },
  fonts: { body: 'serif', title: 'type' }, radius: { control: 3, card: 3 }, sizes: { md: 16 } } }

const Q = (cue, note, got) => ({ cue, note, got: got ?? 0 })
export const samples = { './sheets': [
  { title: 'Photosynthesis', course: 'Biology, lecture 6', sum: 'Light splits water and charges carriers; the Calvin cycle spends that charge to turn carbon dioxide into sugar.', rows: [
    Q('Where does it happen?', 'In the chloroplasts. Light reactions in the thylakoid membranes, Calvin cycle in the stroma.', 1), Q('What goes in, what comes out?', '6 CO2 + 6 H2O and light give C6H12O6 + 6 O2.', 2), Q('Where does the oxygen come from?', 'From the water that is split, not from the carbon dioxide.', 0), Q('What do the light reactions make?', 'ATP and NADPH, with oxygen as the waste.', 1), Q('What does rubisco do?', 'It fixes CO2 onto RuBP, the first step of the Calvin cycle.', 0)] },
  { title: 'Supply and demand', course: 'Economics, lecture 2', sum: 'Price moves until the amount offered equals the amount wanted.', rows: [Q('What is equilibrium?', 'The price at which quantity supplied equals quantity demanded.', 1), Q('Shift or movement?', 'A change in the price of the good moves along the curve. Anything else shifts it.', 0)] }] }

export default function LectureNotes() {
  const sheets = useRecords('./sheets')
  const [at, setAt] = useSaved('sheet', null)
  const [test, setTest] = useState(false)
  const [open, setOpen] = useState({})
  const [edit, setEdit] = useState(null)
  const s = sheets.get(at) ?? sheets[0], rows = s?.rows ?? [], w = Math.min(980, screen.width - (screen.narrow ? 0 : 80)), left = screen.narrow ? 118 : 290
  const put = (i, x) => sheets.put(s.id, { rows: rows.map((r, k) => k === i ? { ...r, ...x } : r) })
  const mark = (i, ok) => { put(i, { got: ok ? Math.min(3, (rows[i].got ?? 0) + 1) : 0 }); setOpen({ ...open, [i]: ok ? 'yes' : 'no' }) }
  const start = () => { setTest(!test); setOpen({}); setEdit(null) }
  const seen = Object.keys(open).filter(k => open[k] !== 'look').length, hits = Object.values(open).filter(v => v === 'yes').length
  const fresh = () => { setAt(sheets.add({ title: 'New lecture', course: '', sum: '', rows: [Q('', '')] })); setTest(false); setEdit(0) }
  const size = screen.narrow ? 15 : 18
  return (
    <Col w="fill" minH={screen.height} align="center" gap={18} pad={screen.narrow ? [12, 0, 0, 0] : [24, 0, 40, 0]}>
      <Row w={w} gap={6} wrap pad={screen.narrow ? [12, 0] : 0}>
        <Row w={36} h={36} radius={3} bg="#5c6947" justify="center" label="New sheet" onPress={fresh}><Icon name="plus" size={16} color="#f4f0d0" /></Row>
        {sheets.map(x => <Row key={x.id} w="hug" h={36} pad={[14, 0]} radius={3} bg={x.id === s?.id ? 'surface' : '#5c6947'} onPress={() => { setAt(x.id); setTest(false); setEdit(null) }}><Text size={14} font="type" lines={1} color={x.id === s?.id ? 'text' : '#f4f0d0'}>{x.title}</Text></Row>)}
      </Row>
      {s ? <Col w={w} bg="surface" gap={0} shadow={{ y: 16, blur: 40, color: '#1d221455' }} radius={screen.narrow ? 0 : 3} minH={screen.height - 110}>
        <Col w="fill" h={screen.narrow ? 14 : 26} bg="#8f2620" />
        <Row w="fill" gap={12} pad={screen.narrow ? [14, 16] : [28, 20]} wrap={screen.narrow} border="accent" borders="b" borderW={2}>
          <Col grow minW={200} gap={2}>
            <Entry w="fill" value={s.title} onChange={title => sheets.put(s.id, { title })} font="type" weight={700} size={screen.narrow ? 22 : 34} label="Title" />
            <Entry w="fill" value={s.course} onChange={course => sheets.put(s.id, { course })} color="muted" placeholder="Course and date" label="Course" />
          </Col>
          <Button kind={test ? 'primary' : 'plain'} icon={test ? 'eye' : 'eye-off'} onPress={start}>{test ? `${hits} of ${seen} recalled` : 'Cover the notes'}</Button>
          {!test && <Button kind="quiet" icon="trash" label="Throw this sheet away" onPress={() => { sheets.remove(s.id); setEdit(null) }} />}
        </Row>
        {rows.map((r, i) => {
          const look = !test || open[i], on = edit === i && !test
          return <Row key={i} w="fill" align="stretch" gap={0} border="line" borders="b" minH={screen.narrow ? 84 : 78}>
            <Col w={left} gap={6} pad={screen.narrow ? [12, 12] : [28, 16]} border="accent" borders="r" borderW={1.5} onPress={on || test ? undefined : () => setEdit(i)}>
              {on ? <Entry w="fill" lines={3} value={r.cue} onChange={cue => put(i, { cue })} size={size} placeholder="A question" label="Question" /> : <Text italic size={size} leading={1.35} color={r.cue ? 'accent' : 'muted'}>{r.cue || 'A question'}</Text>}
              <Row gap={4}>{[0, 1, 2].map(k => <Col key={k} w={14} h={4} bg={k < (r.got ?? 0) ? 'good' : 'raised'} />)}</Row>
            </Col>
            <Col grow gap={10} pad={screen.narrow ? [12, 12] : [28, 16]} justify="center" onPress={on ? undefined : test ? () => !open[i] && setOpen({ ...open, [i]: 'look' }) : () => setEdit(i)}>
              {on ? <Entry w="fill" lines={3} value={r.note} onChange={note => put(i, { note })} size={size} placeholder="What was said" label="Note" /> : look ? <Text size={size} leading={1.45} color={r.note ? 'text' : 'muted'}>{r.note || 'What was said'}</Text>
                : <Row w="fill" h={46} radius={2} bg="raised" justify="center"><Text size={14} color="muted">Say it, then lift the cover</Text></Row>}
              {test && open[i] === 'look' && <Row gap={8} enter="fade"><Button size="sm" onPress={() => mark(i, true)}>I had it</Button><Button size="sm" onPress={() => mark(i, false)}>Not yet</Button></Row>}
              {on && <Row gap={8}><Button size="sm" kind="primary" onPress={() => setEdit(null)}>Done</Button><Button size="sm" kind="quiet" icon="trash" onPress={() => { sheets.put(s.id, { rows: rows.filter((_, k) => k !== i) }); setEdit(null) }}>Remove</Button></Row>}
            </Col>
          </Row>
        })}
        {!test && <Row w="fill" gap={0}><Space w={left} /><Row pad={screen.narrow ? [12, 8] : [18, 8]}><Button kind="quiet" icon="plus" onPress={() => { sheets.put(s.id, { rows: [...rows, Q('', '')] }); setEdit(rows.length) }}>Another line</Button></Row></Row>}
        <Space />
        <Col w="fill" gap={6} pad={screen.narrow ? [14, 16] : [28, 20]} border="accent" borders="t" borderW={2}>
          <Text font="type" size={14} color="muted">In two sentences</Text>
          <Entry w="fill" lines={2} value={s.sum} onChange={sum => sheets.put(s.id, { sum })} size={size} placeholder="Say the whole lecture in your own words" label="Summary" />
        </Col>
      </Col> : <Col pad={60} gap={14} align="center"><Text size="xl" color="surface">No sheets in this pad</Text><Button onPress={fresh}>Start one</Button></Col>}
    </Col>
  )
}
