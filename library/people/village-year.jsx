export const page = { title: 'Village year', icon: 'calendar', about: 'Church, hall and field on one round calendar', style: {
  dark: false, colors: { bg: '#f1ead6', surface: '#faf5e6', raised: '#e4dabd', line: '#bfb28c', text: '#23301f', muted: '#5f6648', accent: '#2f5d34', onAccent: '#faf5e6', bad: '#a8361f' },
  fonts: { body: 'serif', title: 'slab' }, radius: { control: 3, card: 3 }, sizes: { md: 16, sm: 15 } } }
const M = 'January February March April May June July August September October November December'.split(' '), LONG = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const KINDS = { Church: '#8c2f2b', Hall: '#2f5d34', Field: '#c08a1e', School: '#2f5b86' }
export const samples = { './events': [['01-06', 'Three Kings supper', 'Church'], ['01-24', 'Seed swap', 'Hall'], ['02-02', 'Candles blessed', 'Church'], ['02-13', 'Quiz night', 'Hall'], ['03-20', 'Hedge laying', 'Field'], ['03-28', 'Easter breakfast', 'Church'], ['04-24', 'Spring clean of the beck', 'Field'], ['05-01', 'Maypole', 'School'], ['05-22', 'Plant sale', 'Hall'], ['06-19', 'Summer fair', 'Field'], ['07-03', 'School play', 'School'], ['08-14', 'Produce show', 'Hall'], ['09-05', 'First day of school', 'School'], ['09-25', 'Harvest home', 'Church'], ['10-16', 'Apple pressing', 'Field'], ['11-05', 'Bonfire', 'Field'], ['11-28', 'Advent wreaths', 'Church'], ['12-12', 'Carols at the pump', 'School'], ['12-24', 'Midnight service', 'Church'], ['12-31', 'Old year dance', 'Hall']].map(([day, what, kind]) => ({ day, what, kind })) }
const start = m => LONG.slice(0, m).reduce((a, b) => a + b, 0), angle = d => { const [m, n] = d.split('-').map(Number); return ((start(m - 1) + (n || 1) - 1) / 365) * 360 - 90 }

export default function Year() {
  const events = useRecords('./events', { sort: 'day' }), small = screen.narrow, now = today().slice(5)
  const [month, setMonth] = useState(Number(now.slice(0, 2)) - 1)
  const [only, setOnly] = useState('')
  const [draft, setDraft] = useState(null)
  const D = small ? screen.width - 20 : Math.min(screen.height - 50, screen.width - 480), C = D / 2, R = C - 4, pt = (r, a) => [C + r * Math.cos(a * Math.PI / 180), C + r * Math.sin(a * Math.PI / 180)]
  const shown = events.filter(e => !only || e.kind === only), list = shown.filter(e => Number(e.day.slice(0, 2)) - 1 === month), next = shown.find(e => e.day >= now) ?? shown[0]
  const r1 = R * .8, r0 = R * .5
  const away = e => { const n = Math.round((angle(e.day) - angle(now)) / 360 * 365); return n < 0 ? n + 365 : n }
  const press = e => { const a = (Math.atan2(e.y - C, e.x - C) * 180 / Math.PI + 450) % 360; setMonth(M.findIndex((_, i) => a < (start(i) + LONG[i]) / 365 * 360)) }
  const save = () => { const m = draft.day.match(/^(\d\d)-(\d\d)$/); if (!draft.what.trim() || !m || +m[1] < 1 || +m[1] > 12 || +m[2] < 1 || +m[2] > LONG[+m[1] - 1]) { app.notify('A name, and the day as 06-19'); return } const { id, ...f } = draft; id ? events.put(id, f) : events.add(f); setMonth(+m[1] - 1); setDraft(null) }
  const wedge = (a, b, q, r) => `M${pt(q, a).join(' ')}L${pt(r, a).join(' ')}A${r} ${r} 0 0 1 ${pt(r, b).join(' ')}L${pt(q, b).join(' ')}A${q} ${q} 0 0 0 ${pt(q, a).join(' ')}Z`
  const wheel = (
    <Stack w={D} h={D} align="center" justify="center">
      <Draw x={0} y={0} w={D} h={D} onPress={press} label="The year, a wedge for each month" cursor="pointer">
        <Circle cx={C} cy={C} r={R} stroke="text" strokeW={3} /><Circle cx={C} cy={C} r={R - 7} stroke="text" strokeW={1} />
        {M.map((m, i) => { const a = start(i) / 365 * 360 - 90, b = a + LONG[i] / 365 * 360, on = i === month, mid = (a + b) / 2, [x, y] = pt(R * .885, mid)
          return <Fragment key={m}><Path d={wedge(a, b, r0, r1)} fill={on ? 'accent' : ['#dfe3cf', '#cfdab8', '#e8d18b'][Math.min(2, Math.floor((1 - Math.abs(i - 6.5) / 6.5) * 3))]} stroke="bg" strokeW={3} motion="smooth" /><Label x={x} y={y} anchor="center" base="middle" font="slab" size={small ? 13 : 19} weight={on ? 700 : 500}>{m.slice(0, 3)}</Label></Fragment> })}
        {Array.from({ length: 73 }, (_, i) => { const a = i * 360 / 73 - 90, [x1, y1] = pt(r1 + 3, a), [x2, y2] = pt(r1 + 8, a); return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="muted" strokeW={1} /> })}
        {shown.map((e, i) => { const [x, y] = pt(r0 + (r1 - r0) * (.24 + i % 3 * .26), angle(e.day)), here = Number(e.day.slice(0, 2)) - 1 === month; return <Circle key={e.id} cx={x} cy={y} r={here ? (small ? 6 : 10) : small ? 4.5 : 7.5} fill={KINDS[e.kind]} stroke={here ? '#faf5e6' : 'bg'} strokeW={here ? 2.5 : 1.5} /> })}
        {(() => { const a = angle(now), [x1, y1] = pt(r0 - 12, a), [x2, y2] = pt(R - 9, a); return <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="bad" strokeW={3} /> })()}
      </Draw>
      <Col w={r0 * 1.5} align="center" gap={2}>{next && <><Text italic color="muted" size={small ? 13 : 16}>{away(next) === 0 ? 'Today' : away(next) === 1 ? 'Tomorrow' : `In ${away(next)} days`}</Text><Text font="title" size={small ? 19 : 30} weight={700} leading={1.08} align="center">{next.what}</Text><Text size={small ? 13 : 16}>{Number(next.day.slice(3))} {M[Number(next.day.slice(0, 2)) - 1]}</Text></>}</Col>
    </Stack>)
  const page2 = (
    <Col w={small ? 'fill' : 360} gap={small ? 16 : 24} pad={small ? [16, 0] : 0}>
      <Row w="fill" gap={8}><Text grow font="title" size={small ? 34 : 48} weight={700} leading={1}>{M[month]}</Text><Button kind="quiet" icon="chevron-left" label="Month before" onPress={() => setMonth((month + 11) % 12)} /><Button kind="quiet" icon="chevron-right" label="Month after" onPress={() => setMonth((month + 1) % 12)} /></Row>
      <Col w="fill" gap={0}>{list.map(e => <Row key={e.id} w="fill" gap={16} pad={[0, 10]} border="line" borders="t" align="start" onPress={() => setDraft(e)} label={`Change ${e.what}`} hover={{ bg: 'surface' }}><Text font="title" size={28} weight={700} w={42} leading={1.05} color={KINDS[e.kind]}>{Number(e.day.slice(3))}</Text><Col grow gap={0}><Text size={18} leading={1.3}>{e.what}</Text><Text size="sm" italic color="muted">{e.kind}</Text></Col></Row>)}
        {!list.length && <Text italic color="muted">Nothing is held in {M[month]}. The land rests.</Text>}</Col>
      <Button kind="primary" icon="plus" onPress={() => setDraft({ day: `${String(month + 1).padStart(2, '0')}-15`, what: '', kind: only || 'Hall' })}>Add to {M[month]}</Button>
      <Row gap={8} wrap>{Object.entries(KINDS).map(([k, c]) => <Row key={k} h={small ? 42 : 34} pad={[12, 0]} gap={8} border={only === k ? c : 'line'} borderW={only === k ? 2 : 1} onPress={() => setOnly(only === k ? '' : k)} label={`Only ${k}`}><Col w={11} h={11} radius={6} bg={c} /><Text>{k}</Text></Row>)}</Row>
    </Col>)
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 22 : 60} pad={small ? [10, 16] : 24}>{wheel}{page2}
      {draft && <Dialog title={draft.id ? 'Change' : 'A new date'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { events.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Write it in</Button></>}>
        <Row w="fill" gap={12}><Field w={110} label="Month-day" value={draft.day} onChange={day => setDraft({ ...draft, day })} /><Field grow label="What" value={draft.what} onChange={what => setDraft({ ...draft, what })} focus /></Row><Choice wide options={Object.keys(KINDS)} value={draft.kind} onChange={kind => setDraft({ ...draft, kind })} /></Dialog>}
    </Row>)
}
