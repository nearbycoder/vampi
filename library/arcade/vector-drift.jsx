export const page = { title: 'Drift', icon: 'navigation', about: 'Break rocks in open space', style: {
  dark: true, colors: { bg: '#04060a', surface: '#0a0e16', raised: '#131a26', line: '#26324a', text: '#e6eeff', muted: '#8291ad', accent: '#ffb35c', onAccent: '#1a0f02' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 0, card: 0 } } }

const RAD = Math.PI / 180, SIZES = [0, 2.6, 5, 9], WORTH = [0, 100, 50, 20]
const wrap = (v, m) => (v < -10 ? v + m + 20 : v > m + 10 ? v - m - 20 : v)
const area = () => ({ W: screen.width / screen.height * 100, H: 100 })
const rock = (x, y, size, v = 0.16) => { const a = Math.random() * 7, k = (4 - size) * v * (0.7 + Math.random() * 0.6); return { x, y, size, vx: Math.cos(a) * k, vy: Math.sin(a) * k, a: 0, spin: (Math.random() - 0.5) * 1.6, shape: Array.from({ length: 11 }, () => 0.72 + Math.random() * 0.34) } }
function field(wave) {
  const { W, H } = area()
  return Array.from({ length: Math.min(9, 3 + wave) }, (_, i) => { const a = i / (3 + wave) * 6.283 + 0.7; return rock(W / 2 + Math.cos(a) * W * 0.4, H / 2 + Math.sin(a) * H * 0.38, 3, 0.14 + wave * 0.02) })
}
const ship = () => ({ x: area().W / 2, y: 50, vx: 0, vy: 0, a: -90, to: -90, burn: 0, safe: 90 })
const fresh = () => ({ ship: ship(), rocks: field(0), shots: [], bits: [], score: 0, lives: 3, wave: 0, cool: 0, state: 'ready', dead: 0, next: 5000 })

function burst(n, x, y, many, v) { n.bits = [...n.bits, ...Array.from({ length: many }, () => { const a = Math.random() * 7, k = Math.random() * v; return { x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, a, t: 24 + Math.random() * 16 } })].slice(-40) }
function fire(n) {
  if (n.cool || n.dead || n.shots.length > 5) return
  const a = n.ship.a * RAD
  n.cool = 6; n.shots = [...n.shots, { x: n.ship.x + Math.cos(a) * 3.4, y: n.ship.y + Math.sin(a) * 3.4, vx: Math.cos(a) * 1.9 + n.ship.vx, vy: Math.sin(a) * 1.9 + n.ship.vy, t: 42 }]
}
function tick(n) {
  const { W, H } = area(), move = o => ({ ...o, x: wrap(o.x + o.vx, W), y: wrap(o.y + o.vy, H) })
  n.cool = Math.max(0, n.cool - 1)
  n.rocks = n.rocks.map(r => ({ ...move(r), a: r.a + r.spin }))
  n.bits = n.bits.map(b => ({ ...b, x: b.x + b.vx, y: b.y + b.vy, t: b.t - 1 })).filter(b => b.t > 0)
  n.shots = n.shots.map(s => ({ ...move(s), t: s.t - 1 })).filter(s => s.t > 0)
  for (const s of n.shots) {
    const r = n.rocks.find(q => Math.hypot(q.x - s.x, q.y - s.y) < SIZES[q.size] + 0.6)
    if (!r) continue
    n.shots = n.shots.filter(q => q !== s)
    n.rocks = [...n.rocks.filter(q => q !== r), ...(r.size > 1 ? [rock(r.x, r.y, r.size - 1, 0.16 + n.wave * 0.02), rock(r.x, r.y, r.size - 1, 0.16 + n.wave * 0.02)] : [])]
    n.score += WORTH[r.size]; burst(n, r.x, r.y, 4 + r.size * 2, 0.6)
    if (n.score >= n.next) { n.next += 5000; n.lives += 1 }
  }
  if (n.dead) { n.dead -= 1; if (!n.dead) { if (n.lives > 0) n.ship = ship(); else n.state = 'over' } return }
  const p = move(n.ship), turn = p.to - p.a
  p.a += Math.max(-9, Math.min(9, turn)); p.safe = Math.max(0, p.safe - 1)
  if (p.burn > 0) { p.burn -= 1; p.vx += Math.cos(p.a * RAD) * 0.022; p.vy += Math.sin(p.a * RAD) * 0.022 }
  const v = Math.hypot(p.vx, p.vy), most = v > 1.1 ? 1.1 / v : 0.994
  p.vx *= most; p.vy *= most
  n.ship = p
  if (!p.safe && n.rocks.some(r => Math.hypot(r.x - p.x, r.y - p.y) < SIZES[r.size] * 0.9 + 1.6)) { n.lives -= 1; n.dead = 70; burst(n, p.x, p.y, 16, 0.8) }
  if (!n.rocks.length) { n.wave += 1; n.rocks = field(n.wave); n.ship = { ...p, safe: 90 } }
}

export default function Drift() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('best', 0)
  const { W, H } = area(), small = screen.narrow
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const go = () => setG(o => (o.state === 'play' ? { ...o, state: 'held' } : o.state === 'over' ? { ...fresh(), state: 'play' } : { ...o, state: 'play' }))
  const steer = d => act(n => { n.ship = { ...n.ship, to: n.ship.to + d } })
  const burn = t => act(n => { n.ship = { ...n.ship, burn: t } })
  useInterval(() => act(tick), g.state === 'play' ? 20 : null)
  useEffect(() => { if (g.state === 'over' && g.score > best) setBest(g.score) }, [g.state])
  useKey('left', () => steer(-15)); useKey('right', () => steer(15)); useKey('up', () => burn(12))
  useKey('space', () => (g.state === 'play' ? act(fire) : go())); useKey(['enter', 'escape'], go)
  // A finger points the ship: it turns there, burns while the finger is far, and fires when it lifts.
  const point = e => act(n => {
    const dx = e.x / e.w * W - n.ship.x, dy = e.y / e.h * H - n.ship.y, want = Math.atan2(dy, dx) / RAD
    n.ship = { ...n.ship, to: n.ship.a + ((want - n.ship.a + 540) % 360 + 360) % 360 - 180, burn: Math.hypot(dx, dy) > 22 && e.phase === 'move' ? 6 : 0 }
    fire(n)
  })
  const s = g.ship, at = (r, d) => [s.x + Math.cos((s.a + d) * RAD) * r, s.y + Math.sin((s.a + d) * RAD) * r]
  const hull = [at(3.6, 0), at(2.9, 142), at(1.3, 180), at(2.9, -142)]
  const shown = g.state !== 'over' && !g.dead && (g.state !== 'play' || s.safe % 10 < 6)
  return (
    <Stack w="fill" h={screen.height} clip>
      <Draw w={screen.width} h={screen.height} view={[W, H]} onDrag={point} onPress={e => (g.state === 'play' ? point(e) : go())} label="Space">
        <Path d={Array.from({ length: 40 }, (_, i) => `M${(i * 37.7) % W} ${(i * 61.3) % H}h.01`).join('')} stroke="#8291ad" strokeW={0.3} opacity={0.7} />
        {g.rocks.map((r, i) => { const pts = r.shape.map((k, j) => { const a = (r.a + j / 11 * 360) * RAD; return [r.x + Math.cos(a) * SIZES[r.size] * k, r.y + Math.sin(a) * SIZES[r.size] * k] }); return <Fragment key={i}><Poly closed points={pts} stroke="text" strokeW={1.2} opacity={0.12} /><Poly closed points={pts} stroke="text" strokeW={0.28} /></Fragment> })}
        <Path d={g.shots.map(q => `M${q.x} ${q.y}l${q.vx * 0.8} ${q.vy * 0.8}`).join('')} stroke="accent" strokeW={0.5} />
        <Path d={g.bits.map(b => `M${b.x} ${b.y}l${Math.cos(b.a) * 1.2} ${Math.sin(b.a) * 1.2}`).join('')} stroke="text" strokeW={0.22} opacity={0.8} />
        {shown && <><Poly closed points={hull} stroke="text" strokeW={1.4} opacity={0.16} /><Poly closed points={hull} stroke="text" strokeW={0.34} /></>}
        {shown && s.burn > 0 && s.burn % 3 > 0 && <Poly points={[at(1.9, 158), at(4.6 + s.burn % 2, 180), at(1.9, -158)]} stroke="accent" strokeW={0.34} />}
      </Draw>
      <Row w="fill" pad={small ? [20, 20] : [36, 30]} align="start" justify="between">
        <Col gap={2}><Text size={small ? 46 : 64} weight={200} leading={1}>{g.score}</Text><Text size={14} color="muted">{best ? `Best ${best}` : 'Rocks split twice'}</Text></Col>
        <Col align="end" w="hug" gap={8}><Text size={small ? 16 : 20} weight={300}>{`Field ${g.wave + 1}`}</Text><Draw w={70} h={16} label={`${g.lives} ships`}>{Array.from({ length: Math.min(4, g.lives) }, (_, i) => <Poly key={i} closed points={[[64 - i * 16, 1], [69 - i * 16, 15], [64 - i * 16, 12], [59 - i * 16, 15]]} stroke="text" strokeW={1.1} />)}</Draw></Col>
      </Row>
      {g.state !== 'play' && (
        <Col w="fill" h="fill" align="center" justify="end" gap={14} pad={[20, small ? 60 : 64]} onPress={go} label="Start">
          <Text size={small ? 30 : 40} weight={200}>{{ ready: 'Drift', held: 'Held', over: 'Lost in the field' }[g.state]}</Text>
          <Text size={15} color="muted" align="center" maxW={small ? 270 : 520}>{small ? 'Point with a finger to turn and fire, drag far to burn. Tap to start.' : 'Left and right turn, up burns, space fires. There are no brakes. Space to start.'}</Text>
        </Col>
      )}
    </Stack>
  )
}
