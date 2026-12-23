export const page = { title: 'Six-minute walk', icon: 'walk', about: 'Laps in six minutes, compared over time', style: {
  dark: true, colors: { bg: '#b5442c', surface: '#a13a24', raised: '#8e311d', line: '#d98a75', text: '#fff6ee', muted: '#ffd3c4', accent: '#fff6ee', onAccent: '#8e311d' },
  fonts: { body: 'grotesk', title: 'condensed' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 99, card: 14 } } }

export const samples = { './walks': [[61, 288, 4, [68, 70, 74, 79]], [47, 312, 3, [64, 66, 69, 73, 78]], [33, 345, 3, [58, 60, 63, 66, 68]], [19, 358, 2, [56, 57, 60, 62, 63]], [5, 384, 2, [53, 55, 57, 58, 60, 61]]].map(([ago, m, breath, laps]) => ({ day: today(-ago), m, breath, laps })) }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), short = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`
const FULL = 360, BREATH = ['Easy', 'A little', 'Some', 'Hard', 'Very hard']

// A point on the oval, starting at the bottom of the near straight and going round against the clock.
const onTrack = (k, w, h, r) => {
  const R = h / 2 - r, s = Math.max(10, w - h), all = 2 * s + 2 * Math.PI * R; let d = ((k % 1) + 1) % 1 * all; const cy = h / 2, l = h / 2, q = w - h / 2
  if (d < s) return [l + d, cy + R]; d -= s; if (d < Math.PI * R) { const a = Math.PI / 2 - d / R; return [q + Math.cos(a) * R, cy + Math.sin(a) * R] } d -= Math.PI * R
  if (d < s) return [q - d, cy - R]; d -= s; const a = -Math.PI / 2 - d / R; return [l + Math.cos(a) * R, cy + Math.sin(a) * R]
}

export default function SixMinuteWalk() {
  const walks = useRecords('./walks')
  const [length, setLength] = useSaved('length', 60)
  const [start, setStart] = useState(null)
  const [laps, setLaps] = useState([])
  const [t, setT] = useState(0)
  const [end, setEnd] = useState(null)
  const narrow = screen.narrow, list = walks.by('day'), best = Math.max(0, ...list.map(w => w.m)), on = start !== null && end === null
  useInterval(() => { const s = (now() - start) / 1000; if (s >= FULL) { setT(FULL); setEnd({ extra: 0, breath: 2 }) } else setT(s) }, on ? 100 : null)
  const lap = () => { if (on) setLaps([...laps, t]) }, go = () => { setStart(now()); setLaps([]); setT(0); setEnd(null) }, clear = () => { setStart(null); setLaps([]); setT(0); setEnd(null) }
  useKey('space', () => (on ? lap() : start === null && go()))
  const pace = laps.length ? laps.at(-1) / laps.length : 60, part = on ? Math.min(0.98, (t - (laps.at(-1) ?? 0)) / pace) : 0, m = laps.length * length + (end ? end.extra : Math.round(part * length)), left = Math.ceil(FULL - t)
  const W = screen.width - (narrow ? 24 : 110), H = narrow ? 420 : Math.min(500, screen.height - 270), tall = narrow, lane = narrow ? 13 : 20
  const at = (k, r) => { const [x, y] = tall ? onTrack(k, H, W, r) : onTrack(k, W, H, r); return tall ? [y, H - x] : [x, y] }
  const ring = r => Array.from({ length: 121 }, (_, i) => at(i / 120, r)), [px, py] = at(part, lane * 1.5)
  const save = () => { walks.add({ day: today(), m, breath: end.breath, laps: laps.map((x, i) => Math.round(x - (laps[i - 1] ?? 0))) }); clear() }
  return (
    <Col w="fill" minH={screen.height} align="center" pad={narrow ? [12, 18] : [55, 34]} gap={narrow ? 16 : 24}>
      <Stack w={W} h={H} align="center" justify="center" onPress={on ? lap : undefined} label="Count a lap">
        <Draw x={0} y={0} w={W} h={H}>
          <Poly points={ring(lane * 1.5)} stroke="raised" strokeW={lane * 3} />
          {[0.1, 1, 2, 3].map(k => <Poly key={k} points={ring(lane * k)} stroke="text" strokeW={k === 0.1 || k === 3 ? 2.5 : 1} opacity={k === 1 || k === 2 ? 0.5 : 1} />)}
          {(() => { const [a, b] = at(0, 0), [c, d] = at(0, lane * 3); return <Line x1={a} y1={b} x2={c} y2={d} stroke="text" strokeW={5} cap="butt" /> })()}
          {part > 0.01 && <Poly points={Array.from({ length: 41 }, (_, i) => at(part * i / 40, lane * 1.5))} stroke="text" strokeW={lane * 0.6} />}
          <Circle cx={px} cy={py} r={lane * 0.8} fill="text" />
        </Draw>
        <Col align="center" w={W - lane * 6 - 30} gap={0}>
          {end ? <>
            <Text font="title" size={narrow ? 90 : 170} weight={600} leading={0.9}>{m}</Text><Text>metres in six minutes</Text>
          </> : <>
            <Text font="title" size={narrow ? 104 : 190} weight={600} leading={0.9}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</Text>
            <Text align="center">{on ? `${m} m, ${laps.length} ${laps.length === 1 ? 'lap' : 'laps'}. Press at each lap` : best ? `Best so far ${best} m` : 'The first walk sets the mark'}</Text>
          </>}
        </Col>
      </Stack>
      {end ? (
        <Row w={W} gap={14} wrap justify="center"><Text>Metres into the last lap</Text><Stepper value={end.extra} max={length - 1} step={narrow ? 5 : 1} onChange={extra => setEnd({ ...end, extra })} /><Select label="Breathing" value={end.breath} options={BREATH.map((label, value) => ({ value, label: `Breathing: ${label.toLowerCase()}` }))} onChange={breath => setEnd({ ...end, breath })} /><Button kind="primary" size="lg" onPress={save}>Keep it</Button><Button kind="quiet" color="text" size="lg" onPress={clear}>Discard</Button></Row>
      ) : (
        <Row w="hug" gap={12} wrap justify="center"><Button kind="primary" size="lg" icon={on ? 'plus' : 'play'} onPress={on ? lap : go}>{on ? 'Lap' : 'Start walking'}</Button>{on ? <Button size="lg" onPress={clear}>Stop</Button> : <><Text>{narrow ? 'Lap, m' : 'Metres in a lap'}</Text><Stepper value={length} min={10} max={400} step={10} onChange={setLength} /></>}</Row>)}
      <Row w={W} gap={narrow ? 6 : 12} align="end" h={narrow ? 120 : 130}>
        {list.slice(narrow ? -6 : -12).map(w => <Col key={w.id} grow maxW={150} gap={4} justify="end"><Text weight={700} size={narrow ? 15 : 18}>{w.m}</Text><Col w="fill" h={4 + w.m / Math.max(best, 1) * 50} bg={w.m === best ? 'text' : 'line'} /><Row w="fill" h={26}><Text size={12} color="muted" grow lines={1}>{short(w.day)}</Text>{!narrow && <Icon name="trash" size={13} color="muted" label={`Remove ${short(w.day)}`} onPress={() => walks.remove(w.id)} />}</Row></Col>)}
      </Row>
    </Col>
  )
}
