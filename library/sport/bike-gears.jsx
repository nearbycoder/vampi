export const page = { title: 'Gears', icon: 'bike', about: 'Every gear on the bike and the speed it gives', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f0f0ee', line: '#d8d8d4', text: '#111111', muted: '#6a6a66', accent: '#0047ff', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 0, card: 0 } } }
const SETS = { '11–28': [11, 12, 13, 14, 15, 17, 19, 21, 23, 25, 28], '11–34': [11, 13, 15, 17, 19, 21, 23, 25, 27, 30, 34], '10–52': [10, 12, 14, 16, 18, 21, 24, 28, 32, 36, 42, 52].slice(1) }
const RINGS = { 'Compact 50/34': [50, 34], 'Road 52/36': [52, 36], 'Single 40': [40], 'Single 32': [32] }
const ring = (cx, cy, r, teeth) => { // the outline of a sprocket
  const p = Array.from({ length: teeth * 2 }, (_, i) => { const a = i * Math.PI / teeth, q = r + (i % 2 ? 2.6 : -2.6); return `${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}` })
  return 'M' + p.join('L') + 'Z'
}

function Train({ front, back, rings, cogs, h }) {
  return (
    <Draw w="fill" h={h} label={`${front} by ${back}`}>{({ w }) => {
      const k = Math.min(h / 250, w / 560), y = h / 2, R = t => t * 1.95 * k, fx = w - R(52) - 14, bx = R(52) + 12, a = R(front), b = R(back), t = Math.asin((a - b) / (fx - bx))
      const up = [bx - Math.sin(t) * b, y - Math.cos(t) * b, fx - Math.sin(t) * a, y - Math.cos(t) * a], down = [bx - Math.sin(t) * b, y + Math.cos(t) * b, fx - Math.sin(t) * a, y + Math.cos(t) * a]
      return <>
        {cogs.map(c => <Path key={c} d={ring(bx, y, R(c), c)} stroke={c === back ? 'accent' : 'line'} strokeW={c === back ? 2.5 : 1} />)}
        {rings.map(c => <Path key={'r' + c} d={ring(fx, y, R(c), c)} stroke={c === front ? 'accent' : 'line'} strokeW={c === front ? 2.5 : 1} />)}
        <Line x1={up[0]} y1={up[1]} x2={up[2]} y2={up[3]} stroke="text" strokeW={3} dash={[5, 3]} cap="butt" /><Line x1={down[0]} y1={down[1]} x2={down[2]} y2={down[3]} stroke="text" strokeW={3} dash={[5, 3]} cap="butt" />
        <Circle cx={bx} cy={y} r={5} fill="text" /><Circle cx={fx} cy={y} r={7} fill="text" />
        <Line x1={fx} y1={y} x2={fx + 58 * k} y2={y + 62 * k} stroke="text" strokeW={7 * k + 1} />
      </>
    }}</Draw>
  )
}

export default function Gears() {
  const [set, setSet] = useSaved('set', '11–34')
  const [crank, setCrank] = useSaved('crank', 'Compact 50/34')
  const [turn, setTurn] = useSaved('cadence', 90)
  const [gear, setGear] = useState([0, 4])
  const rings = RINGS[crank], cogs = SETS[set], f = Math.min(gear[0], rings.length - 1), front = rings[f], back = cogs[gear[1]], small = screen.narrow
  const speed = (a, b) => a / b * 2.105 * turn * 60 / 1000, all = rings.flatMap((r, i) => cogs.map((c, j) => ({ i, j, r, c, v: speed(r, c) })))
  const bad = (i, j) => rings.length > 1 && (i === 0 ? j >= cogs.length - 2 : j < 2)
  const order = [...all].filter(g => !bad(g.i, g.j)).sort((a, b) => a.v - b.v), step = d => { const v = speed(front, back), o = d > 0 ? order.find(g => g.v > v + 0.01) : order.filter(g => g.v < v - 0.01).at(-1); if (o) setGear([o.i, o.j]) }
  useKey('up', () => step(1)); useKey('down', () => step(-1))
  const low = Math.min(...all.map(g => g.v)), top = Math.max(...all.map(g => g.v))
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 20] : [52, 36]} gap={small ? 20 : 22} justify="between">
      <Row w="fill" align="start" gap={20} wrap={small}>
        <Col grow gap={0} minW={280}>
          <Row align="baseline" gap={12}><Text size={small ? 92 : 148} weight={700} leading={0.9} track={small ? -5 : -8}>{speed(front, back).toFixed(1)}</Text><Text size="xl">km/h</Text></Row>
          <Text color="muted" size="lg">{`${front} × ${back}, ${(front / back * 2.105).toFixed(2)} m for each turn${bad(f, gear[1]) ? '. The chain runs crooked here' : ''}`}</Text>
        </Col>
        <Row gap={8}><Button icon="minus" size="lg" label="Easier gear" onPress={() => step(-1)} /><Button icon="plus" size="lg" label="Harder gear" onPress={() => step(1)} /></Row>
      </Row>
      <Train front={front} back={back} rings={rings} cogs={cogs} h={small ? 170 : 236} />
      <Col gap={6}>
        {rings.map((r, i) => (
          <Row key={r} w="fill" gap={small ? 3 : 6}>
            <Text w={small ? 26 : 44} weight={700} size={small ? 'md' : 'lg'}>{r}</Text>
            {cogs.map((c, j) => { const on = i === f && j === gear[1], v = speed(r, c); return (
              <Col key={c} grow h={small ? 76 : 84} justify="between" pad={small ? [2, 6] : 8} align={small ? 'center' : 'start'} onPress={() => setGear([i, j])} label={`${r} by ${c}`} motion="smooth"
                bg={on ? 'accent' : `accent/${Math.round(5 + (v - low) / (top - low) * 25)}`} opacity={bad(i, j) && !on ? 0.4 : 1}>
                <Text size={small ? 11 : 13} color={on ? 'onAccent' : 'text'}>{c}</Text><Text size={small ? 13 : 20} weight={700} color={on ? 'onAccent' : 'text'}>{Math.round(v)}</Text>
              </Col>) })}
          </Row>
        ))}
        <Text size="sm" color="muted">Speed in every gear. Pale ones cross the chain too far.</Text>
      </Col>
      <Row w="fill" gap={small ? 14 : 28} wrap={small}>
        <Row grow={!small} w={small ? '100%' : undefined} gap={14}><Text w={90}>{`${turn} a minute`}</Text><Slider value={turn} min={50} max={120} onChange={setTurn} label="Turns a minute" /></Row>
        <Select value={crank} options={Object.keys(RINGS)} onChange={setCrank} label="Chainrings" /><Select value={set} options={Object.keys(SETS)} onChange={setSet} label="Cassette" />
      </Row>
    </Col>
  )
}
