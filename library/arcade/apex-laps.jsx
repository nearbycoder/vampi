export const page = { title: 'Apex', icon: 'car', about: 'Lap a circuit against your own ghost', style: {
  dark: false, colors: { bg: '#dfe3d3', surface: '#eef0e6', raised: '#cfd5bf', line: '#b3bb9f', text: '#1d2022', muted: '#5b6354', accent: '#e2461f', onAccent: '#fff6ef' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 2, card: 2 } } }

const W = 160, H = 100, WIDE = 11, RAD = Math.PI / 180
const TRACKS = [
  { name: 'Harbour', pts: [[24, 74], [22, 34], [44, 16], [70, 30], [92, 18], [128, 16], [144, 38], [130, 56], [104, 50], [92, 66], [112, 82], [76, 88], [48, 86]] },
  { name: 'Quarry', pts: [[20, 58], [18, 24], [48, 14], [66, 36], [88, 40], [98, 16], [138, 14], [146, 46], [120, 58], [140, 82], [100, 88], [80, 68], [54, 64], [44, 86], [24, 82]] },
  { name: 'Long Meadow', pts: [[14, 50], [30, 20], [76, 12], [130, 16], [148, 44], [134, 80], [104, 86], [92, 62], [66, 60], [54, 84], [26, 84]] },
]
const turned = p => (screen.narrow ? [p[1], W - p[0]] : p)
// A smooth closed line through the points, as 260 places in order.
function trace(pts) {
  const n = pts.length, out = []
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [0, 1, 2, 3].map(k => pts[(i + k) % n])
    for (let j = 0; j < 20; j++) { const t = j / 20, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push(turned([f(0), f(1)])) } }
  return out
}
const LINES = TRACKS.map(t => trace(t.pts))
const clock = ms => (ms == null ? '––.––' : `${ms >= 60000 ? Math.floor(ms / 60000) + ':' : ''}${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(Math.floor(ms / 10) % 100).padStart(2, '0')}`)
function fresh(track = 0) {
  const l = LINES[track], a = Math.atan2(l[3][1] - l[0][1], l[3][0] - l[0][0]) / RAD
  return { track, x: l[0][0], y: l[0][1], a, to: a, v: 0, vx: 0, vy: 0, at: 0, ms: 0, laps: [], path: [], state: 'ready', off: false, skid: [] }
}
const nearest = (l, x, y, from, many) => { let best = from, d = 1e9; for (let i = -6; i < many; i++) { const k = (from + i + l.length) % l.length, q = Math.hypot(l[k][0] - x, l[k][1] - y); if (q < d) { d = q; best = k } } return [best, d] }

function tick(n) {
  const l = LINES[n.track], [at, far] = nearest(l, n.x, n.y, n.at, 24)
  n.off = far > WIDE / 2 + 0.6
  const turn = Math.max(-5.2, Math.min(5.2, n.to - n.a)), hard = Math.abs(turn) > 3.4
  n.a += turn; n.brake = Math.max(0, (n.brake ?? 0) - 1)
  const most = n.off ? 0.2 : n.brake ? 0.28 : hard ? 0.5 : 0.66
  n.v += (most - n.v) * (n.v > most ? 0.06 : 0.022)
  const vx = Math.cos(n.a * RAD) * n.v, vy = Math.sin(n.a * RAD) * n.v
  n.vx += (vx - n.vx) * 0.2; n.vy += (vy - n.vy) * 0.2 // tyres need a moment to follow the nose
  if (hard && n.v > 0.4) n.skid = [...n.skid, [n.x, n.y]].slice(-40)
  n.x += n.vx; n.y += n.vy; n.ms += 16
  if (n.path.length * 4 * 16 < n.ms) n.path = [...n.path, [+n.x.toFixed(1), +n.y.toFixed(1)]]
  if (n.at > l.length - 14 && at < 14) { n.laps = [n.ms, ...n.laps].slice(0, 6); n.done = { ms: n.ms, path: n.path }; n.ms = 0; n.path = [] }
  if (far < WIDE * 2) n.at = at
}

function Car({ x, y, a, color, opacity = 1 }) {
  const put = (u, v) => [x + Math.cos(a * RAD) * u - Math.sin(a * RAD) * v, y + Math.sin(a * RAD) * u + Math.cos(a * RAD) * v]
  return <>
    {opacity === 1 && [[1.5, -1.25], [1.5, 1.25], [-1.6, -1.3], [-1.6, 1.3]].map(([u, v], i) => <Line key={i} x1={put(u - 0.5, v)[0]} y1={put(u - 0.5, v)[1]} x2={put(u + 0.5, v)[0]} y2={put(u + 0.5, v)[1]} stroke="#111315" strokeW={0.9} cap="butt" />)}
    <Poly closed points={[put(3, -0.35), put(3, 0.35), put(0.6, 0.95), put(-2.5, 0.95), put(-2.5, -0.95), put(0.6, -0.95)]} fill={color} opacity={opacity} />
    {opacity === 1 && <Circle cx={put(-0.4, 0)[0]} cy={put(-0.4, 0)[1]} r={0.55} fill="#fff6ef" />}
  </>
}

export default function Apex() {
  const [g, setG] = useState(() => fresh())
  const [best, setBest] = useSaved('best', {})
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const small = screen.narrow, l = LINES[g.track], w = small ? H : W, h = small ? W : H, own = best[g.track]
  const go = () => setG(o => (o.state === 'run' ? { ...o, state: 'held' } : { ...o, state: 'run' }))
  const steer = d => act(n => { n.state = 'run'; n.to = n.a + Math.max(-60, Math.min(60, n.to - n.a + d)) })
  useInterval(() => act(tick), g.state === 'run' ? 16 : null)
  useEffect(() => { if (g.done && (!own || g.done.ms < own.ms)) setBest({ ...best, [g.track]: g.done }) }, [g.done])
  useKey('left', () => steer(-14)); useKey('right', () => steer(14)); useKey('down', () => act(n => { n.brake = 16 })); useKey(['space', 'enter'], go)
  const point = e => act(n => { if (e.phase === 'end') return; const want = Math.atan2(e.y / e.h * h - n.y, e.x / e.w * w - n.x) / RAD; n.state = 'run'; n.to = n.a + ((want - n.a + 540) % 360 + 360) % 360 - 180 })
  const s = Math.min((screen.width - (small ? 0 : 40)) / w, (screen.height - (small ? 200 : 118)) / h)
  const ring = useMemo(() => l.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('') + 'Z', [g.track, small])
  const ghost = own?.path[Math.floor(g.ms / 64)], next = own?.path[Math.floor(g.ms / 64) + 1], f = g.ms / 64 % 1, a0 = Math.atan2(l[2][1] - l[0][1], l[2][0] - l[0][0]) + Math.PI / 2
  const gap = own && g.laps[0] ? g.laps[0] - own.ms : null
  return (
    <Col w="fill" minH={screen.height} justify="between" align="center" pad={small ? [0, 0, 14, 0] : [20, 18]}>
      <Row w="fill" pad={small ? [14, 16, 0, 16] : [8, 0]} align="end" gap={small ? 14 : 34}>
        <Text size={small ? 54 : 74} weight={600} italic leading={0.95} minW={small ? 150 : 230}>{clock(g.state === 'ready' && !g.ms ? own?.ms : g.ms)}</Text>
        <Col gap={2} pad={[0, 0, 6, 0]}><Text size={14} color="muted">{g.state === 'ready' && own ? 'Your best' : own ? `Best ${clock(own.ms)}` : 'No lap yet'}</Text><Text size={16} weight={600} color={gap > 0 ? 'accent' : 'text'}>{g.laps[0] ? `Last ${clock(g.laps[0])}` : `Lap ${g.laps.length + 1}`}</Text></Col>
        {!small && <Row grow gap={18} justify="center" pad={[0, 0, 8, 0]}>{g.laps.slice(1, 6).map((t, i) => <Text key={i} size={16} color="muted">{clock(t)}</Text>)}</Row>}
        {!small && <Choice value={g.track} options={TRACKS.map((t, i) => ({ value: i, label: t.name }))} onChange={t => setG(fresh(t))} />}
      </Row>
      <Draw w={w * s} h={h * s} view={[w, h]} onDrag={point} onPress={e => (g.state === 'run' ? point(e) : go())} label="Circuit">
        <Path d={ring} stroke="#f7f5ea" strokeW={WIDE + 2.2} />
        <Path d={ring} stroke="#e2461f" strokeW={WIDE + 2.2} dash={[2.4, 4.8]} cap="butt" />
        <Path d={ring} stroke="#3b3f44" strokeW={WIDE} />
        <Path d={ring} stroke="#ffffff" strokeW={0.25} dash={[2, 3]} cap="butt" opacity={0.35} />
        <Path d={g.skid.map(p => `M${p[0]} ${p[1]}h.01`).join('')} stroke="#1c1e21" strokeW={1.7} opacity={0.55} />
        {[-4, -2.4, -0.8, 0.8, 2.4, 4].map((v, i) => <Line key={i} x1={l[0][0] + Math.cos(a0) * (v - 0.8) + (i % 2) * Math.cos(a0 - 1.57)} y1={l[0][1] + Math.sin(a0) * (v - 0.8) + (i % 2) * Math.sin(a0 - 1.57)} x2={l[0][0] + Math.cos(a0) * (v + 0.8) + (i % 2) * Math.cos(a0 - 1.57)} y2={l[0][1] + Math.sin(a0) * (v + 0.8) + (i % 2) * Math.sin(a0 - 1.57)} stroke="#f7f5ea" strokeW={1} cap="butt" />)}
        {ghost && next && g.state === 'run' && <Car x={ghost[0] + (next[0] - ghost[0]) * f} y={ghost[1] + (next[1] - ghost[1]) * f} a={Math.atan2(next[1] - ghost[1], next[0] - ghost[0]) / RAD} color="#ffffff" opacity={0.45} />}
        <Car x={g.x} y={g.y} a={g.a} color="#e2461f" />
      </Draw>
      {small ? <Col w="fill" gap={10} pad={[16, 0]}><Choice wide value={g.track} options={TRACKS.map((t, i) => ({ value: i, label: t.name }))} onChange={t => setG(fresh(t))} /><Text size={15} color="muted" align="center">{g.off ? 'On the grass' : 'Hold a finger where the car should go'}</Text></Col>
        : <Text size={16} color={g.off ? 'accent' : 'muted'}>{g.state === 'run' ? (g.off ? 'On the grass' : `${Math.round(g.v * 190)} km/h`) : 'Left and right point the car, down brakes, space goes. The white car is your best lap.'}</Text>}
    </Col>
  )
}
