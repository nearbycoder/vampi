export const page = { title: 'Focus rosette', icon: 'flower', about: 'Each stretch of work engraves one ring of the day’s note', style: {
  dark: false, colors: { bg: '#eef3e8', surface: '#f8fbf4', raised: '#dce6d3', line: '#b9c9ae', text: '#17402f', muted: '#56705f', accent: '#1d6a4b', onAccent: '#f5faf0' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 28 }, radius: { control: 999, card: 4 } } }
export const samples = { './rings': [
  { day: today(), min: 25, what: 'Budget' }, { day: today(), min: 40, what: 'Chapter four' }, { day: today(), min: 25, what: 'Mail' }, { day: today(-1), min: 50, what: 'Chapter four' }, { day: today(-1), min: 25, what: 'Mail' }, { day: today(-1), min: 50, what: 'Chapter four' }, { day: today(-1), min: 15, what: 'Accounts' }, { day: today(-2), min: 50, what: 'Interviews' }, { day: today(-2), min: 50, what: 'Interviews' },
  { day: today(-3), min: 25, what: 'Reading' }, { day: today(-3), min: 25, what: 'Mail' }, { day: today(-3), min: 40, what: 'Slides' }, { day: today(-5), min: 90, what: 'Chapter three' }, { day: today(-6), min: 25, what: 'Mail' }, { day: today(-6), min: 50, what: 'Slides' }] }
const INKS = ['#1d6a4b', '#a5324a', '#2f5d8c', '#8a5a1e', '#5a4a8a', '#1b7a80'], DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], two = v => String(v).padStart(2, '0')
// A ring is a few waves around a circle, each turned a little from the last, as on banknotes. Longer work swings wider.
function ring(c, inner, min, k, part = 1, fine = 1) {
  const petals = 6 + (k * 5) % 13, thick = 10 + Math.min(90, min) * 0.62, r = inner + thick / 2, out = [], steps = Math.round(petals * 14 * fine)
  for (let j = 0; j < (fine < 1 ? 3 : 6); j++) { let d = ''; const last = Math.round(steps * part), off = j * Math.PI / (fine < 1 ? 3 : 6); for (let i = 0; i <= last; i++) { const a = i / steps * 2 * Math.PI, q = r + Math.sin(a * petals + off) * thick / 2 * (0.72 + 0.28 * Math.cos(a * 3 + k)); d += `${i ? 'L' : 'M'}${(c + Math.sin(a) * q).toFixed(1)} ${(c - Math.cos(a) * q).toFixed(1)}` } out.push(d) }
  return { d: out.join(''), outer: inner + thick }
}
// The rings of a day one around the other, made to fit a radius.
function rosette(list, c, room, live) { const all = live ? [...list, live] : list, hole = room > 60 ? 60 : 4, whole = all.reduce((a, r) => a + 15 + Math.min(90, r.min) * 0.62, 0) || 1, z = Math.min(2.8, (room - hole) / whole); let at = hole / z; return { z, rings: all.map((r, k) => { const q = ring(c / z, at, r.min, k + 1, r === live ? Math.max(0.004, live.part) : 1, room < 60 ? 0.5 : 1); at = q.outer + 5; return { ...q, k } }) } }

export default function FocusRosette() {
  const n = screen.narrow, rings = useRecords('./rings')
  const [goal, setGoal] = useSaved('goal', 25)
  const [what, setWhat] = useSaved('what', 'Chapter four')
  const [from, setFrom] = useSaved('from', null)
  const [held, setHeld] = useSaved('held', 0)
  const [day, setDay] = useState(today())
  const t = useNow(from ? 1000 : 10000), ms = Math.min(goal * 6e4, held + (from ? t - from : 0)), part = ms / (goal * 6e4), left = Math.ceil((goal * 6e4 - ms) / 1000), here = day === today(), list = rings.where({ day }), live = here && ms > 0 ? { min: goal, part } : null
  const size = n ? screen.width - 28 : Math.min(screen.height - 60, 680), all = useMemo(() => rosette(list, size / 2, size / 2 - 6, live), [JSON.stringify(list), size, live && Math.round(part * 600), goal])
  const keep = () => { const min = Math.round(ms / 6e4); if (min > 0) rings.add({ day: today(), min, what: what.trim() || 'Work' }); setFrom(null); setHeld(0) }
  useEffect(() => { if (from && part >= 1) { keep(); app.notify('One more ring is done') } }, [part >= 1])
  const press = () => { setDay(today()); if (from) { setHeld(held + now() - from); setFrom(null) } else setFrom(now()) }
  const sum = l => l.reduce((a, r) => a + r.min, 0), long = m => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim() : `${m} min`, week = Array.from({ length: 7 }, (_, i) => today(i - 6)), by = Object.entries(Object.groupBy(list, r => r.what)).map(([k, l]) => [k, sum(l)]).sort((a, b) => b[1] - a[1])
  const C = size / 2, Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="center" justify={n ? 'start' : 'center'} gap={n ? 16 : 56} pad={n ? 14 : 30}>
      <Stack w={size} h={size} align="center" justify="center">
        <Draw x={0} y={0} w={size} h={size} view={[size / all.z, size / all.z]} label={`${list.length} rings, ${long(sum(list))}`}>
          {all.rings.map(r => <Path key={r.k} d={r.d} stroke={INKS[r.k % INKS.length]} strokeW={0.9 / Math.max(0.6, all.z)} opacity={0.85} />)}
          {!all.rings.length && <Circle cx={C / all.z} cy={C / all.z} r={C / all.z * 0.8} stroke="line" strokeW={1} dash={[2, 6]} />}
        </Draw>
        <Col w={104} h={104} radius={52} align="center" justify="center" gap={0} bg="bg" border="accent" borderW={1.5}><Text size={27} font="didone" weight={700} leading={1}>{sum(list) + (here ? Math.floor(ms / 6e4) : 0)}</Text><Text size="xs" color="muted">minutes</Text></Col>
      </Stack>
      <Col w={n ? '100%' : 360} gap={n ? 16 : 24}>
        {here ? <Col gap={6}><Entry w="fill" size={n ? 20 : 24} label="What this ring is for" placeholder="What is this ring for?" value={what} onChange={setWhat} /><Text size={n ? 60 : 86} font="didone" leading={1} track={-2}>{two(Math.floor(left / 60))}:{two(left % 60)}</Text></Col>
          : <Col gap={2}><Text size={n ? 34 : 46} font="didone">{DAYS[new Date(Date.parse(day)).getUTCDay()]} {+day.slice(8)}</Text><Text color="muted">{list.length ? `${long(sum(list))} in ${list.length} ${list.length === 1 ? 'ring' : 'rings'}` : 'A day without a ring'}</Text></Col>}
        {here && <Row gap={6} w="fill"><Button size="lg" kind="primary" icon={from ? 'pause' : 'play'} onPress={press}>{from ? 'Rest' : ms ? 'Go on' : 'Begin a ring'}</Button>{ms > 0 ? <Button size="lg" kind="outline" onPress={keep}>{ms < 3e4 ? 'Let it go' : 'Close it here'}</Button> : [15, 25, 50, 90].map(m => <Button key={m} size="lg" w={46} pad={0} kind={goal === m ? 'plain' : 'quiet'} onPress={() => setGoal(m)}>{m}</Button>)}</Row>}
        <Col gap={0}>{by.map(([k, m]) => <Row key={k} w="fill" minH={38} gap={10} border="line" borders="t"><Text grow lines={1}>{k}</Text><Text color="muted">{long(m)}</Text></Row>)}{list.length > 0 && <Row w="fill" minH={38} border="line" borders="t"><Text size="sm" color="muted" onPress={() => rings.remove(list.at(-1).id)}>Take off the last ring</Text></Row>}</Col>
        <Row w="fill" justify="between">{week.map(d => { const l = rings.where({ day: d }), r = rosette(l, 20, 20); return <Col key={d} w={46} align="center" gap={4} pad={[0, 6]} radius={6} bg={d === day ? 'raised' : undefined} onPress={() => setDay(d)} label={`${+d.slice(8)}: ${long(sum(l))}`}><Draw w={40} h={40} view={[40 / r.z, 40 / r.z]}>{l.length ? r.rings.map(q => <Path key={q.k} d={q.d} stroke={INKS[q.k % INKS.length]} strokeW={0.7 / r.z} />) : <Circle cx={20 / r.z} cy={20 / r.z} r={3 / r.z} fill="line" />}</Draw><Text size="xs" color="muted">{DAYS[new Date(Date.parse(d)).getUTCDay()]}</Text></Col> })}</Row>
      </Col>
    </Side>
  )
}
