export const page = { title: 'Pendulum plate', icon: 'timer', about: 'Swing it, time it, compare with the formula', style: {
  dark: false, colors: { bg: '#ece4d0', surface: '#f4eedd', raised: '#ded3ba', line: '#a89a7c', text: '#211c14', muted: '#665a45', accent: '#7a2418', onAccent: '#f8f1e0' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 0, card: 0 } } }
export const samples = { './swings': [
  { place: 'Earth', length: 0.5, angle: 10, period: 1.421 }, { place: 'Earth', length: 1, angle: 10, period: 2.01 }, { place: 'Earth', length: 1, angle: 60, period: 2.153 }] }

const PLACES = { Earth: 9.807, Moon: 1.625, Mars: 3.728, Jupiter: 24.79 }
const RAD = Math.PI / 180
// The true period of a pendulum of any swing, by the arithmetic-geometric mean.
const periodOf = (L, g, angle) => {
  let a = 1, b = Math.cos(angle * RAD / 2)
  for (let i = 0; i < 6; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]
  return 2 * Math.PI * Math.sqrt(L / g) / a
}
const lines = list => list.map(([a, b, c, d]) => `M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}`).join('')

function Plate({ L, swing, angle, onHold, high }) {
  return (
    <Draw w="fill" h={high} label="Drag the bob" cursor="grab" onDrag={e => onHold(e)}>
      {({ w, h }) => {
        const cx = w / 2, top = 64, rod = (h - 150) * (0.3 + 0.7 * Math.sqrt(L / 2)), r = 27
        const x = cx + Math.sin(swing) * rod, y = top + Math.cos(swing) * rod, arc = rod + 46
        const wide = Math.min(70, Math.floor(Math.asin(Math.min(0.95, (w / 2 - 44) / arc)) / RAD / 5) * 5)
        const ticks = Array.from({ length: 37 }, (_, i) => (i - 18) * 5).filter(d => Math.abs(d) <= wide)
        const at = (d, q) => [cx + Math.sin(d * RAD) * q, top + Math.cos(d * RAD) * q]
        const shade = Array.from({ length: 21 }, (_, i) => { const v = -r + 2.5 + i * 2.45, half = Math.sqrt(Math.max(0, r * r - v * v)); return [x - half * (0.8 - i * 0.085), y + v, x + half, y + v] })
        return (
          <>
            <Rect x={6} y={6} w={w - 12} h={h - 12} stroke="text" strokeW={2.5} />
            <Rect x={13} y={13} w={w - 26} h={h - 26} stroke="text" strokeW={0.8} />
            <Path d={lines(Array.from({ length: 46 }, (_, i) => [cx - 92 + i * 4, 44, cx - 84 + i * 4, 28]))} stroke="text" strokeW={0.9} />
            <Path d={`M${cx - 96} 44H${cx + 96}M${cx - 96} 48H${cx + 96}`} stroke="text" strokeW={1.6} />
            <Path d={`M${cx - 10} 48L${cx - 5} ${top}H${cx + 5}L${cx + 10} 48Z`} fill="bg" stroke="text" strokeW={1.4} />
            <Line x1={cx} y1={top} x2={cx} y2={top + rod + 38} stroke="text" strokeW={0.8} dash={[7, 4, 1.5, 4]} />
            <Arc cx={cx} cy={top} r={arc} from={90 - wide} to={90 + wide} stroke="text" strokeW={1.2} />
            <Path d={lines(ticks.map(d => [...at(d, arc), ...at(d, arc + (d % 10 ? 5 : 10))]))} stroke="text" strokeW={0.9} />
            {[-60, -40, -20, 20, 40, 60].filter(d => Math.abs(d) < wide).map(d => <Label key={d} x={at(d, arc + 22)[0]} y={at(d, arc + 22)[1]} anchor="center" base="middle" size={11} italic>{Math.abs(d)}</Label>)}
            <Arc cx={cx} cy={top} r={rod} from={90 - angle} to={90 + angle} stroke="accent" strokeW={1} dash={[3, 4]} />
            <Path d={lines([[cx - 1, top, x - 1, y], [cx + 1.4, top, x + 1.4, y]])} stroke="text" strokeW={0.9} />
            <Circle cx={cx} cy={top} r={4} fill="text" />
            <Circle cx={x} cy={y} r={r} fill="surface" stroke="text" strokeW={1.8} />
            <Path d={lines(shade)} stroke="text" strokeW={0.8} />
            <Label x={28} y={h - 28} size={12} italic>Fig. 1</Label>
          </>
        )
      }}
    </Draw>
  )
}

const Fact = ({ name, children, strong }) => (
  <Row w="fill" align="baseline" gap={12} pad={[0, 9]} border="line" borders="b">
    <Text grow italic color="muted">{name}</Text>
    <Text size={strong ? 34 : 20} font="didone" color={strong ? 'accent' : 'text'} leading={1}>{children}</Text>
  </Row>
)

export default function PendulumPlate() {
  const swings = useRecords('./swings')
  const [L, setL] = useSaved('length', 1)
  const [place, setPlace] = useSaved('place', 'Earth')
  const [angle, setAngle] = useSaved('angle', 32)
  const [bob, setBob] = useState({ a: angle * RAD, v: 0 })
  const [held, setHeld] = useState(false)
  const g = PLACES[place], period = periodOf(L, g, angle), simple = 2 * Math.PI * Math.sqrt(L / g), n = screen.narrow
  useInterval(() => setBob(({ a, v }) => {
    for (let i = 0; i < 6; i++) { v -= g / L * Math.sin(a) * 0.0055; a += v * 0.0055 }
    return { a, v }
  }), held ? null : 33)
  const reset = to => setBob({ a: to * RAD, v: 0 })
  const hold = e => {
    const to = Math.max(-70, Math.min(70, Math.round(Math.atan2(e.x - e.w / 2, Math.max(1, e.y - 64)) / RAD)))
    setHeld(e.phase !== 'end')
    setAngle(Math.max(1, Math.abs(to)))
    reset(to || 1)
  }
  return (
    <Col w="fill" pad={n ? 16 : [44, 34]} gap={24}>
      <Row w="fill" gap={n ? 0 : 44} align="start" wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n}><Plate L={L} swing={bob.a} angle={angle} onHold={hold} high={n ? 400 : 700} /></Col>
        <Col w={n ? '100%' : 380} gap={18} pad={n ? [0, 22] : 0}>
          <Col gap={6}>
            <Text size={n ? 32 : 40} font="didone" leading={1.05}>Of the pendulum, and its time of swing</Text>
            <Text italic color="muted">Draw the bob aside and let it go.</Text>
          </Col>
          <Col w="fill" gap={0} border="text" borders="t">
            <Fact name="One full swing" strong>{period.toFixed(3)} s</Fact>
            <Fact name="By the small-angle rule">{simple.toFixed(3)} s</Fact>
            <Fact name={`Longer, from ${angle}°`}>{((period / simple - 1) * 100).toFixed(2)} %</Fact>
          </Col>
          <Col w="fill" gap={6}>
            <Row w="fill"><Text grow italic color="muted">Length of the thread</Text><Text>{L.toFixed(2)} m</Text></Row>
            <Slider value={L} min={0.25} max={2} step={0.05} label="Length" onChange={v => { setL(v); reset(angle) }} />
          </Col>
          <Choice wide value={place} options={Object.keys(PLACES)} onChange={v => { setPlace(v); reset(angle) }} />
          <Col w="fill" gap={0}>
            <Row w="fill" pad={[0, 6]}>
              <Text grow font="didone" size="lg">Observations</Text>
              <Button size="sm" kind="primary" onPress={() => swings.add({ place, length: L, angle, period: +period.toFixed(3) })}>Note this one</Button>
            </Row>
            {swings.length === 0 && <Text italic color="muted">None yet.</Text>}
            {swings.slice(-5).map(s => (
              <Row key={s.id} w="fill" gap={10} minH={34} border="line" borders="t">
                <Text w={62}>{s.place}</Text><Text w={58} align="end">{s.length.toFixed(2)} m</Text><Text w={38} align="end">{s.angle}°</Text>
                <Text grow align="end" color="accent">{s.period.toFixed(3)} s</Text>
                <Icon name="trash" size={15} color="muted" label="Remove" onPress={() => swings.remove(s.id)} />
              </Row>
            ))}
          </Col>
        </Col>
      </Row>
    </Col>
  )
}
