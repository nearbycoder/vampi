export const page = { title: 'Night Plan', icon: 'map', about: 'Empty a museum without being seen', style: {
  dark: false, colors: { bg: '#f6f4ee', surface: '#ffffff', raised: '#eae6db', line: '#c9c4b6', text: '#1b1b1d', muted: '#6a675f', accent: '#b4232a', onAccent: '#ffffff', light: '#ffd84d' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 0, card: 0 } } }

// Plans: # wall, * a work to take, E the door, a b c guards, each on the way between its own letters.
const PLANS = [
  { name: 'Municipal Gallery', map: ['###################', '#*....#.....#....*#', '#.###.#.###.#.###.#', '#.#*....#*#....*#.#', '#.#.###.#.#.###.#.#', '#a......#.#......b#', '#.#.###.....###.#.#', '#.#*#.*.###.*.#*#.#', '#.###.#.....#.###.#', '#.....#.#E#.#.....#', '#*###...###...###*#', '#a................b', '###################'], },
  { name: 'House of Prints', map: ['###################', '#....*#.....#*....#', '#.##..#.#.#.#..##.#', '#.#*....#*#....*#.#', '#.#.###.###.###.#.#', '#a......a.b......b#', '#.#.#.#####.#.#.#.#', '#.#*#...*...#.#*#.#', '#.###.#.#.#.#.###.#', '#...c.#.#E#.#...c.#', '#*###.#.###.#.###*#', '#.....*..c..*.....#', '###################'], },
  { name: 'The Old Mint', map: ['###################', '#*...#...*...#...*#', '#.##.#.#####.#.##.#', '#.#..a.......a..#.#', '#.#.##.##.##.##.#.#', '#...#*..#*#..*#...#', '#.#.#.#.....#.#.#.#', '#b#...#.###.#...#b#', '#.#.#.#..*..#.#.#.#', '#...#*.#.E.#.*#...#', '#.#.##.#####.##.#.#', '#*b.....c.c.....b*#', '###################'], },
]
const W = 19, H = 13, DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }
const solid = (m, x, y) => x < 0 || y < 0 || x >= W || y >= H || m[y][x] === '#' || (y === 11 && x === 18)
function way(m, a, b) {
  const seen = { [a]: null }, q = [a]
  while (q.length) { const p = q.shift(); if (p[0] === b[0] && p[1] === b[1]) { const out = [p]; let k = seen[p]; while (k) { out.unshift(k); k = seen[k] } return out }
    for (const d of Object.values(DIRS)) { const n = [p[0] + d[0], p[1] + d[1]]; if (!(n in seen) && !solid(m, ...n)) { seen[n] = p; q.push(n) } } }
  return [a]
}
function open(level, taken = 0) {
  const m = PLANS[level % 3].map, spots = {}, works = []; let door
  m.forEach((r, y) => [...r].forEach((c, x) => { if (c === '*') works.push([x, y]); if (c === 'E') door = [x, y]; if (/[abc]/.test(c)) (spots[c] ??= []).push([Math.min(x, W - 2), y]) }))
  const guards = Object.values(spots).map(l => ({ p: l[0], q: l[0], f: 0, stops: l, to: 1 % l.length, dir: [1, 0], hunt: 0 }))
  const guardsAll = level > 2 ? [...guards, { ...guards[0], p: guards[0].stops.at(-1), q: guards[0].stops.at(-1), to: 0 }] : guards
  return { level, m, door, works, guards: guardsAll, me: door, mq: door, mf: 1, go: null, want: null, taken, held: 0, state: 'ready', t: 0 }
}
const between = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
// How far light reaches from a guard in one direction, and whether it falls on the thief.
function beam(m, p, dir, far) { let k = 0; while (k < far && !solid(m, p[0] + dir[0] * (k + 1), p[1] + dir[1] * (k + 1))) k++; return k }
function tick(n) {
  n.t += 1
  n.mf = Math.min(1, n.mf + 0.17)
  if (n.mf >= 1) {
    n.me = n.mq
    for (const w of [n.want, n.go]) { if (!w) continue; const to = [n.me[0] + DIRS[w][0], n.me[1] + DIRS[w][1]]; if (!solid(n.m, ...to)) { n.go = w; n.mq = to; n.mf = 0; break } }
    const k = n.works.findIndex(w => w[0] === n.me[0] && w[1] === n.me[1]); if (k >= 0) { n.works = n.works.toSpliced(k, 1); n.held += 1; n.taken += 1 }
    if (!n.works.length && n.me[0] === n.door[0] && n.me[1] === n.door[1]) { n.state = 'out'; return }
  }
  const me = between(n.me, n.mq, n.mf)
  n.guards = n.guards.map(o => {
    const s = { ...o }; s.f += s.hunt ? 0.125 + n.level * 0.004 : 0.075 + n.level * 0.004
    if (s.f >= 1) {
      s.p = s.q; s.f = 0; s.hunt = Math.max(0, s.hunt - 1)
      if (!s.hunt && s.p[0] === s.stops[s.to][0] && s.p[1] === s.stops[s.to][1]) s.to = (s.to + 1) % s.stops.length
      const next = way(n.m, s.p, s.hunt ? n.mq : s.stops[s.to])[1]
      if (next) { s.q = next; s.dir = [next[0] - s.p[0], next[1] - s.p[1]] } else if (s.hunt === 0) s.dir = [-s.dir[0], s.dir[1]]
    }
    const p = between(s.p, s.q, s.f), k = beam(n.m, s.p, s.dir, 5), ahead = (me[0] - p[0]) * s.dir[0] + (me[1] - p[1]) * s.dir[1], off = Math.abs((me[0] - p[0]) * s.dir[1]) + Math.abs((me[1] - p[1]) * s.dir[0])
    if (ahead > 0 && ahead < k + 0.4 && off < 0.5) s.hunt = 9
    if (Math.hypot(me[0] - p[0], me[1] - p[1]) < 0.6) n.state = 'caught'
    return s
  })
}

export default function NightPlan() {
  const [g, setG] = useState(() => open(0))
  const [best, setBest] = useSaved('most', 0)
  const small = screen.narrow, from = useRef(null)
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const go = () => setG(o => (o.state === 'caught' ? { ...open(0), state: 'play' } : o.state === 'out' ? { ...open(o.level + 1, o.taken), state: 'play' } : { ...o, state: 'play' }))
  const steer = d => act(n => { if (n.state === 'ready') n.state = 'play'; n.want = small ? { left: 'down', right: 'up', up: 'left', down: 'right' }[d] : d })
  useInterval(() => act(tick), g.state === 'play' ? 33 : null)
  useEffect(() => { if (g.state === 'caught' && g.taken > best) setBest(g.taken) }, [g.state])
  for (const d of Object.keys(DIRS)) useKey(d, () => steer(d))
  useKey(['space', 'enter'], () => (g.state === 'play' ? act(n => { n.want = null; n.go = null }) : go()))
  const swipe = e => { if (e.phase === 'start' || !from.current) from.current = [e.x, e.y]; const dx = e.x - from.current[0], dy = e.y - from.current[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) > e.w * 0.04) { steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); from.current = [e.x, e.y] } if (e.phase === 'end') from.current = null }
  // On a phone the plan is turned a quarter, so that it fills the height.
  const P = (x, y) => (small ? [y, W - 1 - x] : [x, y]), VW = small ? H : W, VH = small ? W : H, s = Math.min((screen.width - (small ? 20 : 56)) / VW, (screen.height - (small ? 176 : 124)) / VH), at = p => { const [x, y] = P(...p); return [(x + 0.5) * 10, (y + 0.5) * 10] }
  const walls = useMemo(() => { const out = []; g.m.forEach((r, y) => [...r].forEach((c, x) => { if (!solid(g.m, x, y)) return; const [a, b] = at([x, y]); for (const [dx, dy] of [[1, 0], [0, 1]]) if (x + dx < W && y + dy < H && solid(g.m, x + dx, y + dy)) { const [c2, d2] = at([x + dx, y + dy]); out.push(`M${a} ${b}L${c2} ${d2}`) } })); return out.join('') }, [g.level, small])
  const [mx, my] = at(between(g.me, g.mq, g.mf)), [dx, dy] = at(g.door), spotted = g.guards.some(q => q.hunt)
  const say = { ready: small ? 'Swipe to walk' : 'Arrow keys walk, space stands still', play: g.works.length ? (spotted ? 'They have seen you' : `${g.works.length} works still on the walls`) : 'Back to the door', out: 'Out, with all of it', caught: 'Caught' }[g.state]
  return (
    <Col w="fill" minH={screen.height} pad={small ? [10, 14] : [28, 22]} justify="between" align="center">
      <Row w="fill" align="end" justify="between" gap={12}>
        <Col gap={0} grow><Text size={small ? 21 : 30} weight={600} leading={1.15} lines={1}>{PLANS[g.level % 3].name}</Text><Text size={15} color={spotted && g.state === 'play' ? 'accent' : 'muted'}>{say}</Text></Col>
        <Row gap={small ? 14 : 34} align="end"><Col align="end" w="hug"><Text size={small ? 30 : 40} weight={300} leading={1}>{g.taken}</Text><Text size={13} color="muted">{best ? `best ${best}` : 'taken'}</Text></Col></Row>
      </Row>
      <Stack w={VW * 10 * s / 10} h={VH * s} align="center" justify="center">
        <Draw x={0} y={0} w={VW * s} h={VH * s} view={[VW * 10, VH * 10]} bg="surface" onDrag={swipe} onPress={() => g.state !== 'play' && go()} label="Plan">
          <Path d={Array.from({ length: VW + 1 }, (_, i) => `M${i * 10} 0V${VH * 10}`).join('') + Array.from({ length: VH + 1 }, (_, i) => `M0 ${i * 10}H${VW * 10}`).join('')} stroke="line" strokeW={0.2} opacity={0.6} />
          {g.guards.map((q, i) => { const p = between(q.p, q.q, q.f), k = beam(g.m, q.p, q.dir, 5) + 0.4 - (q.f > 0 ? q.f : 0), a = at(p), e = at([p[0] + q.dir[0] * k, p[1] + q.dir[1] * k]), n = [(e[1] - a[1]) / Math.max(1, k * 10) * 4.6, -(e[0] - a[0]) / Math.max(1, k * 10) * 4.6]; return k > 0.3 && <Poly key={'l' + i} closed points={[a, [e[0] + n[0], e[1] + n[1]], [e[0] - n[0], e[1] - n[1]]]} fill="light" opacity={q.hunt ? 0.95 : 0.65} /> })}
          <Path d={walls} stroke="text" strokeW={3.2} cap="butt" /><Path d={walls} stroke="text" strokeW={3.2} />
          <Rect x={dx - 4} y={dy - 4} w={8} h={8} fill={g.works.length ? 'raised' : 'accent'} /><Arc cx={dx - 4} cy={dy + 4} r={8} from={-90} to={0} stroke="text" strokeW={0.4} />
          {g.works.map((w, i) => { const [x, y] = at(w); return <Fragment key={i}><Rect x={x - 2.8} y={y - 2.1} w={5.6} h={4.2} fill="accent" /><Rect x={x - 1.7} y={y - 1} w={3.4} h={2} fill="surface" /></Fragment> })}
          {g.guards.map((q, i) => { const [x, y] = at(between(q.p, q.q, q.f)); return <Fragment key={'g' + i}><Circle cx={x} cy={y} r={3} fill="surface" stroke="text" strokeW={1.1} />{q.hunt > 0 && <Path d={`M${x} ${y - 8}v-4.4M${x} ${y - 6}v.01`} stroke="accent" strokeW={1.5} />}</Fragment> })}
          <Circle cx={mx} cy={my} r={2.8} fill="text" />
        </Draw>
        {g.state !== 'play' && <Row w="hug" h={48} pad={[24, 0]} bg="text" gap={10} onPress={go}><Text size={17} weight={500} color="surface">{{ ready: 'Go in', out: 'The next house', caught: 'Try another night' }[g.state]}</Text></Row>}
      </Stack>
      <Row w="fill" justify="between"><Text size={14} color="muted">{small ? 'Stay out of the light' : 'Guards follow what their torch falls on. Take every red frame, then leave by the door.'}</Text><Text size={14} color="muted">{`Night ${g.level + 1}`}</Text></Row>
    </Col>
  )
}
