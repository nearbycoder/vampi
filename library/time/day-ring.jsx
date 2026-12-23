export const page = { title: 'Day ring', icon: 'target', about: 'A usual day painted round twenty-four hours', style: {
  dark: true, colors: { bg: '#231a2e', surface: '#2e2340', raised: '#3b2e50', line: '#544469', text: '#f7eefb', muted: '#b9a8c9', accent: '#ffb38a', onAccent: '#2b1420' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 26 }, radius: { control: 999, card: 20 } } }
export const samples = { './kinds': [{ name: 'Sleep', ink: '#8f7fe8' }, { name: 'Work', ink: '#ffb38a' }, { name: 'Family', ink: '#ff8fab' }, { name: 'Meals', ink: '#ffe08a' }, { name: 'Moving', ink: '#7fdcc0' }] }
const PLAN = [[0, 27, 's1'], [27, 30, 's5'], [30, 33, 's4'], [36, 50, 's2'], [50, 54, 's4'], [54, 70, 's2'], [70, 76, 's3'], [76, 80, 's4'], [80, 86, 's3'], [92, 96, 's1']]
const FIRST = Array.from({ length: 96 }, (_, q) => PLAN.find(([a, b]) => q >= a && q < b)?.[2] ?? ''), MORE = ['#8ad2ff', '#c9e27a', '#f3a6e8', '#d6c2a8']
const at = q => `${String(Math.floor(q / 4) % 24).padStart(2, '0')}:${String((q % 4) * 15).padStart(2, '0')}`, long = q => q % 4 ? `${Math.floor(q / 4) ? `${Math.floor(q / 4)} h ` : ''}${(q % 4) * 15} min` : `${q / 4} h`

export default function DayRing() {
  const n = screen.narrow, kinds = useRecords('./kinds')
  const [slots, setSlots] = useSaved('slots', FIRST)
  const [brush, setBrush] = useState('s2')
  const [name, setName] = useState('')
  const [span, setSpan] = useState(null)
  const last = useRef(null), d = new Date(useNow(15000)), q0 = Math.floor((d.getHours() * 60 + d.getMinutes()) / 15), size = n ? screen.width - 28 : Math.min(screen.height - 64, 700), R = size / 2, thick = n ? 46 : 78, r = R - thick / 2 - (n ? 4 : 8)
  // Neighbouring quarters of the same kind are one arc, also over midnight.
  const runs = useMemo(() => { const l = []; for (let q = 0; q < 96; q++) { const p = l.at(-1); if (p && p.kind === slots[q]) p.to = q + 1; else l.push({ kind: slots[q], from: q, to: q + 1 }) } if (l.length > 1 && l[0].kind === l.at(-1).kind) { l[0] = { ...l[0], from: l.at(-1).from - 96 }; l.pop() } return l }, [slots])
  const slotAt = e => Math.floor((((Math.atan2(e.y - e.h / 2, e.x - e.w / 2) * 180 / Math.PI + 90 + 360) % 360) / 360) * 96) % 96
  const paint = (a, b) => { const next = [...slots], step = ((b - a + 144) % 96) - 48, way = Math.sign(step); for (let i = 0; i <= Math.abs(step); i++) next[(a + way * i + 192) % 96] = brush; setSlots(next) }
  const drag = e => {
    if (Math.hypot(e.x - e.w / 2, e.y - e.h / 2) < R * 0.35 && e.phase === 'start') { last.current = null; return }
    const q = slotAt(e); if (e.phase === 'start') { last.current = q; setSpan(null); return }
    if (last.current === null || e.phase === 'end') { last.current = null; return }
    if (q !== last.current) { paint(last.current, q); last.current = q; setSpan(q) }
  }
  const press = e => { if (Math.hypot(e.x - e.w / 2, e.y - e.h / 2) > R * 0.5) paint(slotAt(e), slotAt(e)) }
  const nowRun = runs.find(s => (q0 >= s.from && q0 < s.to) || (q0 - 96 >= s.from && q0 - 96 < s.to)) ?? runs[0], kind = kinds.get(nowRun.kind), ends = (nowRun.to + 96) % 96, left = ((nowRun.to + 96) % 96 * 15 - d.getHours() * 60 - d.getMinutes() + 1440) % 1440 || 1440, next = kinds.get(slots[ends])
  const pt = (a, rr) => [R + Math.cos(a) * rr, R + Math.sin(a) * rr], turn = m => (m / 1440 * 360 - 90) * Math.PI / 180, hand = turn(d.getHours() * 60 + d.getMinutes()), total = id => slots.filter(s => s === id).length
  const make = () => { if (name.trim()) setBrush(kinds.add({ name: name.trim(), ink: MORE[kinds.length % MORE.length] })); setName('') }
  const drop = id => { setSlots(slots.map(s => s === id ? '' : s)); kinds.remove(id); if (brush === id) setBrush('') }
  const row = (id, words, ink) => { const on = brush === id, t = total(id); return (
    <Row key={id} w="fill" h={n ? 48 : 52} gap={14} pad={[14, 0]} radius={16} bg={on ? 'raised' : undefined} onPress={() => setBrush(id)} label={`Paint ${words}`} hover={{ bg: 'raised' }}>
      <Col w={on ? 28 : 18} h={18} radius={9} bg={ink} border="line" borderW={id ? 0 : 1.5} motion="spring" /><Text grow size="lg" weight={600}>{words}</Text><Text color="muted">{long(t)}</Text>
      {on && id && <Icon name="trash" size={16} color="muted" label={`Remove ${words}`} onPress={() => drop(id)} />}
    </Row>) }
  const Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="center" justify={n ? 'start' : 'center'} gap={n ? 20 : 72} pad={n ? 14 : 32}>
      <Stack w={size} h={size} align="center" justify="center">
        <Draw x={0} y={0} w={size} h={size} label="Day: choose a colour, then drag round the ring" cursor="pointer" onDrag={drag} onPress={press}>
          <Circle cx={R} cy={R} r={r} stroke="surface" strokeW={thick} />
          {runs.filter(s => kinds.get(s.kind)).map(s => <Arc key={s.from} cx={R} cy={R} r={r} from={s.from * 3.75 - 90 + 0.5} to={s.to * 3.75 - 90 - 0.5} stroke={kinds.get(s.kind).ink} strokeW={thick} cap="butt" />)}
          {Array.from({ length: 24 }, (_, h) => { const a = turn(h * 60), big = h % 6 === 0, [x1, y1] = pt(a, r - thick / 2 - 8), [x2, y2] = pt(a, r - thick / 2 - (big ? 0 : 14)), [lx, ly] = pt(a, r - thick / 2 - (n ? 20 : 26)); return big || (!n && h % 3 === 0) ? <Label key={h} x={lx} y={ly} anchor="center" base="middle" size={big ? 16 : 13} weight={big ? 700 : 400} color={big ? 'text' : 'muted'}>{h}</Label> : <Line key={h} x1={x1} y1={y1} x2={x2} y2={y2} stroke="line" strokeW={2} /> })}
          {(() => { const [x1, y1] = pt(hand, r - thick / 2 - 4), [x2, y2] = pt(hand, R - 1); return <><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="bg" strokeW={9} /><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffffff" strokeW={4} /></> })()}
        </Draw>
        <Col w={size * 0.46} align="center" gap={2}>
          <Text size={n ? 27 : 44} weight={700} leading={1.1} align="center" color={kind?.ink ?? 'text'} lines={1}>{span !== null ? at(span) : kind?.name ?? 'Free'}</Text>
          <Text size={n ? 14 : 17} align="center">{long(Math.round(left / 15)) === '0 h' ? 'Ending now' : `until ${at(ends)}`}</Text>
          {next && !n && <Text color="muted" align="center">then {next.name.toLowerCase()}</Text>}
        </Col>
      </Stack>
      <Col w={n ? '100%' : 330} gap={2}>
        {kinds.map(k => row(k.id, k.name, k.ink))}{row('', 'Free', 'bg')}
        <Space h={12} /><Input placeholder="Another colour for…" value={name} onChange={setName} onEnter={make} end={<Icon name="plus" size={18} label="Add a colour" onPress={make} />} />
        <Text size="sm" color="muted" align={n ? 'center' : 'start'}>Choose a colour, then drag round the ring.</Text>
      </Col>
    </Side>
  )
}
