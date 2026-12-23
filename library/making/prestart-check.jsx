export const page = { title: 'Before you start', icon: 'shield', about: 'The daily look over every machine, on one big sign', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#e6f3ec', line: '#b7d6c5', text: '#0b2b1c', muted: '#4a6b5a', accent: '#00794a', onAccent: '#ffffff', good: '#00794a', bad: '#c21f1f' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 6, card: 0 } } }
const ASK = {
  Saw: ['Guard and riving knife in place', 'Blade sharp, and tight on its arbor', 'Stop button works', 'Push stick within reach', 'Extraction on, floor clear'],
  Drill: ['Chuck key taken out', 'Work clamped to the table', 'Guard down, belt cover shut', 'Stop button works', 'No gloves, sleeves or loose hair'],
  Grinder: ['Wheel whole, with no cracks', 'Rest within 3 mm of the wheel', 'Eye shield clear and in place', 'Nothing that burns lying near'],
  Truck: ['Brakes and horn', 'Forks, chains and mast unhurt', 'Tyres, and no oil on the floor', 'Belt works, lights work', 'Charge or gas for the shift'],
  Ladder: ['Stiles straight, no rung loose', 'Feet and stays whole', 'Clean and dry', 'Inspected within the year'],
}
const M = (id, name, kind) => ({ id, name, kind }), LAST = 14
export const samples = { './machines': [M('m1', 'Table saw', 'Saw'), M('m2', 'Pillar drill', 'Drill'), M('m3', 'Bench grinder', 'Grinder'), M('m4', 'Forklift 2', 'Truck'), M('m5', 'Tall steps', 'Ladder')] }
// The last two weeks: who was looked over on which day. A fault has words, a good day has none.
const PAST = () => Object.fromEntries(['m1', 'm2', 'm3', 'm4', 'm5'].flatMap((m, i) => Array.from({ length: LAST - 1 }, (_, k) => k + 1).filter(k => ![0, 6].includes(new Date(today(-k)).getUTCDay()) && (k * 7 + i * 5) % 11 > 1)
  .map(k => [`${m} ${today(-k)}`, { done: [0, 1, 2, 3, 4], fault: m === 'm3' && k < 3 ? 'Rest is 6 mm off, wheel needs dressing' : m === 'm4' && k === 8 ? 'Horn silent' : '' }])))

export default function PrestartCheck() {
  const n = screen.narrow, machines = useRecords('./machines'), [marks, setMarks] = useSaved('marks', PAST()), [on, setOn] = useSaved('on', 'm1'), [draft, setDraft] = useState(null), [bad, setBad] = useState(null)
  const it = machines.get(on) ?? machines[0], ask = ASK[it?.kind] ?? ASK.Saw, key = (m, d = today()) => `${m.id} ${d}`, mark = it ? marks[key(it)] : undefined
  const before = m => Array.from({ length: 30 }, (_, k) => marks[key(m, today(-k))]).find(Boolean)?.fault ?? ''
  // A fault stays until somebody says that it is mended, even overnight.
  const state = m => { const q = marks[key(m)], a = ASK[m.kind] ?? ASK.Saw; return before(m) ? 'bad' : q && a.every((_, i) => q.done.includes(i)) ? 'good' : 'open' }
  const now_ = it ? state(it) : 'open', fault = it ? before(it) : '', done = mark?.done ?? [], ground = { good: '#00794a', bad: '#c21f1f', open: '#f2b705' }[now_], ink = now_ === 'open' ? '#0b2b1c' : '#ffffff'
  const write = v => setMarks({ ...marks, [key(it)]: { done, fault: '', ...v } }), flip = i => write({ done: done.includes(i) ? done.filter(x => x !== i) : [...done, i], fault })
  const days = Array.from({ length: n ? 7 : LAST }, (_, k) => today(k - (n ? 6 : LAST - 1))), W = n ? screen.width : Math.round(screen.width * .46)

  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" grow={!n} wrap={n} align="stretch" gap={0}>
        <Col w={W} minH={n ? 300 : 470} bg={ground} justify="between" gap={18} pad={n ? [18, 20] : [48, 40]} motion="smooth">
          <Text size={n ? 20 : 24} weight={700} color={ink}>{it ? it.name : 'No machines yet'}</Text>
          <Draw w={n ? 120 : 190} h={n ? 120 : 190} label={now_ === 'good' ? 'Ready' : now_ === 'bad' ? 'Do not use' : 'Not looked over yet'} view={[100, 100]}>
            {now_ === 'open' ? <><Path d="M50 6L97 90H3Z" fill={ink} /><Path d="M50 34V62M50 75V76" stroke={ground} strokeW={10} /></>
              : <><Circle cx={50} cy={50} r={48} fill={ink} /><Path d={now_ === 'good' ? 'M26 52L43 69L75 33' : 'M24 50H76'} stroke={ground} strokeW={13} cap={now_ === 'good' ? 'round' : 'butt'} /></>}
          </Draw>
          <Col gap={10}><Text font="black" size={n ? 46 : 76} leading={.95} color={ink}>{!it ? 'Add one' : now_ === 'good' ? 'Ready to use' : now_ === 'bad' ? 'Do not use' : 'Look first'}</Text>
            <Text size={18} leading={1.4} color={ink}>{!it ? 'Every machine gets its own short list.' : now_ === 'good' ? 'Looked over today. Glasses on, sleeves up.' : now_ === 'bad' ? fault : `${ask.filter((_, i) => !done.includes(i)).length} things to see to before it runs today.`}</Text></Col>
        </Col>
        <Col grow minW={n ? W : 300} justify="center" gap={0} pad={n ? [16, 14] : [48, 32]}>
          {it && ask.map((a, i) => <Row key={a} w="fill" minH={n ? 58 : 66} gap={16} border="line" borders="b" onPress={() => flip(i)} label={`${a}: ${done.includes(i) ? 'seen' : 'not yet'}`}>
            <Stack w={36} h={36} align="center" justify="center" bg={done.includes(i) ? 'accent' : undefined} border="accent" borderW={3} radius={6}>{done.includes(i) && <Icon name="check" size={22} color="#ffffff" stroke={3.5} />}</Stack>
            <Text grow size={n ? 18 : 21} weight={600} leading={1.3}>{a}</Text></Row>)}
          <Row w="fill" wrap gap={10} pad={[20, 0, 14, 0]}>
            {it && (now_ === 'bad' ? <Button kind="primary" size="lg" onPress={() => write({ done: [] })}>It is mended</Button> : <Button kind="outline" size="lg" icon="alert" onPress={() => setBad('')}>Something is wrong</Button>)}
            <Button size="lg" kind={it ? 'plain' : 'primary'} icon="plus" onPress={() => setDraft({ name: '', kind: 'Saw' })}>Machine</Button>
            {it && <Button size="lg" kind="plain" icon="trash" label={`Remove ${it.name}`} onPress={() => { machines.remove(it.id); setBad(null) }} />}
          </Row>
          <Text size={14} color="muted" leading={1.45}>A reminder, not a rule book: the maker’s manual and your own safety rules come first.</Text>
        </Col>
      </Row>
      <Col w="fill" gap={0} bg="raised" pad={n ? [16, 14] : [48, 18]}>
        <Row w="fill" h={26} gap={n ? 4 : 6}><Space />{days.map(d => <Text key={d} w={n ? 26 : 40} size={13} align="center" weight={d === today() ? 700 : 400} color={d === today() ? 'text' : 'muted'}>{Number(d.slice(8))}</Text>)}</Row>
        {machines.map(m => <Row key={m.id} w="fill" h={n ? 44 : 38} gap={n ? 4 : 6} onPress={() => setOn(m.id)} label={m.name}>
          <Text grow size={17} weight={m === it ? 700 : 400} underline={m === it} lines={1}>{m.name}</Text>
          {days.map(d => { const q = marks[key(m, d)], s = d === today() ? state(m) : !q ? 'none' : q.fault ? 'bad' : 'good'; return <Stack key={d} w={n ? 26 : 40} h={26} align="center" justify="center" bg={s === 'good' ? 'good' : s === 'bad' ? 'bad' : s === 'open' ? '#f2b705' : 'bg'}>{s === 'bad' && <Col w={14} h={4} bg="#ffffff" />}</Stack> })}
        </Row>)}
      </Col>
      {it && bad !== null && <Dialog title={`${it.name}: what is wrong?`} onClose={() => setBad(null)} actions={<Button kind="danger" off={!bad.trim()} onPress={() => { write({ fault: bad.trim() }); setBad(null) }}>Take it out of use</Button>}><Field label="The fault" focus value={bad} onChange={setBad} /><Text color="muted" leading={1.45}>Unplug it or take the key, and hang a tag on it as well.</Text></Dialog>}
      {draft && <Dialog title="A new machine" onClose={() => setDraft(null)} actions={<Button kind="primary" off={!draft.name.trim()} onPress={() => { setOn(machines.add({ name: draft.name.trim(), kind: draft.kind })); setDraft(null) }}>Add it</Button>}><Field label="Name" focus value={draft.name} onChange={name => setDraft({ ...draft, name })} /><Choice value={draft.kind} options={Object.keys(ASK)} onChange={kind => setDraft({ ...draft, kind })} /></Dialog>}
    </Col>
  )
}
