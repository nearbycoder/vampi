export const page = { title: 'Far look', icon: 'eye', about: 'Rest your eyes on something distant', style: {
  dark: true, colors: { bg: '#11140d', surface: '#1b2015', raised: '#28301f', line: '#3b452e', text: '#edf1e0', muted: '#a3ad8d', accent: '#b9cf94', onAccent: '#11140d' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 6, card: 6 } } }

export const samples = { './breaks': [[1, 9], [2, 12], [3, 7], [4, 11], [5, 3], [6, 0], [7, 8]].map(([n, count]) => ({ id: today(-n), count })) }
const FAR = ['a roof across the street', 'the furthest tree you can see', 'a cloud, or where one was', 'the end of the corridor', 'a window in another building']
const two = n => String(n).padStart(2, '0')

// The lids meet as the time runs out. While resting, the eye is wide open and the pupil small.
function Eye({ w, h, open, wide }) {
  const cx = w / 2, cy = h / 2, half = w / 2 - 8, up = h * 0.62 * open, low = h * 0.46 * Math.max(open, 0.12), R = h * 0.36, pupil = R * (wide ? 0.26 : 0.46)
  const top = `M${cx - half} ${cy + 8}C${cx - half * 0.5} ${cy - up} ${cx + half * 0.5} ${cy - up} ${cx + half} ${cy + 8}`
  const bottom = `C${cx + half * 0.5} ${cy + low} ${cx - half * 0.5} ${cy + low} ${cx - half} ${cy + 8}`
  // How far the lids are apart over the iris, so that it is hidden behind them.
  const lid = x => { const t = (x - cx + half) / (half * 2), b = 3 * t * (1 - t); return [cy + 8 - b * (up + 8), cy + 8 + b * (low - 8)] }
  const rays = Array.from({ length: 72 }, (_, i) => { const a = i * 5 * Math.PI / 180, long = i % 3 ? 0.9 : 1, x1 = cx + Math.cos(a) * pupil * 1.15, y1 = cy + Math.sin(a) * pupil * 1.15, x2 = cx + Math.cos(a) * R * long, y2 = cy + Math.sin(a) * R * long
    const [t, b] = lid((x1 + x2) / 2), clip = y => Math.max(t + 2, Math.min(b - 2, y)); return clip(y1) === clip(y2) && Math.abs(y1 - y2) > 1 ? null : [x1, clip(y1), x2, clip(y2)] }).filter(Boolean)
  const [t0, b0] = lid(cx), p = Math.min(pupil, (b0 - t0) / 2 - 2)
  return <>
    <Path d={top + bottom + 'Z'} fill="surface" />
    {rays.map(([a, b, c, d], i) => <Line key={i} x1={a} y1={b} x2={c} y2={d} stroke="accent" strokeW={2.2} opacity={i % 2 ? 0.55 : 0.95} />)}
    {p > 2 && <Circle cx={cx} cy={Math.max(t0 + p, Math.min(b0 - p, cy))} r={p} fill="bg" />}
    {p > 14 && <Circle cx={cx + p * 0.35} cy={cy - p * 0.35} r={p * 0.16} fill="text" />}
    <Path d={top + bottom + 'Z'} stroke="text" strokeW={2.5} />
    <Path d={`M${cx - half * 0.86} ${cy - up * 0.5 - 14}C${cx - half * 0.4} ${cy - up * 0.95 - 22} ${cx + half * 0.4} ${cy - up * 0.95 - 22} ${cx + half * 0.86} ${cy - up * 0.5 - 14}`} stroke="line" strokeW={2} />
  </>
}

export default function FarLook() {
  const breaks = useRecords('./breaks')
  const [every, setEvery] = useSaved('every', 20)
  const [on, setOn] = useState(false)
  const [work, setWork] = useState(0)
  const [rest, setRest] = useState(null)
  const count = breaks.get(today())?.count ?? 0, week = Array.from({ length: 8 }, (_, i) => breaks.get(today(i - 7))?.count ?? 0)
  const finish = () => { breaks.put(today(), { count: count + 1 }); setRest(null); setWork(0) }
  const look = () => { setRest(20); setOn(true) }
  useInterval(() => {
    if (rest !== null) { if (rest <= 1) finish(); else setRest(rest - 1) }
    else if (work + 1 >= every * 60) { look(); app.notify('Look far away for twenty seconds') }
    else setWork(work + 1)
  }, on ? 1000 : null)
  useKey('space', () => setOn(!on))
  const left = every * 60 - work, resting = rest !== null, narrow = screen.narrow
  const h = narrow ? 250 : Math.min(400, screen.height - 470)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={24} pad={narrow ? [16, 24] : [56, 40]}>
      <Row w="fill" justify="between" align="start">
        <Text color="muted">{count} {count === 1 ? 'rest' : 'rests'} today</Text>
        <Choice value={every} options={[10, 20, 30, 45].map(value => ({ value, label: `${value} min` }))} size="sm" onChange={v => { setEvery(v); setWork(0); setRest(null) }} />
      </Row>
      <Draw w={Math.min(860, screen.width - 32)} h={h} label={resting ? 'Eye open' : 'Eye, closing as time passes'}>
        {({ w }) => <Eye w={w} h={h} open={resting ? 1 : Math.max(0.05, 0.92 * left / (every * 60))} wide={resting} />}
      </Draw>
      <Col align="center" gap={8}>
        <Text size={narrow ? 76 : 120} weight={200} leading={0.95} track={-3}>{resting ? rest : `${Math.floor(left / 60)}:${two(left % 60)}`}</Text>
        <Text size={narrow ? 16 : 20} align="center" color={resting ? 'accent' : 'muted'} maxW={440}>
          {resting ? `Look at ${FAR[count % FAR.length]}` : on ? 'until the next look into the distance' : work ? 'Paused' : 'Start when you sit down to a screen'}</Text>
      </Col>
      <Row w="hug" gap={10}>
        <Button size="lg" kind="primary" icon={on ? 'pause' : 'play'} onPress={() => setOn(!on)}>{on ? 'Pause' : 'Start'}</Button>
        {resting ? <Button size="lg" onPress={finish}>Enough</Button> : <Button size="lg" onPress={look}>Rest now</Button>}
      </Row>
      <Row w="hug" gap={narrow ? 12 : 18} align="end">
        {week.map((n, i) => (
          <Col key={i} align="center" gap={6}>
            <Col gap={2} h={52} justify="end">{Array.from({ length: Math.min(13, n) }, (_, k) => <Col key={k} w={18} h={2} bg={i === 7 ? 'accent' : 'muted'} />)}</Col>
            <Text size={11} color="muted">{'SMTWTFS'[new Date(today(i - 7) + 'T12:00:00Z').getUTCDay()]}</Text>
          </Col>))}
      </Row>
    </Col>
  )
}
