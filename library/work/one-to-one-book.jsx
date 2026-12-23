export const page = { title: 'One-to-one Book', icon: 'note', about: 'A shared page for each person you meet every week', style: {
  dark: false, colors: { bg: '#3d5a6c', surface: '#fdfdfb', raised: '#eaf0f2', line: '#bcd2de', text: '#22303a', muted: '#5f7682', accent: '#c8452f', onAccent: '#ffffff', bad: '#9c1c1c' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { sm: 14, md: 16 }, radius: { control: 3, card: 3 } } }
export const samples = {
  './people': [{ id: 'p1', name: 'Adaeze', tone: '#e8b84a', next: today(1) }, { id: 'p2', name: 'Mikkel', tone: '#7fb0a4', next: today(2) }, { id: 'p3', name: 'Soraya', tone: '#e58f7b', next: today(6) }],
  './topics': [
    { who: 'p1', side: 'theirs', text: 'Would like to lead the spring project', since: today(-6) }, { who: 'p1', side: 'theirs', text: 'Too many meetings on Tuesdays', since: today(-6) }, { who: 'p1', side: 'theirs', text: 'Course on writing for the web', since: today(-20) },
    { who: 'p1', side: 'mine', text: 'Thank her for the talk in Lyon', since: today(-2) }, { who: 'p1', side: 'mine', text: 'Holiday in February: who covers', since: today(-6) }, { who: 'p1', side: 'mine', text: 'Salary letter is on its way', since: today(-13), done: today(-6) }, { who: 'p1', side: 'theirs', text: 'New chair', since: today(-13), done: today(-6) },
    { who: 'p2', side: 'theirs', text: 'Wants to work from Aarhus in summer', since: today(-5) }, { who: 'p2', side: 'mine', text: 'Handing over the on-call phone', since: today(-5) }, { who: 'p3', side: 'mine', text: 'First month: how is it', since: today(-1) } ],
}
const MON = 'January February March April May June July August September October November December'.split(' '), DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const nice = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`, dayOf = d => DAYS[new Date(Date.parse(d)).getUTCDay()], weeks = d => Math.floor((Date.parse(today()) - Date.parse(d)) / 6048e5)

export default function OneToOneBook() {
  const people = useRecords('./people'), topics = useRecords('./topics'), small = screen.narrow, R = small ? 44 : 40
  const [at, setAt] = useSaved('at', 'p1'), [draft, setDraft] = useState({ theirs: '', mine: '' }), [adding, setAdding] = useState(false), [name, setName] = useState('')
  const p = people.get(at) ?? people[0], own = p ? topics.where({ who: p.id }) : [], past = own.filter(t => t.done).sort((a, b) => a.done < b.done ? 1 : -1)
  const add = side => { const text = draft[side].trim(); if (text && !own.some(t => t.text === text && !t.done)) topics.add({ who: p.id, side, text, since: today() }); setDraft({ ...draft, [side]: '' }) }
  const meet = () => { const d = new Date(Math.max(Date.parse(p.next), Date.parse(today())) + 7 * 864e5); people.put(p.id, { next: d.toISOString().slice(0, 10) }) }
  const join = () => { if (name.trim()) setAt(people.add({ name: name.trim(), tone: ['#9db4d6', '#c3b27a', '#b98fa6'][people.length % 3], next: today(7) })); setName(''); setAdding(false) }
  const PageSide = (side, title) => {
    const open = own.filter(t => t.side === side && !t.done), old = past.filter(t => t.side === side).slice(0, 5)
    const lines = small ? open.length + old.length + 2 : Math.max(14, open.length + old.length + 3)
    return (
      <Stack grow={!small} w={small ? 'fill' : undefined} bg="surface" clip h={lines * R + 74}>
        <Draw x={0} y={0} w={small ? screen.width - 24 : 620} h={lines * R + 74}>
          {Array.from({ length: lines }, (_, i) => <Line key={i} x1={0} x2={620} y1={74 + i * R} y2={74 + i * R} stroke="line" strokeW={1} />)}
          <Line x1={46} x2={46} y1={0} y2={lines * R + 74} stroke="accent" strokeW={1} opacity={0.55} />
        </Draw>
        <Col w="fill" pad={[small ? 12 : 22, 0, 0, 0]} gap={0}>
          <Row h={74} align="end" pad={[0, 0, 10, 60]}><Text size={small ? 24 : 27} weight={600} leading={1}>{title}</Text></Row>
          {[...open, ...old].map(t => (
            <Row key={t.id} w="fill" h={R} gap={0} label={t.text} onPress={() => topics.put(t.id, { done: t.done ? undefined : today() })}>
              <Row w={46} justify="center"><Icon name={t.done ? 'check' : 'stop'} size={15} color={t.done ? 'accent' : 'muted'} /></Row>
              <Text grow size={17} lines={1} color={t.done ? 'muted' : 'text'} strike={!!t.done}>{'  ' + t.text}</Text>
              {!t.done && weeks(t.since) > 0 && <Text size={13} italic color="accent" minW={74}>{weeks(t.since) === 1 ? 'last week' : `${weeks(t.since)} weeks`}</Text>}
            </Row>
          ))}
          <Row w="fill" h={R} pad={[0, 0, 0, 56]}><Entry grow size={17} label={`Add for ${title}`} placeholder="Write on the next line" value={draft[side]} onChange={v => setDraft({ ...draft, [side]: v })} onEnter={() => add(side)} /></Row>
        </Col>
      </Stack>
    )
  }
  return (
    <Col w="fill" minH={screen.height} align="center" justify={small ? 'start' : 'center'} pad={small ? [12, 16] : [40, 30]}>
      <Row w="fill" maxW={1140} pad={[small ? 4 : 30, 0]} gap={4} align="end">
        {people.map(q => <Row key={q.id} h={q.id === p?.id ? 48 : 40} pad={[small ? 13 : 24, 0]} bg={q.tone} radius={[8, 8, 0, 0]} motion="spring" onPress={() => setAt(q.id)} label={q.name}><Text weight={600} size={16} color="#22303a">{q.name}</Text></Row>)}
        <Row h={40} w={44} justify="center" bg="#5b7b8e" radius={[8, 8, 0, 0]} onPress={() => setAdding(true)} label="Add a person"><Icon name="plus" size={17} color="#fff" /></Row>
      </Row>
      {p ? (
        <Col w="fill" maxW={1140} bg="surface" radius={4} clip shadow={{ y: 14, blur: 40, color: '#0b1a2466' }}>
          <Row w="fill" minH={small ? 84 : 92} pad={[small ? 16 : 34, 14]} gap={12} bg={p.tone + '33'} wrap={small}>
            <Text size={small ? 19 : 26} grow minW={150} leading={1.2} weight={400}>{p.next === today() ? 'Today' : p.next < today() ? `Was due on ${nice(p.next)}` : `${dayOf(p.next)}, ${nice(p.next)}`}</Text>
            <Button kind="outline" onPress={meet}>{small ? 'We met' : 'We met, see you next week'}</Button>
            <Menu items={[{ label: 'A day later', icon: 'arrow-right', onPress: () => people.put(p.id, { next: new Date(Date.parse(p.next) + 864e5).toISOString().slice(0, 10) }) }, { label: 'A day earlier', icon: 'arrow-left', onPress: () => people.put(p.id, { next: new Date(Date.parse(p.next) - 864e5).toISOString().slice(0, 10) }) }, { label: `Close ${p.name}'s pages`, icon: 'trash', danger: true, onPress: () => { own.forEach(t => topics.remove(t.id)); people.remove(p.id) } }]} />
          </Row>
          {small ? <>{PageSide('theirs', p.name)}{PageSide('mine', 'Me')}</> : <Row w="fill" gap={0} align="stretch">{PageSide('theirs', p.name)}<Col w={26} h="fill" bg={{ from: '#d5dcdf', via: '#fdfdfb', to: '#dfe5e7', angle: 90 }} />{PageSide('mine', 'Me')}</Row>}
        </Col>
      ) : <Col w="fill" maxW={1140} bg="surface"><Empty icon="users" title="Add someone to begin the book" /></Col>}
      {adding && <Dialog title="Who do you meet?" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={join}>Add a tab</Button>}><Input focus placeholder="First name" value={name} onChange={setName} onEnter={join} /></Dialog>}
    </Col>
  )
}
