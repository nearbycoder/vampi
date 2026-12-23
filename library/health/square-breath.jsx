export const page = { title: 'Square breath', icon: 'wind', about: 'Follow a point around a square', style: {
  dark: true, colors: { bg: '#07282c', surface: '#0c3338', raised: '#12434a', line: '#1f5a61', text: '#dff3ec', muted: '#86b3ae', accent: '#9fe3cb', onAccent: '#07282c' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 99, card: 20 } } }

const KINDS = [{ value: 'square', label: '4 · 4 · 4 · 4', steps: [4, 4, 4, 4] }, { value: 'long', label: '4 · 7 · 8', steps: [4, 7, 8, 0] }, { value: 'even', label: '5 · 5', steps: [5, 0, 5, 0] }, { value: 'slow', label: '4 · 2 · 6', steps: [4, 2, 6, 0] }]
const WORDS = ['Breathe in', 'Hold', 'Breathe out', 'Rest']
export const samples = { './days': [{ id: today(-1), sec: 240 }, { id: today(-2), sec: 180 }, { id: today(-4), sec: 320 }, { id: today(-5), sec: 120 }, { id: today(-6), sec: 300 }] }

// Where a share of the way around the square is, starting bottom left and going up.
const along = (p, s, o) => { const d = ((p % 1) + 1) % 1 * 4, k = Math.floor(d), f = d - k; return [[o, o + s * (1 - f)], [o + s * f, o], [o + s, o + s * f], [o + s * (1 - f), o + s]][k] }
const trace = (from, to, s, o) => { const pts = [along(from, s, o)]; for (let i = Math.floor(from * 4) + 1; i < to * 4; i++) pts.push(along(i / 4, s, o)); pts.push(along(to - 1e-6, s, o)); return pts }

export default function SquareBreath() {
  const days = useRecords('./days')
  const [kind, setKind] = useSaved('kind', 'square')
  const [on, setOn] = useState(false)
  const [sec, setSec] = useState(0)
  useInterval(() => setSec(s => s + 0.05), on ? 50 : null)
  const steps = KINDS.find(k => k.value === kind).steps, round = steps.reduce((a, b) => a + b, 0), t = sec % round
  let k = 0, start = 0
  while (t >= start + steps[k] && k < 3) { start += steps[k]; k++ }
  const left = Math.ceil(start + steps[k] - t), share = steps[k] ? (t - start) / steps[k] : 0
  const full = !on ? 1 : k === 0 ? share : k === 1 ? 1 : k === 2 ? 1 - share : 0
  const stop = () => { if (sec >= 5) { const d = days.get(today()); days.put(today(), { sec: Math.round((d?.sec ?? 0) + sec) }) } setOn(false); setSec(0) }
  const toggle = () => on ? stop() : setOn(true)
  useKey('space', toggle)
  const size = Math.min(screen.width - 40, screen.height - (screen.narrow ? 330 : 230), 540), o = 22, s = size - o * 2
  const marks = steps.map((_, i) => steps.slice(0, i).reduce((a, b) => a + b, 0) / round).filter((_, i) => steps[i])
  const [x, y] = along(t / round, s, o), inner = s * 0.88 * (0.3 + 0.7 * full)
  const week = Array.from({ length: 7 }, (_, i) => days.get(today(i - 6))?.sec ?? 0)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={20} pad={screen.narrow ? [20, 24] : [44, 34]}>
      <Row w="fill" align="start" justify="between">
        <Col><Text size="sm" color="muted">Rounds</Text><Text size={28} weight={300}>{Math.floor(sec / round)}</Text></Col>
        <Col align="end"><Text size="sm" color="muted">This week</Text><Text size={28} weight={300}>{Math.round((week.reduce((a, b) => a + b, 0) + sec) / 60)} min</Text></Col>
      </Row>
      <Stack w={size} h={size} align="center" justify="center" onPress={toggle} label={on ? 'Stop' : 'Start'}>
        <Draw x={0} y={0} w={size} h={size}>
          <Rect x={o + (s - inner) / 2} y={o + (s - inner) / 2} w={inner} h={inner} r={28} fill={{ from: '#1c6a68', to: '#0d3f45', angle: 200 }} />
          <Rect x={o} y={o} w={s} h={s} stroke="line" strokeW={2} />
          {t > 0.05 && <Poly points={trace(0, t / round, s, o)} stroke="accent" strokeW={4} />}
          {marks.map(m => { const [a, b] = along(m, s, o); return <Circle key={m} cx={a} cy={b} r={6} fill="bg" stroke="accent" strokeW={2} /> })}
          <Circle cx={x} cy={y} r={20} fill="accent/20" />
          <Circle cx={x} cy={y} r={10} fill="accent" />
        </Draw>
        <Col align="center" w={s * 0.8}>
          <Text size={screen.narrow ? 26 : 34} weight={400}>{on ? WORDS[k] : 'Press to begin'}</Text>
          <Text size={screen.narrow ? 84 : 120} weight={200} leading={1}>{on ? left : round}</Text>
          <Text color="text">{on ? `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}` : 'seconds a round'}</Text>
        </Col>
      </Stack>
      <Row w="fill" justify="center" gap={screen.narrow ? 6 : 10} wrap>
        {KINDS.map(q => <Button key={q.value} kind={q.value === kind ? 'primary' : 'outline'} onPress={() => { stop(); setKind(q.value) }}>{q.label}</Button>)}
      </Row>
      <Row w="hug" gap={14} align="end" h={44}>
        {week.map((v, i) => <Col key={i} align="center" justify="end" gap={5} h={44}><Col w={18} h={2 + Math.min(24, v / 14)} radius={2} bg={i === 6 ? 'accent' : 'muted'} motion="smooth" /><Text size={11} color="muted">{'SMTWTFS'[new Date(today(i - 6) + 'T12:00:00Z').getUTCDay()]}</Text></Col>)}
      </Row>
    </Col>
  )
}
