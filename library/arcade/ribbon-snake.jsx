export const page = { title: 'Ribbon', icon: 'gift', about: 'A snake that grows by the centimetre', style: {
  dark: false, colors: { bg: '#f4efe4', surface: '#fbf8f1', raised: '#ebe3d3', line: '#d8cdb8', text: '#241d1a', muted: '#7b6d60', accent: '#d8412f', onAccent: '#fff6ee' },
  fonts: { body: 'didone', title: 'didone' }, radius: { control: 0, card: 0 } } }

const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }
const same = (a, b) => a[0] === b[0] && a[1] === b[1]

function free(n) {
  const spots = []
  for (let x = 1; x < n.W - 1; x++) for (let y = 1; y < n.H - 1; y++) if (![...n.body, ...n.pins, n.reel].some(p => p && same(p, [x, y])) && Math.hypot(x - n.body[0][0], y - n.body[0][1]) > 3) spots.push([x, y])
  return spots[Math.floor(Math.random() * spots.length)] ?? null
}
function fresh() {
  const [W, H] = screen.narrow ? [15, 24] : [30, 18], y = Math.round(H * 0.62)
  const body = Array.from({ length: 9 }, (_, i) => (i < 5 ? [9 - i, y] : [5, y - i + 4]))
  return { W, H, body, pins: [], reel: [W - 4, Math.round(H * 0.3)], dir: 'right', turns: [], grow: 0, eaten: 0, t: 0, state: 'ready', tail: [5, y - 5] }
}
const pace = n => Math.max(70, 165 - n.eaten * 3)

function tick(n) {
  n.t += 25
  if (n.t < pace(n)) return
  n.t = 0
  if (n.turns.length) { n.dir = n.turns[0]; n.turns = n.turns.slice(1) }
  const d = DIRS[n.dir], head = [n.body[0][0] + d[0], n.body[0][1] + d[1]]
  const body = n.grow > 0 ? n.body : n.body.slice(0, -1)
  if (head[0] < 0 || head[1] < 0 || head[0] >= n.W || head[1] >= n.H || [...body, ...n.pins].some(p => same(p, head))) { n.state = 'over'; return }
  n.tail = n.body.at(-1)
  n.grow = Math.max(0, n.grow - 1)
  n.body = [head, ...body]
  if (n.reel && same(head, n.reel)) {
    n.eaten += 1; n.grow += 3
    if (n.eaten % 4 === 0) { const p = free(n); if (p) n.pins = [...n.pins, p] }
    n.reel = free(n)
    if (!n.reel) n.state = 'over'
  }
}

export default function Ribbon() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('longest', 0)
  const from = useRef(null)
  const long = (g.eaten * 3 + 9) * 4
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const steer = to => act(n => {
    if (n.state === 'over') return
    const last = n.turns.at(-1) ?? n.dir
    if (n.state !== 'play') n.state = 'play'
    if (n.turns.length < 2 && to !== last && DIRS[to][0] !== -DIRS[last][0]) n.turns = [...n.turns, to]
  })
  const go = () => setG(o => (o.state === 'over' ? { ...fresh(), state: 'play' } : { ...o, state: o.state === 'play' ? 'held' : 'play' }))
  useInterval(() => act(tick), g.state === 'play' ? 25 : null)
  useEffect(() => { if (g.state === 'over' && long > best) setBest(long) }, [g.state])
  for (const d of ['left', 'right', 'up', 'down']) useKey(d, () => steer(d))
  useKey(['space', 'enter'], go)
  const swipe = e => {
    if (e.phase === 'start' || !from.current) from.current = [e.x, e.y]
    const dx = e.x - from.current[0], dy = e.y - from.current[1]
    if (Math.max(Math.abs(dx), Math.abs(dy)) > e.w * 0.05) { steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); from.current = [e.x, e.y] }
    if (e.phase === 'end') from.current = null
  }

  const pad = screen.narrow ? 16 : 36, s = Math.min((screen.width - pad * 2) / g.W, (screen.height - (screen.narrow ? 170 : 166)) / g.H)
  const mid = p => [(p[0] + 0.5) * 10, (p[1] + 0.5) * 10], to = DIRS[g.dir], f = g.state === 'play' ? g.t / pace(g) : 0
  const lead = g.turns[0] ? DIRS[g.turns[0]] : to, head = mid(g.body[0]), end = mid(g.body.at(-1)), last = mid(g.tail)
  const tip = f ? [head[0] + lead[0] * f * 9, head[1] + lead[1] * f * 9] : head
  const line = [tip, ...g.body.map(mid), ...(g.grow || !f ? [] : [[end[0] + (last[0] - end[0]) * (1 - f), end[1] + (last[1] - end[1]) * (1 - f)]])]
  const [vx, vy] = lead
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={16} pad={[pad, 20]}>
      <Row w={s * g.W} align="end" justify="between">
        <Text size={screen.narrow ? 24 : 30} italic>Ribbon</Text>
        <Text size={15} color="muted">{g.state === 'over' ? (long > best ? 'Your longest yet' : 'Cut') : best ? `Longest ${best} cm` : 'Collect the reels, keep off the pins'}</Text>
      </Row>
      <Draw w={s * g.W} h={s * g.H} view={[g.W * 10, g.H * 10]} bg="surface" onDrag={swipe} onPress={() => g.state !== 'play' && go()} label="Cloth">
        <Label x={g.W * 5} y={g.H * 5 + 4} anchor="center" base="middle" size={screen.narrow ? 82 : 128} font="didone" color="raised">{long}</Label>
        <Label x={g.W * 5} y={g.H * 5 + (screen.narrow ? 54 : 76)} anchor="center" base="middle" size={11} font="didone" italic color="muted">centimetres</Label>
        <Rect x={2} y={2} w={g.W * 10 - 4} h={g.H * 10 - 4} stroke="line" strokeW={0.8} dash={[3, 2.4]} />
        {g.pins.map((p, i) => <Fragment key={i}><Line x1={mid(p)[0]} y1={mid(p)[1]} x2={mid(p)[0] + 5} y2={mid(p)[1] + 6} stroke="muted" strokeW={0.8} /><Circle cx={mid(p)[0]} cy={mid(p)[1]} r={3} fill="text" /></Fragment>)}
        {g.reel && <><Circle cx={mid(g.reel)[0]} cy={mid(g.reel)[1]} r={5} fill="accent" /><Circle cx={mid(g.reel)[0]} cy={mid(g.reel)[1]} r={3.2} stroke="onAccent" strokeW={0.5} /><Circle cx={mid(g.reel)[0]} cy={mid(g.reel)[1]} r={1.3} fill="surface" /></>}
        <Poly points={line.map(p => [p[0] + 0.8, p[1] + 1.6])} stroke="#24180f22" strokeW={7.4} cap="butt" />
        <Poly points={line} stroke="accent" strokeW={7.4} cap="butt" />
        <Poly points={line} stroke="#ffffff" strokeW={0.5} opacity={0.55} dash={[2, 1.6]} cap="butt" />
        <Poly closed fill="accent" points={[[tip[0] - vy * 3.7, tip[1] + vx * 3.7], [tip[0] + vx * 5 - vy * 3.7, tip[1] + vy * 5 + vx * 3.7], [tip[0] + vx * 1.8, tip[1] + vy * 1.8], [tip[0] + vx * 5 + vy * 3.7, tip[1] + vy * 5 - vx * 3.7], [tip[0] + vy * 3.7, tip[1] - vx * 3.7]]} />
      </Draw>
      <Row w={s * g.W} h={40} justify="between">
        <Text size={15} color="muted" grow>{screen.narrow ? 'Swipe to turn' : 'Arrow keys turn, space holds'}</Text>
        <Row h={40} pad={[18, 0]} border="text" onPress={go} hover={{ bg: 'raised' }}><Text size={16} italic>{{ ready: 'Begin', play: 'Hold', held: 'Go on', over: 'Begin again' }[g.state]}</Text></Row>
      </Row>
    </Col>
  )
}
