export const page = { title: 'Orrery', icon: 'planet', about: 'Where the planets are on any day', style: {
  dark: true, colors: { bg: '#090b10', surface: '#10141c', raised: '#1a202b', line: '#2b3340', text: '#e9e4d6', muted: '#8f97a5', accent: '#d9b36c', onAccent: '#14100a' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 20, card: 0 } } }

// Mean elements at J2000 and the change of longitude in a century: a (au), e, longitude, perihelion. Standish, JPL.
const PLANETS = [
  ['Mercury', 0.38710, 0.20563, 252.2503, 149472.6741, 77.4578, '#b8aa98', 3], ['Venus', 0.72334, 0.00678, 181.9791, 58517.8154, 131.6025, '#e8d3a0', 5],
  ['Earth', 1.00000, 0.01671, 100.4646, 35999.3724, 102.9377, '#7fb2e6', 5], ['Mars', 1.52371, 0.09339, -4.5534, 19140.3027, -23.9436, '#e07a4f', 4],
  ['Jupiter', 5.20289, 0.04839, 34.3964, 3034.7461, 14.7285, '#dcb58a', 9], ['Saturn', 9.53668, 0.05386, 49.9542, 1222.4936, 92.5989, '#e6cf94', 8],
  ['Uranus', 19.18916, 0.04726, 313.2381, 428.4820, 170.9543, '#9fd8d8', 6], ['Neptune', 30.06992, 0.00859, -55.1200, 218.4595, 44.9648, '#6f8fe8', 6],
].map(([name, a, e, L, rate, peri, ink, r]) => ({ name, a, e, L, rate, peri, ink, r }))
const RAD = Math.PI / 180, turn = d => ((d % 360) + 360) % 360

function place(p, days) {
  const M = turn(p.L + p.rate * days / 36525 - p.peri) * RAD
  let E = M
  for (let i = 0; i < 6; i++) E -= (E - p.e * Math.sin(E) - M) / (1 - p.e * Math.cos(E))
  const x = p.a * (Math.cos(E) - p.e), y = p.a * Math.sqrt(1 - p.e * p.e) * Math.sin(E), at = turn(Math.atan2(y, x) / RAD + p.peri), r = Math.hypot(x, y)
  return { ...p, at, far: r, x: r * Math.cos(at * RAD), y: r * Math.sin(at * RAD) }
}
const dateOf = days => new Date((days + 10957.5) * 864e5)
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function Sky({ list, high, picked, onPick, onTurn }) {
  return (
    <Draw w="fill" h={high} label="Orrery: drag around the Sun to turn time" cursor="grab" onDrag={onTurn}>
      {({ w, h }) => {
        const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 26, ring = i => R * (0.13 + i * 0.112)
        const at = (deg, r) => [cx + Math.cos(deg * RAD) * r, cy - Math.sin(deg * RAD) * r]
        const ticks = Array.from({ length: 72 }, (_, i) => { const [a, b] = at(i * 5, R), [c, d] = at(i * 5, R + (i % 6 ? 4 : 10)); return `M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}` }).join('')
        const chosen = list[picked], earth = list[2], [ex, ey] = at(earth.at, ring(2)), [px, py] = at(chosen.at, ring(picked))
        return (
          <>
            <Circle cx={cx} cy={cy} r={R} stroke="accent" strokeW={1} opacity={0.55} />
            <Path d={ticks} stroke="accent" strokeW={1} opacity={0.7} />
            {[0, 90, 180, 270].map(d => <Label key={d} x={at(d, R - 17)[0]} y={at(d, R - 17)[1]} anchor="center" base="middle" size={11} color="muted">{d}°</Label>)}
            {list.map((p, i) => <Circle key={p.name} cx={cx} cy={cy} r={ring(i)} stroke={i === picked ? p.ink : 'line'} strokeW={i === picked ? 1.4 : 1} />)}
            {list.map((p, i) => <Arc key={p.name} cx={cx} cy={cy} r={ring(i)} from={-p.at} to={-p.at + 42} stroke={{ from: p.ink, to: p.ink }} strokeW={1.6} opacity={0.4} />)}
            {picked !== 2 && <Line x1={ex} y1={ey} x2={px} y2={py} stroke="text" strokeW={0.9} dash={[2, 5]} opacity={0.8} />}
            <Circle cx={cx} cy={cy} r={16} fill="accent" opacity={0.18} />
            <Circle cx={cx} cy={cy} r={8} fill="accent" />
            {list.map((p, i) => { const [x, y] = at(p.at, ring(i)); return (
              <Fragment key={p.name}>
                <Circle cx={x} cy={y} r={p.r + 11} fill="bg" opacity={0.01} onPress={() => onPick(i)} />
                <Circle cx={x} cy={y} r={p.r} fill={p.ink} onPress={() => onPick(i)} />
                {p.name === 'Saturn' && <Path d={`M${x - 14} ${y + 4}L${x + 14} ${y - 4}`} stroke={p.ink} strokeW={1.6} />}
                {i === picked && <Circle cx={x} cy={y} r={p.r + 6} stroke={p.ink} strokeW={1} />}
              </Fragment>) })}
          </>
        )
      }}
    </Draw>
  )
}

export default function Orrery() {
  const start = Math.floor(now() / 864e5 - 10957.5) + 0.5
  const [off, setOff] = useState(0)
  const [speed, setSpeed] = useState(0)
  const [picked, setPicked] = useSaved('planet', 3)
  const last = useRef(0)
  const days = start + off, n = screen.narrow, list = PLANETS.map(p => place(p, days)), p = list[picked], earth = list[2], d = dateOf(days)
  useInterval(() => setOff(o => o + speed), speed ? 40 : null)
  const onTurn = e => {
    const a = Math.atan2(e.h / 2 - e.y, e.x - e.w / 2) / RAD
    if (e.phase !== 'start') setOff(off + Math.round((turn(a - last.current + 180) - 180) * 365.25 / 360))
    last.current = a
  }
  const far = Math.hypot(p.x - earth.x, p.y - earth.y)
  // How far the planet stands from the Sun in our sky, and on which side.
  const from = turn(Math.atan2(p.y - earth.y, p.x - earth.x) / RAD - (earth.at + 180) + 180) - 180
  const seen = Math.abs(from) < 14 ? 'lost in the glare of the Sun' : Math.abs(from) > 150 ? 'up almost all night' : from > 0 ? 'in the evening, after sunset' : 'in the morning, before sunrise'
  return (
    <Row w="fill" minH={screen.height} wrap={n} align={n ? 'start' : 'center'} gap={0}>
      <Col w={n ? '100%' : undefined} grow={!n}><Sky list={list} high={n ? 390 : screen.height} picked={picked} onPick={setPicked} onTurn={onTurn} /></Col>
      <Col w={n ? '100%' : 390} pad={n ? [8, 24, 28, 24] : [40, 48, 40, 10]} gap={26}>
        <Col gap={2}>
          <Text size={n ? 48 : 68} leading={1} weight={300}>{d.getUTCDate()} {MONTHS[d.getUTCMonth()].slice(0, 3)}</Text>
          <Text size={22} color="accent">{d.getUTCFullYear()}</Text>
        </Col>
        <Row gap={6} wrap>
          {[[-3, 'skip-back', 'Backwards'], [0, 'pause', 'Hold'], [1, 'play', 'A month a second'], [8, 'skip-forward', 'Faster']].map(([v, icon, label]) => (
            <Button key={v} icon={icon} label={label} kind={speed === v ? 'primary' : 'outline'} onPress={() => setSpeed(v)} />
          ))}
          <Button kind="quiet" onPress={() => { setOff(0); setSpeed(0) }}>Today</Button>
        </Row>
        <Col w="fill" gap={6}>
          <Text size={30} color={p.ink}>{p.name}</Text>
          {picked === 2 ? <Text size="lg" leading={1.5}>We are {earth.far.toFixed(3)} au from the Sun, moving at {(29.785 * Math.sqrt(2 / earth.far - 1)).toFixed(2)} km a second.</Text>
            : <Text size="lg" leading={1.5}>{far.toFixed(2)} au away, so its light left {Math.floor(far * 8.3167) < 60 ? `${Math.round(far * 8.3167)} minutes` : `${(far * 8.3167 / 60).toFixed(1)} hours`} ago. Look for it {seen}.</Text>}
        </Col>
        <Col w="fill" gap={0}>
          {list.map((q, i) => (
            <Row key={q.name} w="fill" gap={12} minH={n ? 42 : 34} border="line" borders="t" onPress={() => setPicked(i)} hover={{ bg: 'surface' }}>
              <Col w={9} h={9} radius={5} bg={q.ink} /><Text grow color={i === picked ? 'text' : 'muted'}>{q.name}</Text>
              <Text color="muted">{q.at.toFixed(0)}°</Text><Text w={76} align="end">{q.far.toFixed(2)} au</Text>
            </Row>
          ))}
        </Col>
      </Col>
    </Row>
  )
}
