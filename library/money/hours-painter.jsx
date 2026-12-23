// The sample is this week, from its Monday.
const day0 = today(-(new Date(today()).getUTCDay() + 6) % 7), put = (d, a, b, who) => Array.from({ length: (b - a) * 2 }, (_, i) => ({ id: `${new Date(Date.parse(day0) + d * 864e5).toISOString().slice(0, 10)}/${a * 2 + i}`, who }))
export const page = { title: 'Hours Painter', icon: 'brush', about: 'Paint the week in client colours and bill it', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f3f3f1', line: '#e2e2de', text: '#16161a', muted: '#74747c', accent: '#16161a', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 8, card: 10 } } }
export const samples = {
  './clients': [{ id: 'c1', name: 'Lumen Theatre', rate: 85, ink: '#ff4d2e' }, { id: 'c2', name: 'Oslo Tidende', rate: 110, ink: '#1c6ef2' }, { id: 'c3', name: 'Bakery Holm', rate: 70, ink: '#f5b700' }, { id: 'c4', name: 'Own work, unpaid', rate: 0, ink: '#b9bab4' }],
  './blocks': [...put(0, 9, 12, 'c1'), ...put(0, 13, 16.5, 'c2'), ...put(1, 8.5, 12.5, 'c2'), ...put(1, 14, 17, 'c3'), ...put(2, 9, 11, 'c4'), ...put(2, 11, 12.5, 'c1'), ...put(2, 13.5, 18, 'c2'), ...put(3, 9, 13, 'c1'), ...put(4, 10, 12, 'c3')] }
const INKS = ['#0b9f6e', '#d6409f', '#0fa3b1', '#8a5a2b', '#ff8a5b'], FROM = 14, SLOTS = 26, NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const add = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10), eur = n => '€' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })

export default function HoursPainter() {
  const clients = useRecords('./clients'), blocks = useRecords('./blocks')
  const [week, setWeek] = useState(0)
  const [pen, setPen] = useSaved('pen', 'c1')
  const [erase, setErase] = useState(false)
  const [name, setName] = useState('')
  const narrow = screen.narrow, t = today(), monday = add(t, week * 7 - (new Date(t).getUTCDay() + 6) % 7), days = NAMES.map((_, i) => add(monday, i))
  const map = Object.fromEntries(blocks.map(b => [b.id, b.who])), mine = blocks.filter(b => b.id >= monday && b.id < add(monday, 7) + '/')
  const hours = id => mine.filter(b => b.who === id).length / 2, total = clients.reduce((a, c) => a + hours(c.id) * c.rate, 0)
  const H = narrow ? 520 : screen.height - 150, gut = narrow ? 26 : 48, head = narrow ? 40 : 46
  const paint = e => {
    const d = Math.floor((e.x - gut) / (e.w - gut) * 7), s = Math.floor((e.y - head) / (e.h - head) * SLOTS)
    if (d < 0 || d > 6 || s < 0 || s >= SLOTS || !clients.get(pen)) return
    const id = `${days[d]}/${FROM + s}`, first = e.phase !== 'move' && e.phase !== 'end', gone = first ? map[id] === pen : erase
    if (first) setErase(gone)
    if (gone) { if (map[id]) blocks.remove(id) } else if (map[id] !== pen) blocks.put(id, { who: pen })
  }
  const bill = () => { app.copy([`Week of ${monday}`, ...clients.filter(c => hours(c.id) && c.rate).map(c => `${c.name}: ${hours(c.id)} h at ${eur(c.rate)} = ${eur(hours(c.id) * c.rate)}`), `Total ${eur(total)}`].join('\n')); app.notify('The bill is copied') }
  const make = () => { if (name.trim()) { setPen(clients.add({ name: name.trim(), rate: 80, ink: INKS[clients.length % INKS.length] })); setName('') } }
  const grid = (
    <Draw w="fill" h={H} label="Week, one square for half an hour" cursor="crosshair" onDrag={paint} onPress={e => paint({ ...e, phase: 'start' })}>
      {({ w, h }) => { const cw = (w - gut) / 7, ch = (h - head) / SLOTS; return <>
        {days.map((d, i) => <Fragment key={d}>{d === t && <Rect x={gut + i * cw} y={0} w={cw} h={h} fill="raised" />}<Label x={gut + i * cw + 6} y={18} size={narrow ? 12 : 15} weight={600} color={d === t ? 'text' : 'muted'}>{narrow ? NAMES[i][0] : NAMES[i]}</Label><Label x={gut + i * cw + (narrow ? 6 : 42)} y={narrow ? 33 : 18} size={narrow ? 12 : 15} color="muted">{+d.slice(8)}</Label></Fragment>)}
        {Array.from({ length: SLOTS / 2 + 1 }, (_, i) => <Fragment key={i}><Line x1={gut} x2={w} y1={head + i * 2 * ch} y2={head + i * 2 * ch} stroke="line" strokeW={1} />{i < SLOTS / 2 && <Label x={0} y={head + i * 2 * ch + 4} base="middle" size={12} color="muted">{FROM / 2 + i}</Label>}</Fragment>)}
        {days.flatMap((d, i) => Array.from({ length: SLOTS }, (_, s) => { const who = map[`${d}/${FROM + s}`], c = who && clients.get(who); if (!c) return null; const up = map[`${d}/${FROM + s - 1}`] === who; let n = 1; if (up) return null; while (map[`${d}/${FROM + s + n}`] === who && s + n < SLOTS) n++; return <Fragment key={d + s}><Rect x={gut + i * cw + 2} y={head + s * ch + 1.5} w={cw - 4} h={n * ch - 3} r={5} fill={c.ink} />{n * ch > 30 && <Label x={gut + i * cw + 9} y={head + s * ch + 19} size={narrow ? 12 : 14} weight={600} color={c.ink === '#1c6ef2' ? '#ffffff' : '#16161a'}>{n / 2}{narrow ? '' : ' h'}</Label>}</Fragment> }))}
      </> }}
    </Draw>
  )
  const pens = (
    <Col w={narrow ? 'fill' : 290} gap={narrow ? 6 : 10}>
      {clients.map(c => { const on = pen === c.id; return (
        <Row key={c.id} w="fill" h={narrow ? 54 : 66} gap={12} pad={[10, 0]} radius={10} bg={on ? 'raised' : undefined} onPress={() => setPen(c.id)} label={`Paint with ${c.name}`} motion="smooth">
          <Col w={on ? 34 : 22} h={on ? 34 : 22} radius={on ? 9 : 6} bg={c.ink} motion="spring" />
          <Col grow gap={0}><Entry w="fill" label="Client" weight={600} value={c.name} onChange={v => clients.put(c.id, { name: v })} /><Row gap={2}><Text size="sm" color="muted">€</Text><Entry w={44} type="number" label="Hourly rate" size="sm" color="muted" value={String(c.rate)} onChange={v => clients.put(c.id, { rate: parseFloat(v) || 0 })} /><Text size="sm" color="muted">an hour</Text></Row></Col>
          <Col align="end" gap={0}><Text weight={600}>{hours(c.id)} h</Text><Text size="sm" color="muted">{c.rate ? eur(hours(c.id) * c.rate) : ''}</Text></Col>
        </Row>) })}
      <Row w="fill" gap={8}><Input grow placeholder="New client" value={name} onChange={setName} onEnter={make} /><Button icon="plus" label="Add client" onPress={make} />{clients.get(pen) && <Button kind="quiet" icon="trash" label="Remove the chosen client" onPress={() => { blocks.filter(b => b.who === pen).forEach(b => blocks.remove(b.id)); clients.remove(pen); setPen(clients.find(c => c.id !== pen)?.id) }} />}</Row>
    </Col>
  )
  const top = <Row w="fill" gap={8}><Text size={narrow ? 26 : 40} weight={600} track={-1} grow lines={1}>{eur(total)}</Text><Button kind="quiet" icon="chevron-left" label="Week before" onPress={() => setWeek(week - 1)} /><Text weight={500}>{week === 0 ? 'This week' : `${+monday.slice(8)}.${+monday.slice(5, 7)}.`}</Text><Button kind="quiet" icon="chevron-right" label="Week after" onPress={() => setWeek(week + 1)} /></Row>
  return narrow ? <Col w="fill" pad={[14, 16]} gap={14}>{top}{grid}{pens}<Button kind="primary" size="lg" wide icon="copy" off={!total} onPress={bill}>Copy the bill</Button></Col>
    : <Row w="fill" minH={screen.height} pad={[48, 40]} gap={56} align="stretch"><Col w={290} gap={28}><Col gap={2}><Text color="muted">{mine.length / 2} hours, worth</Text><Text size={58} weight={600} leading={1} track={-2} lines={1}>{eur(total)}</Text></Col>{pens}<Space /><Button kind="primary" size="lg" wide icon="copy" off={!total} onPress={bill}>Copy the bill</Button></Col><Col grow gap={16}><Row w="fill" gap={8}><Text size={20} weight={600} grow>{week === 0 ? 'This week' : `Week of ${monday}`}</Text><Button kind="quiet" icon="chevron-left" label="Week before" onPress={() => setWeek(week - 1)} /><Button kind="quiet" icon="chevron-right" label="Week after" onPress={() => setWeek(week + 1)} /></Row>{grid}</Col></Row>
}
