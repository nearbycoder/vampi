export const page = { title: 'Last Stone', icon: 'target', about: 'Four ends of curling against the house', style: {
  dark: false, colors: { bg: '#eaf1f4', surface: '#f9fcfd', raised: '#dce7ec', line: '#b9cbd4', text: '#14242e', muted: '#547082', accent: '#c8102e', onAccent: '#ffffff', gold: '#e9b52b', blue: '#1c5aa6' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 4, card: 6 } } }

// The sheet lies along x: stones start at 0 and the house is at 126. Across is y, from -14 to 14.
const LONG = 146, HALF = 14, TEE = 126, R = 1.75, RINGS = [[11, 'blue'], [7.4, 'surface'], [4, 'accent'], [1.3, 'surface']], ENDS = 4, EACH = 4
const far = s => Math.hypot(s.x - TEE, s.y)
const fresh = () => ({ end: 1, stones: [{ x: 121, y: 3, by: 1 }, { x: 113, y: -2.4, by: 0 }, { x: 130, y: -4, by: 1 }], demo: true, thrown: 0, first: 0, aim: 0, weight: 50, curl: 1, run: null, sweep: 0, card: [], wait: 0, said: 'You throw first', over: false })
const whose = n => (n.thrown + n.first) % 2
const speed = w => 0.82 + w * 0.0036

function score(n) {
  const l = n.stones.filter(s => far(s) < 11 + R).sort((a, b) => far(a) - far(b))
  if (!l.length) return [0, 0]
  const by = l[0].by, k = l.findIndex(s => s.by !== by), many = k < 0 ? l.length : k
  return by ? [0, many] : [many, 0]
}
function release(n, aim, weight, curl) { n.demo = false; n.run = [...n.stones.map(s => ({ ...s, vx: 0, vy: 0 })), { x: 8, y: 0, vx: speed(weight) * Math.cos(aim * 0.0022), vy: speed(weight) * Math.sin(aim * 0.0022), by: whose(n), curl, live: true }]; n.sweep = 0 }
function step(l, sweep) {
  l = l.map(s => ({ ...s }))
  for (const s of l) {
    const v = Math.hypot(s.vx, s.vy); if (!v) continue
    const slow = 0.0042 * (s.live && sweep ? 0.84 : 1), k = Math.max(0, v - slow) / v
    if (s.live) s.vy += s.curl * 0.0005 * (sweep ? 0.45 : 1) * Math.min(1, 0.35 / v + 0.25)
    s.vx *= k; s.vy *= k; s.x += s.vx; s.y += s.vy
  }
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const a = l[i], b = l[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy)
    if (d >= R * 2 || !d) continue
    const nx = dx / d, ny = dy / d, p = ((a.vx - b.vx) * nx + (a.vy - b.vy) * ny) * 0.97, over = (R * 2 - d) / 2
    a.x -= nx * over; a.y -= ny * over; b.x += nx * over; b.y += ny * over
    if (p > 0) { a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; a.live = b.live = false }
  }
  return l.filter(s => Math.abs(s.y) < HALF - R * 0.4 && s.x < LONG)
}
// The house tries a few shots in its head and plays the best of them with an unsteady hand.
function think(n, turn) {
  let best = turn ? n.best : null
  for (const curl of [turn % 2 ? 1 : -1]) for (const weight of [[43, 49, 54, 90][turn >> 1]]) for (let a = -5; a <= 5; a++) {
    const aim = a * 6 - curl * 22, t = { ...n, thrown: n.thrown }; release(t, aim, weight, curl)
    let l = t.run; for (let i = 0; i < 520 && l.some(s => s.vx || s.vy); i++) l = step(l, false)
    const s = score({ stones: l }), near = Math.min(...l.filter(q => q.by).map(far), 40), v = (s[1] - s[0]) * 10 - near * 0.2
    if (!best || v > best.v) best = { v, aim, weight, curl }
  }
  return best
}
function tick(n) {
  if (n.wait > 0) {
    n.wait -= 1
    if (whose(n) && n.thrown < EACH * 2 && n.wait < 24 && n.wait % 3 === 0) n.best = think(n, 7 - n.wait / 3)
    if (n.wait) return
    if (n.thrown === EACH * 2) {
      const s = score(n); n.card = [...n.card, s]; n.said = s[0] ? `You take ${s[0]}` : s[1] ? `The house takes ${s[1]}` : 'A blank end'
      if (n.card.length === ENDS) { n.over = true; return }
      n.end += 1; n.thrown = 0; n.first = s[0] ? 0 : s[1] ? 1 : n.first; n.stones = []; n.wait = whose(n) ? 40 : 0; return
    }
    if (whose(n)) { const b = n.best; release(n, b.aim + (Math.random() - 0.5) * 15, b.weight + (Math.random() - 0.5) * 10, b.curl) }
    return
  }
  if (!n.run) return
  n.sweep = Math.max(0, n.sweep - 1)
  n.run = step(step(n.run, n.sweep > 0), n.sweep > 0)
  if (n.run.every(s => !s.vx && !s.vy)) {
    n.stones = n.run.filter(s => s.x > 78).map(({ x, y, by }) => ({ x, y, by })); n.run = null; n.thrown += 1; n.wait = n.thrown === EACH * 2 ? 70 : whose(n) ? 30 : 0
    const s = score(n); n.said = s[0] ? `You lie ${s[0]}` : s[1] ? `The house lies ${s[1]}` : 'Nothing in the rings'
  }
}

export default function LastStone() {
  const [g, setG] = useState(fresh)
  const [won, setWon] = useSaved('won', 0)
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const small = screen.narrow, mine = !g.over && !g.run && !g.wait && whose(g) === 0, sum = i => g.card.reduce((a, c) => a + c[i], 0)
  const go = () => (g.over ? setG(fresh()) : mine ? act(n => { if (n.demo) n.stones = []; release(n, n.aim * 4 - n.curl * 22, n.weight, n.curl) }) : g.run && act(n => { n.sweep = 14 }))
  useInterval(() => act(tick), g.run || g.wait ? 16 : null)
  useEffect(() => { if (g.over && sum(0) > sum(1)) setWon(won + 1) }, [g.over])
  const aim = d => act(n => { n.aim = Math.max(-12, Math.min(12, n.aim + d)) }), heavy = d => act(n => { n.weight = Math.max(20, Math.min(100, n.weight + d)) })
  useKey('up', () => (small ? heavy(2) : aim(-0.5))); useKey('down', () => (small ? heavy(-2) : aim(0.5))); useKey('left', () => (small ? aim(-0.5) : heavy(-2))); useKey('right', () => (small ? aim(0.5) : heavy(2))); useKey('c', () => act(n => { n.curl = -n.curl })); useKey(['space', 'enter'], go)
  // On a phone the sheet stands up; what is far is at the top.
  const from = small ? 62 : 0, P = (x, y) => (small ? [y + HALF, LONG - x] : [x, y + HALF]), W = small ? HALF * 2 : LONG, H = small ? LONG - from : HALF * 2
  const s = small ? Math.min((screen.width - 24) / W, (screen.height - 316) / H) : (screen.width - 48) / LONG, all = g.run ?? g.stones, col = b => (b ? 'gold' : 'accent')
  const path = useMemo(() => { if (!mine) return []; let b = { x: 8, y: 0, vx: speed(g.weight) * Math.cos((g.aim * 4 - g.curl * 22) * 0.0022), vy: speed(g.weight) * Math.sin((g.aim * 4 - g.curl * 22) * 0.0022), curl: g.curl, live: true }, out = []; for (let i = 0; i < 300 && b; i++) { [b] = step([b], false); if (b && i % 6 === 0) out.push([b.x, b.y]) } return out.filter(p => p[0] < 96) }, [mine, g.aim, g.weight, g.curl])
  const slide = e => { if (g.run) return go(); if (mine && e.phase !== 'end') act(n => { const [x, y] = small ? [LONG - e.y / e.h * H, e.x / e.w * W - HALF] : [e.x / e.w * W, e.y / e.h * H - HALF]; n.aim = Math.max(-12, Math.min(12, Math.round(y * (90 / Math.max(50, x)) * 2) / 2)) }) }
  const seen = q => !small || q.x > from - 2
  const sheet = (
    <Draw w={W * s} h={H * s} view={[W, H]} bg="surface" radius={small ? 10 : 18} onDrag={slide} onPress={e => (g.run ? go() : slide(e))} label="Sheet">
      {RINGS.map(([r, c]) => <Circle key={r} cx={P(TEE, 0)[0]} cy={P(TEE, 0)[1]} r={r} fill={c} opacity={c === 'surface' ? 1 : 0.88} />)}
      <Path d={[[from, 0, LONG, 0], [TEE, -HALF, TEE, HALF], [TEE + 11, -HALF, TEE + 11, HALF]].map(([a, b, c, d]) => `M${P(a, b).join(' ')}L${P(c, d).join(' ')}`).join('')} stroke="#7d95a3" strokeW={0.14} />
      <Path d={[20, 84].filter(x => x > from).map(x => `M${P(x, -HALF).join(' ')}L${P(x, HALF).join(' ')}`).join('')} stroke="accent" strokeW={0.7} />
      <Path d={Array.from({ length: 70 }, (_, i) => `M${P(from + (i * 37.3) % (LONG - from), (i * 11.7) % 27 - 13.5).join(' ')}h.01`).join('')} stroke="#9db7c4" strokeW={0.3} opacity={0.6} />
      <Path d={path.filter(p => p[0] > from).map(p => { const [x, y] = P(...p); return `M${x} ${y}h.01` }).join('')} stroke="accent" strokeW={0.5} />
      {g.sweep > 0 && g.run?.filter(q => q.live).map((q, i) => { const [x, y] = P(q.x + 3.4, q.y + (g.sweep % 4 > 1 ? 1 : -1)); return <Path key={i} d={small ? `M${x - 1.6} ${y}h3.2` : `M${x} ${y - 1.6}v3.2`} stroke="text" strokeW={0.8} /> })}
      {[...all, ...(mine && !small ? [{ x: 8, y: 0, by: 0 }] : [])].filter(seen).map((q, i) => { const [x, y] = P(q.x, q.y); return <Fragment key={i}><Circle cx={x + 0.25} cy={y + 0.4} r={R} fill="#14242e" opacity={0.2} /><Circle cx={x} cy={y} r={R} fill="#5b6870" /><Circle cx={x} cy={y} r={R * 0.66} fill={col(q.by)} /><Line x1={x - 0.6} x2={x + 0.7} y1={y} y2={y} stroke="#ffffff" strokeW={0.35} /></Fragment> })}
    </Draw>
  )
  const board = <Col w={small ? 'fill' : 400} gap={0} border="text" borderW={2} bg="surface">{[0, 1].map(i => <Row key={i} w="fill" h={small ? 34 : 46} border="line" borders={i ? '' : 'b'}><Row w={small ? 86 : 130} pad={[10, 0]} gap={8}><Col w={12} h={12} radius={6} bg={col(i)} /><Text size={small ? 16 : 20} weight={600}>{i ? 'House' : 'You'}</Text></Row>{Array.from({ length: ENDS }, (_, e) => <Row key={e} grow justify="center"><Text size={small ? 17 : 22} color={g.card[e] ? 'text' : 'muted'}>{g.card[e]?.[i] ?? '·'}</Text></Row>)}<Row w={small ? 50 : 64} h="fill" justify="center" bg="text"><Text size={small ? 20 : 28} weight={700} color="surface">{sum(i)}</Text></Row></Row>)}</Col>
  const left = i => Math.max(0, EACH - Math.floor((g.thrown + (g.first === i ? 1 : 0)) / 2))
  const say = g.over ? (sum(0) === sum(1) ? 'A tie' : sum(0) > sum(1) ? 'Your game' : 'The house wins') : g.said
  const Dial = ({ name, v, less, more }) => <Col gap={2} grow={small}><Text size={14} color="muted">{name}</Text><Row gap={6}><Button size="sm" icon="minus" label={`Less ${name}`} onPress={less} /><Text size={24} weight={600} minW={small ? 34 : 52} align="center">{v}</Text><Button size="sm" icon="plus" label={`More ${name}`} onPress={more} /></Row></Col>
  const button = <Row h={52} pad={[small ? 20 : 34, 0]} grow={small} radius={4} justify="center" bg={mine || g.over || (g.run && g.run.some(q => q.live && !q.by)) ? 'accent' : 'raised'} onPress={go}><Text size={20} weight={600} color={mine || g.over || g.run ? 'onAccent' : 'muted'}>{g.over ? 'New game' : g.run ? 'Sweep' : mine ? 'Throw' : 'Wait'}</Text></Row>
  const dials = <><Dial name="Weight" v={g.weight} less={() => heavy(-2)} more={() => heavy(2)} /><Col gap={2}><Text size={14} color="muted">Curl</Text><Button icon={g.curl > 0 ? 'redo' : 'undo'} onPress={() => act(n => { n.curl = -n.curl })}>{g.curl > 0 ? 'Right' : 'Left'}</Button></Col></>
  return small ? (
    <Col w="fill" minH={screen.height} align="center" justify="between" pad={[12, 14]} gap={10}>{board}<Row w="fill" justify="between"><Text size={20} weight={600}>{say}</Text><Text size={15} color="muted">{`End ${g.end}, ${left(0)} left`}</Text></Row>{sheet}<Row w="fill" gap={14} align="end">{dials}</Row><Row w="fill">{button}</Row></Col>
  ) : (
    <Col w="fill" minH={screen.height} pad={[24, 34]} justify="between">
      <Row w="fill" justify="between" align="start"><Col gap={2}><Text size={64} weight={600} leading={1}>{say}</Text><Text size={18} color="muted">{g.over ? `Games won: ${won}` : `End ${g.end} of ${ENDS}. You have ${left(0)} stones, the house ${left(1)}`}</Text></Col>{board}</Row>
      {sheet}
      <Row w="fill" gap={44} align="end"><Dial name="Aim" v={g.aim > 0 ? `+${g.aim}` : g.aim} less={() => aim(-0.5)} more={() => aim(0.5)} />{dials}<Text size={16} color="muted" grow maxW={420}>Point on the ice or use the arrows; C changes the curl. Space throws, then space again sweeps: it runs straighter and farther.</Text>{button}</Row>
    </Col>
  )
}
