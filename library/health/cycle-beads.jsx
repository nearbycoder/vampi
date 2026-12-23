export const page = { title: 'Cycle', icon: 'flower', about: 'A string of beads, one for each day', style: {
  dark: false, colors: { bg: '#f7ede8', surface: '#fff8f4', raised: '#eedbd3', line: '#dcc0b6', text: '#4a1525', muted: '#8a5560', accent: '#8f1d3a', onAccent: '#fff4f0' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 20, card: 8 } } }

const FLOW = ['None', 'Light', 'Medium', 'Heavy'], TAGS = ['Cramps', 'Tired', 'Headache', 'Tender', 'Clear mood', 'Low mood', 'Restless']
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const short = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`
const gap = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5)
const run = (from, flows) => flows.map((flow, i) => ({ id: today(i - from), flow, tags: i === 0 ? ['Cramps'] : [] }))
export const samples = { './days': [...run(101, [2, 3, 2, 1, 1]), ...run(73, [2, 3, 3, 2, 1]), ...run(43, [1, 3, 2, 1]), ...run(15, [2, 3, 2, 2, 1]), { id: today(-3), flow: 0, tags: ['Clear mood'] }, { id: today(-1), flow: 0, tags: ['Tired', 'Tender'] }] }

export default function Cycle() {
  const days = useRecords('./days')
  const [picked, setPicked] = useState(null)
  const bleed = days.by('id').filter(d => d.flow > 0).map(d => d.id)
  const starts = bleed.filter((d, i) => !i || gap(bleed[i - 1], d) > 5), start = starts.at(-1)
  const lengths = starts.slice(1).map((d, i) => gap(starts[i], d)), mean = lengths.length ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length) : 28
  const now1 = start ? gap(start, today()) + 1 : 0, n = Math.max(mean, now1), dayAt = i => start ? today(i - now1 + 1) : today(i)
  const at = picked ?? Math.max(0, now1 - 1), id = dayAt(at), day = days.get(id) ?? { flow: 0, tags: [] }, future = id > today()
  const put = f => days.put(id, { flow: day.flow, tags: day.tags, ...f })
  const size = screen.narrow ? screen.width - 24 : Math.min(660, screen.height - 70), c = size / 2, r = c - (screen.narrow ? 24 : 34), Flow = screen.narrow ? Col : Row
  const spot = i => { const a = (i / n * 340 - 80) * Math.PI / 180; return [c + r * Math.cos(a), c + r * Math.sin(a)] }
  const press = e => { let best = null, far = 40; for (let i = 0; i < n; i++) { const [x, y] = spot(i), d = Math.hypot(x - e.x, y - e.y); if (d < far) { far = d; best = i } } if (best !== null) setPicked(best) }
  const big = Math.min(screen.narrow ? 13 : 24, r * 2 * Math.PI / n / 2.15)
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 20 : 70} pad={screen.narrow ? [12, 20] : [44, 30]}>
      <Stack w={size} h={size} align="center" justify="center">
        <Draw x={0} y={0} w={size} h={size} onPress={press} label="Days of this cycle" cursor="pointer">
          <Arc cx={c} cy={c} r={r} from={-88} to={264} stroke="muted" strokeW={1.2} />
          {Array.from({ length: n }, (_, i) => {
            const [x, y] = spot(i), d = days.get(dayAt(i)), past = i < now1, flow = d?.flow ?? 0
            return <Fragment key={i}>
              {i === at && <Circle cx={x} cy={y} r={big + 6} stroke="accent" strokeW={1.5} fill="bg" />}
              <Circle cx={x} cy={y} r={flow ? big * (0.7 + flow * 0.1) : big * 0.68} fill={flow ? { from: ['', '#d0798a', '#ab3451', '#7d1430'][flow], to: ['', '#b95a6e', '#8f1d3a', '#560a1e'][flow], angle: 150 } : past ? { from: '#fffaf6', to: '#e8cfc5', angle: 150 } : 'bg'} stroke={flow ? 'accent' : 'line'} strokeW={1} />
              {d?.tags.length > 0 && <Circle cx={x} cy={y} r={2.6} fill={flow ? 'bg' : 'accent'} />}
            </Fragment>
          })}
        </Draw>
        <Col align="center" gap={2}>
          <Text size={screen.narrow ? 15 : 18} italic color="muted">Day</Text>
          <Text font="title" size={screen.narrow ? 110 : 190} leading={0.95}>{start ? now1 : '–'}</Text>
          <Text color="muted" size={screen.narrow ? 14 : 16}>{start ? `Next one expected around ${short(today(mean - now1 + 1))}` : 'Mark a first day to begin'}</Text>
        </Col>
      </Stack>
      <Col w={screen.narrow ? 'fill' : 360} gap={18}>
        <Row w="fill" align="baseline"><Text grow font="title" size={26}>{short(id)}</Text><Text color="muted" italic>{future ? 'still to come' : `day ${at + 1}`}</Text></Row>
        {future ? <Text color="muted">Days ahead stay empty until they arrive.</Text> : <>
          <Row w="fill" gap={8}>{FLOW.map((f, i) => (
            <Col key={f} grow align="center" gap={6} pad={[0, 10]} radius={10} border={day.flow === i ? 'accent' : 'line'} bg={day.flow === i ? 'surface' : undefined} onPress={() => put({ flow: i })} label={`Flow ${f}`}>
              <Stack w={24} h={24} align="center" justify="center"><Col w={10 + i * 4} h={10 + i * 4} radius={12} bg={['raised', '#d0798a', '#ab3451', '#6b0f27'][i]} border="muted" /></Stack><Text size={13}>{f}</Text>
            </Col>))}</Row>
          <Row w="fill" gap={6} wrap>{TAGS.map(t => { const has = day.tags.includes(t); return <Button key={t} size="sm" kind={has ? 'primary' : 'outline'} onPress={() => put({ tags: has ? day.tags.filter(x => x !== t) : [...day.tags, t] })}>{t}</Button> })}</Row>
        </>}
        <Col w="fill" gap={8} border="line" borders="t" pad={[16, 0, 0, 0]}>
          <Row w="fill"><Text grow italic color="muted">Earlier cycles</Text><Text color="muted" size="sm">about {mean} days</Text></Row>
          {lengths.slice(-5).map((l, i) => { const s = starts[starts.length - 1 - lengths.slice(-5).length + i]; return (
            <Row key={s} w="fill" gap={10}><Text w={54} size="sm">{short(s)}</Text>
              <Row grow gap={2}>{Array.from({ length: l }, (_, k) => <Col key={k} grow maxW={7} h={7} radius={4} bg={days.get(new Date(new Date(s + 'T12:00:00Z').getTime() + k * 864e5).toISOString().slice(0, 10))?.flow ? 'accent' : 'line'} />)}</Row><Text size="sm" w={20} align="right">{l}</Text></Row>) })}
        </Col>
      </Col>
    </Flow>
  )
}
