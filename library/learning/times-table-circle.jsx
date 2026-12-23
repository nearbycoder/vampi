export const page = { title: 'Times tables on a circle', icon: 'activity', about: 'Join every number to its product and see what appears', style: {
  dark: true, colors: { bg: '#170b2b', surface: '#22123d', raised: '#30195a',
  line: '#4a3373', text: '#fbeffa', muted: '#ab97c9', accent: '#ff7ac6', onAccent: '#2a0620' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 999, card: 20 }, sizes: { md: 16 } } }

const mix = t => { const a = [255, 122, 198], b = [255, 196, 97], c = [110, 190, 255], [p, q, u] = t < 0.5 ? [a, b, t * 2] : [b, c, t * 2 - 1]; return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * u).toString(16).padStart(2, '0')).join('') }
const NAMED = { 2: 'a cardioid, the heart in a coffee cup',
  3: 'a nephroid, a shape with two hollows', 4: 'three petals', 5: 'four petals', 6: 'five petals' }
const spot = (i, n, c, r) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return [c + r * Math.cos(a), c + r * Math.sin(a)] }

// Last digits only: ten points, and the path a table walks between them.
function Digits({ k, size, on }) {
  const path = [0]; let x = k % 10
  while (x !== 0 && path.length < 11) { path.push(x); x = (x + k) % 10 }
  return <Draw w={size} h={size} view={[100, 100]} label={`Last digits of the ${k} times table`}>
    <Circle cx={50} cy={50} r={40} stroke="line" strokeW={1.5} />
    <Poly points={path.map(i => spot(i, 10, 50, 40))} closed stroke={on ? 'accent' : 'text'} strokeW={on ? 4 : 2.6} />
    {Array.from({ length: 10 }, (_, i) => { const [x, y] = spot(i, 10, 50, 40); return <Circle key={i} cx={x} cy={y} r={3} fill={path.includes(i) ? 'text' : 'line'} /> })}
  </Draw>
}

export default function TimesTableCircle() {
  const [k, setK] = useSaved('table', 2)
  const [n, setN] = useSaved('points', 150)
  const [on, setOn] = useState(false)
  const [kept, setKept] = useSaved('kept', [{ k: 2, n: 150 }, { k: 34, n: 180 }, { k: 51, n: 100 }])
  useInterval(() => setK(x => x >= 99.9 ? 2 : Math.round((x + 0.05) * 100) / 100), on ? 60 : null)
  const size = screen.narrow ? screen.width - 24 : Math.min(720, screen.height - 50), whole = Number.isInteger(k)
  const lines = Array.from({ length: n }, (_, i) => { const [a, b] = spot(i, n, 50, 47), [c, d] = spot(i * k % n, n, 50, 47); return <Line key={i} x1={a} y1={b} x2={c} y2={d} stroke={mix(Math.hypot(a - c, b - d) / 95)} strokeW={0.22} opacity={0.85} /> })
  const Box = screen.narrow ? Col : Row, has = kept.some(x => x.k === k && x.n === n)
  useKey('right', () => setK(Math.min(100, Math.floor(k) + 1))); useKey('left', () => setK(Math.max(1, Math.ceil(k) - 1))); useKey('space', () => setOn(!on))
  return (
    <Box w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 16 : 60} pad={screen.narrow ? [12, 16] : [40, 24]}>
      <Draw w={size} h={size} view={[100, 100]} label={`The ${k} times table on ${n} points`}>
        <Circle cx={50} cy={50} r={47} stroke="line" strokeW={0.3} />{lines}
        {n <= 40 && Array.from({ length: n }, (_, i) => { const [x, y] = spot(i, n, 50, 49); return <Label key={i} x={x} y={y} anchor="center" base="middle" size={2.2} color="text">{i}</Label> })}
      </Draw>
      <Col w={screen.narrow ? screen.width - 32 : 330} gap={screen.narrow ? 14 : 24}>
        <Col gap={2}>
          <Text size={screen.narrow ? 64 : 120} weight={700} leading={0.95}>× {k}</Text>
          <Text color="muted" size="lg">{whole && NAMED[k] ? `Draws ${NAMED[k]}.` : k === 1 ? 'Every number is its own product, so no line is drawn.' : whole ? `${k - 1} petals, some hidden when the points are few.` : 'Between two tables, one turns into the next.'}</Text>
        </Col>
        <Col w="fill" gap={8}>
          <Row w="fill"><Text grow color="muted">Table</Text>
            <Text>{k}</Text></Row>
            <Slider value={k} min={1} max={100} step={1} onChange={v => { setK(v); setOn(false) }} label="Table" />
          <Row w="fill"><Text grow color="muted">Points on the circle</Text>
            <Text>{n}</Text></Row>
            <Slider value={n} min={10} max={240} step={5} onChange={setN} label="Points" />
        </Col>
        <Row gap={8} wrap><Button kind="primary" icon={on ? 'pause' : 'play'} onPress={() => setOn(!on)}>{on ? 'Hold' : 'Let it turn'}</Button>
          <Button icon="heart" off={has} onPress={() => setKept([{ k, n }, ...kept].slice(0, 6))}>Keep</Button></Row>
        <Row gap={6} wrap>{kept.map((x, i) => <Row key={x.k + '-' + x.n} w="hug" h={34} pad={[12, 0]} gap={8} radius={17} bg="surface"><Text size="sm" onPress={() => { setK(x.k); setN(x.n); setOn(false) }}>× {x.k} on {x.n}</Text>
          <Icon name="close" size={13} color="muted" label={`Forget × ${x.k}`} onPress={() => setKept(kept.filter((_, j) => j !== i))} /></Row>)}</Row>
        <Col w="fill" gap={8}><Text color="muted" size="sm">Follow only the last digits of a small table</Text>
          <Grid cols={screen.narrow ? 9 : 5} gap={6}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => <Col key={d} w="fill" align="center" gap={0} onPress={() => { setK(d); setN(10); setOn(false) }} label={`Table of ${d}`}><Digits k={d} size={screen.narrow ? 34 : 54} on={k === d} />
            <Text size={12} color={k === d ? 'text' : 'muted'}>{d}</Text></Col>)}</Grid></Col>
      </Col>
    </Box>
  )
}
