export const page = { title: 'Slow hand', icon: 'wind', about: 'One hand, a very large dial, and no hurry', style: {
  dark: false, colors: { bg: '#f3e8e2', surface: '#fbf4f0', raised: '#ead9d0', line: '#d2bcb1', text: '#3d2a2a', muted: '#8c6f69', accent: '#d9502e', onAccent: '#fff6f1' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 28 }, radius: { control: 999, card: 20 } } }
export const samples = { './marks': [{ scale: 'day', at: 0.302, name: 'Up' }, { scale: 'day', at: 0.4375, name: 'Second coffee' }, { scale: 'day', at: 0.531, name: 'Lunch' }, { scale: 'day', at: 0.656, name: 'Light going' }, { scale: 'day', at: 0.948, name: 'Bed' }, { scale: 'week', at: 0.2, name: 'Pool' }, { scale: 'week', at: 0.77, name: 'Market' }, { scale: 'year', at: 0.61, name: 'Lake' }, { scale: 'year', at: 0.985, name: 'Quiet days' }] }

const DAYS = 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' '), MONTHS = 'January February March April May June July August September October November December'.split(' '), HOURS = 'twelve one two three four five six seven eight nine ten eleven'.split(' ')
const near = f => { const q = Math.round(f * 96) % 96, h = Math.floor(q / 4), part = q % 4, name = k => k % 24 === 0 ? 'midnight' : k % 24 === 12 ? 'noon' : HOURS[k % 12]; return part === 0 ? name(h) : part === 1 ? `quarter past ${name(h)}` : part === 2 ? `half past ${name(h)}` : `quarter to ${name(h + 1)}` }
const lead = f => (f < 0.08 ? 'Early' : f < 0.36 ? 'In the first half of' : f < 0.64 ? 'In the middle of' : f < 0.92 ? 'In the second half of' : 'At the end of')

export default function SlowHand() {
  const n = screen.narrow, marks = useRecords('./marks'), t = new Date(useNow(4000)), y = t.getFullYear(), leap = new Date(y, 1, 29).getMonth() === 1
  const [scale, setScale] = useSaved('scale', 'day')
  const [away, setAway] = useState(0)
  const [name, setName] = useState('')
  const from = useRef(0)
  const day = (t.getHours() * 60 + t.getMinutes() + t.getSeconds() / 60) / 1440, wd = (t.getDay() + 6) % 7, starts = MONTHS.map((_, m) => Math.round((new Date(y, m, 1) - new Date(y, 0, 1)) / 864e5)), whole = leap ? 366 : 365
  const real = scale === 'day' ? day : scale === 'week' ? (wd + day) / 7 : (starts[t.getMonth()] + t.getDate() - 1 + day) / whole, f = (((real + away) % 1) + 1) % 1
  // Only a part of the dial is on the page: the whole of it would be several times as wide.
  const W = screen.width, H = n ? 430 : screen.height - 240, turn = n ? 5.6 : 3.7, R = W * turn / (2 * Math.PI), cy = (n ? 130 : H * 0.34) + R, cx = W / 2
  const spot = (at, r) => { const a = (((at - f + 1.5) % 1) - 0.5) * 2 * Math.PI; return Math.abs(a) > 1.3 ? null : [cx + Math.sin(a) * r, cy - Math.cos(a) * r] }
  const ticks = (count, long, off = 0) => Array.from({ length: count }, (_, i) => { const p = spot(i / count, R - off), q = spot(i / count, R - off - long); return p && p[0] > -20 && p[0] < W + 20 ? `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}` : '' }).join('') || 'M0 0'
  const stops = scale === 'day' ? Array.from({ length: 24 }, (_, h) => [h / 24, String(h)]) : scale === 'week' ? DAYS.map((d, i) => [(i + 0.5) / 7, d]) : MONTHS.map((m, i) => [(starts[i] + 14) / whole, m]), edges = scale === 'day' ? ticks(24, 34) : scale === 'week' ? ticks(7, 60) : starts.map(s => { const p = spot(s / whole, R), q = spot(s / whole, R - 60); return p ? `M${p[0]} ${p[1]}L${q[0]} ${q[1]}` : '' }).join('') || 'M0 0'
  const drag = e => { if (e.phase === 'start') from.current = away; else setAway(from.current - e.dx / (W * turn)) }
  const back = () => setAway(0), pick = s => { setScale(s); setAway(0) }, add = () => { if (name.trim()) marks.add({ scale, at: f, name: name.trim() }); setName('') }
  const mine = marks.where({ scale }), close = mine.find(m => Math.abs(m.at - f) < 0.004), next = [...mine].map(m => ({ ...m, on: (m.at - f + 1) % 1 })).filter(m => m.on > 0.004).sort((a, b) => a.on - b.on)[0]
  const words = scale === 'day' ? `About ${near(f)}` : scale === 'week' ? `${DAYS[Math.floor(f * 7)]}, ${['small hours', 'morning', 'afternoon', 'evening'][Math.floor(f * 28) % 4]}` : (() => { const q = f * whole, m = starts.findLastIndex(s => s <= q); return `${lead((q - starts[m]) / ((starts[m + 1] ?? whole) - starts[m]))} ${MONTHS[m]}` })()
  return (
    <Col w="fill" minH={screen.height} bg="#f1dbce" gap={0} justify="between">
      <Draw w="fill" h={H} label="Dial: drag to look ahead or back" cursor="grab" onDrag={drag}>
        <Circle cx={cx} cy={cy} r={R + 2} fill="surface" /><Circle cx={cx} cy={cy} r={R - (n ? 116 : 150)} fill="#f6e6dd" />
        <Path d={ticks(scale === 'day' ? 288 : scale === 'week' ? 168 : 365, 9)} stroke="line" strokeW={1.2} /><Path d={ticks(scale === 'day' ? 96 : scale === 'week' ? 28 : 52, 20)} stroke="muted" strokeW={1.2} /><Path d={edges} stroke="text" strokeW={2} />
        {stops.map(([at, s]) => { const p = spot(at, R - (n ? 66 : 84)); return p && p[0] > -60 && p[0] < W + 60 && <Label key={s} x={p[0]} y={p[1]} anchor="center" base="middle" size={scale === 'day' ? (n ? 38 : 58) : n ? 21 : 34} weight={300}>{n && scale !== 'day' ? s.slice(0, 3) : s}</Label> })}
        {mine.map(m => { const p = spot(m.at, R + 14), q = spot(m.at, R + (n ? 34 : 40)); return p && p[0] > 0 && p[0] < W && <Fragment key={m.id}><Circle cx={p[0]} cy={p[1]} r={4} fill="accent" /><Label x={q[0]} y={q[1]} anchor="center" size={n ? 13 : 16} color="text">{m.name}</Label></Fragment> })}
        <Rect x={0} y={H - 130} w={W} h={130} fill={{ from: '#f1dbce00', to: '#f1dbce', angle: 180 }} />
        <Line x1={cx} x2={cx} y1={cy - R - (n ? 6 : 8)} y2={H} stroke="accent" strokeW={n ? 3 : 4} /><Circle cx={cx} cy={cy - R - (n ? 6 : 8)} r={n ? 4 : 5} fill="accent" />
      </Draw>
      <Col w="fill" align="center" gap={n ? 16 : 18} pad={n ? [26, 18, 30, 18] : [20, 40, 34, 40]}>
        <Col align="center" gap={4}><Text size={n ? 30 : 48} weight={300} leading={1.15} align="center" track={-0.5}>{words}</Text>
          <Text color="muted" align="center" size="lg" onPress={away ? back : undefined}>{away ? 'Looking away from now. Go back' : close ? close.name : next ? `${next.name} comes next` : 'Nothing marked'}</Text></Col>
        <Row gap={12} wrap={n} justify="center" w={n ? '100%' : undefined}>
          <Choice value={scale} onChange={pick} options={[{ value: 'day', label: 'A day' }, { value: 'week', label: 'A week' }, { value: 'year', label: 'A year' }]} />
          <Input w={n ? '100%' : 300} placeholder="Mark where the hand points" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={17} label="Mark" onPress={add} />} />
          {close && <Button kind="quiet" icon="trash" onPress={() => marks.remove(close.id)}>{close.name}</Button>}
        </Row>
      </Col>
    </Col>
  )
}
