export const page = { title: 'Pill box', icon: 'pill', about: 'A week of compartments to press', style: {
  dark: false, colors: { bg: '#e4ebe8', surface: '#f7faf8', raised: '#d3dfdb', line: '#a9beb8', text: '#16302b', muted: '#4c6a63', accent: '#0f6b5c', onAccent: '#f4fffb', bad: '#a8321f' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 17, card: 22 } } }

const SLOTS = ['Morning', 'Noon', 'Evening', 'Night'], FROM = [5, 11, 16, 21]
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const INKS = ['#e8674c', '#f3c94b', '#ffffff', '#4f8fd0', '#c793b8', '#7fae6a']
const dayOf = d => new Date(d + 'T12:00:00Z').getUTCDay()
const taken = (n, s) => ({ id: `${today(-n)}-${s}`, on: true })
export const samples = {
  './pills': [
    { name: 'Vitamin D', shape: 'round', ink: '#f3c94b', slots: [0], note: 'With breakfast' }, { name: 'Lisinopril 10 mg', shape: 'capsule', ink: '#e8674c', slots: [0], note: 'One' },
    { name: 'Metformin 500 mg', shape: 'oval', ink: '#ffffff', slots: [0, 2], note: 'With food' }, { name: 'Magnesium', shape: 'capsule', ink: '#4f8fd0', slots: [3], note: 'Glass of water' }],
  './taken': [taken(1, 0), taken(1, 2), taken(1, 3), taken(2, 0), taken(2, 2), taken(2, 3), taken(3, 0), taken(3, 2)],
}

function Pill({ pill, size = 26 }) {
  const c = pill.ink, dark = '#16302b/35'
  return (
    <Draw w={size} h={size} view={[26, 26]} label={pill.name}>
      {pill.shape === 'round' && <><Circle cx={13} cy={13} r={10} fill={c} stroke={dark} strokeW={1} /><Line x1={6} y1={13} x2={20} y2={13} stroke={dark} strokeW={1} /></>}
      {pill.shape === 'oval' && <><Rect x={1} y={6.5} w={24} h={13} r={6.5} fill={c} stroke={dark} strokeW={1} /><Line x1={13} y1={9} x2={13} y2={17} stroke={dark} strokeW={1} /></>}
      {pill.shape === 'capsule' && <><Rect x={1} y={7} w={24} h={12} r={6} fill="#ffffff" stroke={dark} strokeW={1} /><Path d="M13 7H7a6 6 0 0 0 0 12h6Z" fill={c} stroke={dark} strokeW={1} /></>}
    </Draw>
  )
}

function Cell({ pills, open, now: here, letter, onPress, label }) {
  const none = !pills.length
  return (
    <Stack w="fill" h={screen.narrow ? 62 : 96} radius={14} bg={open || none ? '#8fb0a8/40' : '#ffffff'} border={here ? 'accent' : '#ffffff/70'} borderW={here ? 3 : 1.5} align="center" justify="center" clip
      onPress={none ? undefined : onPress} label={label} motion="smooth" shadow={open || none ? undefined : { y: 3, blur: 6, color: '#16302b33' }}>
      {!open && !none && <Col x={0} y={0} w={400} h={screen.narrow ? 16 : 22} bg="#cfe3de" />}
      <Text x={10} y={screen.narrow ? 0 : 3} size={11} weight={800} color="muted">{letter}</Text>
      {open ? <Icon name="check" size={22} color="accent" /> : (
        <Row w="hug" gap={3} pad={[14, 0, 0, 0]}>{pills.map(p => <Pill key={p.id} pill={p} size={screen.narrow ? 19 : 27} />)}</Row>
      )}
    </Stack>
  )
}

export default function PillBox() {
  const pills = useRecords('./pills'), done = useRecords('./taken')
  const [edit, setEdit] = useState(null)
  const hour = new Date(now()).getHours(), slot = Math.max(0, FROM.findLastIndex(h => hour >= h)), day = today()
  const back = (dayOf(day) + 6) % 7, week = Array.from({ length: 7 }, (_, i) => today(i - back))
  const inSlot = s => pills.filter(p => p.slots.includes(s)), isOpen = (d, s) => !!done.get(`${d}-${s}`)?.on
  const flip = (d, s) => done.put(`${d}-${s}`, { on: !isOpen(d, s) })
  const due = inSlot(slot), taking = due.length > 0 && !isOpen(day, slot)
  const save = () => { if (edit.name.trim() && edit.slots.length) { const { id, ...rest } = edit; if (id) pills.put(id, rest); else pills.add(rest); setEdit(null) } }
  const cell = (d, s) => <Cell key={d + s} pills={inSlot(s)} open={isOpen(d, s)} now={d === day && s === slot} letter={screen.narrow ? '' : SLOTS[s]} label={`${DAYS[dayOf(d)]} ${SLOTS[s]}`} onPress={() => flip(d, s)} />
  return (
    <Col w="fill" minH={screen.height} align="center" pad={screen.narrow ? [14, 22] : [40, 36]}>
      <Col w="fill" maxW={1120} gap={screen.narrow ? 20 : 28}>
        <Row w="fill" gap={16} wrap={screen.narrow} align="end">
          <Col grow gap={2} minW={220}>
            <Text size="sm" weight={700} color="muted">{DAYS[dayOf(day)]} {SLOTS[slot].toLowerCase()}</Text>
            <Text size={screen.narrow ? 28 : 38} weight={800} leading={1.1}>{!due.length ? 'Nothing in this compartment' : taking ? due.map(p => p.name).join(', ') : 'Taken. The lid is open'}</Text>
          </Col>
          {due.length > 0 && <Button size="lg" kind={taking ? 'primary' : 'plain'} icon={taking ? 'check' : 'undo'} onPress={() => flip(day, slot)}>{taking ? 'I took these' : 'Close the lid'}</Button>}
        </Row>
        <Col w="fill" pad={screen.narrow ? 8 : 16} gap={8} radius={26} bg={{ from: '#bcd6d0', to: '#a5c6bf', angle: 170 }} shadow={{ y: 10, blur: 24, color: '#16302b30' }}>
          {screen.narrow ? <>
            <Grid cols={[34, 'fill', 'fill', 'fill', 'fill']} gap={6}><Text> </Text>{SLOTS.map(s => <Text key={s} size={11} weight={700} align="center" w="fill">{s}</Text>)}</Grid>
            {week.map(d => <Grid key={d} cols={[34, 'fill', 'fill', 'fill', 'fill']} gap={6} align="center"><Text size={13} weight={800} color={d === day ? 'accent' : 'text'}>{DAYS[dayOf(d)].slice(0, 3)}</Text>{SLOTS.map((_, s) => cell(d, s))}</Grid>)}
          </> : <>
            <Grid cols={7} gap={10}>{week.map(d => <Text key={d} w="fill" align="center" weight={800} color={d === day ? 'accent' : 'text'}>{DAYS[dayOf(d)]}</Text>)}</Grid>
            {SLOTS.map((_, s) => <Grid key={s} cols={7} gap={10}>{week.map(d => cell(d, s))}</Grid>)}
          </>}
        </Col>
        <Row w="fill" gap={8} wrap>
          {pills.map(p => (
            <Row key={p.id} gap={10} pad={[14, 8]} radius={30} bg="surface" border="line" onPress={() => setEdit({ note: '', ...p })} label={`Change ${p.name}`} hover={{ border: 'accent' }}>
              <Pill pill={p} /><Col><Text weight={700} size="sm">{p.name}</Text><Text size={11} color="muted">{p.slots.map(s => SLOTS[s]).join(', ')}{p.note ? ` · ${p.note}` : ''}</Text></Col>
            </Row>
          ))}
          <Button kind="quiet" icon="plus" h={48} onPress={() => setEdit({ name: '', shape: 'round', ink: INKS[0], slots: [0], note: '' })}>Add a medicine</Button>
        </Row>
      </Col>
      {edit && (
        <Dialog title={edit.id ? 'Change medicine' : 'New medicine'} onClose={() => setEdit(null)} actions={<>
          {edit.id && <Button kind="danger" onPress={() => { pills.remove(edit.id); setEdit(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
          <Field label="Name and strength" value={edit.name} onChange={v => setEdit({ ...edit, name: v })} />
          <Field label="Note" value={edit.note} placeholder="With food" onChange={v => setEdit({ ...edit, note: v })} />
          <Choice wide value={edit.shape} options={['round', 'oval', 'capsule']} onChange={v => setEdit({ ...edit, shape: v })} />
          <Row gap={8}>{INKS.map(c => <Col key={c} w={36} h={36} radius={18} bg={c} border={edit.ink === c ? 'text' : 'line'} borderW={edit.ink === c ? 3 : 1} label={`Colour ${c}`} onPress={() => setEdit({ ...edit, ink: c })} />)}</Row>
          <Grid cols={2} gap={6}>{SLOTS.map((n, s) => <Button key={n} kind={edit.slots.includes(s) ? 'primary' : 'outline'} onPress={() => setEdit({ ...edit, slots: edit.slots.includes(s) ? edit.slots.filter(x => x !== s) : [...edit.slots, s].sort() })}>{n}</Button>)}</Grid>
        </Dialog>
      )}
    </Col>
  )
}
