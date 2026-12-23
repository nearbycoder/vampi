export const page = { title: 'Inner clock', icon: 'hourglass', about: 'The light goes out. Keep the beat without it', style: {
  dark: true, colors: { bg: '#080706', surface: '#12100e', raised: '#1e1a17', line: '#2f2924', text: '#f5e9db', muted: '#978a7c', accent: '#ff7a2f', onAccent: '#1d0b00', good: '#8fd6a0' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { md: 16 }, radius: { control: 30, card: 0 } } }
export const samples = { './runs': [['2026-12-14', 90, 41, -5.2], ['2026-12-15', 90, 36, -4.1], ['2026-12-17', 90, 38, 3.6], ['2026-12-18', 72, 44, 5.9], ['2026-12-20', 90, 27, 2.2], ['2026-12-21', 90, 24, -1.9], ['2026-12-22', 110, 29, 2.8]].map(([day, bpm, miss, drift]) => ({ day, bpm, miss, drift })) }
const LIT = 4, DARK = 16

export default function InnerClock() {
  const runs = useRecords('./runs'), n = screen.narrow
  const [bpm, setBpm] = useSaved('bpm', 90)
  const [start, setStart] = useState(null)
  const [taps, setTaps] = useState([])
  const [last, setLast] = useState(null)
  const [tick, setTick] = useState(0)
  const each = 60000 / bpm, t = now(), beat = start === null ? -1 : (t - start) / each, lit = beat >= 0 && beat < LIT, off = beat % 1
  // A tap belongs to the beat it is nearest to; the first four are shown, sixteen are not.
  const end = l => {
    setStart(null); const list = l.filter(x => x.at > LIT - 0.6); if (list.length < 4) { setLast(null); return }
    const errs = list.map(x => (x.at - Math.round(x.at)) * each), miss = Math.round(errs.reduce((a, e) => a + Math.abs(e), 0) / errs.length), first = list[0].at, span = list.at(-1).at - first, drift = Math.round(((list.length - 1) / span - 1) * 1000) / 10
    setLast({ errs, miss, drift }); runs.add({ day: today(), bpm, miss, drift })
  }
  useInterval(() => { if (start !== null && (now() - start) / each > LIT + DARK + 0.5) end(taps); else setTick(k => k + 1) }, start === null ? null : 40)
  const tap = () => { if (start === null) { setStart(now()); setTaps([]); setLast(null); return } const l = [...taps, { at: (now() - start) / each }]; setTaps(l); if (l.at(-1).at > LIT + DARK - 1.4) end(l) }
  useKey('space', tap)
  const size = n ? 330 : 480, c = size / 2, glow = lit ? 1 - off * 0.75 : 0, fresh = taps.length && t - start - taps.at(-1).at * each < 140
  const recent = runs.slice(-24), top = Math.max(60, ...recent.map(r => r.miss)), say = d => Math.abs(d) < 1 ? 'You held the tempo' : d > 0 ? `You rushed by ${Math.abs(d)}%` : `You dragged by ${Math.abs(d)}%`
  return (
    <Col w="fill" minH={screen.height} align="center" gap={0}>
      <Row w="fill" pad={n ? [18, 16] : [48, 30]} gap={10}><Text grow color="muted">{start === null ? n ? '4 beats of light, 16 without' : 'Four beats of light, sixteen without. Tap every one.' : lit ? 'Watch and join in' : 'Keep going'}</Text>{start === null && <Stepper value={bpm} min={40} max={200} step={2} onChange={setBpm} />}</Row>
      <Col w="fill" grow minH={n ? 400 : 470} align="center" justify="center" onPress={tap} label="Tap">
        <Stack w={size} h={size} align="center" justify="center">
          <Draw x={0} y={0} w={size} h={size}>
            {[0.98, 0.86, 0.74].map((r, i) => <Circle key={r} cx={c} cy={c} r={c * r} fill="accent" opacity={glow * (0.05 + i * 0.05)} />)}
            <Circle cx={c} cy={c} r={c * 0.6} fill={start === null || lit ? 'accent' : 'surface'} opacity={start === null ? 1 : lit ? 0.3 + glow * 0.7 : 1} />
            {start !== null && !lit && <Circle cx={c} cy={c} r={c * 0.6} stroke={fresh ? 'text' : 'line'} strokeW={fresh ? 3 : 1} />}
            {start !== null && Array.from({ length: DARK }, (_, i) => { const a = i / DARK * 2 * Math.PI, on = taps.some(x => Math.round(x.at) === i + LIT); return <Circle key={i} cx={c + Math.sin(a) * c * 0.72} cy={c - Math.cos(a) * c * 0.72} r={on ? 4 : 2} fill={on ? 'text' : 'line'} /> })}
          </Draw>
          <Text size={start === null ? (n ? 34 : 44) : n ? 60 : 84} weight={500} color={start === null || lit ? 'onAccent' : 'line'} leading={1}>{start === null ? last ? 'Again' : 'Begin' : lit ? Math.floor(beat) + 1 : ''}</Text>
        </Stack>
      </Col>
      <Col w="fill" pad={n ? [18, 20] : [48, 30]} gap={18}>
        {last ? <Col w="fill" gap={8} enter="fade">
          <Row w="fill" gap={12} align="end"><Text grow size={n ? 24 : 34} weight={400}>{say(last.drift)}</Text><Text color="muted">{last.miss} ms off on average</Text></Row>
          <Draw w="fill" h={90}>{({ w }) => { const m = Math.max(60, ...last.errs.map(Math.abs)), x = i => 6 + i / Math.max(1, last.errs.length - 1) * (w - 12), y = e => 45 - e / m * 38; return <><Line x1={0} x2={w} y1={45} y2={45} stroke="line" strokeW={1} /><Path d={last.errs.map((e, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(e).toFixed(1)}`).join('')} stroke="accent" strokeW={2} />{last.errs.map((e, i) => <Circle key={i} cx={x(i)} cy={y(e)} r={4} fill="text" />)}<Label x={2} y={12} size={12} color="muted">late</Label><Label x={2} y={86} size={12} color="muted">early</Label></> }}</Draw>
        </Col> : <Row w="fill" gap={n ? 16 : 40} align="end">
          <Col gap={0}><Text size={n ? 32 : 42} weight={300} leading={1.1}>{runs.length ? `${Math.min(...runs.map(r => r.miss))} ms` : 'No runs'}</Text><Text color="muted">{runs.length ? 'your steadiest' : 'yet'}</Text></Col>
          <Draw w="fill" h={70} label="Runs so far">{({ w }) => { const gap = Math.min(34, w / Math.max(1, recent.length)); return recent.map((r, i) => <Rect key={r.id} x={w - (recent.length - i) * gap} y={66 - r.miss / top * 60} w={Math.min(10, gap - 3)} h={r.miss / top * 60 + 2} r={3} fill={i === recent.length - 1 ? 'accent' : 'line'} />) }}</Draw>
          {!!runs.length && !n && <Button kind="quiet" icon="undo" onPress={() => runs.remove(runs.at(-1).id)}>Drop the last</Button>}
        </Row>}
      </Col>
    </Col>
  )
}
