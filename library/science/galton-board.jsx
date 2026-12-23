export const page = { title: 'Galton board', icon: 'filter', about: 'Drop balls through pins and watch chance settle', style: {
  dark: true, colors: { bg: '#2a1a12', surface: '#38241a', raised: '#4a3022', line: '#65462f', text: '#f6e7cc', muted: '#c4a583', accent: '#e2b24c', onAccent: '#2a1a12' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 24, title: 36, hero: 64 }, radius: { control: 4, card: 6 } } }

const ROWS = 12, BINS = ROWS + 1
const choose = Array.from({ length: BINS }, (_, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (ROWS - i) / (i + 1); return c })
const chance = (k, p) => choose[k] * p ** k * (1 - p) ** (ROWS - k)
const fall = p => Array.from({ length: ROWS }, () => Math.random() < p ? 1 : 0)
// A ball on its way: after `t` rows it has gone right as often as `way` says, and hops between two pins.
const spot = ({ way, t }) => {
  const row = Math.min(ROWS, Math.floor(t)), part = Math.min(1, t - row), right = way.slice(0, row).reduce((a, b) => a + b, 0), next = way[row]
  return { x: right - row / 2 + (next === undefined ? 0 : (next - 0.5) * part), y: t <= ROWS ? row + part * part - 0.35 * Math.sin(Math.PI * part) : t * 1.12 - ROWS * 0.12 }
}

export default function GaltonBoard() {
  const [p, setP] = useSaved('lean', 50)
  const [bins, setBins] = useSaved('bins', [0, 2, 3, 12, 25, 37, 48, 40, 22, 10, 5, 0, 0])
  const [balls, setBalls] = useState([{ way: [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1], t: 7.4 }, { way: [0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1], t: 4.3 }, { way: [0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0], t: 1.5 }])
  const [queue, setQueue] = useState(0)
  const n = screen.narrow, total = bins.reduce((a, b) => a + b, 0), high = n ? 560 : screen.height - 60
  useInterval(() => {
    const moved = balls.map(b => ({ ...b, t: b.t + 0.22 })), landed = moved.filter(b => b.t > ROWS + 1.4)
    let next = moved.filter(b => b.t <= ROWS + 1.4)
    if (queue > 0 && next.length < 36 && !next.some(b => b.t < 0.6)) { next = [...next, { way: fall(p / 100), t: 0 }]; setQueue(queue - 1) }
    setBalls(next)
    if (landed.length) { const b = [...bins]; for (const l of landed) b[l.way.reduce((s, v) => s + v, 0)]++; setBins(b) }
  }, balls.length || queue ? 40 : null)
  const pour = count => { const b = [...bins]; for (let i = 0; i < count; i++) b[fall(p / 100).reduce((s, v) => s + v, 0)]++; setBins(b) }
  const clear = lean => { setBins(Array(BINS).fill(0)); setBalls([]); setQueue(0); if (lean !== undefined) setP(lean) }
  const mean = total ? bins.reduce((s, b, k) => s + b * k, 0) / total : 0, sd = total ? Math.sqrt(bins.reduce((s, b, k) => s + b * (k - mean) ** 2, 0) / total) : 0
  const board = ({ w, h }) => {
    const u = Math.min(w / (BINS + 0.6), 46), cx = w / 2, top = 58, v = (h - top) * 0.55 / ROWS, floor = h - 34, trough = floor - (top + v * ROWS) - 26
    const X = k => cx + (k - ROWS / 2) * u, most = Math.max(total * Math.max(...choose.map((_, k) => chance(k, p / 100))) * 1.12, ...bins, 8), high = c => c / most * trough
    let pins = ''
    for (let r = 0; r < ROWS; r++) for (let i = 0; i <= r; i++) { const x = cx + (i - r / 2) * u, y = top + r * v; pins += `M${(x - 3.6).toFixed(1)} ${y.toFixed(1)}a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z` }
    return (
      <>
        <Path d={`M${cx - 60} 0L${cx - 13} 34V42M${cx + 60} 0L${cx + 13} 34V42`} stroke="accent" strokeW={4} />
        <Path d={pins} fill="#1a0f0a" opacity={0.7} /><Path d={pins.replace(/M([\d.]+) ([\d.]+)/g, (_, x, y) => `M${x - 1} ${y - 2}`)} fill="accent" />
        {bins.map((b, k) => b > 0 && <Rect key={k} x={X(k) - u / 2 + 3} y={floor - high(b)} w={u - 6} h={high(b)} r={2} fill={{ from: '#f3cf7a', to: '#b9812a' }} />)}
        <Path d={Array.from({ length: BINS + 1 }, (_, k) => `M${X(k - 0.5)} ${floor}V${floor - trough - 6}`).join('')} stroke="line" strokeW={3} />
        {total > 0 && <Path d={choose.map((_, k) => `${k ? 'L' : 'M'}${X(k)} ${floor - high(total * chance(k, p / 100))}`).join('')} stroke="text" strokeW={2} dash={[2, 6]} />}
        {total > 0 && choose.map((_, k) => <Circle key={k} cx={X(k)} cy={floor - high(total * chance(k, p / 100))} r={3.5} fill="bg" stroke="text" strokeW={1.6} />)}
        <Path d={`M${X(-0.5)} ${floor}H${X(BINS - 0.5)}`} stroke="accent" strokeW={4} />
        {bins.map((b, k) => <Label key={k} x={X(k)} y={h - 10} anchor="center" size={13} color="muted">{b}</Label>)}
        {balls.map((b, i) => { const s = spot(b); return <Circle key={i} cx={cx + s.x * u} cy={Math.min(floor - 8, top - 12 + s.y * v)} r={7} fill="#f8dd96" /> })}
      </>
    )
  }
  return (
    <Row w="fill" minH={screen.height} pad={n ? 14 : [44, 30]} gap={n ? 18 : 48} wrap={n} align={n ? 'start' : 'center'}>
      <Col w={n ? '100%' : undefined} grow={!n} pad={n ? [4, 12] : [20, 10]} bg="surface" border="line" borderW={2} radius="card"><Draw w="fill" h={high - (n ? 0 : 24)} label="Board">{board}</Draw></Col>
      <Col w={n ? '100%' : 350} gap={24}>
        <Col gap={0}><Text size={n ? 60 : 84} weight={600} leading={0.95}>{total.toLocaleString('en-US')}</Text><Text size="lg" color="muted">balls have come down</Text></Col>
        <Row gap={8} wrap><Button size="lg" kind="primary" onPress={() => setQueue(q => Math.min(400, q + 1))}>Drop one</Button><Button size="lg" onPress={() => setQueue(q => Math.min(400, q + 30))}>Drop 30</Button><Button size="lg" kind="outline" onPress={() => pour(1000)}>Pour 1,000</Button></Row>
        <Col w="fill" gap={0} border="line" borders="t">
          {[['Rights in 12 pins, on average', mean.toFixed(2), (ROWS * p / 100).toFixed(2)], ['Spread', sd.toFixed(2), Math.sqrt(ROWS * p / 100 * (1 - p / 100)).toFixed(2)]].map(([a, b, c]) => (
            <Col key={a} w="fill" gap={0} pad={[0, 10]} border="line" borders="b"><Text color="muted">{a}</Text><Row w="fill" align="baseline"><Text grow size="xl">{b}</Text><Text size="sm" color="muted">theory says {c}</Text></Row></Col>))}
        </Col>
        <Col w="fill" gap={4}><Row w="fill"><Text grow>Every pin sends a ball right</Text><Text color="accent">{p} %</Text></Row><Slider label="Chance of right" min={20} max={80} step={5} value={p} onChange={v => v !== p && clear(v)} /></Col>
        <Row w="fill"><Text grow color="muted" size="sm">The dotted line is what the odds promise.</Text><Button kind="quiet" onPress={() => clear()}>Empty the board</Button></Row>
      </Col>
    </Row>
  )
}
