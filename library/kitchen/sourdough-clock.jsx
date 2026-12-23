export const page = { title: 'Sourdough clock', icon: 'bread', about: 'Turn the dial to when the loaf comes out', style: {
  dark: true, colors: { bg: '#1b120c', surface: '#261a12', raised: '#33241a', line: '#46342a', text: '#f6e9da', muted: '#b59d88', accent: '#f08a3c', onAccent: '#1b120c' },
  fonts: { body: 'grotesk', title: 'condensed' }, radius: { control: 20, card: 18 } } }

const STEPS = [
  { id: 'levain', name: 'Feed the levain', min: 480, by: 30, warm: true, ink: '#6d5a86', how: '1 : 5 : 5, cover loosely' },
  { id: 'mix', name: 'Mix and rest', min: 60, by: 15, ink: '#a06a8c', how: 'Flour and water first, salt last' },
  { id: 'bulk', name: 'Bulk rise', min: 270, by: 15, warm: true, ink: '#d8775f', how: 'Fold four times, 30 min apart' },
  { id: 'shape', name: 'Shape', min: 40, by: 10, ink: '#e79a50', how: 'Pre-shape, bench rest, shape' },
  { id: 'proof', name: 'Cold proof', min: 720, by: 60, ink: '#5f86a8', how: 'In the fridge, covered' },
  { id: 'bake', name: 'Bake', min: 45, by: 5, ink: '#ffcf5a', how: '20 min lid on, 25 off, 245 °C' },
]
const two = n => String(n).padStart(2, '0'), clock = t => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}` }
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const span = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + two(m % 60) : ''}`

// One turn is a day. Earlier days lie further out, so a long dough winds inwards to the oven.
function Dial({ size, parts, end, time, onTurn }) {
  const c = size / 2, out = c - 34, wide = size < 380 ? 17 : 23
  const at = t => { const d = new Date(t), a = (d.getHours() * 60 + d.getMinutes()) / 1440 * Math.PI * 2 - Math.PI / 2, r = out - 12 - wide * 1.45 * (1 - (end - t) / 1440 / 60000 / 1.6) - wide * 0.4; return [c + Math.cos(a) * r, c + Math.sin(a) * r] }
  const curve = (a, b) => { const n = Math.max(2, Math.ceil((b - a) / 9e5)); return Array.from({ length: n + 1 }, (_, i) => at(a + (b - a) * i / n)) }
  const turn = e => onTurn(Math.round(((Math.atan2(e.y - e.h / 2, e.x - e.w / 2) * 180 / Math.PI + 450) % 360) * 4 / 15) * 15 % 1440)
  const [ex, ey] = at(end), live = time > parts[0].from && time < end && at(time)
  return (
    <Draw x={0} y={0} w={size} h={size} onDrag={turn} onPress={turn} label="Time the loaf is out" cursor="pointer">
      <Circle cx={c} cy={c} r={out} fill="surface" />
      {Array.from({ length: 24 }, (_, h) => { const a = h / 24 * Math.PI * 2 - Math.PI / 2, big = h % 6 === 0
        return <Fragment key={h}><Line x1={c + Math.cos(a) * (out + 3)} y1={c + Math.sin(a) * (out + 3)} x2={c + Math.cos(a) * (out + (big ? 10 : 7))} y2={c + Math.sin(a) * (out + (big ? 10 : 7))} stroke={big ? 'text' : 'line'} />
          {h % 3 === 0 && <Label x={c + Math.cos(a) * (out + 22)} y={c + Math.sin(a) * (out + 22)} anchor="center" base="middle" size={13} color={big ? 'text' : 'muted'}>{two(h)}</Label>}</Fragment> })}
      {parts.map(p => <Poly key={p.id} points={curve(p.from, p.to)} stroke={p.ink} strokeW={wide} cap="butt" />)}
      {live && <Circle cx={live[0]} cy={live[1]} r={6} fill="#ffffff" stroke="bg" strokeW={3} />}
      <Circle cx={ex} cy={ey} r={wide * 0.75} fill="text" stroke="surface" strokeW={4} />
    </Draw>
  )
}
export default function Clock() {
  const [minute, setMinute] = useSaved('minute', 570)
  const [ahead, setAhead] = useSaved('ahead', 2)
  const [own, setOwn] = useSaved('own', {})
  const [warm, setWarm] = useSaved('warm', 24)
  const time = useNow(20000), small = screen.narrow, size = small ? Math.min(366, screen.width - 24) : 540
  const base = new Date(time); base.setHours(0, 0, 0, 0)
  const out = new Date(base); out.setDate(out.getDate() + ahead); out.setHours(0, minute)
  const end = out.getTime(), dayName = t => { const d = Math.round((new Date(t).setHours(0, 0, 0, 0) - base.getTime()) / 864e5); return ['Today', 'Tomorrow'][d] ?? DAY[new Date(t).getDay()] }
  let t = end
  const parts = [...STEPS].reverse().map(s => { const mins = Math.round((own[s.id] ?? s.min) * (s.warm ? Math.pow(2, (24 - warm) / 8) : 1) / 5) * 5, p = { ...s, mins, to: t, from: t - mins * 60000 }; t = p.from; return p }).reverse()
  const now1 = parts.find(p => time >= p.from && time < p.to), late = time > parts[0].from && !now1
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 22 : 64} pad={small ? [12, 20] : [40, 32]}>
      <Stack w={size} h={size} align="center" justify="center">
        <Dial size={size} parts={parts} end={end} time={time} onTurn={setMinute} />
        <Col w="hug" align="center" gap={2}>
          <Text size="sm" color="muted">Out of the oven</Text>
          <Text size={small ? 62 : 92} font="title" weight={600} leading={0.95}>{clock(end)}</Text>
          <Row gap={2}><Button kind="quiet" size="sm" icon="chevron-left" label="A day earlier" off={ahead < 1} onPress={() => setAhead(ahead - 1)} /><Text w={84} align="center" weight={600} color="accent">{dayName(end)}</Text><Button kind="quiet" size="sm" icon="chevron-right" label="A day later" off={ahead > 6} onPress={() => setAhead(ahead + 1)} /></Row>
        </Col>
      </Stack>
      <Col w={small ? 'fill' : 460} gap={0} pad={small ? [8, 0] : 0}>
        <Text size={small ? 28 : 38} font="title" weight={600} leading={1.05}>{now1 ? `${now1.name} until ${clock(now1.to)}` : time < parts[0].from ? `Begin ${dayName(parts[0].from).toLowerCase()} at ${clock(parts[0].from)}` : 'Too late for this one'}</Text>
        <Text color={late ? 'accent' : 'muted'}>{late || time > parts[0].from + 6e5 && !now1 ? 'Move the loaf a day later' : `${span(parts.reduce((a, p) => a + p.mins, 0))} from first feed to crust`}</Text>
        <Space h={18} />
        {parts.map(p => (
          <Row key={p.id} w="fill" gap={14} pad={[0, 9]} border="line" borders="t">
            <Col w={5} h={36} radius={3} bg={p.ink} />
            <Col w={66} gap={0}><Text size={22} font="title" weight={600} leading={1.1}>{clock(p.from)}</Text><Text size="xs" color="muted" lines={1}>{dayName(p.from)}</Text></Col>
            <Col grow gap={1}><Text weight={600} lines={2} leading={1.2}>{p.name}</Text>{!small && <Text size="sm" color="muted" lines={1}>{p.how}</Text>}</Col>
            <Button kind="quiet" size="sm" icon="minus" label={`Shorter ${p.name}`} onPress={() => setOwn({ ...own, [p.id]: Math.max(p.by, (own[p.id] ?? p.min) - p.by) })} />
            <Text w={58} align="center" size="sm" lines={1}>{span(p.mins)}</Text>
            <Button kind="quiet" size="sm" icon="plus" label={`Longer ${p.name}`} onPress={() => setOwn({ ...own, [p.id]: Math.min(2880, (own[p.id] ?? p.min) + p.by) })} />
          </Row>
        ))}
        <Row w="fill" gap={14} pad={[0, 14]} border="line" borders="t"><Icon name="thermometer" color="muted" /><Text size="sm" w={118}>Kitchen at {warm} °C</Text><Col grow><Slider value={warm} min={17} max={30} onChange={setWarm} label="Kitchen temperature" /></Col></Row>
      </Col>
    </Row>
  )
}
