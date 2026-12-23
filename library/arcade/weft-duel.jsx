export const page = { title: 'Weft', icon: 'scissors', about: 'Two threads, one cloth, do not cross', style: {
  dark: false, colors: { bg: '#e9dfcb', surface: '#f2ead9', raised: '#ddd0b6', line: '#c9b994', text: '#2b2536', muted: '#72674f', accent: '#a5313c', onAccent: '#f9f0dd', indigo: '#2c3c7e' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 2, card: 2 } } }

const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }, NEED = 5
const dims = () => (screen.narrow ? [27, 48] : [64, 34])
function lay(won = [0, 0]) {
  const [W, H] = dims(), a = screen.narrow ? [8, H - 6] : [8, 12], b = screen.narrow ? [W - 9, 5] : [W - 9, H - 13]
  return { W, H, used: Array(W * H).fill(0).with(a[1] * W + a[0], 1).with(b[1] * W + b[0], 1), lines: [[a, a], [b, b]], heads: [a, b], dirs: screen.narrow ? ['up', 'down'] : ['right', 'left'], turns: [], won, state: 'ready', t: 0, dead: null }
}
const clear = (n, p) => p[0] >= 0 && p[1] >= 0 && p[0] < n.W && p[1] < n.H && !n.used[p[1] * n.W + p[0]]
const to = (p, d) => [p[0] + DIRS[d][0], p[1] + DIRS[d][1]]
// How much cloth each thread would reach first, counted outwards from both heads at once.
function reach(n, mine, other) {
  const { W, H } = n, seen = n.used.slice(), q = [mine[1] * W + mine[0], other[1] * W + other[0]], who = [1, 2]; let v = 0
  const go = (k, w) => { if (!seen[k]) { seen[k] = 1; v += w === 1 ? 1 : -1; q.push(k); who.push(w) } }
  for (let i = 0; i < q.length && i < 420; i++) { const k = q[i], x = k % W, w = who[i]; if (x > 0) go(k - 1, w); if (x < W - 1) go(k + 1, w); if (k >= W) go(k - W, w); if (k < W * (H - 1)) go(k + W, w) }
  return v
}
function choose(n) {
  let best = null
  for (const d in DIRS) { const p = to(n.heads[1], d); if (!clear(n, p)) continue; const v = reach(n, p, n.heads[0]) + (d === n.dirs[1] ? 3 : 0) + Math.random() * 16; if (!best || v > best[0]) best = [v, d] }
  return best?.[1] ?? n.dirs[1]
}
function tick(n) {
  n.t += 1
  if (n.turns.length) { n.dirs = [n.turns[0], n.dirs[1]]; n.turns = n.turns.slice(1) }
  if (n.t % 4 === 0 || !clear(n, to(n.heads[1], n.dirs[1]))) n.dirs = [n.dirs[0], choose(n)]
  const next = n.heads.map((h, i) => to(h, n.dirs[i])), meet = next[0][0] === next[1][0] && next[0][1] === next[1][1], bad = next.map(p => meet || !clear(n, p))
  n.lines = n.lines.map((l, i) => { const a = l.at(-2), b = l.at(-1), p = bad[i] ? between(b, next[i]) : next[i]; return a && ((a[0] === b[0] && b[0] === p[0]) || (a[1] === b[1] && b[1] === p[1])) ? [...l.slice(0, -1), p] : [...l, p] })
  if (bad[0] || bad[1]) { n.dead = bad; n.won = bad[0] && bad[1] ? n.won : n.won.map((v, i) => v + (bad[1 - i] ? 1 : 0)); n.state = Math.max(...n.won) >= NEED ? 'over' : 'cut'; return }
  n.heads = next; n.used = n.used.slice(); for (const p of next) n.used[p[1] * n.W + p[0]] = 1
}
const between = (a, b) => [a[0] + (b[0] - a[0]) * 0.4, a[1] + (b[1] - a[1]) * 0.4]

export default function Weft() {
  const [g, setG] = useState(() => lay())
  const [cloths, setCloths] = useSaved('cloths', 0)
  const small = screen.narrow, from = useRef(null)
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const go = () => setG(o => (o.state === 'play' ? { ...o, state: 'ready' } : o.state === 'cut' ? { ...lay(o.won), state: 'play' } : o.state === 'over' ? { ...lay(), state: 'play' } : { ...o, state: 'play' }))
  const steer = d => { if (g.state === 'cut' || g.state === 'over') return go(); act(n => { n.state = 'play'; const last = n.turns.at(-1) ?? n.dirs[0]; if (n.turns.length < 3 && d !== last && DIRS[d][0] !== -DIRS[last][0]) n.turns = [...n.turns, d] }) }
  useInterval(() => act(tick), g.state === 'play' ? 62 : null)
  useEffect(() => { if (g.state === 'over' && g.won[0] > g.won[1]) setCloths(cloths + 1) }, [g.state])
  for (const d in DIRS) useKey(d, () => steer(d))
  useKey(['space', 'enter'], go)
  const swipe = e => { if (e.phase === 'start' || !from.current) from.current = [e.x, e.y]; const dx = e.x - from.current[0], dy = e.y - from.current[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) > e.w * 0.04) { steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); from.current = [e.x, e.y] } if (e.phase === 'end') from.current = null }
  const { W, H } = g, s = Math.min((screen.width - (small ? 34 : 90)) / W, (screen.height - (small ? 190 : 170)) / H), c = 10
  const weave = useMemo(() => [Array.from({ length: W }, (_, x) => `M${x * c + 5} ${x % 2 ? 0 : 10}V${H * c}`).join(''), Array.from({ length: H }, (_, y) => `M${y % 2 ? 10 : 0} ${y * c + 5}H${W * c}`).join('')], [W, H])
  const fringe = Array.from({ length: Math.floor((small ? W : H) / 1.0) }, (_, i) => i), pts = l => l.map(p => [p[0] * c + 5, p[1] * c + 5])
  const say = { ready: small ? 'Swipe to turn' : 'Arrow keys turn your thread', play: 'Weaving', cut: g.dead?.[0] && g.dead?.[1] ? 'Both threads snapped' : g.dead?.[0] ? 'Your thread snapped' : 'Theirs snapped', over: g.won[0] > g.won[1] ? 'The cloth is yours' : 'The cloth is theirs' }[g.state]
  const Tally = ({ i }) => <Row gap={5} label={`${g.won[i]} of ${NEED}`}>{Array.from({ length: NEED }, (_, k) => <Col key={k} w={small ? 9 : 13} h={small ? 24 : 34} bg={k < g.won[i] ? (i ? 'indigo' : 'accent') : 'raised'} />)}</Row>
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" pad={small ? [16, 20] : [44, 28]}>
      <Row w={W * s} justify="between"><Row gap={12}><Tally i={0} />{!small && <Text size={18}>Madder, you</Text>}</Row><Text size={small ? 19 : 28} italic>{say}</Text><Row gap={12}>{!small && <Text size={18}>Indigo</Text>}<Tally i={1} /></Row></Row>
      <Stack w={W * s + (small ? 0 : 36)} h={H * s + (small ? 28 : 0)} align="center" justify="center">
        <Draw x={0} y={0} w={W * s + (small ? 0 : 36)} h={H * s + (small ? 28 : 0)}><Path d={fringe.map(i => (small ? `M${(i + 0.5) * s} 0V${H * s + 28}` : `M0 ${(i + 0.5) * s}H${W * s + 36}`)).join('')} stroke="line" strokeW={2} dash={[1000]} /></Draw>
        <Draw w={W * s} h={H * s} view={[W * c, H * c]} bg="surface" onDrag={swipe} onPress={() => g.state !== 'play' && go()} label="Cloth">
          <Path d={weave[0]} stroke="raised" strokeW={8.4} dash={[10, 10]} cap="butt" opacity={0.55} />
          <Path d={weave[1]} stroke="#ebe1cc" strokeW={8.4} dash={[10, 10]} cap="butt" />
          {g.lines.map((l, i) => <Fragment key={i}><Poly points={pts(l).map(p => [p[0] + 1, p[1] + 2])} stroke="#2b253633" strokeW={8} /><Poly points={pts(l)} stroke={i ? 'indigo' : 'accent'} strokeW={8} /><Poly points={pts(l)} stroke="#ffffff" strokeW={8} dash={[1, 4]} cap="butt" opacity={0.2} /></Fragment>)}
          {g.lines.map((l, i) => { const [x, y] = pts(l).at(-1); return g.dead?.[i] ? <Path key={i} d={`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`} stroke="text" strokeW={3} /> : <Fragment key={i}><Circle cx={x} cy={y} r={6} fill={i ? 'indigo' : 'accent'} /><Circle cx={x} cy={y} r={2.4} fill="surface" /></Fragment> })}
        </Draw>
        {g.state !== 'play' && <Row w="hug" h={46} pad={[24, 0]} bg="text" radius={2} onPress={go}><Text size={17} color="surface">{{ ready: 'Begin', cut: 'Next thread', over: 'New cloth' }[g.state]}</Text></Row>}
      </Stack>
      <Row w={W * s} justify="between"><Text size={15} color="muted">{`First to ${NEED} rounds`}</Text><Text size={15} color="muted">{`${cloths} ${cloths === 1 ? 'cloth' : 'cloths'} won`}</Text></Row>
    </Col>
  )
}
