export const page = { title: 'Short Course', icon: 'flag', about: 'Nine holes with a putter', style: {
  dark: false, colors: { bg: '#2f5cd6', surface: '#234ab5', raised: '#4a74e4', line: '#1d3f9e', text: '#ffffff', muted: '#cddafc', accent: '#ffe14d', onAccent: '#1b2350', felt: '#b9e36b' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 24, card: 14 } } }

// Holes lie in a field of 100 by 60: the felt as one outline, walls inside it, sand and water as circles, slopes as pushes.
const HOLES = [
  { par: 2, felt: [[8, 20], [92, 20], [92, 40], [8, 40]], tee: [16, 30], cup: [84, 30], sand: [[50, 24, 5]] },
  { par: 3, felt: [[8, 8], [40, 8], [40, 34], [92, 34], [92, 54], [8, 54]], tee: [18, 16], cup: [84, 44], walls: [[24, 24, 24, 40]] },
  { par: 3, felt: [[8, 10], [92, 10], [92, 50], [8, 50]], tee: [16, 30], cup: [84, 30], walls: [[50, 10, 50, 24], [50, 36, 50, 50]], water: [[34, 20, 6], [66, 42, 6]] },
  { par: 2, felt: [[8, 38], [50, 6], [92, 38], [80, 54], [50, 30], [20, 54]], tee: [20, 44], cup: [80, 44] },
  { par: 3, felt: [[8, 6], [92, 6], [92, 54], [8, 54]], tee: [16, 46], cup: [84, 14], walls: [[30, 54, 30, 22], [54, 6, 54, 38], [74, 54, 74, 24]] },
  { par: 3, felt: [[8, 14], [92, 14], [92, 46], [8, 46]], tee: [16, 30], cup: [82, 30], slope: [[36, 14, 28, 32, 0, 0.013]], sand: [[70, 39, 4.6]] },
  { par: 4, felt: [[8, 6], [92, 6], [92, 54], [60, 54], [60, 24], [40, 24], [40, 54], [8, 54]], tee: [24, 46], cup: [76, 46], water: [[50, 14, 4.5]] },
  { par: 3, felt: [[8, 24], [30, 6], [70, 6], [92, 24], [92, 54], [8, 54]], tee: [16, 46], cup: [50, 16], walls: [[32, 34, 68, 34]], slope: [[32, 18, 36, 16, 0, 0.011]], sand: [[78, 30, 6], [22, 30, 6]] },
  { par: 4, felt: [[8, 6], [92, 6], [92, 54], [8, 54]], tee: [50, 48], cup: [50, 28], walls: [[34, 18, 66, 18], [34, 18, 34, 40], [66, 18, 66, 40], [34, 40, 44, 40], [56, 40, 66, 40]], water: [[50, 40, 3.4]] },
]
const turn = p => (screen.narrow ? [p[1], 100 - p[0]] : p), back = p => (screen.narrow ? [100 - p[1], p[0]] : p), R = 1.3
const edges = h => [...h.felt.map((p, i) => [...p, ...h.felt[(i + 1) % h.felt.length]]), ...(h.walls ?? [])]
const fresh = () => ({ hole: 0, ball: { x: 16, y: 30, vx: 0, vy: 0 }, from: [16, 30], hits: 0, card: [], state: 'aim', a: 0, p: 46, said: '' })

function tick(n) {
  const h = HOLES[n.hole], b = { ...n.ball }, [cx, cy] = h.cup
  for (let i = 0; i < 5; i++) {
    b.x += b.vx / 5; b.y += b.vy / 5
    for (const [x1, y1, x2, y2] of edges(h)) {
      const dx = x2 - x1, dy = y2 - y1, k = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy))), nx = b.x - x1 - dx * k, ny = b.y - y1 - dy * k, d = Math.hypot(nx, ny)
      if (d < R && d > 0) { b.x += nx / d * (R - d); b.y += ny / d * (R - d); const v = (b.vx * nx + b.vy * ny) / d; if (v < 0) { b.vx -= 1.78 * v * nx / d; b.vy -= 1.78 * v * ny / d } }
    }
    const d = Math.hypot(b.x - cx, b.y - cy), v = Math.hypot(b.vx, b.vy)
    if (d < 1.9 && v < 1.35) { n.state = 'in'; n.ball = { x: cx, y: cy, vx: 0, vy: 0 }; n.card = [...n.card, n.hits]; n.said = n.hits === 1 ? 'In one' : n.hits < h.par ? 'Under par' : n.hits === h.par ? 'Par' : `${n.hits - h.par} over`; return }
    if (d < 3 && v < 1.6) { b.vx += (cx - b.x) * 0.006; b.vy += (cy - b.y) * 0.006 }
  }
  if (h.water?.some(w => Math.hypot(b.x - w[0], b.y - w[1]) < w[2])) { n.ball = { x: n.from[0], y: n.from[1], vx: 0, vy: 0 }; n.hits += 1; n.state = 'aim'; n.said = 'In the water, one more'; return }
  for (const [x, y, w, k, sx, sy] of h.slope ?? []) if (b.x > x && b.x < x + w && b.y > y && b.y < y + k) { b.vx += sx; b.vy += sy }
  const drag = h.sand?.some(s => Math.hypot(b.x - s[0], b.y - s[1]) < s[2]) ? 0.9 : 0.982
  b.vx *= drag; b.vy *= drag
  if (Math.hypot(b.vx, b.vy) < 0.03) { b.vx = b.vy = 0; n.state = n.hits >= 9 ? 'in' : 'aim'; if (n.hits >= 9) { n.card = [...n.card, 9]; n.said = 'Nine and on' } }
  n.ball = b
}

export default function ShortCourse() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('best', 0)
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const small = screen.narrow, W = small ? 60 : 100, H = small ? 100 : 60, h = HOLES[g.hole], done = g.card.length === 9, total = g.card.reduce((a, b) => a + b, 0), par = HOLES.slice(0, g.card.length).reduce((a, q) => a + q.par, 0)
  const putt = () => act(n => { if (n.state !== 'aim' || n.p < 3) return; const v = n.p / 100 * 3.1; n.from = [n.ball.x, n.ball.y]; n.hits += 1; n.said = ''; n.state = 'roll'; n.ball = { ...n.ball, vx: Math.cos(n.a) * v, vy: Math.sin(n.a) * v } })
  const next = () => setG(o => { if (o.card.length === 9) return fresh(); const i = o.hole + 1, q = HOLES[i]; return { ...o, hole: i, ball: { x: q.tee[0], y: q.tee[1], vx: 0, vy: 0 }, hits: 0, state: 'aim', said: '', a: Math.atan2(q.cup[1] - q.tee[1], q.cup[0] - q.tee[0]) } })
  const go = () => (g.state === 'in' ? next() : putt())
  useInterval(() => act(tick), g.state === 'roll' ? 20 : null)
  useEffect(() => { if (done && (!best || total < best)) setBest(total) }, [done])
  useKey('left', () => act(n => { n.a -= 0.05 })); useKey('right', () => act(n => { n.a += 0.05 })); useKey('up', () => act(n => { n.p = Math.min(100, n.p + 3) })); useKey('down', () => act(n => { n.p = Math.max(3, n.p - 3) })); useKey(['space', 'enter'], go)
  // Pull back from the ball, as with a catapult; the farther, the harder.
  const pull = e => { if (g.state !== 'aim') return; if (e.phase === 'end') { if (Math.hypot(e.dx, e.dy) > e.w * 0.03) putt(); return } if (e.phase === 'move') { const [dx, dy] = small ? [e.dy, -e.dx] : [-e.dx, -e.dy]; act(n => { n.a = Math.atan2(dy, dx); n.p = Math.min(100, Math.hypot(e.dx, e.dy) / e.w * (small ? 160 : 260)) }) } }
  const s = Math.min((screen.width - (small ? 0 : 40)) / W, (screen.height - (small ? 190 : 176)) / H), P = (x, y) => turn([x, y]), felt = h.felt.map(p => P(...p)), [bx, by] = P(g.ball.x, g.ball.y), [cx, cy] = P(...h.cup), [tx, ty] = P(g.ball.x + Math.cos(g.a) * (4 + g.p * 0.3), g.ball.y + Math.sin(g.a) * (4 + g.p * 0.3))
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" pad={small ? [0, 14] : [0, 24]}>
      <Row w="fill" pad={[small ? 18 : 40, 0]} align="end" gap={16}><Text size={small ? 44 : 64} font="black" leading={0.95}>{g.hole + 1}</Text><Col grow gap={0} pad={[0, 0, 0, 4]}><Text size={16} weight={600}>{g.said || (g.hits ? `${g.hits} ${g.hits === 1 ? 'stroke' : 'strokes'}` : `Par ${h.par}`)}</Text><Text size={14} color="muted">{small ? 'Pull back anywhere, let go' : 'Pull back and let go, or arrow keys and space'}</Text></Col>
        <Text size={small ? 24 : 34} font="black" leading={1.1}>{g.card.length ? (total === par ? 'E' : (total > par ? '+' : '') + (total - par)) : 'E'}</Text></Row>
      <Draw w={W * s} h={H * s} view={[W, H]} onDrag={pull} onPress={() => g.state === 'in' && next()} label="Green">
        <Poly closed points={felt.map(p => [p[0] + 1, p[1] + 1.6])} fill="#1a3a96" stroke="#1a3a96" strokeW={3.4} />
        <Poly closed points={felt} fill="felt" stroke="#ffffff" strokeW={2.4} />
        {h.slope?.map(([x, y, w, k, sx, sy], i) => <Path key={i} d={Array.from({ length: 12 }, (_, j) => { const a = x + (j % 4 + 0.5) * w / 4, b = y + (Math.floor(j / 4) + 0.5) * k / 3, d = Math.sign(sy); return `M${P(a - 1.5, b - d).join(' ')}L${P(a, b + d).join(' ')}L${P(a + 1.5, b - d).join(' ')}` }).join('')} stroke="#7fae35" strokeW={0.8} />)}
        {h.sand?.map(([x, y, r], i) => <Circle key={i} cx={P(x, y)[0]} cy={P(x, y)[1]} r={r} fill="#ffeeb5" />)}
        {h.water?.map(([x, y, r], i) => <Fragment key={i}><Circle cx={P(x, y)[0]} cy={P(x, y)[1]} r={r} fill="#2f5cd6" /><Path d={`M${P(x, y)[0] - r * 0.5} ${P(x, y)[1] - r * 0.2}h${r * 0.7}M${P(x, y)[0] - r * 0.1} ${P(x, y)[1] + r * 0.3}h${r * 0.6}`} stroke="#ffffff" strokeW={0.5} opacity={0.7} /></Fragment>)}
        {h.walls?.map(([a, b, c, d], i) => <Line key={i} x1={P(a, b)[0]} y1={P(a, b)[1]} x2={P(c, d)[0]} y2={P(c, d)[1]} stroke="#ffffff" strokeW={1.8} />)}
        <Circle cx={cx} cy={cy} r={2} fill="#17306f" /><Path d={`M${cx} ${cy}V${cy - 10}`} stroke="#17306f" strokeW={0.5} /><Path d={`M${cx} ${cy - 10}l5.4 1.9l-5.4 1.9z`} fill="#ff5a45" />
        {g.state === 'aim' && <><Line x1={bx} y1={by} x2={tx} y2={ty} stroke="#17306f" strokeW={0.6} dash={[1.2, 1.2]} /><Circle cx={tx} cy={ty} r={0.8} fill="#17306f" /></>}
        <Circle cx={bx + 0.4} cy={by + 0.7} r={R} fill="#17306f" opacity={0.3} /><Circle cx={bx} cy={by} r={R} fill="#ffffff" />
      </Draw>
      <Row w="fill" pad={[small ? 14 : 40, 0]} gap={small ? 10 : 20} wrap={small} justify="between">
        <Row gap={small ? 3 : 6} grow={!small}>{HOLES.map((q, i) => <Col key={i} w={small ? 28 : 46} h={small ? 44 : 54} radius={8} bg={i === g.hole ? 'accent' : 'surface'} align="center" justify="center"><Text size={12} color={i === g.hole ? 'onAccent' : 'muted'}>{q.par}</Text><Text size={small ? 15 : 20} weight={700} leading={1.1} color={i === g.hole ? 'onAccent' : 'text'}>{g.card[i] ?? (i === g.hole ? g.hits : '·')}</Text></Col>)}</Row>
        {!small && <Text size={15} color="muted">{best ? `Best round ${best}` : `Par ${HOLES.reduce((a, q) => a + q.par, 0)} for nine`}</Text>}
        <Row h={small ? 44 : 52} pad={[small ? 18 : 26, 0]} radius={26} bg="accent" onPress={go} opacity={g.state === 'roll' ? 0.5 : 1}><Text weight={700} color="onAccent">{done ? (small ? 'Again' : 'New round') : g.state === 'in' ? 'Next' : 'Putt'}</Text></Row>
      </Row>
    </Col>
  )
}
