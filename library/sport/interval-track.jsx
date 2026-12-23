export const page = { title: 'Track session', icon: 'timer', about: 'Repeats around a 400 m oval', style: {
  colors: { bg: '#b5442e', surface: '#a23a26', raised: '#8f311f', line: '#e39a86', text: '#fff6ee', muted: '#ffd2c2', accent: '#ffffff', onAccent: '#8f311f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 8, card: 8 } } }
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

// The oval has two straights and two bends, each a quarter of the way round. `at` is 0 to 1 from the finish line, round to the left as every race is run.
const point = (at, { x, y, w, r }) => {
  const q = (at % 1) * 4, i = Math.floor(q), t = q - i
  if (i === 0) return [x + r + w + r * Math.sin(t * Math.PI), y + r + r * Math.cos(t * Math.PI)]
  if (i === 1) return [x + r + w - t * w, y]
  if (i === 2) return [x + r - r * Math.sin(t * Math.PI), y + r - r * Math.cos(t * Math.PI)]
  return [x + r + t * w, y + 2 * r]
}
const oval = ({ x, y, w, r }) => `M${x + r} ${y}h${w}a${r} ${r} 0 0 1 0 ${2 * r}h${-w}a${r} ${r} 0 0 1 0 ${-2 * r}Z`

function Track({ w, h, at, resting, children }) {
  const lane = screen.narrow ? 7 : 18, out = { x: 6, y: 6, r: h / 2 - 6, w: w - h }, inner = n => ({ x: out.x + n * lane, y: out.y + n * lane, r: out.r - n * lane, w: out.w }), run = inner(5.5), last = inner(6)
  const [px, py] = point(at, run), trail = Array.from({ length: Math.ceil(at * 60) + 1 }, (_, i) => point(Math.min(at, i / 60), run))
  return (
    <Stack w={w} h={h} align="center" justify="center">
      <Draw x={0} y={0} w={w} h={h}>
        <Path d={oval(out)} fill="raised" />
        {[0, 1, 2, 3, 4, 5, 6].map(n => <Path key={n} d={oval(inner(n))} stroke="text" strokeW={1.5} opacity={0.75} />)}
        <Path d={oval(last)} fill="#3d6b3f" stroke="text" strokeW={2} />
        <Line x1={out.x + out.r + out.w} x2={out.x + out.r + out.w} y1={out.y + 2 * out.r} y2={last.y + 2 * last.r} stroke="text" strokeW={4} cap="butt" />
        {at > 0 && <Poly points={trail} stroke="#ffd23f" strokeW={lane * 0.45} />}
        <Circle cx={px} cy={py} r={screen.narrow ? 8 : 11} fill={resting ? 'text' : '#ffd23f'} stroke="raised" strokeW={3} />
      </Draw>
      {children}
    </Stack>
  )
}

export default function TrackSession() {
  const [plan, setPlan] = useSaved('plan', { reps: 6, metres: 400, pace: 95, rest: 90 })
  const [run, setRun] = useState({ rep: 0, since: null, resting: false })
  const [laps, setLaps] = useSaved('laps', [96.2, 94.8])
  const small = screen.narrow
  useNow(run.since ? 100 : 60000)
  const rep = laps.length, over = rep >= plan.reps, gone = run.since ? (now() - run.since) / 1000 : 0, target = plan.pace * plan.metres / 400
  const resting = run.since && run.resting, left = plan.rest - gone
  const at = over ? 0 : resting ? 0 : Math.min(gone / plan.pace, plan.metres / 400)
  useEffect(() => { if (resting && left <= 0) setRun({ since: now(), resting: false }) }, [resting && left <= 0])
  const press = () => {
    if (over) { setLaps([]); setRun({ since: null }); return }
    if (!run.since || resting) return setRun({ since: now(), resting: false })
    setLaps([...laps, Math.round(gone * 10) / 10]); setRun({ since: rep + 1 < plan.reps ? now() : null, resting: true })
  }
  useKey('space', press)
  const W = small ? 366 : 860, H = small ? 250 : 430, mean = laps.length ? laps.reduce((a, b) => a + b, 0) / laps.length : 0
  const knob = (label, k, step, low, high, show) => (
    <Col gap={6} key={k} grow={small}><Text size="sm" color="muted">{label}</Text><Row gap={6}><Button size="sm" icon="minus" label={`Less ${label}`} onPress={() => setPlan({ ...plan, [k]: Math.max(low, plan[k] - step) })} /><Text minW={small ? 50 : 60} align="center" size="lg" weight={600}>{show}</Text><Button size="sm" icon="plus" label={`More ${label}`} onPress={() => setPlan({ ...plan, [k]: Math.min(high, plan[k] + step) })} /></Row></Col>
  )
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" pad={small ? [12, 20] : [40, 36]} gap={small ? 20 : 24}>
      <Row w="fill" gap={12} align="end"><Text grow size={small ? 26 : 34} weight={600} leading={1.1}>{`${plan.reps} × ${plan.metres} m`}</Text><Text color="muted">{`${plan.reps * plan.metres / 1000} km of work`}</Text></Row>
      <Track w={W} h={H} at={at} resting={resting}>
        <Col w="hug" align="center" gap={small ? 2 : 8}>
          <Text color="#d5e8d3" size={small ? 14 : 18}>{over ? 'Session done' : resting ? 'Rest' : run.since ? `Repeat ${rep + 1}` : `Repeat ${rep + 1} next`}</Text>
          <Text size={small ? 46 : 92} weight={700} leading={1}>{over ? clock(mean) : resting ? clock(Math.max(0, left)) : clock(gone)}</Text>
          <Button kind="primary" onPress={press}>{over ? 'Start afresh' : resting ? 'Go now' : run.since ? 'Finish repeat' : 'Go'}</Button>
        </Col>
      </Track>
      <Row w={W} gap={small ? 4 : 8} align="end" h={92}>
        {Array.from({ length: plan.reps }, (_, i) => { const t = laps[i], d = t !== undefined ? t - target : 0; return (
          <Col key={i} grow gap={4} align="center" justify="end" h="fill">
            <Text size={small ? 11 : 13} color={t === undefined ? 'muted' : 'text'}>{t === undefined ? '' : t.toFixed(1)}</Text>
            <Col w="fill" h={t === undefined ? 6 : Math.max(8, Math.min(48, 26 - d * 3))} bg={t === undefined ? 'raised' : d <= 0 ? '#ffd23f' : 'text'} motion="spring" />
            <Text size="xs" color="muted">{i + 1}</Text>
          </Col>) })}
      </Row>
      <Grid cols={small ? 2 : 4} gap={small ? 14 : 40} w={small ? 'fill' : 'hug'}>
        {knob('Repeats', 'reps', 1, 1, 16, plan.reps)}{knob('Metres', 'metres', 200, 200, 2000, plan.metres)}{knob('A lap in', 'pace', 1, 50, 200, clock(plan.pace))}{knob('Rest', 'rest', 15, 15, 300, clock(plan.rest))}
      </Grid>
    </Col>
  )
}
