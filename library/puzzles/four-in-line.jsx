export const page = { title: 'Four in line', icon: 'columns', about: 'Drop counters against the machine', style: {
  dark: false, colors: { bg: '#f4f2ee', surface: '#ffffff', raised: '#e4e1da', line: '#d2cec5', text: '#1e2440', muted: '#68697a', accent: '#f0563d', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 20, card: 20 } } }
export const samples = { './games': [{ level: 'Steady', won: 'you' }, { level: 'Steady', won: 'machine' }, { level: 'Easy', won: 'you' }, { level: 'Steady', won: 'machine' }] }

const W = 7, H = 6, ORDER = [3, 2, 4, 1, 5, 0, 6], DEPTH = { Easy: 1, Steady: 3, Strong: 5 }, EMPTY = Array(42).fill(0)
const LINES = []
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
  const X = x + 3 * a, Y = y + 3 * b
  if (X < W && Y >= 0 && Y < H) LINES.push([0, 1, 2, 3].map(k => (y + b * k) * W + x + a * k))
}
const THROUGH = EMPTY.map((_, i) => LINES.flatMap((l, k) => l.includes(i) ? [k] : []))
// Row 0 is the floor.
const landing = (b, x) => { for (let y = 0; y < H; y++) if (!b[y * W + x]) return y * W + x; return -1 }
const wins = (b, i) => { const k = THROUGH[i].find(k => LINES[k].every(j => b[j] === b[i])); return k === undefined ? null : LINES[k] }
// While it thinks, the machine keeps how many counters each side has on every line, and what they are worth to it.
const worth = [0, 1, 6, 30, 0]
let its = [], yours = [], sum = 0
const value = k => yours[k] ? (its[k] ? 0 : -worth[yours[k]]) : worth[its[k]]
function set(b, i, who, by) {
  const c = who === 2 ? its : yours
  let four = false
  b[i] = by > 0 ? who : 0
  for (const k of THROUGH[i]) { sum -= value(k); c[k] += by; if (c[k] === 4) four = true; sum += value(k) }
  return four
}
function look(b, who, deep, low, high) {
  let any = false
  for (const x of ORDER) {
    const i = landing(b, x)
    if (i < 0) continue
    any = true
    const v = set(b, i, who, 1) ? 10000 + deep : deep ? -look(b, 3 - who, deep - 1, -high, -low) : who === 2 ? sum : -sum
    set(b, i, who, -1)
    if (v > low) low = v
    if (low >= high) return low
  }
  return any ? low : 0
}
function answer(board, level) {
  const b = EMPTY.slice(), stray = level === 'Easy' ? 14 : 1
  its = LINES.map(() => 0); yours = LINES.map(() => 0); sum = 0
  board.forEach((v, i) => v && set(b, i, v, 1))
  let best = -1, top = -1e9
  for (const x of ORDER) {
    const i = landing(b, x)
    if (i < 0) continue
    const v = (set(b, i, 2, 1) ? 1e6 : -look(b, 1, DEPTH[level], -1e8, 1 + stray - top)) + Math.random() * stray
    set(b, i, 2, -1)
    if (v > top) { top = v; best = x }
  }
  return best
}

export default function FourInLine() {
  const [game, setGame] = useSaved('game', { b: EMPTY, turn: 1, line: null, end: '', last: -1 })
  const [level, setLevel] = useSaved('level', 'Steady')
  const [over, setOver] = useState(3)
  const games = useRecords('./games')
  const drop = x => {
    const i = landing(game.b, x)
    if (i < 0 || game.end) return
    const b = game.b.with(i, game.turn), line = wins(b, i), end = line ? (game.turn === 1 ? 'you' : 'machine') : b.every(Boolean) ? 'draw' : ''
    if (end) games.add({ level, won: end })
    setGame({ b, turn: 3 - game.turn, line, end, last: i })
  }
  const start = first => setGame({ b: EMPTY, turn: first, line: null, end: '', last: -1 })
  useInterval(() => drop(answer(game.b, level)), game.turn === 2 && !game.end ? 550 : null)
  useKey('*', k => { if (/^[1-7]$/.test(k) && game.turn === 1) drop(Number(k) - 1) })
  const small = screen.narrow, side = small ? 0 : 290, wide = screen.width - side, cw = Math.min((wide - (small ? 40 : 60)) / W, small ? 60 : (screen.height - 60) / 6.7), d = cw * 0.8, tube = cw * H * 0.98 + cw * 0.12
  const tally = w => games.filter(g => g.level === level && g.won === w).length
  const say = game.end === 'you' ? 'Four in line. You win.' : game.end === 'machine' ? 'The machine has four.' : game.end ? 'Full, and nobody has four.' : game.turn === 1 ? 'Your drop' : 'The machine is looking'
  const board = (
    <Row w="hug" gap={0} align="end">
      {Array.from({ length: W }, (_, x) => (
        <Col key={x} w={cw} h={tube + cw} justify="end" align="center" onPress={() => { setOver(x); if (game.turn === 1) drop(x) }} onHover={e => e !== false && setOver(x)} label={`Column ${x + 1}`}>
          <Stack w={d} h={cw} align="center" justify="center">{over === x && !game.end && game.turn === 1 && <Col w={d * 0.34} h={d * 0.34} radius={d} bg="accent" motion="spring" />}</Stack>
          <Stack w={cw * 0.92} h={tube} radius={cw * 0.46} bg={{ from: '#e9e6df', to: '#dcd8ce' }} clip>
            {Array.from({ length: H }, (_, y) => {
              const i = y * W + x, v = game.b[i], hit = game.line?.includes(i), top = tube - (y + 1) * cw * 0.98 + cw * 0.04
              return (
                <Stack key={y} x={cw * 0.06} y={top} w={d} h={d} align="center" justify="center">
                  <Col w={v ? d : d * 0.12} h={v ? d : d * 0.12} radius={d} bg={v === 1 ? { from: '#ff7a5c', to: '#e2432a', angle: 150 } : v === 2 ? { from: '#3b4674', to: '#1e2440', angle: 150 } : '#c9c4b8'} motion="spring" opacity={game.line && !hit && v ? 0.3 : 1} align="center" justify="center">
                    {v > 0 && (hit || i === game.last) && <Col w={d * (hit ? 0.4 : 0.14)} h={d * (hit ? 0.4 : 0.14)} radius={d} bg="#ffffff" />}
                  </Col>
                </Stack>
              )
            })}
          </Stack>
        </Col>
      ))}
    </Row>
  )
  const score = (
    <Row w={small ? 'fill' : undefined} gap={small ? 18 : 26}>
      {[['you', 'You', 'accent'], ['machine', 'Machine', 'text']].map(([k, l, c]) => <Col key={k} gap={2}><Text size={small ? 44 : 76} weight={800} leading={0.95} color={c}>{tally(k)}</Text><Text size={15} color="muted">{l}</Text></Col>)}
    </Row>
  )
  const levels = (
    <Col w="fill" gap={6}>
      <Row w="fill" gap={6}>{Object.keys(DEPTH).map(l => <Row key={l} grow h={44} justify="center" radius={22} bg={l === level ? 'text' : 'raised'} onPress={() => { setLevel(l); start(1) }} label={`Play ${l}`}><Text size={14} weight={700} color={l === level ? 'surface' : 'text'}>{l}</Text></Row>)}</Row>
    </Col>
  )
  return small ? (
    <Col w="fill" minH={screen.height} align="center" gap={12} pad={[20, 18]}>
      <Row w="fill"><Text grow size={26} weight={800} leading={1.15}>{say}</Text></Row>
      {board}
      <Row w="fill" align="end">{score}<Button size="lg" kind={game.end ? 'primary' : 'outline'} onPress={() => start(game.end === 'you' ? 2 : 1)}>Start again</Button></Row>
      {levels}
    </Col>
  ) : (
    <Row w="fill" h={screen.height} gap={0} pad={[30, 0, 0, 44]} align="stretch">
      <Col w={side - 44} pad={[14, 0, 44, 0]} gap={28}>
        <Text size={38} weight={800} leading={1.1} track={-0.8}>{say}</Text>
        <Text size={16} color="muted" leading={1.5}>Each counter falls to the lowest free place. Four side by side, stacked or slanting, wins.</Text>
        <Space />
        {score}
        {levels}
        <Button wide size="lg" kind={game.end ? 'primary' : 'outline'} onPress={() => start(game.end === 'you' ? 2 : 1)}>Start again</Button>
      </Col>
      <Col grow align="center" justify="end" pad={[0, 0, 26, 0]}>{board}</Col>
    </Row>
  )
}
