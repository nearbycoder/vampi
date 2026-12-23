export const page = { title: 'Hiring Lanes', icon: 'users', about: 'Every candidate runs in a lane; drag them on', style: {
  dark: false, colors: { bg: '#ece5d6', surface: '#f7f2e8', raised: '#dfd6c3', line: '#c8bda6', text: '#1b1a17', muted: '#6b6557', accent: '#0b6b50', onAccent: '#f7f2e8', bad: '#b23a1e' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 4, card: 4 } } }
const STAGES = ['Applied', 'Call', 'Task', 'Interviews', 'Offer', 'Joins']
export const samples = { './people': [
  { name: 'Noémie Laurent', role: 'Pattern cutter', stage: 3, since: today(-4), note: 'Second talk with the studio' }, { name: 'Viktor Hansson', role: 'Pattern cutter', stage: 2, since: today(-11), note: 'Task sent, no answer yet' }, { name: 'Aaliyah Brooks', role: 'Pattern cutter', stage: 4, since: today(-2), note: 'Asked about a four-day week' },
  { name: 'Tomasz Zieliński', role: 'Shop manager', stage: 1, since: today(-3), note: 'Runs two shops in Kraków' }, { name: 'Freya Lindqvist', role: 'Shop manager', stage: 3, since: today(-9), note: 'References are good' }, { name: 'Omar Haddad', role: 'Shop manager', stage: 0, since: today(-1), note: '' }, { name: 'Grace Mbeki', role: 'Bookkeeper', stage: 5, since: today(-6), note: 'Starts on the first' }, { name: 'Luca Ferri', role: 'Bookkeeper', stage: 2, since: today(-5), note: 'Out: chose another firm', out: true } ] }
const daysIn = p => Math.max(0, Math.round((Date.parse(today()) - Date.parse(p.since)) / 864e5))

export default function HiringLanes() {
  const people = useRecords('./people'), small = screen.narrow
  const [role, setRole] = useSaved('role', 'All'), [held, setHeld] = useState(null), [sel, setSel] = useState(null), [adding, setAdding] = useState(false), [f, setF] = useState({ name: '', role: '' })
  const roles = [...new Set(people.map(p => p.role))], shown = people.filter(p => role === 'All' || p.role === role).sort((a, b) => !!a.out - !!b.out || b.stage - a.stage), one = people.get(sel)
  const W = screen.width - (small ? 32 : 112), x0 = small ? 14 : 270, rowH = small ? 78 : 64, u = (W - x0 - (small ? 14 : 80)) / 5, top = 46
  const X = s => x0 + s * u, ly = i => top + i * rowH + (small ? 52 : rowH / 2)
  const drag = e => {
    const i = Math.floor((e.y - top) / rowH), p = shown[i]
    if (e.phase === 'start') { if (p && !p.out && Math.abs(e.x - X(p.stage)) < 30) { setHeld({ id: p.id, x: e.x }); setSel(p.id) } }
    else if (held && e.phase === 'move') setHeld({ ...held, x: Math.max(X(0), Math.min(X(5), e.x)) })
    else if (held) { const stage = Math.round((held.x - x0) / u), was = people.get(held.id); if (was && stage !== was.stage) people.put(held.id, { stage, since: today() }); setHeld(null) }
  }
  const add = () => { if (!f.name.trim()) return; setSel(people.add({ name: f.name.trim(), role: f.role.trim() || roles[0] || 'Open role', stage: 0, since: today(), note: '' })); setF({ name: '', role: '' }); setAdding(false) }
  const live = shown.filter(p => !p.out)
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 20] : [56, 38]} gap={small ? 16 : 24}>
      <Row w="fill" gap={14} align="end" wrap={small}>
        <Text font="black" size={small ? 28 : 42} leading={1} track={-1} grow>{live.filter(p => p.stage < 5).length} in the running</Text>
        <Button kind="primary" icon="plus" onPress={() => setAdding(true)}>Candidate</Button>
      </Row>
      <Row w="fill" gap={small ? 14 : 22} wrap>{['All', ...roles].map(r => <Col key={r} onPress={() => setRole(r)} label={r} pad={[0, 4]} border={r === role ? 'text' : 'bg'} borders="b" borderW={2}><Text size={16} weight={r === role ? 600 : 400} color={r === role ? 'text' : 'muted'}>{r}</Text></Col>)}</Row>
      <Draw w={W} h={top + shown.length * rowH + 6} onDrag={drag} onPress={e => { const p = shown[Math.floor((e.y - top) / rowH)]; if (p) setSel(p.id) }} cursor="pointer" label="Candidates by stage">
        {STAGES.map((s, i) => <Fragment key={s}><Line x1={X(i)} x2={X(i)} y1={30} y2={top + shown.length * rowH} stroke="line" strokeW={1} /><Label x={X(i)} y={18} anchor={small && i === 0 ? 'start' : small && i === 5 ? 'end' : 'center'} size={small ? 11 : 14} color="muted">{small && s === 'Interviews' ? 'Talks' : s}</Label></Fragment>)}
        {shown.map((p, i) => {
          const y = ly(i), x = held?.id === p.id ? held.x : X(p.stage), n = daysIn(p), late = !p.out && p.stage < 5 && n > 7, ink = p.out ? 'muted' : late ? 'bad' : p.stage === 5 ? 'accent' : 'text'
          return (
            <Fragment key={p.id}>
              {sel === p.id && <Rect x={0} y={top + i * rowH + 2} w={W} h={rowH - 4} r={4} fill="surface" />}
              <Line x1={X(0)} x2={X(5)} y1={y} y2={y} stroke="line" strokeW={2} />
              <Line x1={X(0)} x2={x} y1={y} y2={y} stroke={ink} strokeW={small ? 8 : 12} opacity={p.out ? 0.35 : 1} motion={held ? undefined : 'smooth'} />
              <Circle cx={x} cy={y} r={small ? 13 : 17} fill={ink} motion={held ? undefined : 'smooth'} />
              <Label x={x} y={y} anchor="center" base="middle" size={small ? 12 : 14} weight={600} color="surface">{p.out ? '' : p.stage === 5 ? '' : `${n}`}</Label>
              <Label x={small ? 8 : 14} y={small ? top + i * rowH + 26 : y - 5} size={small ? 15 : 17} weight={600} color={p.out ? 'muted' : 'text'}>{p.name}</Label>
              <Label x={small ? W - 8 : 14} y={small ? top + i * rowH + 26 : y + 15} anchor={small ? 'end' : 'start'} size={13} color={p.out ? 'muted' : 'muted'}>{p.out ? 'Out' : p.role}</Label>
            </Fragment>
          )
        })}
      </Draw>
      {one ? (
        <Row key={one.id} w="fill" gap={10} wrap={small} border="text" borders="t" borderW={2} pad={[0, 14, 0, 0]}>
          <Text size={18} weight={600}>{one.name}</Text><Text size={15} color="muted" grow={small}>{one.out ? 'out' : `${STAGES[one.stage].toLowerCase()} for ${daysIn(one)} days`}</Text>
          <Input grow={!small} placeholder="Note" value={one.note} onChange={note => people.put(one.id, { note })} />
          <Button kind="outline" onPress={() => people.put(one.id, { out: !one.out, since: today() })}>{one.out ? 'Back in' : 'Out'}</Button>
          <Button kind="quiet" icon="trash" label="Delete" onPress={() => { people.remove(one.id); setSel(null) }} />
        </Row>
      ) : <Text color="muted">The number is days in this stage. After a week the lane turns red.</Text>}
      {adding && <Dialog title="New candidate" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={add}>Add to the start</Button>}><Field label="Name" value={f.name} onChange={name => setF({ ...f, name })} onEnter={add} /><Field label="Role" placeholder={roles[0]} value={f.role} onChange={r => setF({ ...f, role: r })} onEnter={add} /></Dialog>}
    </Col>
  )
}
