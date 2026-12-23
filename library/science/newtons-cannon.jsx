export const page = { title: "Newton's cannon", icon: 'globe', about: 'Fire faster until the ball never lands', style: {
  dark: true, colors: { bg: '#0c2a31', surface: '#12363e', raised: '#1b4650', line: '#2f5d66', text: '#f3e8cf', muted: '#a3bab5', accent: '#ff7a3c', onAccent: '#1d0d04' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 17, xl: 21, title: 30, hero: 64 }, radius: { control: 999, card: 0 } } }
export const samples = { './shots': [{ v: 4.5 }, { v: 6.6 }] }

const GM = 398600, R = 6371, TOP = R + 500 // km and seconds; a mountain 500 km high, for the picture
// What a level shot from the top does. The path is a conic with the Earth in its focus.
function shot(v) {
  const h = TOP * v, energy = v * v / 2 - GM / TOP, p = h * h / GM, q = p / TOP - 1, e = Math.abs(q), a = energy < 0 ? -GM / 2 / energy : Infinity
  const low = q < 0 ? p / (1 + e) : TOP, high = q < 0 ? TOP : energy < 0 ? a * (1 + e) : Infinity
  const falls = low < R, lands = falls ? Math.acos((p / R - 1) / q) : null
  return { v, p, q, a, low, high, falls, lands, away: energy >= 0, time: 2 * Math.PI * Math.sqrt(a ** 3 / GM) }
}
const far = (s, t) => s.p / (1 + s.q * Math.cos(t))
const hours = s => s < 5400 ? `${Math.round(s / 60)} min` : s < 172800 ? `${(s / 3600).toFixed(1)} h` : `${(s / 86400).toFixed(1)} days`
const verdict = s => s.falls ? ['It falls to Earth', `${Math.round(s.lands * R).toLocaleString('en-US')} km around the globe`] : s.away ? ['It never returns', `leaving at ${Math.sqrt(Math.max(0, s.v ** 2 - 2 * GM / TOP)).toFixed(2)} km/s in the end`]
  : ['It goes round for ever', `once every ${hours(s.time)}`]

function Globe({ v, shots, ball, high }) {
  return (
    <Draw w="fill" h={high} label="Earth and the shots">
      {({ w, h }) => {
        const s = shot(v), reach = s.away ? 26000 : Math.min(60000, Math.max(9800, s.high * 1.12)), k = Math.min(w * 0.46, h * 0.47) / reach * (s.high > 14000 || s.away ? 1.25 : 1)
        const cx = w / 2, cy = s.high > 14000 || s.away ? h * 0.34 : h / 2, r = R * k
        const at = (q, t) => [cx + Math.sin(t) * q * k, cy - Math.cos(t) * q * k]
        const path = q => { const end = q.falls ? q.lands : q.away ? Math.acos(-1 / q.q) - 0.02 : 2 * Math.PI; return Array.from({ length: 91 }, (_, i) => { const t = end * i / 90, [x, y] = at(Math.min(far(q, t), 3e5), t); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}` }).join('') }
        const [tx, ty] = at(TOP, 0), [bx, by] = at(Math.min(ball.r, 3e5), ball.t)
        return (
          <>
            {Array.from({ length: 40 }, (_, i) => <Circle key={i} cx={(i * 197.3 + 40) % w} cy={(i * 131.7 + i * i * 3) % h} r={i % 7 ? 0.9 : 1.7} fill="text" opacity={0.55} />)}
            <Circle cx={cx} cy={cy} r={r * 1.045} fill="text" opacity={0.1} />
            <Path d={`M${cx - r * 0.13} ${cy - r * 0.985}L${tx - r * 0.016} ${ty}H${tx + r * 0.016}L${cx + r * 0.13} ${cy - r * 0.985}Z`} fill="#d9b98a" />
            <Circle cx={cx} cy={cy} r={r} fill="#e8d3a4" />
            <Path d={`M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx} ${cy + r}A${r * 1.3} ${r * 1.3} 0 0 0 ${cx + r * 0.52} ${cy}A${r * 1.3} ${r * 1.3} 0 0 0 ${cx} ${cy - r}Z`} fill="#cfae74" />
            {shots.map(q => <Path key={q.id} d={path(shot(q.v))} stroke="text" strokeW={1.3} opacity={0.6} dash={[3, 5]} />)}
            <Path d={path(s)} stroke="accent" strokeW={2.6} />
            <Circle cx={bx} cy={by} r={7} fill="accent" stroke="bg" strokeW={2} />
          </>
        )
      }}
    </Draw>
  )
}

export default function NewtonsCannon() {
  const shots = useRecords('./shots')
  const [v, setV] = useSaved('speed', 8.4)
  const [t, setT] = useState(0.9)
  const [run, setRun] = useState(true)
  const n = screen.narrow, s = shot(v), [word, more] = verdict(s), r = far(s, t), round = Math.sqrt(GM / TOP)
  // Equal areas in equal times: the angle moves by h / r² each second. One tick is 40 seconds.
  useInterval(() => setT(a => { let q = a; for (let i = 0; i < 4; i++) q += TOP * v / far(s, q) ** 2 * (s.high > 20000 ? 60 : 10); return (s.falls && q >= s.lands) || (s.away && far(s, q) > 4e4) || far(s, q) < 0 ? 0 : q % (2 * Math.PI) }), run ? 40 : null)
  const aim = x => { setV(x); setT(0) }
  return (
    <Stack w="fill">
      <Globe v={v} shots={shots} ball={{ t, r }} high={n ? 470 : screen.height} />
      <Col x={n ? 20 : 48} y={n ? 18 : 40} w={n ? screen.width - 40 : 330} gap={4}>
        <Text size={n ? 28 : 46} weight={600} leading={1.02} track={-0.5}>{word}</Text><Text size="lg" color="muted">{more}</Text>
      </Col>
      <Col x={n ? 20 : 48} y={n ? 480 : screen.height - 210} w={n ? screen.width - 40 : 330} gap={14}>
        <Row align="baseline" gap={6}><Text size={n ? 58 : 76} weight={300} leading={0.9}>{v.toFixed(2)}</Text><Text size="lg" color="muted">km/s</Text></Row>
        <Slider label="Speed" min={2} max={11.5} step={0.05} value={v} onChange={aim} />
        <Row gap={6} wrap><Button size="sm" onPress={() => aim(+round.toFixed(3))}>Circle</Button><Button size="sm" onPress={() => aim(+(round * Math.SQRT2 + 0.001).toFixed(3))}>Escape</Button>
          <Button size="sm" icon={run ? 'pause' : 'play'} label={run ? 'Hold' : 'Go'} onPress={() => setRun(!run)} /><Button size="sm" kind="primary" icon="plus" onPress={() => shots.add({ v })}>Keep the trace</Button></Row>
      </Col>
      <Col x={n ? 20 : screen.width - 278} y={n ? 690 : 48} w={n ? screen.width - 40 : 230} gap={0}>
        <Row w="fill" minH={30}><Text grow color="muted">Lowest</Text><Text>{s.falls ? 'the ground' : `${Math.round(s.low - R).toLocaleString('en-US')} km`}</Text></Row>
        <Row w="fill" minH={30}><Text grow color="muted">Highest</Text><Text>{s.away ? 'no end' : `${Math.round(s.high - R).toLocaleString('en-US')} km`}</Text></Row>
        <Space h={16} /><Text color="muted" size="sm">Kept traces</Text>
        {shots.length === 0 && <Text>None. Keep one to compare.</Text>}
        {shots.slice(-7).map(q => <Row key={q.id} w="fill" gap={10} minH={34} border="line" borders="t"><Text w={76} onPress={() => aim(q.v)}>{q.v.toFixed(2)} km/s</Text><Text grow size="sm" color="muted" lines={1}>{shot(q.v).falls ? 'falls' : shot(q.v).away ? 'escapes' : hours(shot(q.v).time)}</Text><Icon name="trash" size={14} color="muted" label="Remove" onPress={() => shots.remove(q.id)} /></Row>)}
      </Col>
      {n && <Space h={860 + Math.min(7, shots.length) * 34} />}
    </Stack>
  )
}
