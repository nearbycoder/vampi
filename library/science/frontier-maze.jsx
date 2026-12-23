export const page = { title: 'Frontier', icon: 'navigation', about: 'How four searches cross the same town', style: {
  dark: false, colors: { bg: '#f4f2ee', surface: '#ffffff', raised: '#e6e2da', line: '#d0cabe', text: '#1d1a17', muted: '#67615a', accent: '#6b1fb1', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 14, lg: 17, xl: 22, title: 32, hero: 60 }, radius: { control: 2, card: 0 } } }

const W = 27, H = 21, id = (x, y) => y * W + x
const WAYS = { Breadth: 'Looks at everything near before anything far. Its way is always a shortest one.', Depth: 'Runs on until it is stuck, then backs up. It finds a way, seldom a short one.', Greedy: 'Always steps to what lies nearest the goal, and is easily led into a dead end.', 'A star': 'Adds the way walked to the way still to go. Shortest too, with less looking.' }
// Rooms and corridors by a walk that never crosses itself, with some walls taken out again so there is more than one way.
function town(seed) {
  let s = seed
  const rnd = n => { s = (s * 16807) % 2147483647; return s % n }, wall = new Set(Array.from({ length: W * H }, (_, i) => i)), way = [[1, 1]]
  wall.delete(id(1, 1))
  while (way.length) {
    const [x, y] = way.at(-1), go = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([a, b]) => x + a > 0 && x + a < W && y + b > 0 && y + b < H && wall.has(id(x + a, y + b)))
    if (!go.length) { way.pop(); continue }
    const [a, b] = go[rnd(go.length)]
    wall.delete(id(x + a / 2, y + b / 2)); wall.delete(id(x + a, y + b)); way.push([x + a, y + b])
  }
  for (let i = 0; i < 62; i++) { const x = 1 + rnd(W - 2), y = 1 + rnd(H - 2); wall.delete(id(x, y)) }
  return [...wall]
}
function search(kind, walls, from, to) {
  const shut = new Set(walls), far = c => Math.abs(c % W - to % W) + Math.abs(Math.floor(c / W) - Math.floor(to / W)), came = new Map([[from, null]]), cost = new Map([[from, 0]]), done = new Set(), order = []
  let open = [from]
  while (open.length) {
    let k = 0
    if (kind === 'Depth') k = open.length - 1
    else if (kind !== 'Breadth') { const v = c => far(c) * 1.001 + (kind === 'A star' ? cost.get(c) : 0); for (let i = 1; i < open.length; i++) if (v(open[i]) < v(open[k])) k = i }
    const c = open.splice(k, 1)[0]
    if (done.has(c)) continue
    done.add(c); order.push(c)
    if (c === to) break
    for (const m of [c - W, c - 1, c + W, c + 1]) if (!shut.has(m) && !done.has(m) && (!cost.has(m) || kind === 'Depth' || cost.get(c) + 1 < cost.get(m))) { cost.set(m, cost.get(c) + 1); came.set(m, c); open.push(m) }
  }
  const path = []
  if (done.has(to)) for (let c = to; c !== null; c = came.get(c)) path.unshift(c)
  return { order, path }
}
const HEAT = ['#ffe27a', '#ffc861', '#ffaa55', '#fb8a53', '#ee6a5b', '#d84e6c', '#b63b82', '#8a2f93']

export default function FrontierMaze() {
  const n = screen.narrow
  const [walls, setWalls] = useSaved('walls', null)
  const [ends, setEnds] = useSaved('ends', { from: id(1, 19), to: id(25, 1) })
  const [kind, setKind] = useSaved('kind', 'A star')
  const [at, setAt] = useState(null)
  const grip = useRef(null)
  const town0 = useMemo(() => town(41), []), shut = walls ?? town0, all = useMemo(() => Object.fromEntries(Object.keys(WAYS).map(k => [k, search(k, shut, ends.from, ends.to)])), [shut, ends])
  const { order, path } = all[kind], now = at === null ? order.length : Math.min(at, order.length), best = all.Breadth.path.length
  useInterval(() => setAt(now >= order.length ? null : now + 3), at !== null ? 33 : null)
  const cell = e => { const x = Math.floor(e.x / e.w * W), y = Math.floor(e.y / e.h * H); return x > 0 && y > 0 && x < W - 1 && y < H - 1 ? id(x, y) : null }
  const paint = e => {
    const c = cell(e)
    if (c === null) return
    if (e.phase === 'start' || !e.phase) grip.current = c === ends.from ? 'from' : c === ends.to ? 'to' : shut.includes(c) ? 'open' : 'shut'
    setAt(null)
    if (grip.current === 'from' || grip.current === 'to') { if (!shut.includes(c) && c !== ends.from && c !== ends.to) setEnds({ ...ends, [grip.current]: c }) }
    else if (c !== ends.from && c !== ends.to && shut.includes(c) !== (grip.current === 'shut')) setWalls(grip.current === 'shut' ? [...shut, c] : shut.filter(v => v !== c))
  }
  const map = ({ w, h }) => {
    const u = w / W, v = h / H, squares = (l, q = 0) => l.map(c => `M${(c % W * u + q).toFixed(1)} ${(Math.floor(c / W) * v + q).toFixed(1)}h${(u - 2 * q + 0.3).toFixed(1)}v${(v - 2 * q + 0.3).toFixed(1)}h${(-u + 2 * q - 0.3).toFixed(1)}Z`).join('') || 'M0 0', mid = c => [(c % W + 0.5) * u, (Math.floor(c / W) + 0.5) * v]
    return (
      <>
        <Rect x={0} y={0} w={w} h={h} fill="surface" />
        {HEAT.map((ink, k) => <Path key={ink} d={squares(order.slice(0, now).filter((_, i) => Math.floor(i / order.length * 8) === k), 0)} fill={ink} />)}
        <Path d={squares(shut)} fill="text" />
        {now >= order.length && path.length > 1 && <><Path d={path.map((c, i) => `${i ? 'L' : 'M'}${mid(c).map(q => q.toFixed(1)).join(' ')}`).join('')} stroke="surface" strokeW={u * 0.42} /><Path d={path.map((c, i) => `${i ? 'L' : 'M'}${mid(c).map(q => q.toFixed(1)).join(' ')}`).join('')} stroke="accent" strokeW={u * 0.22} /></>}
        {[ends.from, ends.to].map((c, i) => <Fragment key={i}><Circle cx={mid(c)[0]} cy={mid(c)[1]} r={u * 0.62} fill="accent" stroke="surface" strokeW={2.5} />{i === 1 && <Circle cx={mid(c)[0]} cy={mid(c)[1]} r={u * 0.24} fill="surface" />}</Fragment>)}
      </>
    )
  }
  return (
    <Row w="fill" minH={screen.height} pad={n ? 12 : [36, 36]} gap={n ? 20 : 44} align="start" wrap={n}>
      <Col w={n ? '100%' : undefined} grow={!n}><Draw w="fill" h={n ? 366 * H / W + 20 : screen.height - 72} label="Town: draw or open walls, drag the two ends" cursor="crosshair" onDrag={paint} onPress={paint}>{map}</Draw></Col>
      <Col w={n ? '100%' : 318} gap={n ? 18 : 24}>
        <Text size={n ? 28 : 36} weight={600} leading={1.08} track={-0.5}>{!path.length ? 'There is no way through' : path.length > best ? `${path.length - best} steps longer than it need be` : `${path.length - 1} steps, and none shorter`}</Text>
        <Col w="fill" gap={0} border="text" borders="t" borderW={2}>
          {Object.keys(WAYS).map(k => { const r = all[k], on = k === kind; return (
            <Col key={k} w="fill" gap={6} pad={[0, 11]} border="line" borders="b" onPress={() => { setKind(k); setAt(null) }} label={k}>
              <Row w="fill"><Text grow size="lg" weight={on ? 700 : 400} color={on ? 'accent' : 'text'}>{k}</Text><Text>{r.path.length ? r.path.length - 1 : 'no'} steps</Text><Text w={86} align="end" color="muted">{r.order.length} seen</Text></Row>
              {on && <Text color="muted" leading={1.5}>{WAYS[k]}</Text>}
            </Col>) })}
        </Col>
        <Row gap={6}>{HEAT.map(c => <Col key={c} w={22} h={8} bg={c} />)}<Text size="sm" color="muted">seen first to last</Text></Row>
        <Row gap={8} wrap><Button kind="primary" icon="play" onPress={() => setAt(0)}>Search</Button><Button onPress={() => { setWalls(town(1 + Math.floor(Math.random() * 1e6))); setEnds({ from: id(1, 19), to: id(25, 1) }); setAt(null) }}>New town</Button><Button kind="quiet" onPress={() => { setWalls(Array.from({ length: W * H }, (_, i) => i).filter(c => c % W === 0 || c % W === W - 1 || c < W || c >= W * (H - 1))); setAt(null) }}>Open field</Button></Row>
        <Text size="sm" color="muted">Draw on the map to build or open walls. Drag the round marks to move the two ends.</Text>
      </Col>
    </Row>
  )
}
