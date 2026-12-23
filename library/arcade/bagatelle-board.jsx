export const page = { title: 'Bagatelle', icon: 'target', about: 'Seven balls on a board of brass pins', style: {
  dark: false, colors: { bg: '#e7ddc8', surface: '#f3ecdc', raised: '#d9ccb0', line: '#bda983', text: '#2c2218', muted: '#74634a', accent: '#1f5a46', onAccent: '#f3ecdc' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 2, card: 2 } } }
export const samples = { './games': [{ id: 'a', day: '2026-12-12', points: 485 }, { id: 'b', day: '2026-12-16', points: 360 }, { id: 'c', day: '2026-12-20', points: 555 }] }

const R = 2.1, PIN = 0.75, BALLS = 7, LANE = 90, HIGH = 156
// Cups are horseshoes of pins, open at the top: x, y, worth.
const CUPS = [[45, 46, 150], [22, 62, 75], [68, 62, 75], [45, 82, 100], [18, 98, 50], [72, 98, 50], [45, 116, 40]]
const PINS = [
  ...CUPS.flatMap(([x, y]) => [-20, 12, 46, 90, 134, 168, 200].map(a => [x + Math.cos(a * Math.PI / 180) * 5, y + Math.sin(a * Math.PI / 180) * 5])),
  [30, 30], [45, 26], [60, 30], [34, 42], [57, 42], [12, 48], [78, 48], [33, 60], [57, 60], [45, 66], [10, 76], [31, 76], [59, 76], [80, 76], [27, 88], [63, 88], [8, 112], [32, 104], [58, 104], [82, 112], [22, 118], [68, 118], [12, 128], [33, 130], [57, 130], [78, 128],
]
const TRAY = [[0, 10], [18, 20], [36, 0], [54, 20], [72, 10]]
const fresh = () => ({ balls: [], live: null, left: BALLS, pull: 0.62, score: 0, last: [], over: false })

function bounce(b, x, y, r, e) {
  const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy)
  if (d >= r || d === 0) return
  const nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny
  b.x = x + nx * r; b.y = y + ny * r
  if (v < 0) { b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; b.vx += (Math.random() - 0.5) * 0.02 }
}
function rest(n, worth) {
  const { x, y } = n.live
  n.balls = [...n.balls, { x, y }]; n.live = null; n.score += worth; n.last = [...n.last, worth]
  if (!n.left) n.over = true
}
function tick(n) {
  if (!n.live) return
  const b = { ...n.live }
  for (let i = 0; i < 6; i++) {
    b.vy += 0.0052; b.x += b.vx / 3; b.y += b.vy / 3
    if (b.y < 50) { // the arch, a half circle over the whole board
      const d = Math.hypot(b.x - 50, b.y - 50)
      if (d > 48 - R) { const nx = (b.x - 50) / d, ny = (b.y - 50) / d, v = b.vx * nx + b.vy * ny; b.x = 50 + nx * (48 - R); b.y = 50 + ny * (48 - R); if (v > 0) { b.vx -= 1.4 * v * nx; b.vy -= 1.4 * v * ny } }
    }
    if (b.x < 2 + R) { b.x = 2 + R; b.vx = Math.abs(b.vx) * 0.5 }
    if (b.lane) {
      if (b.x < 80) b.lane = false
      else if (b.y > 44) { b.x = 94; b.vx = 0 }
      if (b.y > 146) { n.live = null; n.left += 1; return }
    } else {
      if (b.x > LANE - 1 - R && b.y > 40) { b.x = LANE - 1 - R; b.vx = -Math.abs(b.vx) * 0.5 }
      if (b.x > LANE - R && b.y > 30) b.vx -= 0.03
      for (const [x, y] of PINS) if (Math.abs(b.y - y) < 4) bounce(b, x, y, R + PIN, 0.52)
      for (const o of n.balls) bounce(b, o.x, o.y, R * 2, 0.4)
      if (b.y > 140) for (const [x] of TRAY) if (x && Math.abs(b.x - x) < R + 0.4) { b.x = x + Math.sign(b.x - x || 1) * (R + 0.4); b.vx = 0 }
      const cup = CUPS.find(c => Math.hypot(b.x - c[0], b.y - c[1]) < 2.6)
      if (cup && Math.hypot(b.vx, b.vy) < 0.5) { n.live = b; return rest(n, cup[2]) }
      if (b.y > 153 - R) { b.y = 153 - R; n.live = b; return rest(n, TRAY.findLast(t => b.x >= t[0])[1]) }
    }
  }
  b.still = Math.hypot(b.vx, b.vy) < 0.09 ? (b.still ?? 0) + 1 : 0
  if (b.still > 30) { b.vx = (Math.random() - 0.5) * 0.7; b.vy = -0.4; b.still = 0 } // knock the table
  n.live = b
}
const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`

export default function Bagatelle() {
  const [g, setG] = useState(fresh)
  const games = useRecords('./games', { sort: '-points' })
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const draw = d => act(n => { n.pull = Math.max(0.1, Math.min(1, n.pull + d)) })
  const shoot = () => setG(o => (o.over ? fresh() : o.live || !o.left ? o : { ...o, left: o.left - 1, live: { x: 94, y: 138, vx: 0, vy: -(1.83 + o.pull * 0.42) * (0.99 + Math.random() * 0.02), lane: true } }))
  const from = useRef(0)
  useInterval(() => act(tick), g.live ? 16 : null)
  useEffect(() => { if (g.over) games.add({ day: today(), points: g.score }) }, [g.over])
  useKey('down', () => draw(0.03)); useKey('up', () => draw(-0.03)); useKey(['space', 'enter'], shoot)
  const pull = e => {
    if (e.phase === 'start') from.current = g.pull
    if (e.phase === 'move') act(n => { n.pull = Math.max(0.1, Math.min(1, from.current + e.dy / (e.h * 0.35))) })
    if (e.phase === 'end' && e.dy > 6) shoot()
  }
  const small = screen.narrow, h = small ? Math.min(screen.height - 176, screen.width * HIGH / 100) : screen.height - 48, k = 134 + g.pull * 10
  const board = (
    <Draw w={h * 100 / HIGH} h={h} view={[100, HIGH]} onDrag={pull} onPress={() => (g.over ? shoot() : undefined)} label="Board">
      <Path d="M0 156V50a50 50 0 0 1 100 0V156z" fill="#8a5a34" />
      <Path d="M2 154V50a48 48 0 0 1 96 0V154z" fill="#dcb888" />
      <Path d="M2 120c20-6 30 5 50-1s30-3 46 2M2 78c14 5 30-4 48 0s36 4 48-2M6 36c20 4 40-5 88 1" stroke="#b98d58" strokeW={0.35} opacity={0.6} />
      <Circle cx={45} cy={82} r={30} stroke="#1f5a46" strokeW={0.5} opacity={0.6} /><Circle cx={45} cy={82} r={28.6} stroke="#1f5a46" strokeW={0.25} opacity={0.6} />
      <Path d={`M${LANE} 154V46M${TRAY.slice(1).map(t => `${t[0]} 154V142`).join('M')}`} stroke="#8a5a34" strokeW={1.2} />
      {CUPS.map(([x, y, w], i) => <Fragment key={i}><Circle cx={x} cy={y} r={3.4} fill={w > 90 ? '#1f5a46' : '#c79a62'} /><Label x={x} y={y + 9.6} anchor="center" size={4} font="didone" weight={700} color="#4a2c14">{w}</Label></Fragment>)}
      {TRAY.map(([x, w]) => <Label key={x} x={x + (x === 72 ? 9 : 9.5)} y={150.5} anchor="center" size={3.6} font="didone" color="#4a2c14">{w || 'nil'}</Label>)}
      <Path d={PINS.map(([x, y]) => dot(x + 0.5, y + 0.8, PIN)).join('')} fill="#5b3a1c55" />
      <Path d={PINS.map(([x, y]) => dot(x, y, PIN)).join('')} fill="#b8862b" />
      <Path d={PINS.map(([x, y]) => dot(x - 0.2, y - 0.25, 0.25)).join('')} fill="#fbe7a8" />
      {[...g.balls, ...(g.live ? [g.live] : g.left ? [{ x: 94, y: k - 5 }] : [])].map((b, i) => <Fragment key={i}><Circle cx={b.x + 0.6} cy={b.y + 0.9} r={R} fill="#3a231044" /><Circle cx={b.x} cy={b.y} r={R} fill="#8d9499" /><Circle cx={b.x - 0.6} cy={b.y - 0.7} r={0.75} fill="#ffffff" /></Fragment>)}
      <Path d={Array.from({ length: 6 }, (_, i) => `M92 ${k - 2 + i * (152 - k) / 6}l4 ${(152 - k) / 12}`).join('')} stroke="#6b6f73" strokeW={0.7} />
      <Rect x={91.4} y={k - 3} w={5.2} h={2.2} r={0.5} fill="#1f5a46" />
    </Draw>
  )
  const best = Math.max(0, ...games.map(q => q.points))
  const tally = <Row gap={6} wrap>{Array.from({ length: BALLS }, (_, i) => <Row key={i} w={small ? 42 : 50} h={small ? 30 : 40} justify="center" border="line" borders="b" borderW={2}><Text size={small ? 15 : 19} font="didone" color={g.last[i] === undefined ? 'line' : 'text'}>{g.last[i] ?? '·'}</Text></Row>)}</Row>
  const button = <Row h={small ? 48 : 50} pad={[24, 0]} bg="accent" radius={2} justify="center" opacity={g.live ? 0.5 : 1} onPress={shoot}><Text color="onAccent" size={17} weight={600}>{g.over ? 'New game' : 'Let go'}</Text></Row>
  if (small) return (
    <Col w="fill" minH={screen.height} align="center" justify="between" pad={[12, 12]} gap={10}>
      {board}
      <Col w="fill" gap={12} pad={[6, 0]}><Row w="fill" justify="between">{tally}</Row><Row w="fill" gap={14}><Text size={44} font="didone" leading={1}>{g.score}</Text><Text grow size={13} color="muted">{g.over ? (g.score >= best ? 'Your best board' : `Best ${best}`) : `Pull down on the board, ${g.left} balls left`}</Text>{button}</Row></Col>
    </Col>
  )
  return (
    <Row w="fill" h={screen.height} justify="center" gap={80} pad={[40, 24]}>
      {board}
      <Col w={400} gap={30}>
        <Col gap={6}><Text size={24} font="didone" italic>Bagatelle</Text><Text size={116} font="didone" leading={0.95}>{g.score}</Text></Col>
        {tally}
        <Text size={16} color="muted" leading={1.5}>Draw the spring with the down key or by pulling on the board, then let go with space. A ball that rests in a horseshoe scores it; the ones at the foot score little.</Text>
        <Row gap={18}>{button}<Text color="muted" size={15}>{g.over ? 'Seven played' : `${g.left} balls left, spring at ${Math.round(g.pull * 100)}`}</Text></Row>
        <Col w="fill" border="line" borders="t" pad={[0, 14, 0, 0]} gap={6}>{games.slice(0, 4).map((q, i) => <Row key={q.id} w="fill"><Text grow color={i ? 'muted' : 'text'}>{q.day === today() ? 'Today' : new Date(q.day + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</Text><Text font="didone" size={18}>{q.points}</Text></Row>)}</Col>
      </Col>
    </Row>
  )
}
