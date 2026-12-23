export const page = { title: 'What time is it', icon: 'clock', about: 'Turn the hands and read them aloud', style: {
  dark: false, colors: { bg: '#cfe3ea', surface: '#ffffff', raised: '#e8f1f4', line: '#a9c6d0', text: '#14303b', muted: '#4e6f7c', accent: '#d8352a', onAccent: '#ffffff', good: '#1c7a4a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 14, card: 24 }, sizes: { md: 16 } } }

const NUM = 'twelve one two three four five six seven eight nine ten eleven twelve'.split(' ')
const MIN = { 0: "o'clock", 5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five', 30: 'half' }
const read = t => {
  const h = Math.floor(t / 60) % 12, m = t % 60, near = Math.round(m / 5) * 5
  if (near === 0) return `${NUM[h]} o'clock`
  if (near === 60) return `${NUM[(h + 1) % 12]} o'clock`
  return near <= 30 ? `${MIN[near]} past ${NUM[h]}` : `${MIN[60 - near]} to ${NUM[(h + 1) % 12]}`
}
const BLUE = '#1f5fa8', RED = '#d8352a'

export default function LearnTheClock() {
  const [t, setT] = useSaved('time', 445)
  const [goal, setGoal] = useState(null)
  const [stars, setStars] = useSaved('right', 6)
  const [hold, setHold] = useState(null)
  const [level, setLevel] = useSaved('level', 'five')
  const size = screen.narrow ? screen.width - 28 : Math.min(620, screen.height - 90), c = 50
  const m = t % 60, ha = t / 720 * 360, ma = m * 6, at = (a, r) => [c + Math.sin(a * Math.PI / 180) * r, c - Math.cos(a * Math.PI / 180) * r]
  const near = goal !== null && read(t) === read(goal)
  const turn = e => {
    const a = (Math.atan2(e.x - e.w / 2, e.h / 2 - e.y) * 180 / Math.PI + 360) % 360, off = b => Math.min(Math.abs(a - b), 360 - Math.abs(a - b))
    let which = hold
    if (e.phase === 'start') { which = off(ha) < off(ma) && Math.hypot(e.x - e.w / 2, e.y - e.h / 2) < e.w * 0.3 ? 'hour' : 'minute'; setHold(which) }
    if (which === 'hour') { const h = Math.round((a - m / 2 + 360) / 30) % 12; setT(h * 60 + m) }
    else {
      const step = level === 'hour' ? 30 : 5, n = Math.round(a / 6 / step) * step % 60, jump = n - m
      setT((t + (jump < -30 ? jump + 60 : jump > 30 ? jump - 60 : jump) + 720) % 720)
    }
    if (e.phase === 'end') setHold(null)
  }
  const ask = () => { const step = level === 'hour' ? 30 : 5; let n = goal ?? t; while (read(n) === read(t)) n = Math.floor(Math.random() * 720 / step) * step; setGoal(n) }
  const hand = (a, r, w, ink) => { const [x, y] = at(a, r), [bx, by] = at(a + 180, 7); return <><Line x1={bx} y1={by} x2={x} y2={y} stroke={ink} strokeW={w} /><Circle cx={x} cy={y} r={w * 0.62} fill={ink} /></> }
  const past = m <= 30
  return (
    <Row w="fill" minH={screen.height} wrap align="center" justify="center" gap={screen.narrow ? 14 : 70} pad={screen.narrow ? 14 : 36}>
      <Draw w={size} h={size} view={[100, 100]} onDrag={turn} label="Clock face" cursor="grab">
        <Circle cx={50} cy={50} r={49.5} fill="text" /><Circle cx={50} cy={50} r={46.8} fill="surface" />
        {m > 0 && <Arc cx={50} cy={50} r={42} from={past ? -90 : -90 + ma} to={past ? -90 + ma : 270} stroke={past ? '#bcd8f0' : '#f6cfc4'} strokeW={8.6} cap="butt" />}
        {Array.from({ length: 60 }, (_, i) => { const [x1, y1] = at(i * 6, 46), [x2, y2] = at(i * 6, i % 5 ? 45 : 43.6); return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="text" strokeW={i % 5 ? 0.35 : 0.9} /> })}
        {Array.from({ length: 12 }, (_, i) => { const [x, y] = at(i * 30, 40.5), [u, v] = at(i * 30, 31); return <Fragment key={i}><Label x={x} y={y} anchor="center" base="middle" size={3.6} weight={600} color={BLUE}>{i * 5}</Label><Label x={u} y={v} anchor="center" base="middle" size={8.4} weight={700} color="text">{i || 12}</Label></Fragment> })}
        {hand(ha, 22, 3.6, RED)}{hand(ma, 36, 2.6, BLUE)}
        <Circle cx={50} cy={50} r={3.4} fill="text" />
      </Draw>
      <Col w={screen.narrow ? 'fill' : 420} gap={screen.narrow ? 14 : 24}>
        {goal === null ? <Col gap={6}>
          <Text color="muted" size="lg">It is</Text>
          <Text size={screen.narrow ? 38 : 62} weight={700} leading={1.02}>{read(t)}</Text>
          <Text size={screen.narrow ? 24 : 34} weight={500}><Text color={RED}>{Math.floor(t / 60) % 12 || 12}</Text>:<Text color={BLUE}>{String(m).padStart(2, '0')}</Text></Text>
        </Col> : <Col gap={6}>
          <Text color="muted" size="lg">Show me</Text>
          <Text size={screen.narrow ? 38 : 62} weight={700} leading={1.02} color={near ? 'good' : 'text'}>{read(goal)}</Text>
          <Text size="lg" color={near ? 'good' : 'muted'}>{near ? 'That is it' : 'Turn the long hand; the short one follows'}</Text>
        </Col>}
        <Row gap={10} wrap>
          {goal === null ? <Button size="lg" kind="primary" onPress={ask}>Give me a time</Button> : near ? <Button size="lg" kind="primary" onPress={() => { setStars(stars + 1); ask() }}>Another one</Button> : <Button size="lg" onPress={() => setGoal(null)}>Stop</Button>}
          <Choice value={level} options={[{ value: 'hour', label: 'Hours and halves' }, { value: 'five', label: 'Five minutes' }]} onChange={l => { setLevel(l); setGoal(null); if (l === 'hour') setT(Math.round(t / 30) * 30 % 720) }} />
        </Row>
        <Col gap={8} w="fill"><Text color="muted" size="sm">{stars} times shown right</Text>
          <Row gap={6} wrap>{Array.from({ length: 20 }, (_, i) => <Col key={i} w={12} h={12} radius={6} bg={i < stars % 20 || (stars && stars % 20 === 0) ? RED : 'line'} />)}</Row></Col>
      </Col>
    </Row>
  )
}
