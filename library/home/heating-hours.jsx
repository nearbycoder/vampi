export const page = { title: 'Heating hours', icon: 'thermometer', about: 'Paint the week warm or cool, room by room', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f0f1f3', line: '#d9dce1', text: '#111318', muted: '#5f6673', accent: '#111318', onAccent: '#ffffff', bad: '#c2361c', good: '#1f7a55' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 0, card: 0 }, sizes: { sm: 13, md: 15, lg: 18 } } }
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], TEMPS = [15, 16, 17, 18, 19, 20, 21, 22, 23]
const HEAT = ['#c9dcef', '#dbe7ee', '#efeee2', '#f9e6bd', '#fbd28a', '#f8b55a', '#f29138', '#e66a26', '#cf431c'], heat = t => HEAT[Math.max(0, Math.min(8, t - 15))]
// A day as 24 temperatures, from runs such as '16x6 21x2'.
const day = s => s.split(' ').flatMap(r => { const [t, n] = r.split('x').map(Number); return Array.from({ length: n }, () => t) })
const work = '17x6 21x2 17x8 21x6 17x2', home = '17x7 20x2 21x13 17x2'
const START = {
  'Living room': [work, work, work, work, '17x6 21x2 17x7 21x8 17x1', home, home].map(day), Bedroom: Array.from({ length: 7 }, (_, i) => day(i > 4 ? '16x21 18x3' : '16x6 18x1 16x14 18x3')),
  Bathroom: Array.from({ length: 7 }, (_, i) => day(i > 4 ? '17x7 22x3 18x10 21x2 17x2' : '17x5 23x2 18x13 21x2 17x2')), Study: [work, work, work, work, work].map(() => day('16x8 20x9 16x7')).concat([day('16x24'), day('16x24')]) }

export default function HeatingHours() {
  const [plan, setPlan] = useSaved('plan', START)
  const [area, setArea] = useSaved('area', { 'Living room': 28, Bedroom: 16, Bathroom: 7, Study: 12 })
  const [out, setOut] = useSaved('out', 4)
  const [price, setPrice] = useSaved('price', 12)
  const [room, setRoom] = useState('Living room')
  const [brush, setBrush] = useState(21)
  const [held, setHeld] = useState(null)
  const [old, setOld] = useState(null)
  const [name, setName] = useState(null)
  const rooms = Object.keys(plan), week = plan[room] ?? plan[rooms[0]], tall = screen.narrow, cols = tall ? 7 : 24, rows = tall ? 24 : 7
  // Heat lost in an hour: the floor area times how much warmer it is than outside. 1.6 W for a square metre and degree.
  const use = (w, m2) => w.flat().reduce((a, t) => a + Math.max(0, t - out) * m2 * 1.6 / 1000, 0)
  const total = rooms.reduce((a, r) => a + use(plan[r], area[r] ?? 12), 0), flat = rooms.reduce((a, r) => a + Math.max(0, 21 - out) * (area[r] ?? 12) * 1.6 * 168 / 1000, 0), saved = flat ? Math.round((1 - total / flat) * 100) : 0
  const paint = e => {
    if (e.phase === 'end') return setHeld(null)
    const c = Math.max(0, Math.min(cols - 1, Math.floor(e.x / e.w * cols))), r = Math.max(0, Math.min(rows - 1, Math.floor(e.y / e.h * rows))), [d, h] = tall ? [c, r] : [r, c]
    if (e.phase !== 'move') { setOld(plan); setHeld([d, h]) }
    const [d0, h0] = e.phase === 'move' && held ? held : [d, h], [a, b] = [Math.min(d0, d), Math.max(d0, d)], [k, l] = [Math.min(h0, h), Math.max(h0, h)]
    setPlan({ ...plan, [room]: week.map((x, i) => i < a || i > b ? x : x.map((t, j) => j < k || j > l ? t : brush)) })
  }
  const add = () => { const n = name.trim(); if (n && !plan[n]) { setPlan({ ...plan, [n]: Array.from({ length: 7 }, () => day(work)) }); setArea({ ...area, [n]: 12 }); setRoom(n) } setName(null) }
  const drop = () => { const { [room]: _, ...rest } = plan; setOld(plan); setPlan(rest); setRoom(Object.keys(rest)[0]) }
  const now0 = new Date(now()), nowDay = (now0.getUTCDay() + 6) % 7, nowHour = now0.getUTCHours(), H = tall ? 24 * 22 : Math.min(420, screen.height - 380)
  return (
    <Col w="fill" minH={screen.height} pad={tall ? [14, 20] : [48, 40]} gap={tall ? 20 : 28}>
      <Row w="fill" gap={tall ? 16 : 30} wrap align="end">
        {rooms.map(r => <Text key={r} size={tall ? 22 : 34} weight={700} track={-0.8} leading={1.1} color={r === room ? 'text' : '#8a909b'} onPress={() => setRoom(r)}>{r}</Text>)}
        <Button kind="quiet" icon="plus" label="Add a room" onPress={() => setName('')} />
      </Row>
      {name !== null && <Input focus w={280} placeholder="Name of the room" value={name} onChange={setName} onEnter={add} />}
      <Row w="fill" gap={10} align="stretch">
        <Col w={34} gap={0} h={H}>{tall ? Array.from({ length: 24 }, (_, h) => <Row key={h} grow={1}><Text size={12} color={h === nowHour ? 'text' : 'muted'} weight={h === nowHour ? 700 : 400}>{h}</Text></Row>) : DAYS.map((d, i) => <Row key={d} grow={1}><Text weight={i === nowDay ? 700 : 400}>{d}</Text></Row>)}</Col>
        <Col grow gap={8}>
          <Draw w="fill" h={H} onPress={e => paint({ ...e, phase: 'tap' })} onDrag={paint} label={`${room}, hour by hour`} cursor="crosshair">
            {({ w, h }) => { const cw = w / cols, ch = h / rows
              return week.flatMap((x, d) => x.map((t, j) => { const [c, r] = tall ? [d, j] : [j, d], first = j === 0 || x[j - 1] !== t
                return <Fragment key={d + '-' + j}><Rect x={c * cw} y={r * ch} w={cw + (tall ? -2 : 0.6)} h={ch + (tall ? 0.6 : -2)} fill={heat(t)} motion="smooth" />{first && <Label x={c * cw + 7} y={r * ch + (tall ? 12 : ch / 2)} base="middle" size={13} weight={600}>{`${t}°`}</Label>}{d === nowDay && j === nowHour && <Rect x={c * cw + 1.5} y={r * ch + 1.5} w={cw - 4} h={ch - 4} stroke="text" strokeW={3} />}</Fragment> })) }}
          </Draw>
          {tall ? <Row w="fill">{DAYS.map((d, i) => <Text key={d} grow size={12} weight={i === nowDay ? 700 : 400}>{d}</Text>)}</Row> : <Row w="fill">{[0, 3, 6, 9, 12, 15, 18, 21].map(h => <Text key={h} grow size="sm" color="muted">{h}:00</Text>)}</Row>}
        </Col>
      </Row>
      <Row w="fill" gap={0}>{TEMPS.map(t => <Col key={t} grow gap={6} onPress={() => setBrush(t)} label={`Paint ${t} degrees`}><Col w="fill" h={tall ? 40 : 44} bg={heat(t)} border={t === brush ? 'text' : heat(t)} borderW={4} /><Text size={tall ? 13 : 15} weight={t === brush ? 700 : 400}>{t}°</Text></Col>)}</Row>
      <Grid cols={tall ? 1 : [330, 'fill', 300]} gap={[40, 18]}>
        <Col gap={2}><Text size={44} weight={700} track={-1.5} leading={1.05}>{Math.round(total)} kWh</Text><Text color="muted">a week for the whole house, €{(total * price / 100).toFixed(0)}. {saved > 0 ? `${saved}% less than 21° all day.` : 'More than 21° all day.'}</Text></Col>
        <Col gap={8}><Row gap={8} wrap><Button kind="outline" onPress={() => { setOld(plan); setPlan({ ...plan, [room]: week.map((x, i) => i < 5 ? week[0] : x) }) }}>Monday for all workdays</Button><Button kind="outline" icon="undo" off={!old} onPress={() => { setPlan(old); setOld(null); if (!old[room]) setRoom(Object.keys(old)[0]) }}>Undo</Button>{rooms.length > 1 && <Button kind="quiet" onPress={drop}>Remove {room.toLowerCase()}</Button>}</Row><Text size="sm" color="muted">Drag across hours and days to paint them.</Text></Col>
        <Col gap={8} w="fill">{[[`${room}, m²`, area[room] ?? 12, 2, 120, v => setArea({ ...area, [room]: v })], ['Outside, °C', out, -20, 14, setOut], ['Cents a kWh', price, 1, 80, setPrice]].map(([l, v, min, max, f]) => <Row key={l} w="fill"><Text grow lines={1}>{l}</Text><Stepper value={v} min={min} max={max} onChange={f} /></Row>)}</Col>
      </Grid>
    </Col>
  )
}
