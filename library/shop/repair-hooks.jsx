export const page = { title: 'Repair Hooks', icon: 'wrench', about: 'Two-part tickets for a repair counter, hung by the day they are due', style: {
  dark: false, colors: { bg: '#b8a888', surface: '#f6e7c1', raised: '#a99873', line: '#8d7c59', text: '#2a2114', muted: '#5b4b2f', accent: '#8f2417', bad: '#8f2417', onAccent: '#fbf1d8', rail: '#5e4a2e' },
  fonts: { body: 'type', title: 'slab' }, sizes: { sm: 13, md: 15, lg: 19 }, radius: { control: 4, card: 6 }, control: { h: 40, touch: 48, pad: 16 } } }
export const samples = { './tickets': [
  { no: 412, what: 'Brown boots', who: 'Noor', todo: ['New heels', 'Restitch welt'], done: 1, price: 38, due: today(-1), state: 0 }, { no: 415, what: 'Leather satchel', who: 'Emil', todo: ['Replace buckle'], done: 1, price: 16, due: today(), state: 1 }, { no: 416, what: 'Black pumps', who: 'Adaeze', todo: ['Heel tips', 'Polish'], done: 0, price: 14, due: today(), state: 0 },
  { no: 418, what: 'Belt', who: 'Mr Castellan', todo: ['Two more holes'], done: 0, price: 4, due: today(1), state: 0 }, { no: 419, what: 'Riding boots', who: 'Freya', todo: ['New zip, left', 'New zip, right', 'Soles'], done: 1, price: 85, due: today(3), state: 0 }, { no: 420, what: 'Suitcase handle', who: 'Bram', todo: ['Rivet handle'], done: 0, price: 22, due: today(2), state: 0 }] }
const WORK = [['Heel tips', 9], ['New heels', 18], ['Half soles', 32], ['Full soles', 54], ['New zip', 28], ['Stitching', 12], ['Stretching', 8], ['Polish', 5]]
const days = iso => Math.round((Date.parse(iso) - Date.parse(today())) / 864e5), DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], dayName = iso => DAY[new Date(iso + 'T12:00:00').getDay()]
const HOOKS = [['Late', d => d < 0], ['Today', d => d === 0], ['Tomorrow', d => d === 1], ['Later', d => d > 1]]

function Ticket({ t, w, h, on, onPress }) {
  const ready = t.state === 1, part = t.done / t.todo.length
  return (
    <Stack w={w} h={h} onPress={onPress} label={`Ticket ${t.no}, ${t.what}`} motion="quick" shadow={on ? 3 : 1}>
      <Draw w={w} h={h}>
        <Path d={`M14 0H${w - 14}L${w} 14V${h - 54}a5 5 0 0 0 0 10V${h}H0V${h - 44}a5 5 0 0 0 0-10V14Z`} fill={ready ? 'accent' : 'surface'} />
        <Circle cx={w / 2} cy={15} r={6} fill="bg" stroke={ready ? 'onAccent' : 'line'} strokeW={2} /><Line x1={9} x2={w - 9} y1={h - 49} y2={h - 49} stroke={ready ? 'onAccent' : 'line'} strokeW={1.5} dash={[3, 5]} />
        {!ready && part > 0 && <Rect x={14} y={h - 62} w={(w - 28) * part} h={4} fill="accent" />}
      </Draw>
      <Col pad={[14, 28, 14, 8]} gap={0} w={w} h={h}>
        <Text font="title" weight={700} size={30} leading={1.15} color={ready ? 'onAccent' : 'text'}>{t.no}</Text><Text weight={600} lines={1} color={ready ? 'onAccent' : 'text'}>{t.what}</Text>{(h > 200 ? t.todo.slice(0, 4) : [t.todo[t.done] ?? 'Ready']).map((j, i) => <Text key={i} size="sm" lines={1} strike={h > 200 && i < t.done} color={ready ? 'onAccent' : 'muted'}>{j}</Text>)}<Col grow />
        <Row w="fill"><Text grow weight={600} lines={1} color={ready ? 'onAccent' : 'text'}>{t.who}</Text><Text color={ready ? 'onAccent' : 'text'}>€{t.price}</Text></Row>
      </Col>
    </Stack>
  )
}

export default function RepairHooks() {
  const tickets = useRecords('./tickets').by('due')
  const [at, setAt] = useState('s1')
  const [form, setForm] = useState(null)
  const [till, setTill] = useSaved('till', { day: '', sum: 0 })
  const narrow = screen.narrow, t = tickets.get(at), tw = narrow ? 148 : 156, taken = till.day === today() ? till.sum : 0
  const tick = i => tickets.put(t.id, { done: i < t.done ? i : i + 1, state: (i < t.done ? i : i + 1) >= t.todo.length ? 1 : 0 })
  const write = () => { if (!form.what.trim() || !form.who.trim() || !form.jobs.length) return; tickets.add({ no: Math.max(400, ...tickets.map(x => x.no)) + 1, what: form.what.trim(), who: form.who.trim(), todo: form.jobs, done: 0, price: form.jobs.reduce((a, j) => a + WORK.find(([n]) => n === j)[1], 0), due: today(form.in), state: 0 }); setForm(null) }
  const rail = ([name, test]) => { const l = tickets.filter(x => test(days(x.due))); return (
    <Col key={name} gap={0} w={narrow ? 'fill' : undefined}>
      <Text weight={700} size={17} color={name === 'Late' && l.length ? 'accent' : 'text'}>{name}{l.length > 1 ? `, ${l.length}` : ''}</Text>
      <Col w="fill" minW={tw} h={8} bg="rail" radius={2} />
      <Scroll dir="x" w={narrow ? 'fill' : undefined} gap={14} pad={[0, 2, 12, 2]}>{l.map(x => <Col key={x.id} gap={0} align="center"><Col w={3} h={12} bg="rail" /><Ticket t={x} w={tw} h={narrow ? 176 : 236} on={x.id === at} onPress={() => setAt(x.id === at ? null : x.id)} /></Col>)}{!l.length && <Row h={60} w={tw} align="center"><Text color="muted">Nothing hangs here</Text></Row>}</Scroll>
    </Col>) }
  const Side = narrow ? Col : Row, bench = t && (
    <Side w="fill" bg="surface" radius={6} pad={narrow ? 18 : [28, 22]} gap={narrow ? 16 : 36} align="start" enter="fade">
      <Col w={narrow ? 'fill' : 300} gap={2}><Text font="title" weight={700} size={26} leading={1.2}>{t.what}</Text><Text color="muted">{t.who}, promised for {days(t.due) === 0 ? 'today' : dayName(t.due)}</Text><Row gap={8} pad={[0, 8]}><Button size="sm" onPress={() => tickets.put(t.id, { due: today(Math.max(0, days(t.due)) + 1) })}>A day later</Button><Button size="sm" kind="danger" onPress={() => { tickets.remove(t.id); setAt(null) }}>Tear up</Button></Row></Col>
      <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={4}>{t.todo.map((j, i) => <Row key={i} h={36} gap={12}><Check checked={i < t.done} onChange={() => tick(i)}>{j}</Check></Row>)}</Col>
      <Col gap={8} align={narrow ? 'start' : 'end'}><Stepper value={t.price} min={0} max={900} onChange={v => tickets.put(t.id, { price: v })} /><Button kind="primary" size="lg" off={t.state !== 1} onPress={() => { setTill({ day: today(), sum: taken + t.price }); tickets.remove(t.id); setAt(null) }}>Fetched, €{t.price}</Button></Col>
    </Side>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [48, 36]} gap={narrow ? 20 : 26}>
      <Row w="fill" gap={16} align="end"><Col grow gap={0}><Text font="title" weight={800} size={narrow ? 32 : 44} leading={1.15}>{tickets.filter(x => x.state === 0).length} on the bench</Text><Text color="muted">{tickets.filter(x => x.state === 1).length} ready to fetch{taken ? `, €${taken} taken today` : ''}</Text></Col><Button kind="primary" size="lg" icon="plus" onPress={() => setForm({ what: '', who: '', jobs: [], in: 3 })}>{narrow ? 'Ticket' : 'Write a ticket'}</Button></Row>
      {narrow && bench}
      {narrow ? HOOKS.map(rail) : <Row w="fill" gap={28} align="start" wrap>{HOOKS.map(rail)}</Row>}
      {!narrow && (bench ?? <Text color="muted">Take a ticket off its hook to tick off the work.</Text>)}
      {form && <Dialog title="A new ticket" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={write}>Hang it up</Button>}>
        <Field label="What came in" value={form.what} onChange={v => setForm({ ...form, what: v })} /><Field label="Whose" value={form.who} onChange={v => setForm({ ...form, who: v })} />
        <Row w="fill" gap={6} wrap>{WORK.map(([j, c]) => <Button key={j} size="sm" kind={form.jobs.includes(j) ? 'primary' : undefined} onPress={() => setForm({ ...form, jobs: form.jobs.includes(j) ? form.jobs.filter(x => x !== j) : [...form.jobs, j] })}>{j} €{c}</Button>)}</Row>
        <Row w="fill" gap={12}><Text grow>Ready in days</Text><Stepper value={form.in} min={0} max={30} onChange={v => setForm({ ...form, in: v })} /></Row>
      </Dialog>}
    </Col>
  )
}
