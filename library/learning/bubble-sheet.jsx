export const page = { title: 'Answer sheet', icon: 'clipboard', about: 'Sit a past paper, then mark it against the key', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#fff4f7', raised: '#fde3ea', line: '#f0a3b8', text: '#1c1c1f', muted: '#a34a65', accent: '#d81e56', onAccent: '#ffffff', good: '#137547', bad: '#d81e56' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 0, card: 0 }, sizes: { sm: 12, md: 13 } } }

const ABC = ['A', 'B', 'C', 'D', 'E']
export const samples = { './papers': [
  { id: 'now', title: 'Physics, paper 1, 2024', n: 40, minutes: 60, used: 1265, stage: 'write', answers: Object.fromEntries('BDACCABEDBADCEB'.split('').map((a, i) => [i, a])), key: {} },
  { id: 'old', title: 'Physics, paper 1, 2023', n: 40, minutes: 60, used: 3300, stage: 'done', answers: Object.fromEntries('BDACCABEDBADCEBAACDEBBDCAEDCABBDECADBCAE'.split('').map((a, i) => [i, a])), key: Object.fromEntries('BDACDABEDBACCEBAACDEBADCAEDCBBBDECADBCAB'.split('').map((a, i) => [i, a])) }] }
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function AnswerSheet() {
  const papers = useRecords('./papers')
  const [at, setAt] = useSaved('paper', 'now')
  const [on, setOn] = useState(false)
  const [cur, setCur] = useState(15)
  const [title, setTitle] = useState('')
  const [n, setN] = useState(30)
  const [adding, setAdding] = useState(false)
  const p = papers.get(at) ?? papers[0], stage = p?.stage ?? 'write', set = stage === 'key' ? p.key : p?.answers ?? {}, count = Object.keys(set).length
  useInterval(() => p && papers.put(p.id, { used: p.used + 1 }), on && stage === 'write' ? 1000 : null)
  const mark = (q, a) => {
    if (!p || stage === 'done') return
    const l = { ...set }
    if (l[q] === a) delete l[q]; else l[q] = a
    papers.put(p.id, stage === 'key' ? { key: l } : { answers: l }); setCur(Math.min(p.n - 1, q + (l[q] ? 1 : 0)))
  }
  for (const a of ABC) useKey(a.toLowerCase(), () => mark(cur, a))
  useKey('up', () => setCur(Math.max(0, cur - 1))); useKey('down', () => p && setCur(Math.min(p.n - 1, cur + 1)))
  const right = p ? Array.from({ length: p.n }, (_, i) => i).filter(i => p.key[i] && p.key[i] === p.answers[i]).length : 0, left = p ? p.minutes * 60 - p.used : 0
  const cols = screen.narrow ? 1 : Math.max(1, Math.ceil((p?.n ?? 1) / 10)), rowH = screen.narrow ? 46 : 44, d = screen.narrow ? 32 : 26
  const add = () => { if (title.trim()) { setAt(papers.add({ title: title.trim(), n, minutes: Math.round(n * 1.5), used: 0, stage: 'write', answers: {}, key: {} })); setTitle(''); setAdding(false); setCur(0); setOn(false) } }
  const Bubbles = ({ q }) => {
    const a = p.answers[q], k = p.key[q], done = stage === 'done'
    return <Row w="fill" h={rowH} gap={screen.narrow ? 12 : 6} bg={q === cur && !done ? 'raised' : undefined} pad={[8, 0]} onPress={() => setCur(q)} label={`Question ${q + 1}`}>
      <Text w={26} align="end" weight={700} color={done && k && a !== k ? 'bad' : 'text'}>{q + 1}</Text><Space w={2} />
      {ABC.map(x => { const mine = (stage === 'key' ? k : a) === x, key = done && k === x
        return <Stack key={x} w={d} h={d} radius={d / 2} align="center" justify="center" border={key ? 'good' : 'line'} borderW={key ? 2.5 : 1.2} bg={mine ? (done ? (key ? 'good' : 'text') : 'text') : undefined} onPress={() => mark(q, x)} label={`${q + 1} ${x}`} motion="smooth">
          <Text size={12} weight={mine ? 700 : 400} color={mine ? '#ffffff' : 'muted'}>{x}</Text></Stack> })}
    </Row>
  }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" gap={screen.narrow ? 14 : 40} pad={screen.narrow ? [16, 16] : [44, 26]} wrap={screen.narrow} align="start" border="accent" borders="b" borderW={3}>
        <Col grow minW={220} gap={8}>
          <Select w={screen.narrow ? 300 : 340} value={p?.id} placeholder="Choose a paper" options={papers.map(x => ({ value: x.id, label: x.title }))} onChange={id => { setAt(id); setOn(false); setCur(0) }} />
          <Text color="muted">{stage === 'write' ? 'Fill one circle for each question. The keys A to E work too.' : stage === 'key' ? 'Now copy the answer key from the mark scheme.' : 'Green rings are the right answers, black circles the wrong ones you gave.'}</Text>
        </Col>
        {p && <Col gap={0} minW={120}><Text size={44} weight={700} leading={1.1} color={left < 0 ? 'bad' : 'text'}>{stage === 'done' ? `${Math.round(right / p.n * 100)}%` : left < 0 ? `+${mmss(-left)}` : mmss(left)}</Text><Text color="muted">{stage === 'done' ? `${right} of ${p.n}, in ${mmss(p.used)}` : left < 0 ? 'over time' : 'left'}</Text></Col>}
        {p && <Col gap={0} minW={90}><Text size={44} weight={700} leading={1.1}>{stage === 'done' ? p.n - right : p.n - count}</Text><Text color="muted">{stage === 'done' ? 'to look at' : 'still open'}</Text></Col>}
        <Row gap={8} wrap>
          {p && stage === 'write' && <><Button icon={on ? 'pause' : 'play'} onPress={() => setOn(!on)}>{on ? 'Pause' : 'Start the clock'}</Button><Button kind="primary" onPress={() => { papers.put(p.id, { stage: 'key' }); setOn(false); setCur(0) }}>Hand in</Button></>}
          {p && stage === 'key' && <><Button onPress={() => papers.put(p.id, { stage: 'write' })}>Back</Button><Button kind="primary" off={!count} onPress={() => papers.put(p.id, { stage: 'done' })}>Mark it</Button></>}
          {p && stage === 'done' && <Button icon="refresh" onPress={() => { papers.put(p.id, { stage: 'write', answers: {}, used: 0 }); setCur(0) }}>Sit it again</Button>}
          <Menu items={[{ label: 'New paper', icon: 'plus', onPress: () => setAdding(true) }, p && { label: 'Change the key', icon: 'edit', onPress: () => papers.put(p.id, { stage: 'key' }) }, p && { label: 'Remove this paper', icon: 'trash', danger: true, onPress: () => papers.remove(p.id) }]} />
        </Row>
      </Row>
      {p ? <Row w="fill" align="start" gap={screen.narrow ? 0 : 20} pad={screen.narrow ? [8, 12] : [36, 22]}>
        {Array.from({ length: cols }, (_, c) => <Col key={c} grow gap={0} border="line" borders={screen.narrow ? '' : 'tb'} borderW={1}>
          {Array.from({ length: screen.narrow ? p.n : Math.min(10, p.n - c * 10) }, (_, i) => <Bubbles key={i} q={c * 10 + i} />)}
        </Col>)}
      </Row> : <Empty icon="clipboard" title="No paper yet" action={<Button onPress={() => setAdding(true)}>New paper</Button>} />}
      <Space />
      <Row w="fill" h={18} gap={10} pad={[screen.narrow ? 16 : 44, 0]}>{Array.from({ length: screen.narrow ? 12 : 36 }, (_, i) => <Col key={i} w={i % 3 ? 10 : 18} h={12} bg="text" />)}</Row>
      <Dialog open={adding} title="A new paper" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={add}>Lay it out</Button>}>
        <Field label="Which paper" value={title} onChange={setTitle} placeholder="Chemistry, paper 2, 2022" onEnter={add} focus />
        <Row w="fill"><Text grow>Questions, a minute and a half each</Text><Stepper value={n} min={5} max={40} step={5} onChange={setN} /></Row>
      </Dialog>
    </Col>
  )
}
