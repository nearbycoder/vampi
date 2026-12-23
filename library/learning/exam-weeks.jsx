export const page = { title: 'Exam weeks', icon: 'calendar', about: 'What to revise today so that every exam fits', style: {
  dark: false, colors: { bg: '#ffd91a', surface: '#ffe354', raised: '#f2c700', line: '#111111', text: '#111111', muted: '#5e5000', accent: '#111111', onAccent: '#ffd91a', bad: '#a8321f' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 0, card: 0 }, line: 2 } }

const X = (name, day, topics, done) => ({ name, date: today(day), topics, done })
export const samples = { './exams': [X('Chemistry', 9, 14, 5), X('History', 13, 10, 2), X('Mathematics', 20, 18, 9), X('French oral', 27, 6, 0)] }
const DAY = 864e5, WD = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const at = d => { const [y, m, n] = d.split('-').map(Number); return Date.UTC(y, m - 1, n) }
const say = d => { const x = new Date(at(d)); return `${x.getUTCDate()} ${MON[x.getUTCMonth()]}` }

export default function ExamWeeks() {
  const exams = useRecords('./exams', { sort: 'date' })
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [topics, setTopics] = useState(8)
  const [days, setDays] = useState(21)
  const [log, setLog] = useSaved('log', {})
  const t = at(today()), rows = exams.map(e => ({ ...e, left: Math.round((at(e.date) - t) / DAY) })), ahead = rows.filter(e => e.left >= 0)
  // Topics are dealt out evenly over the days that are left, the last day kept free.
  const plan = e => { const n = Math.max(0, e.topics - e.done), d = Math.max(1, e.left - 1); return Array.from({ length: d }, (_, i) => Math.floor((i + 1) * n / d) - Math.floor(i * n / d)) }
  const plans = ahead.map(e => ({ e, p: plan(e) }))
  // Today's share, less what has been learned today.
  const did = e => e.day === today() ? e.did : 0, todo = plans.map(({ e }) => ({ e, n: Math.max(0, Math.min(e.topics - e.done, Math.ceil((e.topics - e.done + did(e)) / Math.max(1, e.left - 1) - 0.5) - did(e))) })).filter(x => x.n > 0 && x.e.done < x.e.topics)
  const count = todo.reduce((s, x) => s + x.n, 0), span = Math.max(14, ...ahead.map(e => e.left + 1)), shown = screen.narrow ? Math.min(span, 28) : span
  const learn = e => { exams.put(e.id, { done: Math.min(e.topics, e.done + 1), day: today(), did: did(e) + 1 }); setLog({ ...log, [today()]: (log[today()] ?? 0) + 1 }) }
  const add = () => { if (name.trim()) { exams.add({ name: name.trim(), date: today(days), topics, done: 0 }); setName(''); setAdding(false) } }
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [16, 20] : [44, 34]} gap={screen.narrow ? 24 : 34}>
      <Row w="fill" align="start" gap={24} wrap={screen.narrow}>
        <Text font="title" size={screen.narrow ? 120 : 210} leading={0.8} track={-8}>{count}</Text>
        <Col grow minW={220} gap={10}>
          <Text size={screen.narrow ? 'lg' : 'xl'} weight={700}>{count === 1 ? 'topic to revise today' : 'topics to revise today'}</Text>
          {todo.map(({ e, n }) => <Row key={e.id} gap={12} minH={screen.narrow ? 40 : 32} onPress={() => learn(e)} label={`One topic of ${e.name} done`}>
            <Row gap={4}>{Array.from({ length: Math.min(n, 8) }, (_, i) => <Col key={i} w={18} h={18} border="text" borderW={2.5} />)}</Row>
            <Text size="lg">{e.name}, topic {e.done + 1}{n > 1 ? ` to ${Math.min(e.topics, e.done + n)}` : ''}</Text>
          </Row>)}
          <Text color="muted">{log[today()] ? `${log[today()]} done today. ` : ''}Tap a line each time one is finished.</Text>
        </Col>
        <Button kind="primary" icon="plus" onPress={() => setAdding(true)}>Exam</Button>
      </Row>
      <Col w="fill" gap={0}>
        <Draw w="fill" h={34}>{({ w }) => Array.from({ length: shown }, (_, i) => { const d = new Date(t + i * DAY), k = w / shown, sun = d.getUTCDay() === 1 || i === 0; return <Fragment key={i}><Label x={(i + 0.5) * k} y={30} anchor="center" size={11} weight={i === 0 ? 700 : 400}>{WD[d.getUTCDay()]}</Label>{sun && <Label x={Math.min((i + 0.5) * k - 5, w - 38)} y={12} size={12} weight={700}>{i === 0 ? 'Today' : `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`}</Label>}</Fragment> })}</Draw>
        {plans.map(({ e, p }) => {
          const most = Math.max(1, ...p)
          return (
            <Col key={e.id} w="fill" gap={8} pad={[0, 14]} border="text" borders="t" borderW={3}>
              <Row w="fill" gap={12} align="end">
                <Text font="title" size={screen.narrow ? 24 : 34} leading={1} lines={1} grow>{e.name}</Text>
                <Text weight={700}>{say(e.date)}</Text>
                <Text w={74} align="end">{e.left === 0 ? 'today' : e.left === 1 ? 'tomorrow' : `${e.left} days`}</Text>
                <Menu items={[{ label: 'One topic more', icon: 'plus', onPress: () => exams.put(e.id, { topics: e.topics + 1 }) }, { label: 'Take one topic back', icon: 'undo', onPress: () => exams.put(e.id, { done: Math.max(0, e.done - 1) }) }, { label: 'A day later', icon: 'arrow-right', onPress: () => exams.put(e.id, { date: new Date(at(e.date) + DAY).toISOString().slice(0, 10) }) }, { label: 'Remove', icon: 'trash', danger: true, onPress: () => exams.remove(e.id) }]} />
              </Row>
              <Draw w="fill" h={44} label={`${e.done} of ${e.topics} topics`}>{({ w }) => {
                const k = w / shown
                return <>
                  {p.slice(0, shown).map((n, i) => <Rect key={i} x={i * k + 1.5} y={44 - Math.max(3, n / most * 40)} w={k - 3} h={Math.max(3, n / most * 40)} fill="text" opacity={n ? 1 : 0.35} />)}
                  {e.left < shown && <Path d={`M${e.left * k + 2} 44V2L${Math.min(w, e.left * k + 2 + Math.min(26, k * 1.6))} 11L${e.left * k + 2} 20`} fill="#e3001b" stroke="#e3001b" strokeW={3} />}
                </>
              }}</Draw>
              <Text size="sm">{e.done} of {e.topics} topics done{e.done < e.topics ? `, about ${((e.topics - e.done) / Math.max(1, e.left - 1)).toFixed(1)} a day` : '. Read your notes once more the day before.'}</Text>
            </Col>
          )
        })}
        {!ahead.length && <Text size="xl" weight={700}>No exams ahead. Add the first one.</Text>}
      </Col>
      <Dialog open={adding} title="Add an exam" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={add}>Add</Button>}>
        <Field label="Subject" value={name} onChange={setName} placeholder="Biology" onEnter={add} focus />
        <Row w="fill"><Text grow>Topics to learn</Text><Stepper value={topics} min={1} max={60} onChange={setTopics} /></Row>
        <Row w="fill"><Text grow>Held on {say(today(days))}</Text><Stepper value={days} min={1} max={90} onChange={setDays} /></Row>
      </Dialog>
    </Col>
  )
}
