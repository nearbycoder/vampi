export const page = { title: 'Yew walk', icon: 'map', about: 'A hedge maze with a fountain in the middle', style: {
  dark: false, colors: { bg: '#e8dfcb', surface: '#f3ecdc', raised: '#d9cdb2', line: '#a8a07e', text: '#23331f', muted: '#5f6b4c', accent: '#b8432c', onAccent: '#fff8ea' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 30, card: 0 } } }
export const samples = { './walks': [{ size: 'Knot', steps: 34, least: 28, secs: 31 }, { size: 'Parterre', steps: 92, least: 64, secs: 74 }] }

const SIZES = { Knot: 9, Parterre: 15, Labyrinth: 21 }, clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]
// A garden is n by n plots; open[i] has a bit for each side one can walk through.
function plant(n, seed) {
  let s = seed % 2147483646 + 1
  const r = k => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * k), open = Array(n * n).fill(0), seen = new Set([0]), stack = [0]
  const cut = (i, d) => { const j = i + DIRS[d][0] + DIRS[d][1] * n; open[i] |= 1 << d; open[j] |= 1 << (d + 2) % 4; return j }
  const inside = (i, d) => { const x = i % n + DIRS[d][0], y = Math.floor(i / n) + DIRS[d][1]; return x >= 0 && y >= 0 && x < n && y < n }
  while (stack.length) {
    const i = stack.at(-1), ways = [0, 1, 2, 3].filter(d => inside(i, d) && !seen.has(i + DIRS[d][0] + DIRS[d][1] * n))
    if (!ways.length) { stack.pop(); continue }
    const j = cut(i, ways[r(ways.length)]); seen.add(j); stack.push(j)
  }
  // A few gaps more, so that there is a choice of ways round.
  for (let k = 0; k < n / 4; k++) { const i = r(n * n), d = r(4); if (inside(i, d)) cut(i, d) }
  return open
}
function route(open, n, from, to) {
  const came = new Map([[from, -1]]), q = [from]
  for (let i = 0; i < q.length && !came.has(to); i++) for (let d = 0; d < 4; d++) { const j = q[i] + DIRS[d][0] + DIRS[d][1] * n; if (open[q[i]] >> d & 1 && !came.has(j)) { came.set(j, q[i]); q.push(j) } }
  const l = []; for (let i = to; i !== -1; i = came.get(i)) l.unshift(i)
  return l
}
const gate = n => n * (n - 1) + (n - 1) / 2, heart = n => (n * n - 1) / 2
const fresh = (size, seed) => ({ size, seed, trail: [gate(SIZES[size])], steps: 0, secs: 0 })

export default function YewWalk() {
  const [g, setG] = useSaved('garden', fresh('Parterre', 4))
  const [show, setShow] = useState(false)
  const walks = useRecords('./walks')
  const n = SIZES[g.size], open = useMemo(() => plant(n, g.seed), [n, g.seed]), at = g.trail.at(-1), done = at === heart(n), least = useMemo(() => route(open, n, gate(n), heart(n)).length - 1, [open])
  useInterval(() => setG(v => ({ ...v, secs: v.secs + 1 })), g.steps && !done ? 1000 : null)
  const walk = cells => { // steps through plots that join; walking back rolls the thread up again
    if (done || !cells.length) return
    const trail = [...g.trail]; let steps = g.steps
    for (const c of cells) { if (trail.at(-1) === heart(n)) break; steps++; if (trail.at(-2) === c) trail.pop(); else trail.push(c) }
    if (trail.at(-1) === heart(n)) walks.add({ size: g.size, steps, least, secs: Math.max(1, g.secs) })
    setG({ ...g, trail, steps }); setShow(false)
  }
  const go = d => { if (open[at] >> d & 1) walk([at + DIRS[d][0] + DIRS[d][1] * n]) }
  useKey('up', () => go(0)); useKey('right', () => go(1)); useKey('down', () => go(2)); useKey('left', () => go(3))
  const start = size => { // a garden worth walking: the shortest way is not too short
    const m = SIZES[size]; let seed = 0
    do seed = Math.floor(Math.random() * 2e9); while (route(plant(m, seed), m, gate(m), heart(m)).length < m * 3)
    setG(fresh(size, seed)); setShow(false)
  }
  const small = screen.narrow, size = small ? screen.width - 16 : Math.min(screen.height - 40, screen.width - 400), pad = size * 0.045, c = (size - pad * 2) / n, thick = Math.max(6, c * 0.36)
  const mid = i => [pad + (i % n + 0.5) * c, pad + (Math.floor(i / n) + 0.5) * c]
  const cell = e => Math.max(0, Math.min(n - 1, Math.floor((e.y - pad) / c))) * n + Math.max(0, Math.min(n - 1, Math.floor((e.x - pad) / c)))
  // A press walks there if the way is short enough to be seen from here.
  const press = e => { const l = route(open, n, at, cell(e)); if (l.length < 12) walk(l.slice(1)) }
  const drag = e => { const l = route(open, n, at, cell(e)); if (l.length < 5) walk(l.slice(1)) }
  const hedges = useMemo(() => {
    const l = []
    for (let y = 0; y <= n; y++) for (let x = 0; x < n; x++) if (y === n ? x !== (n - 1) / 2 : !(open[y * n + x] & 1)) { const last = l.at(-1); if (last && last[1] === y && last[3] === y && last[2] === x) last[2] = x + 1; else l.push([x, y, x + 1, y]) }
    for (let x = 0; x <= n; x++) for (let y = 0; y < n; y++) if (x === n || !(open[y * n + x] & 8)) { const last = l.at(-1); if (last && last[0] === x && last[2] === x && last[3] === y) last[3] = y + 1; else l.push([x, y, x, y + 1]) }
    return l.map(q => q.map(v => pad + v * c))
  }, [open, size])
  const path = l => l.map((i, k) => (k ? 'L' : 'M') + mid(i).join(' ')).join(''), [hx, hy] = mid(heart(n)), [px, py] = mid(at), hint = show ? route(open, n, at, heart(n)).slice(0, 9) : []
  const plan = (
    <Draw w={size} h={size} label="Garden" cursor="crosshair" onPress={press} onDrag={drag}>
      <Rect x={0} y={0} w={size} h={size} fill="#dccfae" /><Rect x={pad} y={pad} w={size - 2 * pad} h={size - 2 * pad} fill="#efe6d0" />
      <Rect x={pad + (n - 1) / 2 * c} y={size - pad} w={c} h={pad} fill="#efe6d0" />
      <Path d={hedges.map(([a, b, x, y]) => `M${a + 3} ${b + 5}L${x + 3} ${y + 5}`).join('')} stroke="#8d8a63" strokeW={thick} cap="square" opacity={0.55} />
      <Path d={hedges.map(([a, b, x, y]) => `M${a} ${b}L${x} ${y}`).join('')} stroke="#29492c" strokeW={thick} cap="square" />
      <Path d={hedges.map(([a, b, x, y]) => `M${a - 1} ${b - 1}L${x - 1} ${y - 1}`).join('')} stroke="#4d7b45" strokeW={thick * 0.55} cap="square" />
      <Path d={hedges.map(([a, b, x, y]) => `M${a - 1} ${b - 1.5}L${x - 1} ${y - 1.5}`).join('')} stroke="#7ba163" strokeW={thick * 0.24} dash={[thick * 0.1, thick * 0.5]} />
      {[[0, 0], [n, 0], [0, n], [n, n]].map(([x, y]) => <Fragment key={x + '-' + y}><Circle cx={pad + x * c + 3} cy={pad + y * c + 5} r={pad * 0.72} fill="#8d8a63" opacity={0.5} /><Circle cx={pad + x * c} cy={pad + y * c} r={pad * 0.7} fill="#35592f" /><Circle cx={pad + x * c - 2} cy={pad + y * c - 3} r={pad * 0.38} fill="#6a9455" /></Fragment>)}
      {[0.3, 0.2, 0.08].map((k, i) => <Circle key={k} cx={hx} cy={hy} r={c * k * 1.15} fill={['#fffdf4', '#7fb3bf', '#fffdf4'][i]} stroke={i ? undefined : '#8c8463'} strokeW={1} />)}
      {hint.length > 1 && <Path d={path(hint)} stroke="#3f7f8f" strokeW={c * 0.12} dash={[c * 0.05, c * 0.25]} cap="round" />}
      {g.trail.length > 1 && <Path d={path(g.trail)} stroke="accent" strokeW={Math.max(2, c * 0.09)} />}
      {!done && <><Circle cx={px} cy={py} r={c * 0.27} fill="#fffdf4" /><Circle cx={px} cy={py} r={c * 0.19} fill="accent" /></>}
    </Draw>
  )
  const best = walks.filter(q => q.size === g.size).toSorted((a, b) => a.steps - a.least - (b.steps - b.least) || a.secs - b.secs)[0]
  const words = (
    <Col w={small ? 'fill' : 290} gap={small ? 10 : 22} pad={small ? [16, 0] : 0}>
      <Row w="fill" align="end"><Text grow font="didone" size={small ? 34 : 64} leading={0.98}>{done ? 'The fountain' : 'Yew walk'}</Text>{small && <Text size={20}>{clock(g.secs)}</Text>}</Row>
      <Text size={small ? 16 : 18} leading={1.45} color="muted">{done ? `${g.steps} paces in ${clock(g.secs)}. The shortest way is ${least}.` : small ? 'Draw a way from the gate to the fountain.' : 'Come in at the south gate and find the fountain. Draw along the gravel, or use the arrow keys. Turn back and the thread rolls up behind you.'}</Text>
      {!small && <Row w="fill" gap={30}><Col gap={0}><Text font="didone" size={44} leading={1.1}>{g.steps}</Text><Text size={16} color="muted">paces</Text></Col><Col gap={0}><Text font="didone" size={44} leading={1.1}>{clock(g.secs)}</Text><Text size={16} color="muted">in the garden</Text></Col></Row>}
      <Row gap={8}>{done ? <Button kind="primary" size="lg" onPress={() => start(g.size)}>Another garden</Button> : <Button kind="outline" size="lg" onPress={() => setShow(true)}>Point the way</Button>}<Button kind="quiet" size="lg" onPress={() => { setG(fresh(g.size, g.seed)); setShow(false) }}>Back to the gate</Button></Row>
      <Col w="fill" gap={0} border="line" borders="t">{Object.keys(SIZES).map(k => <Row key={k} w="fill" h={small ? 42 : 48} border="line" borders="b" onPress={() => start(k)} label={`New ${k}`}><Text grow size={18} italic={k !== g.size} color={k === g.size ? 'accent' : 'text'}>{k}</Text><Text size={15} color="muted">{SIZES[k]} plots across</Text></Row>)}</Col>
      <Text size={15} color="muted">{best ? `Best here: ${best.steps} paces where ${best.least} would do, in ${clock(best.secs)}` : 'Nobody has reached the fountain here yet'}</Text>
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height} align="center" gap={12} pad={[0, 8]}>{plan}{words}</Col> : <Row w="fill" minH={screen.height} justify="center" gap={56}>{words}{plan}</Row>
}
