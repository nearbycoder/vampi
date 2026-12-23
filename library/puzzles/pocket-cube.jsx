export const page = { title: 'Pocket cube', icon: 'box', about: 'A two by two cube, set by as many turns as you like', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eeeeee', line: '#111111', text: '#111111', muted: '#5c5c5c', accent: '#d9231c', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'black' }, radius: { control: 0, card: 0 }, line: 3 } }
export const samples = { './solved': [{ set: 2, turns: 2 }, { set: 3, turns: 3 }, { set: 4, turns: 8 }] }

// x to the right, y up, z towards you. A sticker is a corner and the way it faces.
const SIDES = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]], INK = ['#d9231c', '#ffffff', '#1f4fa8', '#f5c400', '#bdbdbd', '#1c1c1c']
const SPOTS = SIDES.flatMap((n, f) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const c = n.map(v => v); let k = 0; for (let i = 0; i < 3; i++) if (!n[i]) c[i] = [a, b][k++]; return { c, n, f } }))
const SPIN = { R: ([x, y, z]) => [x, z, -y], U: ([x, y, z]) => [-z, y, x], F: ([x, y, z]) => [y, -x, z] }, AXIS = { R: 0, U: 1, F: 2 }
const find = (c, n) => SPOTS.findIndex(s => s.c.join() === c.map(v => v + 0 || 0).join() && s.n.join() === n.map(v => v + 0 || 0).join())
// For every turn, where the colour of each place comes from. Lower case turns the whole cube.
const FROM = {}
for (const k of ['R', 'U', 'F']) for (const whole of [false, true]) {
  const to = SPOTS.map((s, i) => whole || s.c[AXIS[k]] > 0 ? find(SPIN[k](s.c), SPIN[k](s.n)) : i), name = whole ? k.toLowerCase() : k
  FROM[name] = to.map((_, i) => to.indexOf(i)); FROM[name + "'"] = to
}
const turn = (cube, m) => FROM[m].map(i => cube[i]), solved = cube => [0, 1, 2, 3, 4, 5].every(f => cube.slice(f * 4, f * 4 + 4).every(v => v === cube[f * 4]))
const undoOf = m => m.length > 1 ? m[0] : m + "'", CLEAN = SPOTS.map(s => s.f)
function mix(n, rnd = Math.random) {
  for (;;) { let cube = CLEAN, last = ''; for (let i = 0; i < n; i++) { const l = ['R', 'U', 'F'].filter(k => k !== last), k = l[Math.floor(rnd() * l.length)]; m = rnd() < 0.5 ? k : k + "'"; last = k; cube = turn(cube, m); if (n > 2 && rnd() < 0.3) cube = turn(cube, m) } if (!solved(cube)) return { set: n, cube, first: cube, moves: [] } }
}
let seed = 9; const FIRST = mix(3, () => (seed = seed * 16807 % 2147483647) / 2147483647)
const SETS = [1, 2, 3, 4, 5, 6, 8, 12]

export default function PocketCube() {
  const [g, setG] = useSaved('cube', FIRST)
  const [go, setGo] = useState(null)
  const [peek, setPeek] = useState([0, 0])
  const wins = useRecords('./solved')
  const { cube, moves } = g, done = solved(cube), count = moves.filter(m => m[0] < 'a').length, best = n => { const l = wins.filter(w => w.set === n).map(w => w.turns); return l.length ? Math.min(...l) : null }
  const make = m => {
    if (go || (done && moves.length && m[0] < 'a')) return
    const next = turn(cube, m), real = m[0] < 'a'
    if (real && solved(next)) wins.add({ set: g.set, turns: count + 1 })
    setG({ ...g, cube: next, moves: [...moves, m] }); setGo({ m, t: 1 })
  }
  // After a turn the layer swings in from where it was.
  useInterval(() => setGo(v => v && v.t > 0.2 ? { ...v, t: v.t - 0.2 } : null), go ? 24 : null)
  const undo = () => { const m = moves.at(-1); if (m && !go && !done) { setG({ ...g, cube: turn(cube, undoOf(m)), moves: moves.slice(0, -1) }); setGo({ m: undoOf(m), t: 1 }) } }
  for (const k of ['r', 'u', 'f']) { useKey(k, () => make(k.toUpperCase())); useKey('shift+' + k, () => make(k.toUpperCase() + "'")) }
  useKey('left', () => make('u')); useKey('right', () => make("u'")); useKey('up', () => make('r')); useKey('down', () => make("r'")); useKey('z', undo)
  const small = screen.narrow, W = small ? screen.width : screen.width - 440, H = small ? 370 : screen.height, z = Math.min(W, H) * (small ? 0.235 : 0.245)
  const yaw = -Math.PI / 4 + peek[0], tilt = 0.6155 + peek[1]
  const view = ([x, y, d]) => { const a = x * Math.cos(yaw) + d * Math.sin(yaw), c = -x * Math.sin(yaw) + d * Math.cos(yaw), v = y * Math.cos(tilt) - c * Math.sin(tilt), w = y * Math.sin(tilt) + c * Math.cos(tilt), p = 7 / (7 - w); return [W / 2 + a * z * p, H / 2 + (small ? 0 : 6) - v * z * p, w] }
  const swing = (p, c) => { // a corner of a sticker, turned back by what is left of the move
    if (!go) return p
    const k = go.m[0].toUpperCase(), ax = AXIS[k]; if (go.m[0] < 'a' && c[ax] < 0) return p
    const a = (go.m.length > 1 ? -1 : 1) * go.t * Math.PI / 2, [i, j] = [[1, 2], [2, 0], [0, 1]][ax], o = [...p]; o[i] = p[i] * Math.cos(a) - p[j] * Math.sin(a); o[j] = p[i] * Math.sin(a) + p[j] * Math.cos(a); return o
  }
  const faces = []
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const d of [-1, 1]) for (const n of SIDES) {
    const c = [x, y, d], ax = n.findIndex(v => v), at = c[ax] === n[ax] ? find(c, n) : -1, [i, j] = [0, 1, 2].filter(k => k !== ax)
    const corner = (a, b, r) => { const p = c.map(v => v / 2); p[ax] += n[ax] / 2; p[i] += a * r; p[j] += b * r; return view(swing(p, c)) }, ring = r => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => corner(a, b, r / 2))
    const q = ring(1), area = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]), hand = n[ax] * (ax === 1 ? -1 : 1)
    if (area * hand > -1) continue
    const mid = view(swing(c.map(v => v / 2), c))[2]
    faces.push({ key: c.join() + n.join(), q, tile: at < 0 ? null : ring(0.9), ink: INK[cube[at]], deep: mid * 10 + q.reduce((s, p) => s + p[2], 0) / 4 })
  }
  faces.sort((a, b) => a.deep - b.deep)
  const inside = (e, l) => { let odd = false; l.forEach(([x, y], k) => { const [q, r] = l[(k + 1) % 4]; if ((y > e.y) !== (r > e.y) && e.x < (q - x) * (e.y - y) / (r - y) + x) odd = !odd }); return odd }
  const press = e => { const sides = { R: [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], U: [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], F: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] }; for (const [k, l] of Object.entries(sides)) if (inside(e, l.map(view))) { make(k); return } }
  const art = (
    <Draw w={W} h={H} label="Cube" cursor="grab" onPress={press} onDrag={e => setPeek(e.phase === 'end' ? [0, 0] : [-e.dx / 110, Math.max(-1.9, Math.min(0.9, e.dy / 110))])}>
      {faces.map(f => <Fragment key={f.key}><Poly points={f.q.map(p => p.slice(0, 2))} closed fill="#111111" stroke="#111111" strokeW={2} />{f.tile && <Poly points={f.tile.map(p => p.slice(0, 2))} closed fill={f.ink} />}</Fragment>)}
      {!peek[0] && !peek[1] && [['U', [0, 1, 0]], ['F', [0, 0, 1]], ['R', [1, 0, 0]]].map(([k, p]) => { const [x, y] = view(p); return <Fragment key={k}><Circle cx={x} cy={y} r={small ? 14 : 22} fill="#111111" /><Label x={x} y={y + 1} anchor="center" base="middle" size={small ? 15 : 22} weight={700} color="#ffffff">{k}</Label></Fragment> })}
    </Draw>
  )
  const start = n => { setG(mix(n)); setGo(null) }
  const key = (m, name) => <Col key={m} grow h={small ? 50 : 58} align="center" justify="center" border="line" borderW={3} hover={{ bg: 'raised' }} onPress={() => make(m)} label={name}><Text size={small ? 18 : 21} weight={700}>{m}</Text></Col>
  const pad = <Col w="fill" gap={6}><Row w="fill" gap={6}>{key('R', 'Right')}{key('U', 'Top')}{key('F', 'Front')}</Row><Row w="fill" gap={6}>{key("R'", 'Right back')}{key("U'", 'Top back')}{key("F'", 'Front back')}</Row></Col>
  const whole = <Row w="fill" gap={6}>{[['u', 'Turn left'], ["u'", 'Turn right'], ['r', 'Tip over']].map(([m, name]) => <Button key={m} grow kind="outline" onPress={() => make(m)}>{name}</Button>)}</Row>
  const sets = <Row w="fill" gap={0} border="line" borderW={3}>{SETS.map((n, i) => <Col key={n} grow h={small ? 46 : 52} gap={0} align="center" justify="center" bg={n === g.set ? '#111111' : best(n) ? '#f5c400' : undefined} color={n === g.set ? '#ffffff' : 'text'} border="line" borders={i ? 'l' : ''} borderW={i ? 3 : 0} onPress={() => start(n)} label={`Set by ${n}`}><Text size={18} weight={700}>{n}</Text></Col>)}</Row>
  const say = done ? (moves.length ? `Solved in ${count}` : 'Solved') : count ? `${count} ${count === 1 ? 'turn' : 'turns'}` : `Set by ${g.set}`, b = best(g.set)
  const words = (
    <Col w={small ? 'fill' : 440} h={small ? undefined : H} pad={small ? [16, 0] : [40, 40]} gap={small ? 12 : 18} border="line" borders={small ? '' : 'l'} borderW={small ? 0 : 3}>
      {!small && <Text font="black" size={58} leading={0.95}>{say}</Text>}
      {!small && <Text size={16} leading={1.5} color="muted">Press a face to turn it clockwise. Drag the cube to look at its far side. Every side must be of one colour.</Text>}
      {!small && <Space />}
      {pad}{whole}
      <Row w="fill" gap={6}>{done ? <Button grow kind="primary" size="lg" onPress={() => start(g.set)}>Set it again</Button> : <><Button grow size="lg" off={!moves.length} onPress={undo}>Undo</Button><Button grow size="lg" onPress={() => setG({ ...g, cube: g.first, moves: [] })}>As it was set</Button></>}</Row>
      <Text size={15} color="muted">{b ? `Set by ${g.set} turns: your best is ${b}` : `Set by ${g.set} turns: not solved yet`}</Text>{sets}
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height} gap={0}><Row w="fill" pad={[14, 16, 0, 16]} align="end"><Text grow font="black" size={34} leading={1}>{say}</Text></Row>{art}{words}</Col> : <Row w="fill" h={H} gap={0} align="stretch">{art}{words}</Row>
}
