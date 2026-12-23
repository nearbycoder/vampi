export const page = { title: 'Out of the door', icon: 'door', about: 'A morning reckoned backwards from when you leave', style: {
  dark: false, colors: { bg: '#fbe6cf', surface: '#fff6ea', raised: '#f4d3b3', line: '#3a2340', text: '#2c1a33', muted: '#6f5468', accent: '#2c1a33', onAccent: '#ffe9d2' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 28 }, radius: { control: 999, card: 18 } } }
const HOUR = new Date(now()).getHours() * 60 + new Date(now()).getMinutes()
export const samples = { './steps': [{ what: 'Up, curtains, water', min: 5, order: 1 }, { what: 'Shower', min: 12, order: 2 }, { what: 'Dress', min: 8, order: 3 }, { what: 'Porridge and coffee', min: 18, order: 4 }, { what: 'Pack bags', min: 7, order: 5 }, { what: 'Teeth, coats, shoes', min: 10, order: 6 }] }

// From before dawn to full day: each step takes its colour from where in the morning it lies.
const SKY = [[52, 36, 82], [122, 62, 104], [205, 92, 92], [240, 140, 84], [250, 188, 110], [253, 226, 168]]
const sky = f => { const p = Math.max(0, Math.min(1, f)) * 5, i = Math.min(4, Math.floor(p)), k = p - i; return '#' + SKY[i].map((v, j) => Math.round(v + (SKY[i + 1][j] - v) * k).toString(16).padStart(2, '0')).join('') }
const clock = m => { const v = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}` }, read = t => { const m = t.trim().match(/^(\d{1,2})[:.]?(\d{2})$/); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null }

export default function OutTheDoor() {
  const n = screen.narrow, steps = useRecords('./steps', { sort: 'order' }), t = new Date(useNow(1000)), here = t.getHours() * 60 + t.getMinutes() + t.getSeconds() / 60
  const [leave, setLeave] = useSaved('leave', Math.min(1430, Math.ceil((HOUR + 27) / 5) * 5))
  const [done, setDone] = useSaved('done', { day: today(), ids: ['s1', 's2', 's3'] })
  const [time, setTime] = useState(null)
  const [open, setOpen] = useState(null)
  const [what, setWhat] = useState('')
  const ids = done.day === today() ? done.ids : [], total = steps.reduce((a, s) => a + s.min, 0), start = leave - total, rest = steps.filter(s => !ids.includes(s.id)), need = rest.reduce((a, s) => a + s.min, 0), left = leave - here, step = rest[0]
  let at = start; const plan = steps.map(s => { const from = at; at += s.min; return { ...s, from, to: at } }), into = step ? Math.max(0, Math.min(step.min, here - plan.find(p => p.id === step.id).from)) : 0, spare = Math.round(left - need + into), H = n ? 560 : screen.height, room = H, each = m => Math.max(n ? 52 : 46, m / Math.max(1, total) * room)
  const tall = plan.map(s => each(s.min)), sumH = tall.reduce((a, b) => a + b, 0), fit = tall.map(v => v / Math.max(1, sumH) * room), off = i => fit.slice(0, i).reduce((a, b) => a + b, 0), nowAt = here < start || here > leave ? null : (() => { const i = plan.findIndex(s => here < s.to); return i < 0 ? room : off(i) + (here - plan[i].from) / plan[i].min * fit[i] })()
  const tick = s => setDone({ day: today(), ids: ids.includes(s.id) ? ids.filter(x => x !== s.id) : [...ids, s.id] }), add = () => { if (what.trim()) setOpen(steps.add({ what: what.trim(), min: 5, order: (steps.at(-1)?.order ?? 0) + 1 })); setWhat('') }
  const shift = (s, by) => { const i = steps.findIndex(x => x.id === s.id), o = steps[i + by]; if (o) { steps.put(s.id, { order: o.order }); steps.put(o.id, { order: s.order }) } }, sel = steps.get(open)
  const strip = (
    <Stack w={n ? 'fill' : '52%'} h={H}>
      <Col w="fill" h={H} gap={0}>
        {plan.map((s, i) => { const f = (s.from + s.to) / 2, k = total ? (f - start) / total : 0, ink = k < 0.47 ? '#fff1e0' : '#2c1a33', ok = ids.includes(s.id); return (
          <Row key={s.id} w="fill" h={fit[i]} gap={n ? 12 : 22} pad={[n ? 14 : 36, 0]} bg={{ from: sky((s.from - start) / Math.max(1, total)), to: sky((s.to - start) / Math.max(1, total)), angle: 180 }} onPress={() => setOpen(open === s.id ? null : s.id)} label={`Change ${s.what}`} motion="smooth">
            <Text w={n ? 54 : 66} size={n ? 17 : 20} color={ink} weight={500}>{clock(s.from)}</Text>
            <Text grow size={n ? 19 : 26} weight={open === s.id ? 700 : 500} strike={ok} lines={1} color={ink} opacity={ok ? 0.65 : 1}>{s.what}</Text>
            <Text size={n ? 15 : 17} color={ink}>{s.min} min</Text>
            <Stack w={32} h={32} radius={16} border={ink} borderW={2} bg={ok ? ink : undefined} align="center" justify="center" onPress={() => tick(s)} label={`${ok ? 'Not done' : 'Done'}: ${s.what}`}>{ok && <Icon name="check" size={18} stroke={2.6} color={sky(k)} />}</Stack>
          </Row>) })}
        {!plan.length && <Col w="fill" h="fill" bg="raised" align="center" justify="center"><Text color="muted">No steps yet. Add the first.</Text></Col>}
      </Col>
      {nowAt !== null && <Row x={0} y={nowAt - 1} w="fill" h={3} bg="#ffffff" motion="smooth" />}
      {nowAt !== null && <Row x={n ? 6 : 8} y={nowAt - 6} w={12} h={12} radius={6} bg="#ffffff" />}
    </Stack>)
  const words = !steps.length ? 'Nothing to do' : here > leave ? 'Gone, or late' : here < start && !ids.length ? `Begins at ${clock(start)}` : !rest.length ? 'Ready to go' : spare === 0 ? 'On time' : spare > 0 ? `${spare} min to spare` : `${-spare} min behind`
  const Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} gap={0} align="stretch">
      {!n && strip}
      <Col grow={!n} w={n ? 'fill' : undefined} pad={n ? [16, 18] : [56, 44]} gap={n ? 14 : 28} justify="between">
        <Col gap={0}><Text size={n ? 34 : 56} weight={600} leading={1.1} track={-1}>{words}</Text><Text size="lg" color="muted">{step && here <= leave ? `Now: ${step.what.toLowerCase()}, then ${rest[1]?.what.toLowerCase() ?? 'the door'}` : 'Leave when you like'}</Text></Col>
        <Row w="fill" gap={n ? 14 : 24} align="end"><Col gap={0}><Text color="muted">Out at</Text>{time === null ? <Text size={n ? 60 : 118} weight={300} leading={1} track={-3} onPress={() => setTime(clock(leave))} label="Change when you leave">{clock(leave)}</Text> : <Entry w={n ? 170 : 320} focus size={n ? 56 : 110} weight={300} label="When you leave" value={time} onChange={v => { setTime(v); const m = read(v); if (m !== null) setLeave(m) }} onEnter={() => setTime(null)} />}</Col>{time !== null && <Button kind="primary" icon="check" label="Done" onPress={() => setTime(null)} />}<Space /><Col gap={0} align="end"><Text color="muted">Left</Text><Text size={n ? 30 : 44} weight={500}>{left > 0 && left < 600 ? `${Math.floor(left)}:${String(Math.floor(left * 60) % 60).padStart(2, '0')}` : '–'}</Text></Col></Row>
        {step && here <= leave && <Button size="lg" kind="primary" icon="check" h={52} onPress={() => tick(step)}>{step.what} done</Button>}
        {sel ? <Col gap={10} pad={16} bg="surface" radius={18}><Input label="Step" value={sel.what} onChange={v => steps.put(sel.id, { what: v })} /><Row w="fill" gap={6}><Stepper value={sel.min} min={1} max={90} onChange={min => steps.put(sel.id, { min })} /><Text>min</Text><Space /><Button kind="quiet" icon="arrow-up" label="Earlier" onPress={() => shift(sel, -1)} /><Button kind="quiet" icon="arrow-down" label="Later" onPress={() => shift(sel, 1)} /><Button kind="quiet" icon="trash" label="Remove step" onPress={() => { steps.remove(sel.id); setOpen(null) }} /></Row></Col>
          : <Input placeholder="Another step" value={what} onChange={setWhat} onEnter={add} end={<Icon name="plus" size={18} label="Add step" onPress={add} />} />}
        <Row w="fill" gap={8}><Text grow color="muted">{total} minutes in all, so up at {clock(start)}</Text>{ids.length > 0 && <Button kind="quiet" onPress={() => setDone({ day: today(), ids: [] })}>Start again</Button>}</Row>
      </Col>
      {n && strip}
    </Side>
  )
}
