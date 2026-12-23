export const page = { title: 'Kiln', icon: 'flame', about: 'Take down a wall of bricks', style: {
  dark: false, colors: { bg: '#efe3d2', surface: '#f8f0e4', raised: '#e4d3bd', line: '#cdb698', text: '#3a1d12', muted: '#7d5a45', accent: '#a8401f', onAccent: '#fff3e6' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 2, card: 2 } } }

const H = 100, TONES = ['#b9532c', '#cf7143', '#8f3a1f', '#4d6f73'], BONDS = ['Running bond', 'Flemish bond', 'Stack and arch', 'English bond']
const wide = () => Math.max(56, Math.min(210, screen.width / (screen.height - (screen.narrow ? 134 : 96)) * H))

// Every wall is laid the way a bricklayer would; dark glazed bricks take two hits, some bricks hold something.
function wall(level, W) {
  const out = [], rows = 6 + Math.min(3, level), b = W / Math.round(W / 12), h = 4.4, bond = level % 4
  for (let r = 0; r < rows; r++) {
    let x = 0, i = 0
    const cut = bond === 1 ? (r % 2 ? [0.5, 1] : [1, 0.5]) : bond === 3 ? (r % 2 ? [0.5] : [1]) : [1]
    if (r % 2 && bond !== 2 && bond !== 3) { out.push({ x: 0, w: b / (bond === 1 ? 4 : 2), r }); x = b / (bond === 1 ? 4 : 2) }
    while (x < W - 0.1) {
      const w = Math.min(b * cut[i++ % cut.length], W - x), mid = (x + w / 2) / W - 0.5
      if (bond !== 2 || r < rows - Math.round(7 * Math.sqrt(Math.max(0, 0.09 - mid * mid)) / 0.6)) out.push({ x, w, r })
      x += w
    }
  }
  return out.map((o, i) => { const glazed = (i * 7 + o.r * 3) % 11 === 0
    return { x: o.x + 0.25, w: o.w - 0.5, y: 8 + o.r * h + 0.25, h: h - 0.5, tone: glazed ? 3 : (i * 5 + o.r) % 3, hp: glazed ? 2 : 1, gift: (i * 13 + level) % 9 === 4 ? ['wide', 'slow', 'two'][i % 3] : null } })
}
const ballAt = (x, level) => ({ x, y: 88, vx: 0.45, vy: -1, v: 1.15 + level * 0.12 })
const fresh = (level = 0, score = 0, lives = 3) => { const W = wide(); return { W, level, score, lives, bricks: wall(level, W), x: W / 2, to: W / 2, size: 16, long: 0, slow: 0, balls: [ballAt(W / 2, level)], gifts: [], held: true, over: false } }

function tick(n) {
  const { W } = n
  n.x += (n.to - n.x) * 0.35
  n.size += ((n.long > 0 ? 26 : 16) - n.size) * 0.2
  n.long = Math.max(0, n.long - 1); n.slow = Math.max(0, n.slow - 1)
  if (n.held) { n.balls = [{ ...ballAt(n.x, n.level) }]; return }
  let bricks = n.bricks
  n.balls = n.balls.map(o => {
    const b = { ...o }, steps = 3
    for (let i = 0; i < steps; i++) {
      const len = Math.hypot(b.vx, b.vy), v = b.v * (n.slow ? 0.6 : 1) / steps, px = b.x, py = b.y
      b.x += b.vx / len * v; b.y += b.vy / len * v
      if (b.x < 1.2) { b.x = 1.2; b.vx = Math.abs(b.vx) } else if (b.x > W - 1.2) { b.x = W - 1.2; b.vx = -Math.abs(b.vx) }
      if (b.y < 1.2) { b.y = 1.2; b.vy = Math.abs(b.vy) }
      if (b.vy > 0 && b.y > 89 && b.y < 92 && Math.abs(b.x - n.x) < n.size / 2 + 1) { b.vx = (b.x - n.x) / (n.size / 2) * 1.25; b.vy = -1; b.y = 89 }
      const k = b.y < 8 + 10 * 4.4 ? bricks.findIndex(q => b.x > q.x - 1.2 && b.x < q.x + q.w + 1.2 && b.y > q.y - 1.2 && b.y < q.y + q.h + 1.2) : -1
      if (k >= 0) {
        const q = bricks[k]
        if (px < q.x - 1 || px > q.x + q.w + 1) b.vx = -b.vx; else b.vy = -b.vy
        b.x = px; b.y = py
        if (q.hp > 1) bricks = bricks.with(k, { ...q, hp: 1, tone: 0 })
        else { bricks = bricks.toSpliced(k, 1); n.score += 10 * (n.level + 1); b.v = Math.min(2.4, b.v + 0.006); if (q.gift) n.gifts = [...n.gifts, { x: q.x + q.w / 2, y: q.y, kind: q.gift }] }
      }
    }
    return b
  }).filter(b => b.y < 104)
  n.bricks = bricks
  n.gifts = n.gifts.map(q => ({ ...q, y: q.y + 0.5 })).filter(q => {
    if (q.y > 89 && q.y < 93 && Math.abs(q.x - n.x) < n.size / 2 + 2) {
      if (q.kind === 'wide') n.long = 600; else if (q.kind === 'slow') n.slow = 400; else n.balls = n.balls.flatMap(b => [b, { ...b, vx: -b.vx - 0.2 }]).slice(0, 6)
      n.score += 25; return false
    }
    return q.y < 104
  })
  if (!n.bricks.length) return Object.assign(n, fresh(n.level + 1, n.score + 200, n.lives))
  if (!n.balls.length) { n.lives -= 1; n.held = true; n.gifts = []; if (!n.lives) n.over = true }
}

export default function Kiln() {
  const [g, setG] = useState(() => fresh())
  const [best, setBest] = useSaved('best', 0)
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const go = () => setG(o => (o.over ? fresh() : { ...o, held: false }))
  const nudge = d => act(n => { n.to = Math.max(8, Math.min(n.W - 8, n.to + d)) })
  useInterval(() => act(tick), g.over ? null : 16)
  useEffect(() => { if (g.over && g.score > best) setBest(g.score) }, [g.over])
  useKey('left', () => nudge(-9)); useKey('right', () => nudge(9)); useKey(['space', 'enter'], go)
  const k = screen.width / g.W, high = Math.min(H * k, screen.height - (screen.narrow ? 134 : 96))
  const aim = e => act(n => { n.to = Math.max(8, Math.min(n.W - 8, e.x / e.w * n.W)) })
  const bricks = tone => g.bricks.filter(b => b.tone === tone).map(b => `M${b.x.toFixed(2)} ${b.y.toFixed(2)}h${b.w.toFixed(2)}v${b.h}h${-b.w.toFixed(2)}z`).join('')
  return (
    <Col w="fill" minH={screen.height} justify="between" bg="bg">
      <Draw w={high / H * g.W} h={high} view={[g.W, H]} onDrag={aim} onPress={e => { aim(e); if (g.held) go() }} label="Wall">
        <Rect x={0} y={0} w={g.W} h={8 + (6 + Math.min(3, g.level)) * 4.4} fill="raised" />
        {TONES.map((c, i) => <Path key={i} d={bricks(i)} fill={c} />)}
        <Path d={g.bricks.map(b => `M${b.x + 0.5} ${b.y + 0.6}h${b.w - 1}`).join('')} stroke="#ffffff" strokeW={0.3} opacity={0.22} />
        <Path d={g.bricks.filter(b => b.gift).map(b => `M${b.x + b.w / 2 - 0.8} ${b.y + b.h / 2}h1.6`).join('')} stroke="#ffe2b8" strokeW={1.1} />
        {g.gifts.map((q, i) => <Fragment key={i}><Circle cx={q.x} cy={q.y} r={2.4} fill="surface" stroke="accent" strokeW={0.4} /><Label x={q.x} y={q.y + 0.1} anchor="center" base="middle" size={2.6} weight={700} color="accent">{{ wide: 'W', slow: 'S', two: '2' }[q.kind]}</Label></Fragment>)}
        <Rect x={g.x - g.size / 2} y={90.4} w={g.size} h={2.2} r={0.4} fill="text" />
        <Rect x={g.x - 1.6} y={92.6} w={3.2} h={2.6} fill="muted" />
        {g.balls.map((b, i) => <Circle key={i} cx={b.x} cy={b.y} r={1.25} fill="accent" />)}
        {g.over && <Label x={g.W / 2} y={70} anchor="center" size={7} weight={700} color="text">{g.score > best ? 'A new best' : 'The wall stands'}</Label>}
      </Draw>
      <Row w="fill" pad={screen.narrow ? [16, 14] : [32, 18]} gap={screen.narrow ? 14 : 40} border="text" borders="t" borderW={2}>
        <Text size={screen.narrow ? 40 : 46} weight={700} leading={1} minW={screen.narrow ? 60 : 120} lines={1}>{g.score}</Text>
        <Col gap={2} grow><Text weight={700} size={screen.narrow ? 14 : 16} lines={1}>{BONDS[g.level % 4]}</Text><Text color="muted" size={13}>{`Wall ${g.level + 1}, ${g.bricks.length} left`}</Text></Col>
        {!screen.narrow && <Text color="muted" size={13}>W widens, S slows, 2 doubles the ball. Best {best}</Text>}
        <Row gap={5} label={`${g.lives} balls left`}>{[0, 1, 2].map(i => <Col key={i} w={13} h={13} radius={7} bg={i < g.lives ? 'accent' : 'line'} />)}</Row>
        <Row h={44} pad={[20, 0]} bg="text" radius={2} onPress={go} opacity={g.held || g.over ? 1 : 0.35}><Text color="bg" weight={700}>{g.over ? (screen.narrow ? 'Again' : 'Lay a new wall') : 'Throw'}</Text></Row>
      </Row>
    </Col>
  )
}
