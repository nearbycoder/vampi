export const page = { title: 'Fit the Gap', icon: 'timer', about: 'Say how long and how awake; get what fits' }
export const samples = { './tasks': [['Check the proofs of chapter two', 60, 3], ['Answer Mrs Okafor', 10, 2], ['Sort the desk drawer', 25, 1], ['Book the train to Basel', 15, 1], ['Outline for the lecture', 90, 3], ['Send three invoices', 20, 2], ['Read the long report', 50, 2], ['Cancel the old phone', 10, 1], ['Rename the scans', 30, 1], ['Rewrite the opening', 40, 3], ['Pay the parking fine', 5, 1]].map(([name, mins, wake]) => ({ name, mins, wake })) }
const WAKE = ['', 'Tired', 'Steady', 'Sharp']

// The best filling: as many minutes as fit, and sharp work first when you are sharp.
const fill = (list, room, wake) => {
  let best = [{ v: 0, used: 0, ids: [] }]
  for (const t of list) if (t.wake <= wake && t.mins <= room) { const more = best.filter(b => b.used + t.mins <= room).map(b => ({ v: b.v + t.mins * (1 + (t.wake === wake ? 0.3 : 0)), used: b.used + t.mins, ids: [...b.ids, t.id] })), by = {}; [...best, ...more].forEach(b => { if (!by[b.used] || by[b.used].v < b.v) by[b.used] = b }); best = Object.values(by) }
  return best.reduce((a, b) => b.v > a.v ? b : a).ids
}

export default function FitTheGap() {
  const tasks = useRecords('./tasks'), small = screen.narrow, { radius } = useStyle()
  const [room, setRoom] = useSaved('room', 45), [wake, setWake] = useSaved('wake', 2), [skip, setSkip] = useState([]), [name, setName] = useState(''), [mins, setMins] = useState(15), [need, setNeed] = useState(2), [run, setRun] = useState(null)
  const t = useNow(run ? 1000 : 60000), ids = fill(tasks.filter(k => !skip.includes(k.id)), room, wake), chosen = ids.map(id => tasks.get(id)).filter(Boolean).sort((a, b) => b.wake - a.wake || b.mins - a.mins), used = chosen.reduce((n, k) => n + k.mins, 0), rest = tasks.filter(k => !ids.includes(k.id)).sort((a, b) => a.mins - b.mins)
  const W = Math.min(screen.width - (small ? 28 : 96), 1000), H = small ? 96 : 150, X = m => m / 120 * W, set = e => { setRoom(Math.max(5, Math.min(120, Math.round(e.x / e.w * 24) * 5))); setSkip([]) }
  const add = () => { if (name.trim() && !tasks.some(k => k.name === name.trim())) tasks.add({ name: name.trim(), mins, wake: need }); setName('') }
  const left = run ? run.until - t : 0
  let x = 0; const parts = chosen.map(k => { const p = { k, x }; x += k.mins; return p })
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [14, 20] : [48, 44]} gap={small ? 22 : 34}>
      <Row w={W} align="end" gap={14} wrap={small}>
        <Row grow align="end" gap={10} minW={small ? W : 260}><Text size={small ? 72 : 112} font="title" weight={300} leading={0.85} track={-3}>{run ? Math.max(0, Math.ceil(left / 6e4)) : room}</Text><Text size="lg" color="muted">{run ? (left > 0 ? 'minutes left' : 'time is up') : 'minutes free'}</Text></Row>
        <Choice value={wake} options={[1, 2, 3].map(value => ({ value, label: WAKE[value] }))} onChange={v => { setWake(v); setSkip([]) }} />
        {run ? <Button kind="outline" onPress={() => setRun(null)}>Stop</Button> : <Button kind="primary" off={!chosen.length} onPress={() => setRun({ until: now() + room * 6e4 })}>Begin</Button>}
      </Row>
      <Draw w={W} h={H + 26} onPress={set} onDrag={set} cursor="pointer" label="Minutes free">
        <Rect x={0} y={0} w={W} h={H} r={Math.min(12, radius.card)} stroke="line" strokeW={1} /><Rect x={0} y={0} w={X(room)} h={H} r={Math.min(12, radius.card)} fill="surface" motion="smooth" />
        {parts.map(({ k, x }, i) => <Fragment key={k.id}><Rect x={X(x) + 3} y={6} w={X(k.mins) - 5} h={H - 12} r={Math.min(8, radius.card)} fill={k.wake === 3 ? 'accent' : k.wake === 2 ? 'accent/55' : 'accent/28'} motion="smooth" />{X(k.mins) > 26 && <Label x={X(x) + 14} y={small ? 30 : 36} size={small ? 15 : 20} weight={600} color="text">{i + 1}</Label>}</Fragment>)}
        {[0, 30, 60, 90, 120].map(m => <Label key={m} x={Math.max(1, Math.min(W - 1, X(m)))} y={H + 20} anchor={m === 0 ? 'start' : m === 120 ? 'end' : 'center'} size={12} color="muted">{m === 120 ? '2 h' : m}</Label>)}
        <Line x1={X(room)} x2={X(room)} y1={0} y2={H} stroke="text" strokeW={3} /><Circle cx={Math.min(W - 9, X(room))} cy={H / 2} r={9} fill="text" />
      </Draw>
      <Grid w={W} cols={small ? 1 : 2} gap={small ? 26 : 56} align="start">
        <Col gap={0}>
          <Text size="sm" color="muted">{chosen.length ? used === room ? 'It fits exactly' : `${room - used} minutes to breathe` : 'Nothing is this short and this easy'}</Text>
          {chosen.map((k, i) => <Row key={k.id} w="fill" minH={54} gap={12} border="line" borders="b"><Text w={18} size="lg" weight={600} color="accent">{i + 1}</Text><Text grow size="lg" leading={1.25}>{k.name}</Text><Text size="sm" color="muted">{k.mins} min</Text><Button kind="quiet" size="sm" icon="shuffle" label={`Not ${k.name}`} onPress={() => setSkip([...skip, k.id])} /><Button size="sm" icon="check" label={`${k.name} is done`} onPress={() => tasks.remove(k.id)} /></Row>)}
          {skip.length > 0 && <Row pad={[0, 8]}><Button kind="quiet" size="sm" onPress={() => setSkip([])}>Bring back what I passed over</Button></Row>}
        </Col>
        <Col gap={0}>
          <Text size="sm" color="muted">For another time</Text>
          {rest.map(k => <Row key={k.id} w="fill" minH={38} gap={10} border="line" borders="b"><Text grow lines={1} color="muted">{k.name}</Text><Text size="sm" color="muted">{WAKE[k.wake].toLowerCase()}</Text><Text size="sm" color="muted" w={48} align="right">{k.mins} min</Text><Icon name="close" size={14} color="muted" label={`Remove ${k.name}`} onPress={() => tasks.remove(k.id)} /></Row>)}
          <Col gap={8} w="fill" pad={[0, 14, 0, 0]}><Input placeholder="Another task" value={name} onChange={setName} onEnter={add} /><Row gap={8} wrap><Choice value={mins} options={[5, 15, 30, 60, 90]} onChange={setMins} /><Choice value={need} options={[1, 2, 3].map(value => ({ value, label: WAKE[value] }))} onChange={setNeed} /><Button onPress={add}>Add</Button></Row></Col>
        </Col>
      </Grid>
    </Col>
  )
}
