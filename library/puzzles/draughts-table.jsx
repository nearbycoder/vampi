export const page = { title: 'Draughts', icon: 'layers', about: 'The old game, with forced captures and kings', style: {
  dark: false, colors: { bg: '#e9c9bd', surface: '#f6e6de', raised: '#dfb3a4', line: '#b98472', text: '#3a1717', muted: '#7a4a41', accent: '#5b1a1f', onAccent: '#fbeee7' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 6, card: 6 } } }
export const samples = { './games': [{ rival: 'machine', won: 'white' }, { rival: 'machine', won: 'black' }] }

// 1 is a white man and 3 its king, 2 a black man and 4 its king. White starts at the foot of the board.
const START = Array.from({ length: 64 }, (_, i) => (i + Math.floor(i / 8)) % 2 === 0 ? 0 : i < 24 ? 2 : i > 39 ? 1 : 0)
const owner = v => v ? (v % 2 ? 1 : 2) : 0
const steps = v => v === 1 ? [[-1, -1], [1, -1]] : v === 2 ? [[-1, 1], [1, 1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]]
const at = (i, a, b, n) => { const x = i % 8 + a * n, y = Math.floor(i / 8) + b * n; return x < 0 || y < 0 || x > 7 || y > 7 ? -1 : y * 8 + x }
const jumpsOf = (b, i) => steps(b[i]).map(([x, y]) => [i, at(i, x, y, 2), at(i, x, y, 1)]).filter(([, to, mid]) => to >= 0 && !b[to] && owner(b[mid]) === 3 - owner(b[i]))
function movesOf(b, who, from) {
  const men = from >= 0 ? [from] : b.flatMap((v, i) => owner(v) === who ? [i] : [])
  const jumps = men.flatMap(i => jumpsOf(b, i))
  return jumps.length || from >= 0 ? jumps : men.flatMap(i => steps(b[i]).map(([x, y]) => [i, at(i, x, y, 1), -1]).filter(([, to]) => to >= 0 && !b[to]))
}
// Makes one step. A man that reaches the far side is crowned and its turn ends.
function step(b, [from, to, mid]) {
  const n = [...b], v = b[from], crown = (v === 1 && to < 8) || (v === 2 && to > 55)
  n[from] = 0; n[to] = crown ? v + 2 : v
  if (mid >= 0) n[mid] = 0
  return { b: n, more: mid >= 0 && !crown && jumpsOf(n, to).length ? to : -1 }
}
const rate = b => { let s = 0; for (let i = 0; i < 64; i++) { const v = b[i]; if (!v) continue; const y = Math.floor(i / 8), edge = i % 8 === 0 || i % 8 === 7 ? 3 : 0; s += v === 2 ? 100 + y * 3 + edge + (y ? 0 : 8) : v === 1 ? -100 - (7 - y) * 3 - edge - (y === 7 ? 8 : 0) : (v === 4 ? 165 : -165) } return s }
function look(b, who, from, deep, low, high) {
  const all = movesOf(b, who, from)
  if (!all.length) return -9000 - deep
  if (deep <= 0 && all[0][2] < 0) return (who === 2 ? 1 : -1) * rate(b)
  for (const m of all) {
    const s = step(b, m), v = s.more >= 0 ? look(s.b, who, s.more, deep, low, high) : -look(s.b, 3 - who, -1, deep - 1, -high, -low)
    if (v > low) low = v
    if (low >= high) break
  }
  return low
}
function answer(b, from) {
  let best = null, top = -1e6
  for (const m of movesOf(b, 2, from)) {
    const s = step(b, m), v = (s.more >= 0 ? look(s.b, 2, s.more, 4, -1e6, 1e6) : -look(s.b, 1, -1, 4, -1e6, 5 - top)) + Math.random() * 4
    if (v > top) { top = v; best = m }
  }
  return best
}

const Man = ({ x, y, r, v, up }) => {
  const w = owner(v) === 1, side = w ? '#b9a08f' : '#1a0d0e', top = w ? { from: '#fffaf4', to: '#e6d3c4', angle: 150 } : { from: '#54373a', to: '#2a1719', angle: 150 }, lift = up ? 6 : 0
  return (
    <Fragment>
      <Circle cx={x + 2} cy={y + r * 0.2 + lift} r={r} fill="#2a0c0e" opacity={0.35} /><Circle cx={x} cy={y + r * 0.12 - lift} r={r} fill={side} /><Circle cx={x} cy={y - lift} r={r} fill={top} />
      <Circle cx={x} cy={y - lift} r={r * 0.74} stroke={w ? '#cbb3a2' : '#6d4c4f'} strokeW={1.5} /><Circle cx={x} cy={y - lift} r={r * 0.5} stroke={w ? '#cbb3a2' : '#6d4c4f'} strokeW={1.5} />
      {v > 2 && <Path d={`M${x - r * 0.42} ${y + r * 0.26 - lift}L${x - r * 0.48} ${y - r * 0.28 - lift}L${x - r * 0.2} ${y - lift}L${x} ${y - r * 0.4 - lift}L${x + r * 0.2} ${y - lift}L${x + r * 0.48} ${y - r * 0.28 - lift}L${x + r * 0.42} ${y + r * 0.26 - lift}Z`} fill="#c8932f" />}
    </Fragment>
  )
}

export default function Draughts() {
  const [game, setGame] = useSaved('game', { b: START, turn: 1, from: -1, rival: 'machine', end: '', last: [], quiet: 0 })
  const [held, setHeld] = useState(-1)
  const [past, setPast] = useState([])
  const games = useRecords('./games')
  const { b, turn, from, rival, end } = game, all = end ? [] : movesOf(b, turn, from), man = from >= 0 ? from : held, mayGo = all.filter(m => m[0] === man), auto = rival === 'machine' && turn === 2
  const make = m => {
    const s = step(b, m), next = s.more >= 0 ? turn : 3 - turn, quiet = m[2] >= 0 || b[m[0]] < 3 ? 0 : game.quiet + 1
    const over = movesOf(s.b, next, s.more).length ? (quiet >= 40 ? 'nobody' : '') : next === 1 ? 'black' : 'white'
    if (over) games.add({ rival, won: over })
    setPast([...past, game].slice(-60)); setHeld(-1)
    setGame({ ...game, b: s.b, turn: next, from: s.more, end: over, last: [m[0], m[1]], quiet })
  }
  const press = i => { if (auto || end) return; const m = mayGo.find(k => k[1] === i); if (m) make(m); else if (from < 0) setHeld(all.some(k => k[0] === i) && i !== held ? i : -1) }
  useInterval(() => { const m = answer(b, from); if (m) make(m) }, auto && !end ? 650 : null)
  const start = r => { setGame({ b: START, turn: 1, from: -1, rival: r, end: '', last: [], quiet: 0 }); setHeld(-1); setPast([]) }
  const undo = () => { let k = past.length - 1; while (k > 0 && rival === 'machine' && (past[k].turn !== 1 || past[k].from >= 0)) k--; if (k >= 0) { setGame(past[k]); setPast(past.slice(0, k)); setHeld(-1) } }
  const small = screen.narrow, size = small ? screen.width - 16 : Math.min(screen.height - 48, screen.width - 440), rim = small ? 8 : 20, c = (size - rim * 2) / 8, mid = i => [rim + (i % 8 + 0.5) * c, rim + (Math.floor(i / 8) + 0.5) * c]
  const taken = who => 12 - b.filter(v => owner(v) === who).length, must = all.length > 0 && all[0][2] >= 0
  const say = end ? (end === 'nobody' ? 'Forty king moves without a capture. A draw.' : `${end === 'white' ? 'White' : 'Black'} wins`) : from >= 0 ? 'The same man jumps again' : `${turn === 1 ? 'White' : 'Black'} to move${must ? ', and must capture' : ''}`
  const tray = who => <Draw w={small ? 170 : 300} h={small ? 26 : 34} label={`${taken(who)} taken`}>{Array.from({ length: 12 }, (_, i) => i < taken(who) ? <Man key={i} x={(small ? 13 : 16) + i * (small ? 13 : 24)} y={small ? 12 : 15} r={small ? 10 : 12} v={who} /> : <Circle key={i} cx={(small ? 13 : 16) + i * (small ? 13 : 24)} cy={small ? 12 : 15} r={2} fill="line" />)}</Draw>
  const vs = games.filter(g => g.rival === 'machine'), Flow = small ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="center" justify={small ? 'start' : 'center'} gap={small ? 14 : 60} pad={small ? [8, 14] : [24, 24]}>
      <Draw w={size} h={size} label="Draughts board" cursor="pointer" onPress={e => { const x = Math.floor((e.x - rim) / c), y = Math.floor((e.y - rim) / c); if (x >= 0 && y >= 0 && x < 8 && y < 8) press(y * 8 + x) }}>
        <Rect x={0} y={0} w={size} h={size} r={rim * 0.6} fill={{ from: '#6d2026', to: '#451216' }} /><Rect x={rim - 4} y={rim - 4} w={c * 8 + 8} h={c * 8 + 8} fill="#d6a65a" />
        <Rect x={rim} y={rim} w={c * 8} h={c * 8} fill="#f1ddd0" />
        {START.map((_, i) => (i + Math.floor(i / 8)) % 2 === 1 && <Rect key={'s' + i} x={rim + i % 8 * c} y={rim + Math.floor(i / 8) * c} w={c} h={c} fill={game.last.includes(i) ? '#a85a4c' : '#8a3a35'} />)}
        {!auto && man < 0 && [...new Set(all.map(m => m[0]))].map(i => <Circle key={'c' + i} cx={mid(i)[0]} cy={mid(i)[1] + 1} r={c * 0.45} fill="#e8bd6a" opacity={0.75} />)}
        {b.map((v, i) => v > 0 && <Man key={i} x={mid(i)[0]} y={mid(i)[1]} r={c * 0.39} v={v} up={i === man} />)}
        {!auto && mayGo.map(m => <Circle key={m[1]} cx={mid(m[1])[0]} cy={mid(m[1])[1]} r={c * 0.16} fill="#f2c877" />)}
      </Draw>
      <Col w={small ? screen.width - 40 : 310} gap={small ? 12 : 22}>
        <Text size={small ? 28 : 46} weight={500} leading={1.08}>{say}</Text>
        {!small && <Text size={16} color="muted" leading={1.5}>Men step one square ahead on the dark squares. A capture must be taken, and goes on while it can. At the far side a man becomes a king and may turn back.</Text>}
        <Flow gap={small ? 4 : 18} w="fill"><Row gap={10}>{tray(2)}{small && <Text size={13} color="muted">taken by white</Text>}</Row>{small && <Row gap={10}>{tray(1)}<Text size={13} color="muted">taken by black</Text></Row>}</Flow>
        {!small && tray(1)}
        <Row gap={8} wrap><Button size="lg" kind="primary" onPress={() => start('machine')}>Play the machine</Button><Button size="lg" onPress={() => start('friend')}>For two</Button><Button size="lg" kind="quiet" icon="undo" label="Take back" off={!past.length || auto} onPress={undo} /></Row>
        <Text size={14} color="muted">Against the machine: {vs.filter(g => g.won === 'white').length} won, {vs.filter(g => g.won === 'black').length} lost, {vs.filter(g => g.won === 'nobody').length} drawn</Text>
      </Col>
    </Flow>
  )
}
