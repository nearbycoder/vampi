export const page = { title: 'Silo', icon: 'gamepad', about: 'Falling blocks on a four-tone screen', style: {
  dark: false, colors: { bg: '#c3d07c', surface: '#b3c36a', raised: '#a5b75e', line: '#6d8a45', text: '#17321d', muted: '#3c5f33', accent: '#17321d', onAccent: '#d5e090' },
  fonts: { body: 'pixel', title: 'pixel' }, radius: { control: 0, card: 0 }, line: 2 } }

const W = 10, H = 18, WORTH = [0, 40, 100, 300, 1200]
// A piece is the side of the square it turns in, and its four cells as pairs of digits.
const KINDS = [[4, '01112131'], [2, '00100111'], [3, '10011121'], [3, '10200111'], [3, '00101121'], [3, '00011121'], [3, '20011121']]
const pieceOf = k => ({ k, n: KINDS[k][0], x: Math.floor((W - KINDS[k][0]) / 2), y: 0, cells: [0, 2, 4, 6].map(i => [+KINDS[k][1][i], +KINDS[k][1][i + 1]]) })
const shuffled = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1])
const hits = (well, p) => p.cells.some(([a, b]) => p.x + a < 0 || p.x + a >= W || p.y + b >= H || well[p.y + b][p.x + a])
const wait = level => Math.max(60, 760 * 0.84 ** level)

function fresh(high = 4) {
  const well = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (y >= H - high && (x * 7 + y * 5) % 9 > 3 && x !== (y * 3) % W ? 1 + (x + y) % 7 : 0)))
  const bag = shuffled([0, 1, 2, 3, 4, 5, 6])
  return { well, bag: bag.slice(1), p: pieceOf(bag[0]), high, score: 0, lines: 0, t: 0, on: false, over: false, flash: null }
}
function next(n) {
  const bag = n.bag.length < 3 ? [...n.bag, ...shuffled([0, 1, 2, 3, 4, 5, 6])] : n.bag
  n.p = pieceOf(bag[0]); n.bag = bag.slice(1); n.t = 0
  if (hits(n.well, n.p)) { n.over = true; n.on = false }
}
function shift(n, dx, dy) {
  const p = { ...n.p, x: n.p.x + dx, y: n.p.y + dy }
  if (hits(n.well, p)) return false
  n.p = p; return true
}
function down(n) {
  if (shift(n, 0, 1)) return true
  n.well = n.well.map(r => [...r])
  n.p.cells.forEach(([a, b]) => { n.well[n.p.y + b][n.p.x + a] = n.p.k + 1 })
  const rows = n.well.map((r, y) => (r.every(Boolean) ? y : -1)).filter(y => y >= 0)
  if (rows.length) n.flash = { rows, t: 9 }; else next(n)
  return false
}
function turn(n) {
  const cells = n.p.cells.map(([a, b]) => [n.p.n - 1 - b, a])
  for (const dx of [0, -1, 1, -2, 2]) { const p = { ...n.p, cells, x: n.p.x + dx }; if (!hits(n.well, p)) { n.p = p; return } }
}
function tick(n) {
  const level = Math.floor(n.lines / 10)
  if (n.flash) {
    n.flash = { ...n.flash, t: n.flash.t - 1 }
    if (n.flash.t > 0) return
    const { rows } = n.flash, left = n.well.filter((_, y) => !rows.includes(y))
    n.well = [...rows.map(() => Array(W).fill(0)), ...left]
    n.score += WORTH[rows.length] * (level + 1); n.lines += rows.length; n.flash = null
    return next(n)
  }
  n.t += 33
  if (n.t >= wait(level)) { n.t = 0; down(n) }
}

// Four tones: each kind of piece has its own fill, and all cells of one tone are one path.
const cell = (x, y, a, b) => `M${x * 10 + a} ${y * 10 + a}h${b}v${b}h${-b}z`
function Cells({ list }) {
  const dark = list.filter(c => c[2] % 3 === 0), mid = list.filter(c => c[2] % 3 === 1), ring = list.filter(c => c[2] % 3 === 2)
  const all = (l, a, b) => l.map(c => cell(c[0], c[1], a, b)).join('')
  return <>
    <Path d={all(list, 0.4, 9.2)} fill="text" />
    <Path d={all(mid, 1.6, 6.8)} fill="line" />
    <Path d={all(ring, 1.6, 6.8)} fill="surface" />
    <Path d={all(ring, 3.6, 2.8)} fill="text" />
    <Path d={all([...mid, ...dark], 2.4, 1.6)} fill="bg" />
  </>
}

export default function Silo() {
  const [g, setG] = useState(() => fresh())
  const [best, setBest] = useSaved('best', 0)
  const from = useRef(null)
  const act = f => setG(o => { if (!o.on || (o.flash && f !== tick)) return o; const n = { ...o }; f(n); return n })
  const start = () => setG(o => ({ ...(o.over ? fresh(o.high) : o), on: !o.on }))
  const drop = n => { let far = 0; while (down(n)) far++; n.score += far * 2 }
  useInterval(() => act(tick), g.on ? 33 : null)
  useEffect(() => { if (g.over && g.score > best) setBest(g.score) }, [g.over])
  useKey('left', () => act(n => shift(n, -1, 0)))
  useKey('right', () => act(n => shift(n, 1, 0)))
  useKey('down', () => act(down))
  useKey(['up', 'x'], () => act(turn))
  useKey('space', () => (g.on ? act(drop) : start()))
  useKey(['enter', 'p'], start)

  const small = screen.narrow, c = Math.floor(small ? Math.min((screen.width - 24) / W, (screen.height - 164) / H) : (screen.height - 4) / H)
  const slide = e => {
    if (e.phase === 'start' || !from.current) from.current = { x: e.x, y: e.y }
    const a = from.current, c = e.w / W, dx = Math.trunc((e.x - a.x) / c), dy = Math.trunc((e.y - a.y) / c)
    if (dx) { act(n => shift(n, Math.sign(dx), 0)); a.x += Math.sign(dx) * c }
    if (dy > 0) { act(down); a.y += c }
    if (e.phase === 'end') from.current = null
  }
  let fall = g.p; while (!hits(g.well, { ...fall, y: fall.y + 1 })) fall = { ...fall, y: fall.y + 1 }
  const own = g.flash ? [] : g.p.cells.map(([a, b]) => [g.p.x + a, g.p.y + b, g.p.k + 1])
  const list = g.well.flatMap((r, y) => r.map((v, x) => [x, y, v]).filter(v => v[2] && !g.flash?.rows.includes(y)))
  const say = g.over ? 'FULL' : g.on ? '' : g.score || g.lines ? 'PAUSED' : 'READY'
  const Next = ({ k, s }) => <Draw w={s * 4} h={s * 2} view={[40, 20]}><Cells list={pieceOf(k).cells.map(([a, b]) => [a, b, k + 1])} /></Draw>
  const Fact = ({ name, value, big }) => <Col gap={small ? 6 : 10}><Text size={11} color="muted">{name}</Text><Text size={big ? 32 : small ? 13 : 18}>{value}</Text></Col>
  const well = (
    <Stack w={c * W + 8} h={c * H + 4} align="center" justify="center" border="text" borders="lr" borderW={4}>
      <Draw w={c * W} h={c * H} view={[W * 10, H * 10]} onDrag={slide} onPress={() => (g.on ? act(turn) : start())} label="Well">
        <Path d={Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => cell(x, y, 4.5, 1)).join('')).join('')} fill="raised" />
        <Path d={fall.cells.map(([a, b]) => cell(fall.x + a, fall.y + b, 1, 8)).join('')} stroke="line" strokeW={1} />
        <Cells list={[...list, ...own]} />
        {g.flash && g.flash.t % 4 > 1 && g.flash.rows.map(y => <Rect key={y} x={0} y={y * 10} w={100} h={10} fill="text" />)}
      </Draw>
      {say && <Col pad={[18, 14]} gap={12} bg="bg" border="text" borderW={4} align="center"><Text size={18}>{say}</Text><Text size={11}>{small ? 'TAP' : 'PRESS SPACE'}</Text></Col>}
    </Stack>
  )
  const high = (
    <Col w="hug" align={small ? 'start' : 'end'} gap={8}>
      <Text size={11} color="muted">STACK</Text>
      <Row gap={4}>{[0, 4, 8].map(v => <Col key={v} pad={[small ? 7 : 10, 9]} bg={g.high === v ? 'text' : 'raised'} onPress={() => setG(fresh(v))} label={`Start with ${v} rows`}><Text size={11} color={g.high === v ? 'onAccent' : 'text'}>{v}</Text></Col>)}</Row>
    </Col>
  )
  if (small) return (
    <Col w="fill" minH={screen.height} align="center" justify="between">
      <Row w="fill" h={74} pad={[16, 0]} gap={20}><Fact name="SCORE" value={g.score} /><Fact name="LINES" value={g.lines} /><Row grow justify="center">{g.on || g.lines ? <Fact name="BEST" value={best} /> : high}</Row><Next k={g.bag[0]} s={16} /></Row>
      {well}
      <Row h={76} gap={8}>
        {[['arrow-left', 'Left', n => shift(n, -1, 0)], ['refresh', 'Turn', turn], ['arrow-down', 'Drop', drop], ['arrow-right', 'Right', n => shift(n, 1, 0)]].map(b => <Row key={b[1]} w={68} h={52} justify="center" bg="text" label={b[1]} onPress={() => act(b[2])}><Icon name={b[0]} color="onAccent" size={22} /></Row>)}
        <Row w={52} h={52} justify="center" border="text" borderW={4} label="Pause" onPress={start}><Icon name={g.on ? 'pause' : 'play'} size={18} /></Row>
      </Row>
    </Col>
  )
  return (
    <Row w="fill" h={screen.height} justify="center" align="start" gap={36}>
      <Col grow h="fill" align="end" justify="between" pad={[0, 40]}>
        <Col align="end" gap={34}><Text size={32}>SILO</Text>{high}</Col>
        <Col gap={14} align="end">{['LEFT RIGHT', 'UP TURNS', 'SPACE DROPS', 'P PAUSES'].map(t => <Text key={t} size={11} color="muted">{t}</Text>)}</Col>
      </Col>
      {well}
      <Col grow h="fill" justify="between" pad={[0, 40]}>
        <Col gap={34}><Fact name="SCORE" value={g.score} big /><Fact name="LINES" value={g.lines} /><Fact name="LEVEL" value={Math.floor(g.lines / 10) + 1} /><Fact name="BEST" value={best} /></Col>
        <Col gap={20}><Text size={11} color="muted">NEXT</Text><Next k={g.bag[0]} s={26} /><Next k={g.bag[1]} s={26} /></Col>
      </Col>
    </Row>
  )
}
