export const page = { title: 'Murano', icon: 'sparkles', about: 'Match glass beads until they fall', style: {
  dark: false, colors: { bg: '#f7f3f0', surface: '#ffffff', raised: '#ece5e0', line: '#d9cec7', text: '#2a1f24', muted: '#7a6a6d', accent: '#8d1f3c', onAccent: '#ffffff' },
  fonts: { body: 'didone', title: 'didone' }, radius: { control: 30, card: 8 } } }

const GLASS = ['#8d1f3c', '#1d6f74', '#d99a2b', '#3c4a94', '#6f9a3c'], R = 5, D = 10, ROW = 8.66
const dims = () => (screen.narrow ? { n: 9, H: 150 } : { n: 13, H: 108 })
const spot = (r, c, odd) => [R + c * D + ((r + odd) % 2) * R, R + r * ROW]
const rowOf = (n, k, odd, r) => Array.from({ length: n - ((r + odd) % 2) }, () => Math.floor(Math.random() * k))
function near(rows, r, c, odd) { const s = (r + odd) % 2 ? 0 : -1; return [[r, c - 1], [r, c + 1], [r - 1, c + s], [r - 1, c + s + 1], [r + 1, c + s], [r + 1, c + s + 1]].filter(([a, b]) => rows[a]?.[b] != null) }
function flood(rows, start, odd, ok) { const seen = {}, q = [...start]; q.forEach(p => { seen[p] = 1 }); for (let i = 0; i < q.length; i++) for (const p of near(rows, ...q[i], odd)) if (!seen[p] && ok(rows[p[0]][p[1]])) { seen[p] = 1; q.push(p) } return q }
const left = rows => [...new Set(rows.flat().filter(v => v != null))]
const pick = (rows, k) => { const l = left(rows); return l.length ? l[Math.floor(Math.random() * l.length)] : Math.floor(Math.random() * k) }
function fresh(level = 0, score = 0) {
  const { n } = dims(), k = Math.min(5, 3 + Math.floor((level + 1) / 2)), rows = Array.from({ length: Math.min(9, 5 + Math.floor(level / 2)) }, (_, r) => rowOf(n, k, 0, r))
  return { level, k, rows, odd: 0, now: pick(rows, k), next: pick(rows, k), a: -90, shot: null, fall: [], score, misses: 0, state: 'play' }
}
function land(n) {
  const { x, y, c: v } = n.shot, { n: W, H } = dims(), r = Math.max(0, Math.round((y - R) / ROW))
  const c = Math.max(0, Math.min(W - 1 - ((r + n.odd) % 2), Math.round((x - R - ((r + n.odd) % 2) * R) / D)))
  const rows = n.rows.map(q => [...q]); while (rows.length <= r) rows.push([])
  let at = [r, c]
  if (rows[r][c] != null) { const free = [[r, c - 1], [r, c + 1], [r + 1, c], [r + 1, c - 1]].filter(p => p[1] >= 0 && p[1] < W - ((p[0] + n.odd) % 2) && rows[p[0]]?.[p[1]] == null).sort((a, b) => Math.hypot(spot(...a, n.odd)[0] - x, spot(...a, n.odd)[1] - y) - Math.hypot(spot(...b, n.odd)[0] - x, spot(...b, n.odd)[1] - y))[0]; at = free ?? at; while (rows.length <= at[0]) rows.push([]) }
  rows[at[0]][at[1]] = v; n.shot = null
  const same = flood(rows, [at], n.odd, q => q === v)
  if (same.length > 2) {
    const drop = l => l.forEach(([a, b]) => { const [px, py] = spot(a, b, n.odd); n.fall = [...n.fall, { x: px, y: py, c: rows[a][b], vx: (Math.random() - 0.5) * 0.7, vy: -Math.random() * 0.6 }]; rows[a][b] = null })
    drop(same)
    const hung = {}; flood(rows, rows[0].flatMap((q, i) => (q != null ? [[0, i]] : [])), n.odd, () => true).forEach(p => { hung[p] = 1 })
    const loose = rows.flatMap((q, a) => q.flatMap((w, b) => (w != null && !hung[[a, b]] ? [[a, b]] : []))); drop(loose)
    n.score += same.length * 10 + loose.length * 20
  } else n.misses += 1
  n.rows = rows
  while (n.rows.length && n.rows.at(-1).every(q => q == null)) n.rows = n.rows.slice(0, -1)
  if (!n.rows.length) { n.state = 'clear'; n.score += 500; return }
  if (n.misses >= 5) { n.misses = 0; n.odd = 1 - n.odd; n.rows = [rowOf(W, n.k, n.odd, 0), ...n.rows] }
  if (R + n.rows.length * ROW > H - 22) n.state = 'over'
  const l = left(n.rows); if (!l.includes(n.now)) n.now = pick(n.rows, n.k)
}
function tick(n) {
  n.fall = n.fall.map(f => ({ ...f, x: f.x + f.vx, y: f.y + f.vy, vy: f.vy + 0.09 })).filter(f => f.y < 170)
  const { n: W } = dims()
  for (let i = 0; i < 4 && n.shot; i++) {
    const s = { ...n.shot, x: n.shot.x + n.shot.vx / 4, y: n.shot.y + n.shot.vy / 4 }
    if (s.x < R) { s.x = R; s.vx = -s.vx } if (s.x > W * D - R) { s.x = W * D - R; s.vx = -s.vx }
    n.shot = s
    if (s.y <= R || n.rows.some((q, r) => q.some((v, c) => { if (v == null) return false; const [x, y] = spot(r, c, n.odd); return Math.hypot(x - s.x, y - s.y) < D * 0.86 }))) land(n)
  }
}

export default function Murano() {
  const [g, setG] = useState(() => fresh())
  const [best, setBest] = useSaved('best', 0)
  const { n, H } = dims(), W = n * D, small = screen.narrow, gun = [W / 2, H - 9], s = Math.min((screen.width - (small ? 24 : 420)) / W, (screen.height - (small ? 156 : 40)) / H)
  const act = f => setG(o => { const q = { ...o }; f(q); return q })
  const shoot = () => { if (g.state !== 'play') return setG(g.state === 'clear' ? fresh(g.level + 1, g.score) : fresh()); act(q => { if (q.shot) return; const a = q.a * Math.PI / 180; q.shot = { x: gun[0], y: gun[1], vx: Math.cos(a) * 3.6, vy: Math.sin(a) * 3.6, c: q.now }; q.now = q.next; q.next = pick(q.rows, q.k) }) }
  const swap = () => act(q => { [q.now, q.next] = [q.next, q.now] })
  const aim = e => { const a = Math.atan2(e.y / e.h * H - gun[1], e.x / e.w * W - gun[0]) * 180 / Math.PI; act(q => { q.a = Math.max(-172, Math.min(-8, a > 90 ? -172 : a > 0 ? -8 : a)) }) }
  useInterval(() => act(tick), g.shot || g.fall.length ? 16 : null)
  useEffect(() => { if (g.state !== 'play' && g.score > best) setBest(g.score) }, [g.state])
  useKey('left', () => act(q => { q.a = Math.max(-172, q.a - 2.5) })); useKey('right', () => act(q => { q.a = Math.min(-8, q.a + 2.5) })); useKey(['space', 'enter', 'up'], shoot); useKey('down', swap)
  const beads = g.rows.flatMap((q, r) => q.flatMap((v, c) => (v == null ? [] : [[...spot(r, c, g.odd), v]]))), ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`
  const ray = useMemo(() => { const a = g.a * Math.PI / 180, out = []; let [x, y] = gun, vx = Math.cos(a) * 4, vy = Math.sin(a) * 4; for (let i = 0; i < 60; i++) { x += vx; y += vy; if (x < R || x > W - R) { vx = -vx; x = Math.max(R, Math.min(W - R, x)) } if (y < R || beads.some(b => Math.hypot(b[0] - x, b[1] - y) < D * 0.86)) break; if (i > 1) out.push([x, y]) } return out }, [g.a, g.rows, small])
  const free = [...g.fall.map(f => [f.x, f.y, f.c]), ...(g.shot ? [[g.shot.x, g.shot.y, g.shot.c]] : []), [...gun, g.now]], all = [...beads, ...free]
  const field = (
    <Draw w={W * s} h={H * s} view={[W, H]} bg="surface" onDrag={e => (e.phase === 'end' ? shoot() : aim(e))} onPress={e => { if (g.state === 'play') aim(e); shoot() }} label="Beads">
      <Line x1={0} x2={W} y1={H - 20} y2={H - 20} stroke="line" strokeW={0.3} dash={[1.4, 1.4]} />
      {GLASS.map((c, i) => <Path key={c} d={all.filter(b => b[2] === i).map(b => ring(b[0], b[1], 4.7)).join('')} fill={c} />)}
      <Path d={all.map(b => ring(b[0] + 0.5, b[1] + 0.7, 3.1)).join('')} fill="#ffffff" opacity={0.18} />
      <Path d={all.map(b => `M${b[0] - 2.9} ${b[1] - 1}A3.2 3.2 0 0 1 ${b[0] - 0.4} ${b[1] - 3.1}`).join('')} stroke="#ffffff" strokeW={0.8} opacity={0.85} />
      <Path d={ray.map(p => ring(p[0], p[1], 0.45)).join('')} fill={GLASS[g.now]} opacity={0.7} />
      <Circle cx={gun[0]} cy={gun[1]} r={6.2} stroke="text" strokeW={0.35} />
      {g.state !== 'play' && <><Rect x={0} y={H * 0.44} w={W} h={26} fill="text" /><Label x={W / 2} y={H * 0.44 + 13} anchor="center" size={small ? 9 : 10} font="didone" italic color="#f7f3f0">{g.state === 'clear' ? 'Not a bead left' : 'Too low'}</Label><Label x={W / 2} y={H * 0.44 + 20.5} anchor="center" size={small ? 4.6 : 4.4} font="didone" color="#d9cec7">{g.state === 'clear' ? 'Hang the next chandelier' : 'Begin again'}</Label></>}
    </Draw>
  )
  const Bead = ({ c, r }) => <Draw w={r * 2} h={r * 2} view={[12, 12]}><Circle cx={6} cy={6} r={5.6} fill={GLASS[c]} /><Circle cx={6.6} cy={6.8} r={3.7} fill="#ffffff" opacity={0.18} /><Path d="M2.5 4.8A3.8 3.8 0 0 1 5.5 2.3" stroke="#ffffff" strokeW={0.9} opacity={0.85} /></Draw>
  const next = <Row gap={12} onPress={swap} label="Swap with the next bead"><Bead c={g.next} r={small ? 17 : 24} /><Col gap={0}><Text size={16} italic>Next</Text><Text size={13} color="muted">{small ? 'Tap to swap' : 'Down key swaps'}</Text></Col></Row>
  const misses = <Row gap={5} label={`${5 - g.misses} misses until a new row`}>{[0, 1, 2, 3, 4].map(i => <Col key={i} w={small ? 9 : 12} h={small ? 9 : 12} radius={6} border="text" bg={i < 5 - g.misses ? 'text' : undefined} />)}</Row>
  return small ? <Col w="fill" minH={screen.height} align="center" justify="between" pad={[12, 14]}><Row w="fill" justify="between" align="end"><Text size={46} leading={1}>{g.score}</Text><Col w="hug" align="end" gap={4}><Text size={15} italic color="muted">{`Chandelier ${g.level + 1}`}</Text>{misses}</Col></Row>{field}<Row w="fill" justify="between">{next}<Text size={14} color="muted">{best ? `Best ${best}` : 'Slide to aim, let go'}</Text></Row></Col> : (
    <Row w="fill" h={screen.height} justify="center" gap={60} align="center" pad={[30, 20]}>
      {field}
      <Col w={270} h={H * s} justify="between" pad={[0, 14]}><Col gap={4}><Text size={24} italic>{`Chandelier ${g.level + 1}`}</Text><Text size={84} leading={1}>{g.score}</Text><Text size={15} color="muted">{best ? `Best ${best}` : ''}</Text></Col><Col gap={10}>{misses}<Text size={15} color="muted" leading={1.5}>Five throws that match nothing, and another row is hung.</Text></Col><Col gap={18}>{next}<Text size={15} color="muted" leading={1.5}>Left and right aim, space throws. Three of a colour come loose, with all that hung from them.</Text></Col></Col>
    </Row>
  )
}
