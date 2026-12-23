export const page = { title: 'Ascent console', icon: 'rocket', about: 'Poll the stations, hold the count, fly to orbit. A simulated flight', style: {
  dark: false, colors: { bg: '#a3a898', surface: '#b4b8aa', raised: '#c3c6b9', line: '#6d7365', text: '#13160f', muted: '#383d32', accent: '#e8a22c', onAccent: '#1a1204', good: '#7fd17a', warn: '#e8a22c', bad: '#e2553c' },
  fonts: { body: 'condensed', title: 'condensed', mono: 'mono' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, title: 30, hero: 60 }, radius: { control: 3, card: 3 } } }

const GLASS = '#0c110d', GLOW = '#cfe3bf', DIM = '#7d9472'
const STATIONS = ['Booster', 'Guidance', 'Engines', 'Tanks', 'Range', 'Winds', 'Tracking', 'Power', 'Telemetry', 'Recovery', 'Payload', 'Flight']
const EVENTS = [[-60, 'Own power'], [-10, 'Ignition'], [0, 'Lift-off'], [72, 'Max Q'], [152, 'Cut-off'], [156, 'Staging'], [198, 'Fairing'], [512, 'Orbit']]
// Seconds, height in km, kilometres downrange, km a second.
const PATH = [[0, 0, 0, 0], [30, 2, 0.3, 0.17], [72, 13, 4, 0.45], [110, 34, 22, 1.1], [152, 66, 62, 2.3], [200, 107, 165, 2.6], [280, 156, 390, 3.5], [360, 184, 720, 4.8], [440, 197, 1140, 6.3], [512, 200, 1640, 7.79], [900, 200, 4600, 7.79]]
const at = (t, k) => { const i = Math.max(1, PATH.findIndex(p => p[0] >= t)), a = PATH[i - 1], b = PATH[i] ?? PATH.at(-1); if (t <= 0) return 0; const f = Math.min(1, (t - a[0]) / (b[0] - a[0] || 1)); return a[k] + (b[k] - a[k]) * f }
const clock = t => { const s = Math.abs(Math.trunc(t)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }

function Plot({ t, lost }) {
  return (
    <Draw w="fill" h={screen.narrow ? 220 : 330} label="Height against distance flown" bg={GLASS} radius={14}>
      {({ w, h }) => {
        const L = 46, B = h - 34, X = d => L + d / 1700 * (w - L - 22), Y = a => B - a / 230 * (B - 26)
        const line = (off, from, to) => Array.from({ length: 61 }, (_, i) => from + (to - from) * i / 60).map((s, i) => `${i ? 'L' : 'M'}${X(at(s, 2)).toFixed(1)} ${Y(Math.max(0, at(s, 1) * (1 + off))).toFixed(1)}`).join('')
        return (
          <>
            {[0, 50, 100, 150, 200].map(a => <Fragment key={a}><Line x1={L} x2={w - 14} y1={Y(a)} y2={Y(a)} stroke={GLOW} strokeW={1} opacity={a ? 0.14 : 0.5} /><Label x={L - 8} y={Y(a)} anchor="end" base="middle" size={12} color={DIM}>{a || ''}</Label></Fragment>)}
            {[0, 400, 800, 1200, 1600].map(d => <Fragment key={d}><Line x1={X(d)} x2={X(d)} y1={B} y2={B + 5} stroke={GLOW} /><Label x={X(d)} y={B + 19} anchor="center" size={12} color={DIM}>{d}</Label></Fragment>)}
            <Label x={L + 8} y={20} size={13} color={DIM}>Height, km</Label><Label x={w - 14} y={B - 9} anchor="end" size={13} color={DIM}>Downrange, km</Label>
            <Path d={line(0.13, 0, 512)} stroke={GLOW} strokeW={1} dash={[2, 5]} opacity={0.6} /><Path d={line(-0.15, 0, 512)} stroke={GLOW} strokeW={1} dash={[2, 5]} opacity={0.6} />
            <Path d={line(0, 0, 512)} stroke={DIM} strokeW={1.4} />
            {t > 0 && <Path d={line(0.012, 0, Math.min(t, 560))} stroke={lost ? 'bad' : 'accent'} strokeW={3} />}
            {[152, 198, 512].map((s, i) => <Fragment key={s}><Line x1={X(at(s, 2))} x2={X(at(s, 2))} y1={Y(at(s, 1)) - 6} y2={Y(at(s, 1)) + 6} stroke={GLOW} /><Label x={X(at(s, 2)) + (i === 2 ? 0 : 8)} y={Y(at(s, 1)) + (i === 2 ? 24 : 16)} anchor={i === 2 ? 'end' : 'start'} size={12} color={GLOW}>{['Cut-off', 'Fairing', 'Orbit'][i]}</Label></Fragment>)}
            <Circle cx={X(Math.min(1690, at(t, 2)))} cy={Y(at(t, 1))} r={5} fill={GLOW} /><Circle cx={X(Math.min(1690, at(t, 2)))} cy={Y(at(t, 1))} r={11} stroke={GLOW} strokeW={1} opacity={0.6} />
          </>)
      }}
    </Draw>)
}

export default function Ascent() {
  const n = screen.narrow
  const [t, setT] = useState(-272)
  const [run, setRun] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [lost, setLost] = useState(false)
  const [why, setWhy] = useState('Count is running')
  const [no, setNo] = useState(['Winds'])
  const [flights, setFlights] = useSaved('flights', 0)
  useInterval(() => {
    const next = t + speed * 0.25
    if (no.length && t < -31 && next >= -31) { setT(-31); setRun(false); setWhy(`Held for ${no.join(', ')}`); return }
    if (t < 512 && next >= 512) { setFlights(flights + 1); setWhy('In orbit at 200 km') } else if (t < 0 && next >= 0) setWhy('Lift-off')
    if (next >= 900) { setRun(false); return }
    setT(next)
  }, run ? 250 : null)
  const poll = s => { if (t > 0) { app.notify('The poll is closed after lift-off'); return } setNo(no.includes(s) ? no.filter(x => x !== s) : [...no, s]) }
  const hold = () => { if (run) { setRun(false); setWhy('Held by you') } else if (no.length && t >= -31) app.notify(`Still waiting for ${no.join(', ')}`); else { setRun(true); setWhy('Count is running') } }
  const again = () => { setT(-272); setRun(true); setLost(false); setSpeed(1); setNo(['Winds']); setWhy('Count is running') }
  const abort = () => { setRun(false); setLost(true); setWhy(t > 0 ? `Ended at ${at(t, 1).toFixed(0)} km. The capsule comes down` : 'Scrubbed. Tanks are draining') }
  const dials = [['Height', at(t, 1).toFixed(at(t, 1) < 20 ? 1 : 0), 'km'], ['Speed', at(t, 3).toFixed(2), 'km/s'], ['Downrange', at(t, 2).toFixed(0), 'km'], ['Propellant', t < 0 ? '100' : String(Math.max(0, Math.round(t < 152 ? 100 - t / 152 * 78 : 22 - (t - 152) / 360 * 21))), '%']]
  return (
    <Col w="fill" minH={screen.height} pad={n ? 12 : 26} gap={n ? 12 : 16} justify="center">
      <Row w="fill" gap={n ? 10 : 16} wrap={n} align="stretch">
        <Col w={n ? '100%' : 336} bg={GLASS} radius={14} pad={[22, 16]} gap={2} justify="center">
          <Text size={13} color={DIM}>{lost ? 'Stopped' : t < 0 ? 'Before lift-off' : 'Flight time'}</Text>
          <Text font="mono" size={n ? 60 : 64} weight={500} leading={1} track={-3} color={lost ? 'bad' : run ? GLOW : 'accent'}>{t < 0 ? '−' : '+'}{clock(t)}</Text>
          <Text size={16} color={lost ? 'bad' : run ? GLOW : 'accent'} lines={1}>{why}</Text>
        </Col>
        <Grid cols={n ? 4 : 8} gap={5} grow={!n} w={n ? '100%' : undefined}>
          {EVENTS.map(([s, name]) => { const on = t >= s, soon = !on && s - t < 20; return (
            <Col key={name} h={n ? 62 : undefined} minH={62} bg={on ? '#f2edd2' : soon ? 'accent' : '#7c8274'} border="#5b6154" borderW={2} radius={3} pad={8} justify="between" motion="smooth">
              <Text size={n ? 13 : 16} weight={600} leading={1.1} color={on || soon ? '#1a1a10' : '#f1f2ea'}>{name}</Text><Text size={12} mono color={on || soon ? '#1a1a10' : '#f1f2ea'}>{s < 0 ? '−' : '+'}{clock(s)}</Text>
            </Col>) })}
        </Grid>
      </Row>
      <Row w="fill" gap={n ? 12 : 16} wrap={n} align="stretch">
        <Col grow={!n} w={n ? '100%' : undefined} gap={n ? 12 : 16}>
          <Plot t={t} lost={lost} />
          <Grid cols={n ? 2 : 4} gap={n ? 8 : 16}>{dials.map(([k, v, u]) => (
            <Col key={k} gap={0} border="text" borders="t" borderW={2} pad={[0, 6, 0, 0]}><Text color="muted">{k}</Text><Text size={34} weight={600} leading={1.1}>{v}<Text size={16} weight={500}> {u}</Text></Text></Col>))}</Grid>
        </Col>
        <Col w={n ? '100%' : 330} gap={10}>
          <Row w="fill"><Text grow size={18} weight={600}>Go or no go</Text><Text>{12 - no.length} of 12 go</Text></Row>
          <Grid cols={3} gap={6}>
            {STATIONS.map(s => { const go = !no.includes(s); return (
              <Col key={s} h={n ? 56 : 66} pad={[10, 7]} justify="between" bg={go ? '#93c98a' : '#ec6a4e'} border="#4a5045" borderW={2} radius={3} onPress={() => poll(s)} label={`${s}, ${go ? 'go' : 'no go'}`} shadow={{ y: 2, blur: 0, color: '#4a5045' }}>
                <Text size={15} weight={600} color="#10160d" lines={1}>{s}</Text><Text size={13} color="#10160d">{go ? 'Go' : 'No go'}</Text>
              </Col>) })}
          </Grid>
          <Row w="fill" gap={8}><Text grow>Clock speed</Text><Choice value={speed} options={[1, 5, 20].map(v => ({ value: v, label: `${v}×` }))} onChange={setSpeed} /></Row>
          <Row w="fill" gap={8}>{lost || t >= 512 ? <Button wide size="lg" kind="primary" icon="refresh" onPress={again}>New count</Button>
            : <><Button wide size="lg" kind="primary" icon={run ? 'pause' : 'play'} onPress={hold}>{run ? 'Hold' : 'Resume'}</Button><Button wide size="lg" bg="#b32d17" color="#ffffff" border="#4a5045" onPress={abort}>{t > 0 ? 'Abort' : 'Scrub'}</Button></>}</Row>
          <Text size={14} color="muted">{flights ? `${flights} reached orbit from this console.` : 'The count stops at −00:31 while anyone says no go.'}</Text>
        </Col>
      </Row>
    </Col>
  )
}
