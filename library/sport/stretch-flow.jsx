export const page = { title: 'After the run', icon: 'leaf', about: 'Eight stretches at the pace of a breath', style: {
  dark: false, colors: { bg: '#e8ecdf', surface: '#f3f5ec', raised: '#d6ddc8', line: '#b4bfa0', text: '#263020', muted: '#5d6b50', accent: '#4e6b36', onAccent: '#f3f5ec' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { md: 17, sm: 15 }, radius: { control: 24, card: 0 } } }
// A figure is limbs of points in a box of 100 by 80, and where the head is. The ground is at 74.
const POSES = [
  ['Calf, leaning on a wall', 30, true, 'Back heel down, back knee straight.', [64, 23], [[40, 48, 60, 30], [60, 31, 78, 26, 84, 20], [40, 48, 22, 73], [22, 73, 29, 74], [40, 48, 58, 56, 56, 73], [56, 73, 64, 74]], [88, 8, 88, 74]],
  ['Front of the thigh', 30, true, 'Knees together, hips forward.', [52, 12], [[50, 44, 51, 22], [51, 24, 66, 32, 74, 28], [50, 44, 51, 73], [51, 73, 58, 74], [50, 44, 48, 62, 32, 54], [51, 24, 38, 40, 33, 54]]],
  ['Hip flexor, kneeling', 40, true, 'Tuck the pelvis, sink slowly.', [44, 18], [[42, 50, 43, 28], [43, 30, 52, 42, 62, 50], [42, 50, 28, 73, 10, 73], [42, 50, 66, 52, 66, 73], [66, 73, 74, 74]]],
  ['Hamstring, seated', 40, true, 'Reach from the hips, not the back.', [58, 40], [[32, 68, 50, 48], [50, 50, 66, 58, 80, 66], [32, 70, 84, 72], [84, 72, 86, 62]]],
  ['Pigeon', 45, true, 'Square the hips. Fold if it is easy.', [55, 24], [[44, 64, 50, 34], [50, 36, 58, 52, 62, 71], [44, 66, 66, 71, 50, 73], [44, 66, 10, 73]]],
  ['Butterfly', 40, false, 'Soles together, knees heavy.', [50, 26], [[50, 68, 50, 38], [50, 40, 40, 54, 48, 70], [50, 40, 60, 54, 52, 70], [50, 68, 26, 62, 48, 73], [50, 68, 74, 62, 52, 73]]],
  ['Child’s pose', 45, false, 'Let the forehead rest.', [62, 66], [[34, 58, 56, 60], [56, 62, 74, 72, 90, 73], [34, 60, 50, 72, 20, 73]]],
  ['Lying twist', 45, true, 'Both shoulders on the floor.', [18, 68], [[26, 70, 54, 70], [30, 69, 32, 50, 34, 34], [54, 70, 66, 50, 78, 66], [54, 70, 92, 72]]],
]
const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`

function Figure({ pose, w, color = 'text', thick = 5, ground }) {
  const [, , , , head, limbs, wall] = pose, k = w / 100, pts = l => Array.from({ length: l.length / 2 }, (_, i) => [l[i * 2] * k, l[i * 2 + 1] * k])
  return (
    <Draw w={w} h={w * 0.8}>
      {ground && <Line x1={2} x2={w - 2} y1={77.5 * k} y2={77.5 * k} stroke="line" strokeW={2} />}{wall && <Poly points={pts(wall)} stroke="line" strokeW={thick} />}
      {limbs.map((l, i) => <Poly key={i} points={pts(l)} stroke={color} strokeW={i ? thick : thick * 1.5} />)}
      <Circle cx={head[0] * k} cy={head[1] * k} r={6.4 * k} fill={color} />
    </Draw>
  )
}

export default function AfterTheRun() {
  const [skip, setSkip] = useSaved('skip', [])
  const [days, setDays] = useSaved('days', ['2026-12-22', '2026-12-20', '2026-12-19', '2026-12-17'])
  const [run, setRun] = useState({ i: 0, side: 0, gone: 0, since: null })
  useNow(run.since ? 100 : 60000)
  const small = screen.narrow, list = POSES.filter(p => !skip.includes(p[0])), i = Math.min(run.i, list.length - 1), pose = list[i] ?? POSES[0], on = !!run.since, gone = run.gone + (on ? (now() - run.since) / 1000 : 0), left = Math.max(0, pose[1] - gone), over = run.i >= list.length
  const go = (k, side = 0) => setRun({ i: k, side, gone: 0, since: on && k < list.length ? now() : null })
  const next = () => (pose[2] && run.side === 0 ? go(i, 1) : go(i + 1))
  useEffect(() => { if (!on || left > 0) return; if (i === list.length - 1 && (!pose[2] || run.side)) setDays([today(), ...days.filter(d => d !== today())].slice(0, 60)); next() }, [on && left <= 0, run.i, run.side])
  const toggle = () => (over ? setRun({ i: 0, side: 0, gone: 0, since: now() }) : setRun({ ...run, gone, since: on ? null : now() }))
  useKey('space', toggle); useKey('right', next)
  const total = list.reduce((a, p) => a + p[1] * (p[2] ? 2 : 1), 0), breath = Math.sin(gone / 8 * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5, S = small ? 300 : 440, R = S * 0.4
  const stage = (
    <Stack w={S} h={S} align="center" justify="center">
      <Draw x={0} y={0} w={S} h={S}>
        <Circle cx={S / 2} cy={S / 2} r={R + (on ? breath * S * 0.06 : 0)} fill="raised" /><Circle cx={S / 2} cy={S / 2} r={S * 0.485} stroke="line" strokeW={1.5} />
        {gone > 0 && !over && <Arc cx={S / 2} cy={S / 2} r={S * 0.485} from={-90} to={-90 + Math.min(359.9, gone / pose[1] * 360)} stroke="accent" strokeW={4} />}
      </Draw>
      {run.side ? <Figure pose={[...pose.slice(0, 4), [100 - pose[4][0], pose[4][1]], pose[5].map(l => l.map((v, k) => (k % 2 ? v : 100 - v))), pose[6]?.map((v, k) => (k % 2 ? v : 100 - v))]} w={S * 0.7} thick={small ? 8 : 12} ground /> : <Figure pose={pose} w={S * 0.7} thick={small ? 8 : 12} ground />}
    </Stack>
  )
  const Two = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={small ? 20 : 26} pad={small ? [16, 18] : [64, 40]}>
      <Two w="fill" gap={small ? 14 : 70} align="center" justify="center">
        {stage}
        <Col grow={!small} gap={small ? 10 : 20} w={small ? 'fill' : undefined}>
          <Text color="muted" italic>{over ? 'Done for today' : `${i + 1} of ${list.length}${pose[2] ? `, ${run.side ? 'right' : 'left'} side` : ''}${on ? `, ${breath > 0.5 === Math.cos(gone / 8 * Math.PI * 2 - Math.PI / 2) > 0 ? 'breathe in' : 'breathe out'}` : ''}`}</Text>
          <Text size={small ? 34 : 60} weight={400} leading={1.08}>{over ? 'Well stretched' : pose[0]}</Text>
          <Text size={small ? 17 : 21} color="muted">{over ? `${days.filter(d => d > today(-7)).length} times in the last seven days.` : pose[3]}</Text>
          <Row gap={14} w="fill"><Text size={small ? 60 : 84} weight={300} leading={1.1}>{mm(over ? 0 : Math.ceil(left))}</Text><Button size="lg" kind="primary" icon={on ? 'pause' : 'play'} onPress={toggle}>{on ? 'Pause' : over ? 'Again' : 'Begin'}</Button>{!over && <Button size="lg" kind="quiet" iconEnd="chevron-right" onPress={next}>Next</Button>}</Row>
        </Col>
      </Two>
      <Col gap={12}>
        <Row w="fill"><Text grow color="muted" size="sm">{`${mm(total)} in all, ${days.filter(d => d > today(-7)).length} times this week`}</Text><Text color="muted" size="sm">Tap a dot to leave one out</Text></Row>
        <Grid cols={small ? 4 : 8} gap={small ? 8 : 14}>
          {POSES.map(p => { const at = list.indexOf(p), out = at < 0, here = at === i && !over; return (
            <Stack key={p[0]} w="fill" h={small ? 84 : 118} bg={here ? 'surface' : undefined} border={here ? 'accent' : 'line'} borders="t" borderW={here ? 3 : 1} align="center" justify="center" opacity={out ? 0.35 : 1} onPress={out ? undefined : () => go(at)} label={p[0]}>
              <Figure pose={p} w={small ? 70 : 104} thick={small ? 2.5 : 3.5} color={here ? 'accent' : at < run.i ? 'muted' : 'text'} />
              <Stack x={0} y={3} w={30} h={30} align="center" justify="center" onPress={() => { if (out) setSkip(skip.filter(s => s !== p[0])); else if (list.length > 1) setSkip([...skip, p[0]]); setRun({ i: 0, side: 0, gone: 0, since: null }) }} label={out ? `Bring back ${p[0]}` : `Leave out ${p[0]}`}><Col w={10} h={10} radius={5} bg={out ? undefined : 'accent'} border="accent" borderW={1.5} /></Stack>
            </Stack>) })}
        </Grid>
      </Col>
    </Col>
  )
}
