export const page = { title: 'Incense seal', icon: 'wind', about: 'A session of work burns its way along one unbroken line', style: {
  dark: false, colors: { bg: '#d9d5cc', surface: '#e8e5de', raised: '#cbc6ba', line: '#b1ab9d', text: '#2a2723', muted: '#6a645a', accent: '#c4471d', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 28 }, radius: { control: 2, card: 2 } } }
export const samples = { './seals': [{ day: today(), what: 'Read the contract', min: 20, seal: 1 }, { day: today(-1), what: 'Chapter four', min: 45, seal: 0 }, { day: today(-1), what: 'Letters', min: 20, seal: 2 }, { day: today(-2), what: 'Chapter four', min: 45, seal: 0 }, { day: today(-3), what: 'Scales and arpeggios', min: 30, seal: 1 }, { day: today(-5), what: 'Chapter three, again', min: 60, seal: 0 }] }

// Three seals. Each is one line that never crosses itself, on a square of 0 to 1.
const hilbert = order => { const side = 2 ** order, out = []; for (let i = 0; i < side * side; i++) { let x = 0, y = 0, t = i; for (let s = 1; s < side; s *= 2) { const a = 1 & (t / 2), b = 1 & (t ^ a); if (!b) { if (a) { x = s - 1 - x; y = s - 1 - y } [x, y] = [y, x] } x += s * a; y += s * b; t = Math.floor(t / 4) } out.push([x / (side - 1), y / (side - 1)]) } return out }
const spiral = turns => { const out = [], u = 1 / (turns * 2); let a = 0, b = 0, c = 1, d = 1; while (c - a > u * 0.6) { out.push([a, b], [c, b], [c, d], [a + 0, d]); b += u; out.push([a, b]); a += u; c -= u; d -= u; out.push([a, b]) } return out }
const comb = rows => { const out = []; for (let r = 0; r < rows; r++) { const y0 = r / rows, h = 0.62 / rows, k = 12; for (let i = 0; i <= k; i++) { const j = r % 2 ? k - i : i, x = j / k; out.push([x, y0 + (i % 2 ? h : 0)]); if (i < k) out.push([x, y0 + (i % 2 ? 0 : h)]) } if (r < rows - 1) out.push([r % 2 ? 0 : 1, (r + 1) / rows]) } return out }
const SEALS = [['Maze', hilbert(4)], ['Well', spiral(8)], ['Waves', comb(7)]].map(([name, pts]) => { const at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { name, pts, at, long: at.at(-1) } })
// The line cut at a share of its length: what is before it, what is after it, and where the cut is.
const cut = ({ pts, at, long }, f) => { const want = f * long, i = Math.min(pts.length - 2, Math.max(0, at.findLastIndex(v => v <= want))), k = Math.max(0, Math.min(1, (want - at[i]) / (at[i + 1] - at[i] || 1))), p = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; return { ash: [...pts.slice(0, i + 1), p], rest: [p, ...pts.slice(i + 1)], p } }
const line = (pts, x, y, s) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${(x + a * s).toFixed(1)} ${(y + b * s).toFixed(1)}`).join(''), two = v => String(v).padStart(2, '0'), MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

export default function IncenseSeal() {
  const n = screen.narrow, seals = useRecords('./seals')
  const [min, setMin] = useSaved('minutes', 45)
  const [seal, setSeal] = useSaved('seal', 0)
  const [from, setFrom] = useSaved('from', null)
  const [held, setHeld] = useSaved('held', 17 * 6e4)
  const [what, setWhat] = useSaved('what', 'Chapter four')
  const t = useNow(from ? 250 : 5000), ms = Math.min(min * 6e4, held + (from ? t - from : 0)), f = ms / (min * 6e4), left = Math.ceil((min * 6e4 - ms) / 1000), S = SEALS[seal] ?? SEALS[0], c = cut(S, f), begun = ms > 0
  const keep = () => { const m = Math.round(ms / 6e4); if (m > 0) seals.add({ day: today(), what: what.trim() || 'Quiet work', min: m, seal }); setFrom(null); setHeld(0) }
  useEffect(() => { if (from && f >= 1) { keep(); app.notify(`${what || 'The seal'} has burnt through`) } }, [f >= 1])
  const press = () => { if (from) { setHeld(held + now() - from); setFrom(null) } else setFrom(now()) }
  const size = n ? screen.width - 28 : Math.min(screen.height - 80, 700), pad = size * 0.13, s = size - pad * 2, w = s / (seal === 0 ? 34 : seal === 1 ? 30 : 36), wob = Math.sin(t / 400) * 5
  const tray = (
    <Draw w={size} h={size} label={`Seal, ${Math.round(f * 100)} percent burnt. Press to ${from ? 'cover' : 'light'} it`} cursor="pointer" onPress={press}>
      <Rect x={5} y={9} w={size - 10} h={size - 12} r={10} fill="#9a9485" opacity={0.6} /><Rect x={2} y={2} w={size - 10} h={size - 12} r={9} fill="#4b4640" /><Rect x={pad * 0.3} y={pad * 0.3} w={size - pad * 0.6 - 6} h={size - pad * 0.6 - 8} r={4} fill="#bdb7aa" /><Rect x={pad * 0.38} y={pad * 0.38} w={size - pad * 0.76 - 6} h={size - pad * 0.76 - 8} r={3} fill="#cfcabe" />
      <Path d={line(c.ash, pad - 3, pad - 4, s)} stroke="#a9a395" strokeW={w} cap="butt" /><Path d={line(c.ash, pad - 3, pad - 5, s)} stroke="#efece5" strokeW={w * 0.72} dash={[w * 0.5, w * 0.24]} cap="butt" />
      <Path d={line(c.rest, pad - 3, pad - 2.6, s)} stroke="#8d8573" strokeW={w * 1.08} /><Path d={line(c.rest, pad - 3, pad - 4, s)} stroke="#6b4a2a" strokeW={w} /><Path d={line(c.rest, pad - 3, pad - 5, s)} stroke="#8a633b" strokeW={w * 0.45} />
      {(begun || from) && f < 1 && (() => { const x = pad - 3 + c.p[0] * s, y = pad - 4 + c.p[1] * s; return <>{from && <><Path d={`M${x} ${y - 6}C${x + 14 + wob} ${y - 40} ${x - 18 + wob} ${y - 74} ${x + 6 - wob} ${y - 120}S${x - 10 + wob * 2} ${y - 190} ${x + 14} ${y - 230}`} stroke="#ffffff" strokeW={7} opacity={0.22} /><Path d={`M${x} ${y - 6}C${x + 14 + wob} ${y - 40} ${x - 18 + wob} ${y - 74} ${x + 6 - wob} ${y - 120}`} stroke="#ffffff" strokeW={3} opacity={0.45} /><Circle cx={x} cy={y} r={w * 1.25 + Math.sin(t / 300)} fill="#ff7a2f" opacity={0.35} /></>}<Circle cx={x} cy={y} r={w * 0.62} fill={from ? '#ff5a1c' : '#7a3a1d'} /></> })()}
    </Draw>)
  const days = Array.from({ length: 14 }, (_, i) => today(i - 13)), byDay = days.map(d => seals.filter(q => q.day === d)), todays = byDay.at(-1).reduce((a, q) => a + q.min, 0), Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="center" justify={n ? 'start' : 'center'} gap={n ? 18 : 60} pad={n ? 14 : 40}>
      {tray}
      <Col w={n ? '100%' : 360} gap={n ? 16 : 26}>
        <Col gap={2}><Entry w="fill" size={n ? 20 : 24} weight={600} label="What you are working on" placeholder="What is it for?" value={what} onChange={setWhat} /><Text size={n ? 58 : 84} weight={400} leading={1} track={-4}>{two(Math.floor(left / 60))}:{two(left % 60)}</Text></Col>
        <Row gap={10}><Button size="lg" kind="primary" onPress={press}>{from ? 'Cover it' : begun ? 'Light it again' : 'Light it'}</Button>{begun && <Button size="lg" kind="outline" onPress={keep}>{ms < 3e4 ? 'Rake it smooth' : 'Stop here'}</Button>}</Row>
        {!begun && <Col gap={10}><Row gap={6} wrap w="fill">{[10, 20, 30, 45, 60].map(m => <Button key={m} size="sm" kind={m === min ? 'plain' : 'quiet'} onPress={() => setMin(m)}>{m} min</Button>)}</Row>
          <Row gap={12}>{SEALS.map((q, i) => <Col key={q.name} w="hug" gap={4} align="center" onPress={() => setSeal(i)} label={q.name}><Draw w={74} h={74} bg={i === seal ? '#4b4640' : 'raised'} radius={4}><Path d={line(q.pts, 11, 11, 52)} stroke={i === seal ? '#e8dfcf' : '#6b4a2a'} strokeW={1.6} /></Draw><Text size="sm" color={i === seal ? 'text' : 'muted'}>{q.name}</Text></Col>)}</Row></Col>}
        <Col gap={8} pad={[16, 0, 0, 0]} border="line" borders="t">
          <Row w="fill"><Text grow weight={600}>{todays ? `${todays} minutes today` : 'Nothing burnt today'}</Text><Text color="muted" size="sm">two weeks</Text></Row>
          <Row w="fill" gap={4} align="end" h={64}>{byDay.map((l, i) => <Col key={days[i]} grow gap={2} label={`${+days[i].slice(8)} ${MONTHS[+days[i].slice(5, 7) - 1]}`}>{l.map(q => <Col key={q.id} w="fill" h={Math.max(5, Math.min(58, q.min * 0.55))} bg={i === 13 ? 'accent' : '#8a633b'} />)}{!l.length && <Col w="fill" h={2} bg="line" />}</Col>)}</Row>
          {[...seals].reverse().slice(0, n ? 4 : 3).map(q => <Row key={q.id} w="fill" minH={34} gap={10}><Text w={56} color="muted">{q.min} min</Text><Text grow lines={1}>{q.what}</Text><Text size="sm" color="muted">{q.day === today() ? 'today' : `${+q.day.slice(8)} ${MONTHS[+q.day.slice(5, 7) - 1]}`}</Text><Icon name="close" size={14} color="muted" label={`Remove ${q.what}`} onPress={() => seals.remove(q.id)} /></Row>)}
        </Col>
      </Col>
    </Side>
  )
}
