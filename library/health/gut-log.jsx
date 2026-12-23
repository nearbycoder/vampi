export const page = { title: 'Gut log', icon: 'clipboard', about: 'Seven forms, one press, a quiet record', style: {
  dark: false, colors: { bg: '#ece5d8', surface: '#f7f2e8', raised: '#ddd3c0', line: '#c8baa1', text: '#33271a', muted: '#75634c', accent: '#6b4a2b', onAccent: '#f7f2e8' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { sm: 14, md: 15, lg: 18 }, radius: { control: 4, card: 6 } } }

const FORMS = ['Separate lumps', 'Lumpy', 'Cracked', 'Smooth', 'Soft pieces', 'Mushy', 'Liquid'], WITH = ['Urgent', 'Straining', 'Cramps', 'Bloated', 'Blood seen']
const P = [[0, 430, 4], [1, 440, 3], [1, 1130, 4], [2, 455, 4], [3, 890, 2], [5, 480, 1], [6, 425, 4], [6, 700, 5], [6, 1010, 6], [7, 450, 6], [7, 610, 7], [8, 520, 5], [9, 435, 4], [11, 465, 3], [12, 445, 4], [13, 450, 4]]
export const samples = { './log': P.map(([ago, at, form], i) => ({ day: today(-ago), at, form, with: i === 10 ? ['Cramps', 'Urgent'] : i === 5 ? ['Straining'] : [] })) }
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

// Seven plain drawings on a square of 60.
function Form({ n, size, color }) {
  const c = color, s = { stroke: c, strokeW: 3 }
  return (
    <Draw w={size} h={size} view={[60, 60]}>
      {n === 1 && [[16, 20], [36, 15], [45, 33], [24, 38], [38, 47]].map(([x, y]) => <Circle key={x} cx={x} cy={y} r={6.5} fill={c} />)}
      {n === 2 && <Path d="M10 34C6 26 14 20 20 24C22 17 32 16 34 23C40 16 52 20 50 29C56 34 50 43 43 39C40 46 30 45 28 39C22 46 11 43 10 34Z" fill={c} />}
      {n === 3 && <><Rect x={7} y={21} w={46} h={18} r={9} fill={c} />{[18, 28, 38].map((x, i) => <Path key={x} d={`M${x} ${i % 2 ? 39 : 21}l3 ${i % 2 ? -8 : 8}`} stroke="surface" strokeW={2.4} />)}</>}
      {n === 4 && <Path d="M9 36C16 22 26 24 32 31C38 38 46 36 51 25" stroke={c} strokeW={14} />}
      {n === 5 && [[17, 22, 9], [40, 20, 7], [30, 40, 10], [48, 39, 6]].map(([x, y, r]) => <Rect key={x} x={x - r} y={y - r * 0.8} w={r * 2} h={r * 1.6} r={r * 0.7} fill={c} />)}
      {n === 6 && <Path d="M8 38C3 30 12 27 14 24C13 15 25 16 28 20C33 12 44 16 43 23C52 22 57 31 51 36C54 45 42 47 38 43C33 49 24 48 22 43C16 47 8 44 8 38Z" {...s} fill={c + '/35'} />}
      {n === 7 && <>{[20, 31, 42].map((y, i) => <Path key={y} d={`M${8 + i * 3} ${y}q6 -7 12 0t12 0t12 0`} {...s} />)}</>}
    </Draw>
  )
}

export default function GutLog() {
  const log = useRecords('./log')
  const [id, setId] = useState(null)
  const narrow = screen.narrow, d = new Date(now()), all = log.by('day'), one = log.get(id), days = Array.from({ length: 14 }, (_, i) => today(i - 13))
  const week = log.filter(e => e.day > today(-7)), mid = week.filter(e => e.form > 2 && e.form < 6).length, last = [...all].sort((a, b) => (a.day + clock(a.at) > b.day + clock(b.at) ? 1 : -1)).at(-1)
  const gapDays = last ? Math.round((new Date(today() + 'T12:00:00Z') - new Date(last.day + 'T12:00:00Z')) / 864e5) : 0
  const add = form => setId(log.add({ day: today(), at: d.getUTCHours() * 60 + d.getUTCMinutes(), form, with: [] }))
  const W = screen.width - (narrow ? 32 : 120), H = narrow ? 300 : 360, col = (W - 56) / 14, y = f => 18 + (f - 1) * (H - 62) / 6, dot = narrow ? 8 : 13
  const press = e => { const near = log.filter(x => x.day >= days[0]).map(x => [x.id, Math.hypot(56 + (days.indexOf(x.day) + 0.2 + x.at / 1440 * 0.6) * col - e.x, y(x.form) - e.y)]).sort((a, b) => a[1] - b[1])[0]; setId(near && near[1] < 26 ? near[0] : null) }
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 22] : [60, 44]} gap={narrow ? 20 : 30} justify="between">
      <Col gap={4}>
        <Text size={narrow ? 28 : 42} weight={600} leading={1.1}>{!last ? 'Nothing logged yet' : gapDays > 1 ? `${gapDays} days since the last` : gapDays === 1 ? 'Last one yesterday' : `Last one at ${clock(last.at)}`}</Text>
        <Text color="muted" size={narrow ? 15 : 17}>{week.length} in seven days, {mid} of them in the middle band</Text>
      </Col>
      <Draw w={W} h={H} onPress={press} label="Two weeks by form" cursor="pointer">
        <Rect x={44} y={y(2.5)} w={W - 44} h={y(5.5) - y(2.5)} r={6} fill="surface" />
        {[1, 2, 3, 4, 5, 6, 7].map(f => <Fragment key={f}><Label x={26} y={y(f)} anchor="end" base="middle" size={14} weight={600} color="muted">{f}</Label><Line x1={44} x2={W} y1={y(f)} y2={y(f)} stroke="line" strokeW={0.8} /></Fragment>)}
        {days.map((x, i) => (!narrow || i % 2 === 1) && <Label key={x} x={56 + (i + 0.5) * col} y={H - 8} anchor="center" size={12} weight={x === today() ? 700 : 400} color={x === today() ? 'text' : 'muted'}>{narrow ? +x.slice(8) : `${DAYS[new Date(x + 'T12:00:00Z').getUTCDay()]} ${+x.slice(8)}`}</Label>)}
        {log.filter(e => e.day >= days[0]).map(e => { const x = 56 + (days.indexOf(e.day) + 0.2 + e.at / 1440 * 0.6) * col; return <Fragment key={e.id}>
          {e.id === id && <Circle cx={x} cy={y(e.form)} r={dot + 6} stroke="text" strokeW={1.6} />}
          <Circle cx={x} cy={y(e.form)} r={dot} fill="accent" />{e.with.length > 0 && <Circle cx={x} cy={y(e.form)} r={dot * 0.38} fill="surface" />}</Fragment> })}
      </Draw>
      {one ? (
        <Row w="fill" gap={12} wrap pad={narrow ? 12 : [18, 14]} bg="surface" radius={8}>
          <Form n={one.form} size={52} color="accent" /><Col minW={130}><Text weight={700}>{FORMS[one.form - 1]}</Text><Text size="sm" color="muted">{DAYS[new Date(one.day + 'T12:00:00Z').getUTCDay()]} {+one.day.slice(8)}, {clock(one.at)}</Text></Col>
          {WITH.map(w => { const has = one.with.includes(w); return <Button key={w} size="sm" kind={has ? 'primary' : 'outline'} onPress={() => log.put(id, { with: has ? one.with.filter(x => x !== w) : [...one.with, w] })}>{w}</Button> })}
          <Button size="sm" kind="quiet" icon="trash" label="Remove" onPress={() => { log.remove(id); setId(null) }} /><Button size="sm" kind="outline" onPress={() => setId(null)}>Done</Button>
        </Row>) : <Text color="muted">Press a form to log it now. Press a dot to add to it.</Text>}
      <Grid cols={narrow ? 4 : 7} gap={narrow ? 8 : 12}>
        {FORMS.map((f, i) => (
          <Col key={f} w="fill" h={narrow ? 98 : 124} align="center" justify="center" gap={4} radius={8} border="line" bg={i > 1 && i < 5 ? 'surface' : undefined} hover={{ border: 'accent' }} onPress={() => add(i + 1)} label={`Log form ${i + 1}, ${f}`}>
            <Form n={i + 1} size={narrow ? 46 : 62} color="accent" /><Text size={narrow ? 11 : 13} weight={500} align="center">{f}</Text>
          </Col>))}
      </Grid>
    </Col>
  )
}
