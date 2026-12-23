export const page = { title: 'Pipe wall', icon: 'wrench', about: 'Turn the joints until every pipe runs', style: {
  dark: false, colors: { bg: '#dfe9e6', surface: '#f7fbfa', raised: '#cfdcd8', line: '#a9bdb8', text: '#17343a', muted: '#4f6b6e', accent: '#e2622b', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 5, card: 5 } } }
export const samples = { './jobs': [{ size: 'Sink', turns: 31, need: 27 }, { size: 'Bath', turns: 58, need: 49 }] }

const SIZES = { Sink: [5, 6], Bath: [7, 8], Boiler: [9, 10] }
// A piece is four bits: up 1, right 2, down 4, left 8. A turn moves every bit one along.
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], turn = p => (p << 1 & 15) | p >> 3
const spin = (p, k) => { for (let i = 0; i < k; i++) p = turn(p); return p }
function job(size, seed) {
  const [w, h] = SIZES[size], n = w * h, made = Array(n).fill(0), source = Math.floor(h / 2) * w + Math.floor(w / 2)
  let s = seed % 2147483646 + 1
  const r = k => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * k)
  const tree = [source], seen = new Set(tree)
  while (tree.length) { // grows from a recent joint most of the time, which makes long runs with some branches
    const at = r(3) ? tree.length - 1 : r(tree.length), i = tree[at], x = i % w, y = Math.floor(i / w)
    const ways = [0, 1, 2, 3].filter(d => { const a = x + DIR[d][0], b = y + DIR[d][1]; return a >= 0 && b >= 0 && a < w && b < h && !seen.has(b * w + a) && [1, 2, 4, 8].filter(k => made[i] & k).length < 3 })
    if (!ways.length) { tree.splice(at, 1); continue }
    const d = ways[r(ways.length)], j = (y + DIR[d][1]) * w + x + DIR[d][0]
    made[i] |= 1 << d; made[j] |= 1 << (d + 2) % 4; seen.add(j); tree.push(j)
  }
  const twist = made.map(p => p === 15 ? 0 : p === 5 || p === 10 ? r(2) : r(4))
  return { size, source, made, pipes: made.map((p, i) => spin(p, twist[i])), need: twist.reduce((a, k, i) => a + (made[i] === 5 || made[i] === 10 ? k : (4 - k) % 4), 0), turns: 0, done: false }
}
function flow({ size, source, pipes }) {
  const [w, h] = SIZES[size], wet = new Set([source]), todo = [source]
  while (todo.length) {
    const i = todo.pop(), x = i % w, y = Math.floor(i / w)
    DIR.forEach(([a, b], d) => { const u = x + a, v = y + b, j = v * w + u; if (pipes[i] >> d & 1 && u >= 0 && v >= 0 && u < w && v < h && pipes[j] >> (d + 2) % 4 & 1 && !wet.has(j)) { wet.add(j); todo.push(j) } })
  }
  return wet
}
const FIRST = job('Sink', 4242)

export default function PipeWall() {
  const [at, setAt] = useSaved('job', FIRST)
  const jobs = useRecords('./jobs')
  const small = screen.narrow, [w, h] = SIZES[at.size], wet = flow(at), W = screen.width, H = small ? 520 : screen.height
  const c = Math.floor(small ? Math.min((W - 24) / w, 500 / h) : Math.min((H - 60) / h, (W - 380) / w, 96)), ox = small ? Math.round((W - c * w) / 2) : Math.round(W - c * w - 60), oy = Math.round((H - c * h) / 2)
  const start = size => setAt(job(size, Math.floor(Math.random() * 2e9)))
  const press = e => {
    const x = Math.floor((e.x - ox) / c), y = Math.floor((e.y - oy) / c)
    if (at.done || x < 0 || y < 0 || x >= w || y >= h) return
    const next = { ...at, pipes: at.pipes.with(y * w + x, turn(at.pipes[y * w + x])), turns: at.turns + 1 }
    next.done = flow(next).size === w * h
    if (next.done) jobs.add({ size: at.size, turns: next.turns, need: at.need })
    setAt(next)
  }
  const mine = jobs.filter(j => j.size === at.size), best = mine.length ? Math.max(...mine.map(j => Math.round(j.need / j.turns * 100))) : null, full = wet.size / (w * h)
  const wall = (
    <Draw w={W} h={H} label="Wall of pipes" cursor="pointer" onPress={press}>
      <Rect x={0} y={0} w={W} h={H} fill={{ from: '#edf4f2', to: '#d3e0dc', angle: 160 }} />
      {Array.from({ length: Math.ceil(W / c) + 2 }, (_, i) => <Line key={'v' + i} x1={ox % c + (i - 1) * c} x2={ox % c + (i - 1) * c} y1={0} y2={H} stroke="#b9cbc6" strokeW={2} />)}
      {Array.from({ length: Math.ceil(H / c) + 2 }, (_, i) => <Line key={'h' + i} y1={oy % c + (i - 1) * c} y2={oy % c + (i - 1) * c} x1={0} x2={W} stroke="#b9cbc6" strokeW={2} />)}
      <Rect x={ox - 3} y={oy - 3} w={c * w + 6} h={c * h + 6} r={3} fill="#ffffff" opacity={0.45} />
      {at.pipes.map((p, i) => {
        const X = ox + (i % w + 0.5) * c, Y = oy + (Math.floor(i / w) + 0.5) * c, on = wet.has(i), arms = [0, 1, 2, 3].filter(d => p >> d & 1), k = c / 2
        const d = arms.map(a => `M${X} ${Y}L${X + DIR[a][0] * k} ${Y + DIR[a][1] * k}`).join(''), end = arms.length === 1
        return (
          <Fragment key={i}>
            <Path d={d} stroke={on ? '#9c3a12' : '#36565b'} strokeW={c * 0.34} cap="butt" /><Circle cx={X} cy={Y} r={end ? c * 0.29 : c * 0.17} fill={on ? '#9c3a12' : '#36565b'} />
            <Path d={d} stroke={on ? '#e2622b' : '#7c9da0'} strokeW={c * 0.24} cap="butt" /><Circle cx={X} cy={Y} r={end ? c * 0.23 : c * 0.12} fill={on ? '#e2622b' : '#7c9da0'} />
            <Path d={d} stroke={on ? '#ffb184' : '#b9d0d0'} strokeW={c * 0.05} cap="butt" />
            {arms.map(a => <Line key={a} x1={X + DIR[a][0] * k * 0.84 - DIR[a][1] * c * 0.2} y1={Y + DIR[a][1] * k * 0.84 - DIR[a][0] * c * 0.2} x2={X + DIR[a][0] * k * 0.84 + DIR[a][1] * c * 0.2} y2={Y + DIR[a][1] * k * 0.84 + DIR[a][0] * c * 0.2} stroke={on ? '#9c3a12' : '#36565b'} strokeW={c * 0.09} cap="butt" />)}
            {end && i !== at.source && <Circle cx={X} cy={Y} r={c * 0.1} fill={on ? '#fff3e6' : '#36565b'} />}
            {i === at.source && <><Circle cx={X} cy={Y} r={c * 0.31} fill="#17343a" />{[0, 60, 120].map(q => <Line key={q} x1={X - Math.cos(q * Math.PI / 180) * c * 0.22} y1={Y - Math.sin(q * Math.PI / 180) * c * 0.22} x2={X + Math.cos(q * Math.PI / 180) * c * 0.22} y2={Y + Math.sin(q * Math.PI / 180) * c * 0.22} stroke="#e2622b" strokeW={c * 0.08} />)}</>}
          </Fragment>
        )
      })}
    </Draw>
  )
  const plate = (
    <Col w={small ? W - 24 : 280} gap={small ? 12 : 18} pad={small ? [16, 14] : [22, 24]} bg="surface" radius={5} shadow={{ y: 3, blur: 10, color: '#17343a33' }}>
      <Text size={small ? 22 : 30} weight={600} leading={1.1} track={-0.5}>{at.done ? 'Every pipe is running' : 'Bring water to every joint'}</Text>
      <Row w="fill" gap={16}>
        <Stack w={92} h={92} align="center" justify="center">
          <Draw x={0} y={0} w={92} h={92}><Arc cx={46} cy={46} r={39} from={135} to={405} stroke="raised" strokeW={8} /><Arc cx={46} cy={46} r={39} from={135} to={135 + 270 * Math.max(0.01, full)} stroke="accent" strokeW={8} motion="smooth" /></Draw>
          <Text size={22} weight={600}>{wet.size}</Text>
        </Stack>
        <Col grow gap={3}><Text size={15}>of {w * h} joints</Text><Text size={15} color="muted">{at.turns} turns made</Text><Text size={15} color="muted">{at.need} would do it</Text></Col>
      </Row>
      <Row w="fill" gap={6}>{Object.keys(SIZES).map(s => <Col key={s} grow h={42} align="center" justify="center" radius={5} bg={s === at.size ? 'text' : 'raised'} onPress={() => start(s)} label={`New ${s}`}><Text size={14} weight={500} color={s === at.size ? 'surface' : 'text'}>{s}</Text></Col>)}</Row>
      {at.done && <Button wide size="lg" kind="primary" onPress={() => start(at.size)}>Next wall</Button>}
      <Text size={13} color="muted" leading={1.4}>{best === null ? 'No finished wall of this size yet.' : `Best at this size: ${best}% of turns needed, over ${mine.length} ${mine.length === 1 ? 'wall' : 'walls'}.`}</Text>
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height} align="center" gap={14} pad={[0, 0, 20, 0]}>{wall}{plate}</Col>
    : <Stack w="fill" h={screen.height}>{wall}<Col x={60} y={Math.max(40, Math.round((H - 380) / 2))} w={280}>{plate}</Col></Stack>
}
