export const page = { title: 'Tight connection', icon: 'hourglass', about: 'Will you make the next one, step by step' }
export const samples = { './steps': [['Doors open', 8, 'fixed'], ['Off the plane', 7, 'fixed'], ['Walk to transfers', 9, 'walk'], ['Passport line', 14, 'line'], ['Security again', 11, 'line'], ['Walk to gate C03', 12, 'walk']].map(([name, min, kind], n) => ({ name, min, kind, n })) }
const hm = m => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(((Math.round(m) % 60) + 60) % 60).padStart(2, '0')}`, read = s => { const m = String(s).match(/^(\d{1,2}):(\d\d)$/); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null }
const KIND = [{ value: 'walk', label: 'On foot', icon: 'walk' }, { value: 'line', label: 'A line', icon: 'users' }, { value: 'fixed', label: 'Fixed', icon: 'clock' }]

export default function Connection() {
  const steps = useRecords('./steps', { sort: 'n' }), small = screen.narrow
  const [lands, setLands] = useSaved('lands', '10:35')
  const [leaves, setLeaves] = useSaved('leaves', '12:15')
  const [shut, setShut] = useSaved('shut', 20)
  const [late, setLate] = useState(0)
  const [pace, setPace] = useSaved('pace', 1)
  const [luck, setLuck] = useSaved('luck', 1)
  const [name, setName] = useState('')
  const [grab, setGrab] = useState(null)
  const a = read(lands) ?? 635, b0 = read(leaves) ?? 735, b = b0 < a ? b0 + 1440 : b0, close = b - shut,
    begin = a + late, took = s => s.min * (s.kind === 'walk' ? pace : s.kind === 'line' ? luck : 1)
  let at = begin; const rows = steps.map(s => { const from = at; at += took(s); return { ...s, from, to: at } })
  const spare = Math.round(close - at), end = Math.max(close + 6, at + 6), W = small ? screen.width - 40 : Math.min(1080, screen.width - 112),
    side = small ? 0 : 210, G = W - side, x = m => (m - a) / (end - a) * G, slowest = [...steps].sort((p, q) => took(q) - took(p))[0]
  const tone = spare < 0 ? 'bad' : spare < 10 ? 'warn' : 'good'
  const stretch = s => e => { if (e.phase === 'start') setGrab(s.min); else setMin(s, Math.max(1, Math.min(120, Math.round((grab ?? s.min) + e.dx / G * (end - a))))) }, setMin = (s, min) => steps.put(s.id, { min })
  const move = (s, d) => { const i = steps.findIndex(q => q.id === s.id), o = steps[i + d]; if (o) { steps.put(s.id, { n: o.n }); steps.put(o.id, { n: s.n }) } }
  return (
    <Col w="fill" align="center" pad={small ? [20, 24] : [56, 44]}>
      <Col w={W} gap={small ? 24 : 34}>
        <Row w="fill" wrap={small} align="end" gap={small ? 18 : 40}>
          <Col grow gap={0} minW={small ? W : 0}><Text font="title" size={small ? 72 : 116} weight={600} leading={0.95} track={-4} color={tone}>{Math.abs(spare)} min</Text>
            <Text size={small ? 17 : 20} color="muted">{spare < 0 ? `too late. ${slowest ? `Cut "${slowest.name}" or ask for the short line.` : ''}` : spare < 10 ? 'to spare: do not stop for coffee' : `to spare. At the gate by ${hm(at)}, it closes at ${hm(close)}`}</Text></Col>
          <Row gap={10} align="end"><Field w={94} label="Lands" value={lands} onChange={setLands} />
            <Field w={94} label="Leaves" value={leaves} onChange={setLeaves} />
            <Field w="hug" label="Closes before"><Stepper value={shut} min={0} max={60} step={5} onChange={setShut} /></Field></Row>
        </Row>
        <Stack w={W} h={rows.length * (small ? 62 : 52) + 34}>
          <Draw x={side} y={0} w={G} h={rows.length * (small ? 62 : 52) + 34} label="Time from landing to the gate">
            {Array.from({ length: Math.floor((end - a) / 15) + 1 }, (_, i) => a + i * 15).filter((_, i) => !small || i % 2 === 0).map(m => <Fragment key={m}><Line x1={x(m)} x2={x(m)} y1={22} y2={900} stroke="line" strokeW={1} />
              <Label x={x(m)} y={12} anchor={m === a ? 'start' : 'center'} size={12} color="muted">{hm(m)}</Label></Fragment>)}
            <Rect x={x(close)} y={22} w={Math.max(0, G - x(close))} h={900} fill="bad/14" />
              <Line x1={x(close)} x2={x(close)} y1={22} y2={900} stroke="bad" strokeW={2} />
                {late > 0 && <Rect x={0} y={22} w={x(begin)} h={900} fill="warn/14" />}
          </Draw>
          {rows.map((s, i) => { const h = small ? 62 : 52, y = 30 + i * h, w = Math.max(10, x(s.to) - x(s.from)); return <Fragment key={s.id}>
            <Row x={0} y={small ? y : y + 5} w={small ? W : side - 12} h={small ? 20 : 34} gap={8}><Icon name={KIND.find(k => k.value === s.kind)?.icon} size={15} color="muted" label={`Kind of ${s.name}`} onPress={() => steps.put(s.id, { kind: s.kind === 'walk' ? 'line' : s.kind === 'line' ? 'fixed' : 'walk' })} />
              <Text lines={1} grow={!small}>{s.name}</Text>
                {small && <Text color="muted">{Math.round(took(s))} min</Text>}{small && <Space />}
                <Icon name="close" size={14} color="muted" label={`Remove ${s.name}`} onPress={() => steps.remove(s.id)} /></Row>
            <Row x={side + x(s.from)} y={small ? y + 22 : y + 5} w={w} h={small ? 28 : 34} radius={6} justify="end" bg={s.to > close ? 'bad' : s.kind === 'walk' ? 'accent' : 'muted'} motion="spring" onDrag={stretch(s)} onPress={() => move(s, -1)} cursor="ew-resize" label={`${s.name}, ${Math.round(took(s))} minutes. Drag to make longer or shorter`} tip="Drag to change, press to do it earlier"><Col w={3} h={14} radius={2} bg="bg" opacity={0.7} /><Col w={5} /></Row>
            {!small && <Text x={side + Math.min(x(s.to) + 9, G - 46)} y={y + 12} color="muted">{Math.round(took(s))} min</Text>}</Fragment> })}
        </Stack>
        <Input w={small ? W : 330} icon="plus" placeholder="Another step, such as Terminal train 6" value={name} onChange={setName} onEnter={() => { const m = name.match(/^(.*?)\s*(\d+)?$/); if (m[1].trim()) steps.add({ name: m[1].trim(), min: Number(m[2]) || 5, kind: 'fixed', n: (steps.at(-1)?.n ?? 0) + 1 }); setName('') }} />
        <Grid cols={small ? 1 : 3} gap={small ? 16 : 40}>
          <Col gap={6}><Row w="fill"><Text grow color="muted">You land late by</Text><Text weight={600}>{late} min</Text></Row>
            <Slider label="Minutes late" value={late} max={90} onChange={setLate} /></Col>
          <Col gap={6}><Text color="muted">How you walk</Text>
            <Choice wide value={pace} options={[{ value: .7, label: 'Run' }, { value: 1, label: 'Walk' }, { value: 1.5, label: 'With children' }]} onChange={setPace} /></Col>
          <Col gap={6}><Text color="muted">The lines today</Text>
            <Choice wide value={luck} options={[{ value: .5, label: 'Short' }, { value: 1, label: 'Usual' }, { value: 1.8, label: 'Bad' }]} onChange={setLuck} /></Col>
        </Grid>
      </Col>
    </Col>
  )
}
