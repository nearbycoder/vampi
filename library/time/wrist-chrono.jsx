export const page = { title: 'Wrist chrono', icon: 'watch', about: 'A chronograph with three registers and a tachymeter', style: {
  dark: true, colors: { bg: '#14161a', surface: '#1d2025', raised: '#292d34', line: '#3a3f48', text: '#f1efe9', muted: '#9aa0a8', accent: '#e2542b', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 14, md: 17, lg: 20, xl: 28 }, radius: { control: 4, card: 4 } } }
export const samples = { './runs': [{ name: 'Hill road, up', laps: [74200, 71900, 72600], day: today(-3) }, { name: 'Airfield loop', laps: [41300, 39800, 40100, 39500], day: today(-9) }] }

const TACHY = [500, 400, 300, 240, 200, 180, 160, 140, 120, 110, 100, 90, 80, 70, 65, 60], IVORY = '#f3ead2', BLUE = '#1c3557'
const two = v => String(v).padStart(2, '0'), show = ms => `${ms >= 36e5 ? `${Math.floor(ms / 36e5)}:` : ''}${two(Math.floor(ms / 6e4) % 60)}:${two(Math.floor(ms / 1000) % 60)}.${Math.floor(ms / 100) % 10}`
const speed = (ms, km) => ms > 0 ? (km * 36e5 / ms).toFixed(1) : '–'
const at = (c, deg, r) => [c[0] + Math.sin(deg * Math.PI / 180) * r, c[1] - Math.cos(deg * Math.PI / 180) * r]

function Watch({ size, ms, onStart, onLap }) {
  const d = new Date(now()), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60, C = [200, 200]
  const ray = (c, deg, a, b, w, ink, key) => { const [x1, y1] = at(c, deg, a), [x2, y2] = at(c, deg, b); return <Line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink} strokeW={w} cap="butt" /> }
  const ring = (list, r, n, long, w, ink) => <Path d={list.map(i => { const [x1, y1] = at(C, i * 360 / n, r), [x2, y2] = at(C, i * 360 / n, r - long); return `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}` }).join('')} stroke={ink} strokeW={w} cap="butt" />
  const sword = (deg, long, w) => { const p = [at(C, deg, long), at(C, deg + 90, w), at(C, deg + 180, 18), at(C, deg - 90, w)], q = [at(C, deg, long - 9), at(C, deg + 90, w * 0.35), at(C, deg, 34), at(C, deg - 90, w * 0.35)]; return <><Poly points={p} closed fill="#e9e7e1" stroke="#0b1524" strokeW={0.8} /><Line x1={at(C, deg, 38)[0]} y1={at(C, deg, 38)[1]} x2={q[0][0]} y2={q[0][1]} stroke="#b9d9b0" strokeW={w * 0.7} /></> }
  // A small register: its divisions, three numbers and one hand.
  const sub = (c, r, n, value, words, ink) => <Fragment key={words.join()}><Circle cx={c[0]} cy={c[1]} r={r} fill="#eceade" /><Circle cx={c[0]} cy={c[1]} r={r * 0.62} stroke="#c9c5b4" strokeW={0.7} />
    <Path d={Array.from({ length: n }, (_, i) => { const p = at(c, i * 360 / n, r - 1.5), q = at(c, i * 360 / n, r - (i % (n / 6) ? 4.5 : 8)); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}` }).join('')} stroke="#17243a" strokeW={0.8} cap="butt" />
    {words.map((w, i) => { const [x, y] = at(c, (i + 1) * 360 / words.length, r * 0.56); return <Label key={w} x={x} y={y} size={9.5} weight={600} anchor="center" base="middle" color="#17243a">{w}</Label> })}
    {ray(c, value / n * 360, -r * 0.22, r * 0.84, 2, ink)}<Circle cx={c[0]} cy={c[1]} r={2.8} fill={ink} /></Fragment>
  return (
    <Draw w={size} h={size} view={[400, 400]} label="Watch: the upper pusher starts and stops, the lower one marks a lap or clears" cursor="pointer" onPress={e => (e.x > 300 && e.y > 200 ? onLap() : onStart())}>
      {[[62, '#c9ccd1', onStart], [118, '#c9ccd1', onLap]].map(([deg, ink]) => <Fragment key={deg}>{ray(C, deg, 180, 197, 17, '#7e838b')}{ray(C, deg, 188, 199, 21, ink)}</Fragment>)}{ray(C, 90, 180, 198, 26, '#9ba0a8')}{[-3, 0, 3].map(k => ray(C, 90 + k, 187, 198, 1, '#4c5058', k))}
      <Circle cx={200} cy={200} r={187} fill="#8c9199" /><Circle cx={200} cy={200} r={184} fill="#d4d7db" /><Circle cx={200} cy={200} r={180} fill="#15181d" />
      {TACHY.map(v => { const deg = 3600 / v * 6, [x, y] = at(C, deg, 168); return <Fragment key={v}><Label x={x} y={y} size={v > 100 ? 9.5 : 11} weight={600} anchor="center" base="middle" color={IVORY}>{v}</Label></Fragment> })}
      <Circle cx={200} cy={200} r={157} fill={BLUE} /><Circle cx={200} cy={200} r={128} fill="#203d64" /><Circle cx={200} cy={200} r={90} fill="#25446f" />
      {ring(Array.from({ length: 300 }, (_, i) => i).filter(i => i % 5), 155, 300, 4, 0.6, IVORY)}{ring(Array.from({ length: 60 }, (_, i) => i), 155, 60, 8, 1.3, IVORY)}{ring([1, 2, 4, 5, 7, 8, 10, 11], 143, 12, 24, 6.5, IVORY)}{ring([0.12, -0.12], 143, 12, 26, 5, IVORY)}
      {[5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60].filter(k => k % 15 === 0).map(k => { const [x, y] = at(C, k * 6, k === 60 ? 108 : 0); return k === 60 && <Label key={k} x={x} y={y + 10} size={10} weight={600} track={2} anchor="center" color={IVORY}>VAMPI</Label> })}
      {sub([268, 200], 37, 30, (ms / 6e4) % 30, ['10', '20', '30'], '#e2542b')}{sub([132, 200], 37, 60, s, ['20', '40', '60'], '#17243a')}{sub([200, 268], 37, 12, (ms / 36e5) % 12, ['3', '6', '9', '12'], '#e2542b')}
      {(() => { const [x, y] = at(C, 135, 124); return <><Rect x={x - 11} y={y - 8} w={22} h={16} r={1.5} fill="#f4f2ea" /><Label x={x} y={y + 0.5} size={12} weight={600} anchor="center" base="middle" color="#17243a">{d.getDate()}</Label></> })()}
      {sword(h * 30, 92, 7)}{sword(m * 6, 138, 5.5)}
      {ray(C, ms / 6e4 * 360, -34, 150, 1.8, '#e2542b')}{ray(C, ms / 6e4 * 360, -38, -18, 5, '#e2542b')}<Circle cx={200} cy={200} r={6} fill="#e2542b" /><Circle cx={200} cy={200} r={2} fill="#14161a" />
    </Draw>)
}

export default function WristChrono() {
  const n = screen.narrow, runs = useRecords('./runs', { sort: '-day' })
  const [from, setFrom] = useSaved('from', null)
  const [held, setHeld] = useSaved('held', 0)
  const [marks, setMarks] = useSaved('marks', [])
  const [km, setKm] = useSaved('km', 1)
  const [name, setName] = useState('')
  const t = useNow(from ? 50 : 125), ms = held + (from ? t - from : 0), laps = marks.map((m, i) => m - (marks[i - 1] ?? 0)), best = Math.min(...laps)
  const start = () => { if (from) { setHeld(held + now() - from); setFrom(null) } else setFrom(now()) }
  const lap = () => { if (from) setMarks([...marks, held + now() - from]); else { setHeld(0); setMarks([]) } }
  const keep = () => { if (!ms) return; const all = marks.length ? laps : [ms]; runs.add({ name: name.trim() || 'Untitled', laps: all, day: today() }); setName(''); setHeld(0); setFrom(null); setMarks([]) }
  useKey('space', start); useKey('l', lap)
  const Side = n ? Col : Row, size = n ? screen.width - 16 : Math.min(screen.height - 60, 700)
  return (
    <Side w="fill" minH={screen.height} align="center" justify={n ? 'start' : 'center'} gap={n ? 14 : 56} pad={n ? [10, 16, 24, 16] : [36, 30]}>
      <Watch size={size} ms={ms} onStart={start} onLap={lap} />
      <Col w={n ? '100%' : 350} gap={n ? 14 : 18}>
        <Text size={n ? 60 : 76} weight={600} leading={1} track={-1}>{show(ms)}</Text>
        <Row w="fill" gap={8} wrap={n}><Button size="lg" kind="primary" icon={from ? 'pause' : 'play'} onPress={start}>{from ? 'Stop' : ms ? 'Go on' : 'Start'}</Button><Button size="lg" off={!from && !ms} onPress={lap}>{from ? 'Lap' : 'Clear'}</Button>{!n && <Space />}<Row w="hug" gap={6}><Text color="muted" lines={1}>Lap, km</Text><Stepper value={km} min={0.5} max={50} step={0.5} onChange={setKm} /></Row></Row>
        {laps.length > 0 && <Col gap={0}>{laps.map((l, i) => <Row key={i} w="fill" h={36} gap={12} border="line" borders="t"><Text w={24} color="muted">{i + 1}</Text><Text grow weight={600} color={l === best && laps.length > 1 ? 'accent' : 'text'}>{show(l)}</Text><Text color="muted">{speed(l, km)} km/h</Text></Row>).reverse().slice(0, 6)}</Col>}
        {ms > 0 && !from && <Input placeholder="What did you time?" value={name} onChange={setName} onEnter={keep} end={<Button kind="quiet" size="sm" onPress={keep}>Keep</Button>} />}
        <Col gap={0}>{runs.slice(0, 5).map(r => { const sum = r.laps.reduce((a, b) => a + b, 0); return (
          <Row key={r.id} w="fill" minH={52} gap={12} border="line" borders="t"><Col grow gap={0}><Text weight={600} lines={1}>{r.name}</Text><Text size="sm" color="muted">{r.laps.length} {r.laps.length === 1 ? 'lap' : 'laps'}, best {show(Math.min(...r.laps))}</Text></Col><Text size="lg">{show(sum)}</Text><Icon name="close" size={15} color="muted" label={`Remove ${r.name}`} onPress={() => runs.remove(r.id)} /></Row>) })}</Col>
        {!n && <Text size="sm" color="muted">Space starts and stops, L marks a lap. The outer ring reads the speed over one kilometre.</Text>}
      </Col>
    </Side>
  )
}
