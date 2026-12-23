export const page = { title: 'Kipp', icon: 'gamepad', about: 'Pinball on a constructivist poster', style: {
  dark: false, colors: { bg: '#ece4d2', surface: '#f5efe1', raised: '#ddd2ba', line: '#1b1a18', text: '#1b1a18', muted: '#625c4f', accent: '#d2321e', onAccent: '#fff5e8' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 0, card: 0 } } }

const R = 2.5, W = 100, H = 160, RAD = Math.PI / 180, RED = '#d2321e', BLUE = '#1f4e8f', GOLD = '#e8ac24', INK = '#1b1a18'
const BUMPERS = [{ x: 34, y: 52, r: 12, c: RED, worth: 100 }, { x: 66, y: 40, r: 8, c: BLUE, worth: 150 }, { x: 61, y: 72, r: 6, c: INK, worth: 250 }]
const FLIP = [{ x: 27, y: 138, rest: 26, up: -30, side: 1 }, { x: 65, y: 138, rest: 154, up: 210, side: -1 }], LONG = 15.4
// Everything straight: x1 y1 x2 y2, how lively, and what it is worth.
const WALLS = [[4, 48, 4, 126, 0.5], [88, 48, 88, 126, 0.5], [4, 126, 27, 138, 0.3], [88, 126, 65, 138, 0.3], [12, 104, 12, 118, 0.4], [12, 118, 23, 125, 0.4], [12, 104, 23, 125, 1.5, 20], [80, 104, 80, 118, 0.4], [80, 118, 69, 125, 0.4], [80, 104, 69, 125, 1.5, 20]]
const DROPS = [0, 1, 2, 3].map(i => ({ x: 6, y: 66 + i * 9 }))
const fresh = () => ({ ball: null, score: 0, left: 3, lit: [0, 0, 0], drops: [1, 1, 1, 1], times: 1, flip: [0, 0], a: [26, 154], over: false, t: 0 })

function push(b, nx, ny, deep, e, sx = 0, sy = 0) {
  b.x += nx * deep; b.y += ny * deep
  const v = (b.vx - sx) * nx + (b.vy - sy) * ny
  if (v < 0) { b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; return -v }
  return 0
}
function near(b, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, k = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy))), px = x1 + dx * k, py = y1 + dy * k, d = Math.hypot(b.x - px, b.y - py) || 0.001
  return { px, py, d, nx: (b.x - px) / d, ny: (b.y - py) / d }
}
function tick(n) {
  n.t += 1; n.lit = n.lit.map(v => Math.max(0, v - 1))
  const b = n.ball && { ...n.ball }
  n.flip = n.flip.map(v => Math.max(0, v - 1)); n.a = [...n.a]
  for (let s = 0; s < 8; s++) {
    const spin = [0, 1].map(i => { const f = FLIP[i], to = n.flip[i] ? f.up : f.rest, d = Math.max(-1.9, Math.min(1.9, to - n.a[i])); n.a[i] += d; return d })
    if (!b) continue
    b.vy += 0.0021; b.x += b.vx; b.y += b.vy
    if (b.y < 48) { const d = Math.hypot(b.x - 50, b.y - 48); if (d > 46 - R) push(b, -(b.x - 50) / d, -(b.y - 48) / d, d - 46 + R, b.lane ? 0 : 0.4) }
    if (b.lane) { if (b.x < 82) b.lane = false; if (b.y > 48) { b.x = 92; b.vx = 0 } if (b.y > 152) { b.y = 152; b.vy = 0; b.wait = true } continue }
    if (b.y < 48 && b.y > 26 && b.x > 82) b.vx -= 0.006
    for (const [x1, y1, x2, y2, e, worth] of WALLS) { const q = near(b, x1, y1, x2, y2); if (q.d < R + 0.6) { const v = push(b, q.nx, q.ny, R + 0.6 - q.d, v0(b) > 0.12 ? e : 0.2); if (worth && v > 0.12) n.score += worth * n.times } }
    BUMPERS.forEach((q, i) => { const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy); if (d < q.r + R) { push(b, dx / d, dy / d, q.r + R - d, 0.6); b.vx += dx / d * 0.16; b.vy += dy / d * 0.16; n.score += q.worth * n.times; n.lit = n.lit.with(i, 9) } })
    DROPS.forEach((q, i) => { if (n.drops[i] && b.x < q.x + 2 + R && Math.abs(b.y - q.y) < 4 + R / 2) { b.x = q.x + 2 + R; b.vx = Math.abs(b.vx) * 0.7; n.drops = n.drops.with(i, 0); n.score += 50 * n.times } })
    if (n.drops.every(v => !v)) { n.drops = [1, 1, 1, 1]; n.times = Math.min(6, n.times + 1); n.score += 500 }
    FLIP.forEach((f, i) => { const a = n.a[i] * RAD, q = near(b, f.x, f.y, f.x + Math.cos(a) * LONG, f.y + Math.sin(a) * LONG); if (q.d < R + 1.7) { const w = spin[i] * RAD, sx = -(q.py - f.y) * w, sy = (q.px - f.x) * w; push(b, q.nx, q.ny, R + 1.7 - q.d, 0.35, sx, sy) } })
    const v = v0(b); if (v > 0.62) { b.vx *= 0.62 / v; b.vy *= 0.62 / v }
    if (b.y > H + 6) { n.ball = null; n.left -= 1; n.times = 1; if (!n.left) n.over = true; return }
  }
  n.ball = b
}
const v0 = b => Math.hypot(b.vx, b.vy)

export default function Kipp() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('best', 0)
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const flip = i => act(n => { n.flip = n.flip.with(i, 11) })
  const shoot = () => setG(o => { const n = o.over ? fresh() : o; return n.ball && !n.ball.wait ? n : { ...n, ball: { x: 92, y: 150, vx: 0, vy: -0.7 - Math.random() * 0.09, lane: true } } })
  const idle = !g.ball || g.ball.wait
  useInterval(() => act(tick), g.ball || g.flip[0] || g.flip[1] || g.a[0] < 25 || g.a[1] > 155 ? 16 : null)
  useEffect(() => { if (g.over && g.score > best) setBest(g.score) }, [g.over])
  useKey(['left', 'a'], () => flip(0)); useKey(['right', 'd'], () => flip(1)); useKey(['space', 'enter'], () => (idle ? shoot() : [flip(0), flip(1)]))
  const small = screen.narrow, h = small ? Math.min(screen.height - 150, (screen.width - 24) * 1.6) : screen.height - 40
  const table = (
    <Draw w={h / 1.6} h={h} view={[W, H]} bg="surface" onPress={e => (idle ? shoot() : flip(e.x < e.w / 2 ? 0 : 1))} label="Table">
      <Path d="M0 100L70 30L82 42L0 124z" fill={RED} opacity={0.09} />
      <Circle cx={46} cy={96} r={26} stroke={GOLD} strokeW={7} opacity={0.35} />
      <Path d={`M4 160V48a46 46 0 0 1 92 0V160M88 160V48`} stroke={INK} strokeW={1.4} cap="butt" />
      <Path d="M4 126L27 138V160H4zM88 126L65 138V160H88z" fill={INK} />
      <Path d="M12 104V118L23 125zM80 104V118L69 125z" fill={GOLD} stroke={INK} strokeW={1} />
      {BUMPERS.map((q, i) => <Fragment key={i}><Circle cx={q.x} cy={q.y} r={q.r + (g.lit[i] > 4 ? 1.4 : 0)} fill={q.c} /><Circle cx={q.x} cy={q.y} r={q.r * (g.lit[i] ? 0.62 : 0.45)} fill="surface" /><Circle cx={q.x} cy={q.y} r={q.r * 0.2} fill={q.c} /></Fragment>)}
      {DROPS.map((q, i) => <Rect key={i} x={q.x - 1.3} y={q.y - 3.6} w={g.drops[i] ? 3.2 : 0.7} h={7.2} fill={g.drops[i] ? BLUE : '#1f4e8f66'} />)}
      <Label x={46} y={118} anchor="center" size={11} font="black" color={INK}>{`×${g.times}`}</Label>
      {FLIP.map((f, i) => { const a = g.a[i] * RAD; return <Fragment key={i}><Line x1={f.x} y1={f.y} x2={f.x + Math.cos(a) * LONG} y2={f.y + Math.sin(a) * LONG} stroke={RED} strokeW={3.4} /><Circle cx={f.x} cy={f.y} r={1} fill="surface" /></Fragment> })}
      <Rect x={90} y={g.ball?.lane ? 156 : 153} w={4} h={7} fill={BLUE} />
      {g.ball ? <Circle cx={g.ball.x} cy={g.ball.y} r={R} fill={INK} /> : g.left > 0 && <Circle cx={92} cy={150} r={R} fill={INK} />}
      {g.over && <><Rect x={4} y={84} w={84} h={17} fill={INK} /><Label x={46} y={93} anchor="center" base="middle" size={8} font="black" color="#f5efe1">{g.score > best ? 'NEW BEST' : 'AGAIN?'}</Label></>}
    </Draw>
  )
  const balls = <Row gap={8} label={`${g.left} balls`}>{[0, 1, 2].map(i => <Col key={i} w={18} h={18} radius={9} bg={i < g.left ? 'text' : undefined} border="text" borderW={2} />)}</Row>
  if (small) return (
    <Col w="fill" minH={screen.height} align="center" justify="between" pad={[12, 14]}>
      <Row w="fill" justify="between" align="end"><Text size={38} font="black" leading={1}>{g.score}</Text>{balls}</Row>
      {table}
      <Row w="fill" gap={8}>{[0, 1].map(i => <Row key={i} grow h={58} bg={i ? BLUE : RED} justify="center" onPress={() => (idle ? shoot() : flip(i))} label={i ? 'Right flipper' : 'Left flipper'}><Text color="#fff5e8" weight={700}>{idle ? (i ? 'Shoot' : g.over ? 'New game' : 'Shoot') : i ? 'Right' : 'Left'}</Text></Row>)}</Row>
    </Col>
  )
  return (
    <Row w="fill" h={screen.height} justify="center" gap={56} pad={[40, 20]}>
      <Col w={430} h="fill" justify="between" pad={[0, 24]}>
        <Col gap={0}><Text size={172} font="black" leading={0.86} track={-6}>kipp</Text><Row gap={0} pad={[0, 14, 0, 0]}><Col w={150} h={22} bg={RED} /><Col w={76} h={22} bg={BLUE} /><Col w={34} h={22} bg={GOLD} /></Row></Col>
        <Col gap={10}><Text size={76} font="black" leading={1}>{g.score}</Text><Row gap={18}>{balls}<Text size={16} color="muted">{`Best ${best}`}</Text></Row></Col>
        <Col gap={14}><Text size={17} leading={1.45} color="muted">Left and right keys flip, space shoots. Knock out the four blue bars on the wall and everything counts one time more.</Text>
          <Row h={52} pad={[26, 0]} bg="text" onPress={shoot} opacity={idle ? 1 : 0.3}><Text color="surface" weight={700} size={17}>{g.over ? 'New game' : 'Shoot'}</Text></Row></Col>
      </Col>
      {table}
    </Row>
  )
}
