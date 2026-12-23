export const page = { title: 'Stand-up Doors', icon: 'users', about: 'One door opens for each person, and time runs down it', style: {
  dark: true, colors: { bg: '#2a1020', surface: '#3a182d', raised: '#4b2139', line: '#64334f', text: '#ffeede', muted: '#d3a7ae', accent: '#ff8a5c', onAccent: '#2a1020', bad: '#ff9f90' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 20, card: 0 }, control: { h: 38, touch: 44, pad: 18 } } }
export const samples = { './people': [
  { name: 'Bruno', was: 'Finished the import', next: 'Error messages for it', stuck: '', order: 1 }, { name: 'Yasmin', was: 'Two calls with the clinic', next: 'Write up what they need', stuck: 'No access to their test account', order: 2 },
  { name: 'Kofi', was: 'Reviewed four changes', next: 'Speed of the first screen', stuck: '', order: 3 }, { name: 'Elin', was: 'Ill', next: 'Icons for the menu', stuck: '', order: 4 }, { name: 'Ravi', was: 'Moved the database', next: 'Watch it for a day', stuck: 'Old server is still paid for', order: 5 },
] }
const TONES = ['#b8344f', '#cf4d4a', '#e06a48', '#d98a3d', '#a83a63', '#8c3266'], ms = n => `${n < 0 ? '+' : ''}${Math.floor(Math.abs(n) / 60)}:${String(Math.abs(n) % 60).padStart(2, '0')}`

export default function StandUpDoors() {
  const people = useRecords('./people').by('order'), small = screen.narrow
  const [each, setEach] = useSaved('each', 90), [at, setAt] = useState(0), [on, setOn] = useState(false), [used, setUsed] = useState({}), [adding, setAdding] = useState(false), [name, setName] = useState('')
  const i = Math.min(at, people.length - 1), one = people[i], stuck = people.filter(p => p.stuck)
  useInterval(() => one && setUsed(u => ({ ...u, [one.id]: (u[one.id] ?? 0) + 1 })), on ? 1000 : null)
  const next = () => { if (i < people.length - 1) setAt(i + 1); else setOn(false) }
  useKey('right', next); useKey('left', () => setAt(Math.max(0, i - 1))); useKey('space', () => setOn(!on))
  const add = () => { if (name.trim() && !people.some(p => p.name === name.trim())) people.add({ name: name.trim(), was: '', next: '', stuck: '', order: (people.at(-1)?.order ?? 0) + 1 }); setName(''); setAdding(false) }
  const spent = Object.values(used).reduce((a, b) => a + b, 0), H = small ? undefined : screen.height - 76
  const Words = ({ p }) => (
    <Col w="fill" gap={small ? 12 : 22}>
      {[['was', 'Since yesterday', 'What was done'], ['next', 'Today', 'What comes now'], ['stuck', 'In the way', 'Nothing']].map(([k, l, hint]) => (
        <Col key={k} gap={2} w="fill"><Text size={14} weight={600} color="#ffeede" opacity={0.8}>{l}</Text><Entry w="fill" lines={small ? 1 : 2} size={small ? 18 : 23} weight={700} color="#ffffff" placeholder={hint} label={l} value={p[k]} onChange={v => people.put(p.id, { [k]: v })} /></Col>
      ))}
    </Col>
  )
  const Door = ({ p, n }) => {
    const open = n === i, u = used[p.id] ?? 0, tone = TONES[n % 6], full = Math.min(1, u / each)
    if (small) return (
      <Col w="fill" bg={tone} pad={[20, open ? 18 : 14]} gap={14} onPress={open ? undefined : () => setAt(n)} label={p.name}>
        <Row w="fill"><Text size={open ? 34 : 22} weight={800} color="#fff" grow leading={1.1}>{p.name}</Text>{p.stuck && !open && <Dot tone="#fff" size={9} />}<Space w={12} /><Text size={open ? 30 : 17} weight={700} color="#fff">{ms(open ? each - u : u)}</Text></Row>
        {open && <><Col w="fill" h={5} radius={3} bg="#00000040"><Col w={`${Math.round(full * 100)}%`} h={5} radius={3} bg="#ffffff" /></Col><Words p={p} /></>}
      </Col>
    )
    return (
      <Stack grow={open ? 6 : 1} h={H} bg={tone} clip motion="spring" onPress={open ? undefined : () => setAt(n)} label={p.name}>
        <Col x={0} y={0} w="100%" h={Math.round(full * H)} bg="#00000033" motion="smooth" />
        <Col w="fill" h={H} pad={open ? [40, 34] : [16, 34]} justify="between" align={open ? 'start' : 'center'}>
          {open ? <>
            <Row w="fill" align="start"><Text size={64} weight={800} color="#fff" leading={1} grow lines={1}>{p.name}</Text><Text size={64} weight={300} color={u > each ? '#ffe27a' : '#fff'} leading={1}>{ms(each - u)}</Text></Row>
            <Words p={p} />
          </> : <>
            <Text size={19} weight={800} color="#fff" lines={1}>{p.name}</Text>
            <Col align="center" gap={12} w="hug">{p.stuck && <Icon name="alert" color="#fff" size={20} />}<Text size={17} weight={600} color="#fff" opacity={u ? 1 : 0.6}>{u ? ms(u) : 'waits'}</Text></Col>
          </>}
        </Col>
      </Stack>
    )
  }
  return (
    <Col w="fill" minH={screen.height}>
      <Row w="fill" minH={76} pad={small ? [16, 12] : [28, 0]} gap={10} wrap={small}>
        <Button kind="primary" icon={on ? 'pause' : 'play'} off={!one} onPress={() => setOn(!on)}>{on ? 'Pause' : 'Start'}</Button>
        <Button kind="plain" iconEnd="arrow-right" off={!one} onPress={next}>{i < people.length - 1 ? `On to ${people[i + 1]?.name}` : 'Finish'}</Button>
        {!small && <Text color="muted" size={15}>{ms(spent)} so far, {ms(each * people.length)} planned{stuck.length ? `. In the way of ${stuck.map(p => p.name).join(' and ')}` : ''}</Text>}
        <Space />
        <Menu items={[{ label: 'Add a person', icon: 'plus', onPress: () => setAdding(true) }, { label: `${each === 60 ? 'Two minutes' : each === 90 ? 'One minute' : 'A minute and a half'} each`, icon: 'timer', onPress: () => setEach(each === 60 ? 120 : each === 90 ? 60 : 90) }, { label: 'Begin again tomorrow', icon: 'refresh', onPress: () => { setUsed({}); setAt(0); setOn(false); people.forEach(p => people.put(p.id, { was: p.next, next: '' })) } }, one && { label: `Remove ${one.name}`, icon: 'trash', danger: true, onPress: () => people.remove(one.id) }]} />
      </Row>
      {small ? <Col w="fill" gap={0}>{people.map((p, n) => <Fragment key={p.id}>{Door({ p, n })}</Fragment>)}</Col> : <Row w="fill" h={H} gap={0}>{people.map((p, n) => <Fragment key={p.id}>{Door({ p, n })}</Fragment>)}</Row>}
      {!people.length && <Empty icon="users" title="Nobody is here yet" action={<Button onPress={() => setAdding(true)}>Add a person</Button>} />}
      {adding && <Dialog title="Who joins?" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={add}>Add</Button>}><Input focus placeholder="Name" value={name} onChange={setName} onEnter={add} /></Dialog>}
    </Col>
  )
}
