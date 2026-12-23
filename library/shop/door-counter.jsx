export const page = { title: 'Door Counter', icon: 'door', about: 'Tap for everyone who comes in and see the shape of the day', style: {
  dark: true, colors: { bg: '#110d1c', surface: '#1b1529', raised: '#2a2140', line: '#3d3159', text: '#f7f2ff', muted: '#a99cc4', accent: '#ff9d4d', onAccent: '#1c0f05', out: '#5b4a86' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { sm: 13, md: 15, lg: 19 }, radius: { control: 10, card: 0 }, control: { h: 42, touch: 50, pad: 16 } } }
const wave = (d, h) => Math.max(0, Math.round((d === 6 ? 34 : d === 0 ? 8 : 18) * (Math.exp(-((h - 12.4) ** 2) / 3) + 0.9 * Math.exp(-((h - 16.6) ** 2) / 4)) + (Math.sin(d * 7 + h * 3) + 1) * 2))
export const samples = { './days': Array.from({ length: 8 }, (_, i) => { const day = today(i - 7), wd = new Date(day + 'T00:00:00Z').getUTCDay(); return { id: day, came: Array.from({ length: 11 }, (_, k) => i === 7 && k > 0 ? 0 : i === 7 ? 6 : wave(wd, k + 9)), left: i === 7 ? 2 : null, sales: i === 7 ? 2 : Math.round((18 + (i * 5) % 9)) } }) }
const H0 = 9, HOURS = 11, DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], sum = l => l.reduce((a, b) => a + b, 0), nameOf = iso => DAY[new Date(iso + 'T00:00:00Z').getUTCDay()]
const EMPTY = Array.from({ length: HOURS }, () => 0)

export default function DoorCounter() {
  const days = useRecords('./days').by('id'), t = useNow(60000)
  const [shut, setShut] = useState([])
  const [at, setAt] = useState(null)
  const narrow = screen.narrow, d = new Date(t), slot = Math.max(0, Math.min(HOURS - 1, d.getHours() - H0)), now0 = days.get(today()) ?? { id: today(), came: EMPTY, left: 0, sales: 0 }, all = sum(now0.came), inside = Math.max(0, all - (now0.left ?? 0))
  const save = f => days.put(today(), { came: now0.came, left: now0.left ?? 0, sales: now0.sales, ...f })
  const come = () => { save({ came: now0.came.map((v, i) => i === slot ? v + 1 : v) }); setShut([...shut, 'in'].slice(-50)) }, go = () => { if (inside) { save({ left: (now0.left ?? 0) + 1 }); setShut([...shut, 'out'].slice(-50)) } }
  const undo = () => { const k = shut.at(-1); if (k === 'in') { const i = now0.came[slot] ? slot : now0.came.findLastIndex(v => v > 0); if (i >= 0) save({ came: now0.came.map((v, j) => j === i ? v - 1 : v) }) } else if (k === 'out') save({ left: Math.max(0, (now0.left ?? 0) - 1) }); setShut(shut.slice(0, -1)) }
  useKey(['up', 'space'], come); useKey('down', go)
  const week = days.filter(x => x.id <= today()).slice(-8), look = week.find(x => x.id === at), past = week.filter(x => x.id !== today()), usual = past.length ? sum(past.map(x => sum(x.came.slice(0, slot + 1)))) / past.length : 0, top = Math.max(1, ...week.flatMap(x => x.came))
  const conv = all ? Math.round(now0.sales / all * 100) : 0
  const ridges = (
    <Draw w="fill" h={narrow ? 300 : 440} label="Each day by the hour" onPress={e => { const i = Math.floor((e.y - 40) / ((e.h - 64) / Math.max(1, week.length))); const x = week[Math.max(0, Math.min(week.length - 1, i))]; setAt(x && x.id !== at ? x.id : null) }}>
      {({ w, h }) => { const L = narrow ? 42 : 96, gap = (h - 64) / Math.max(1, week.length), x = k => L + k / (HOURS - 1) * (w - L - 6), up = gap * 2.1; return (
        <>
          {[0, 3, 6, 9].map(k => <Fragment key={k}><Line x1={x(k)} x2={x(k)} y1={24} y2={h - 22} stroke="line" strokeW={1} dash={[2, 6]} /><Label x={x(k)} y={h - 4} anchor="center" size={12} color="muted">{H0 + k}</Label></Fragment>)}
          {week.map((q, i) => { const base = 40 + gap * (i + 1) - 6, me = q.id === today(), hot = at === q.id, pts = q.came.map((v, k) => [x(k), base - v / top * up]), line = pts.map(([a, b], k) => { if (!k) return `M${a} ${b}`; const [c, e] = pts[k - 1], m = (a + c) / 2; return `C${m} ${e} ${m} ${b} ${a} ${b}` }).join(''); return (
            <Fragment key={q.id}><Path d={`${line}L${x(HOURS - 1)} ${base}L${x(0)} ${base}Z`} fill={me || hot ? 'accent' : 'surface'} opacity={me || hot ? 0.9 : 1} /><Path d={line} stroke={me || hot ? 'accent' : 'muted'} strokeW={me ? 3 : 1.6} /><Label x={0} y={base} size={narrow ? 12 : 14} weight={me || hot ? 700 : 400} color={me || hot ? 'accent' : 'muted'}>{me ? 'Today' : narrow ? nameOf(q.id).slice(0, 3) : nameOf(q.id)}</Label></Fragment>) })}
        </>) }}
    </Draw>
  )
  const pads = (
    <Row w="fill" gap={narrow ? 10 : 14}>
      <Stack grow={2} h={narrow ? 168 : 230} radius={18} bg="accent" align="center" justify="center" onPress={come} press={{ opacity: 0.8 }} label="Somebody came in"><Col align="center" gap={0}><Icon name="arrow-down" size={narrow ? 38 : 56} color="onAccent" stroke={2.2} /><Text size={narrow ? 26 : 34} weight={700} color="onAccent">In</Text></Col></Stack>
      <Col grow={1} gap={narrow ? 10 : 14}><Stack w="fill" h={narrow ? 104 : 144} radius={18} bg="out" align="center" justify="center" onPress={go} press={{ opacity: 0.8 }} label="Somebody left"><Text size={narrow ? 22 : 26} weight={700}>Out</Text></Stack><Stack w="fill" h={narrow ? 54 : 72} radius={18} bg="raised" align="center" justify="center" onPress={shut.length ? undo : undefined} opacity={shut.length ? 1 : 0.6} label="Take the last one back"><Icon name="undo" size={22} /></Stack></Col>
    </Row>
  )
  const left = (
    <Col w={narrow ? 'fill' : 440} gap={narrow ? 16 : 26}>
      <Col gap={0}><Text color="muted" size="lg">In the shop now</Text><Text size={narrow ? 120 : 200} weight={700} leading={0.95} track={-6}>{inside}</Text></Col>
      {pads}
      <Row w="fill" gap={12}><Text grow size="lg">{now0.sales} of {all} bought something</Text><Text size="lg" color="accent" weight={700}>{conv}%</Text></Row>
      <Row gap={8}><Button icon="minus" label="One sale less" off={!now0.sales} onPress={() => save({ sales: now0.sales - 1 })} /><Button icon="plus" off={now0.sales >= all} onPress={() => save({ sales: now0.sales + 1 })}>A sale</Button></Row>
    </Col>
  )
  const right = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={16}>
      <Text size={narrow ? 24 : 32} weight={600} leading={1.15} maxW={560}>{look && look.id !== today() ? `${nameOf(look.id)}: ${sum(look.came)} came, busiest at ${H0 + look.came.indexOf(Math.max(...look.came))}` : `${all} so far. ${all >= usual ? 'More' : 'Fewer'} than the usual ${Math.round(usual)} by now`}</Text>
      {ridges}
    </Col>
  )
  return narrow ? <Col w="fill" minH={screen.height} pad={[18, 20]} gap={28}>{left}{right}</Col> : <Row w="fill" minH={screen.height} pad={[56, 44]} gap={72} align="center">{left}{right}</Row>
}
