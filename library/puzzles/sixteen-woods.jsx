export const page = { title: 'Sixteen woods', icon: 'box', about: 'Four in a row alike in anything, and you choose what the other plays', style: {
  dark: true, colors: { bg: '#1f3a30', surface: '#294a3e', raised: '#34594b', line: '#4d7565', text: '#f3ead8', muted: '#a9c2b3', accent: '#e8b36a', onAccent: '#1f2b1f' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 8, card: 8 } } }
export const samples = { './games': [{ who: 'you', pieces: 11 }, { who: 'machine', pieces: 13 }, { who: 'level', pieces: 16 }, { who: 'you', pieces: 9 }] }

// A piece is a number with four bits: 1 tall, 2 dark, 4 round, 8 hollow.
const LINES = [...[0, 1, 2, 3].flatMap(k => [[0, 1, 2, 3].map(i => k * 4 + i), [0, 1, 2, 3].map(i => i * 4 + k)]), [0, 5, 10, 15], [3, 6, 9, 12]]
const alike = (b, l) => { let all = 15, none = 15; for (const i of l) { if (b[i] < 0) return 0; all &= b[i]; none &= ~b[i] } return all | none }
const winner = b => LINES.find(l => alike(b, l)), left = (b, hand) => Array.from({ length: 16 }, (_, i) => i).filter(p => p !== hand && !b.includes(p))
const kindOf = m => m & 1 ? ['tall', 'short'] : m & 2 ? ['dark', 'light'] : m & 4 ? ['round', 'square'] : ['hollow', 'solid']
const THROUGH = Array.from({ length: 16 }, (_, i) => LINES.filter(l => l.includes(i)))
const wins = (b, i) => THROUGH[i].some(l => alike(b, l))
const takes = (b, p) => { for (let i = 0; i < 16; i++) if (b[i] < 0) { b[i] = p; const w = wins(b, i); b[i] = -1; if (w) return i } return -1 }
// What the one who holds piece p can get: 1 wins, -1 loses, 0 open or level.
function look(b, p, deep) {
  if (takes(b, p) >= 0) return 1
  const rest = left(b, p); if (!rest.length || !deep) return 0
  let best = -1
  for (let i = 0; i < 16 && best < 1; i++) { if (b[i] >= 0) continue; b[i] = p; for (const q of rest) { const v = -look(b, q, deep - 1); if (v > best) best = v; if (best === 1) break } b[i] = -1 }
  return best
}
function answer(board, p) {
  const b = [...board], win = takes(b, p), rest = left(b, p), free = b.map((v, i) => v < 0 ? i : -1).filter(i => i >= 0)
  if (win >= 0) return { at: win, give: null }
  const deep = free.length > 11 ? 0 : free.length > 7 ? 1 : free.length > 5 ? 2 : 6
  let best = null
  for (const i of free) { b[i] = p; for (const q of rest) { const v = -look(b, q, deep) + Math.random() * 0.5; if (!best || v > best.v) best = { v, at: i, give: q } } b[i] = -1; if (!rest.length) best ??= { at: i, give: null } }
  return best
}
const FIRST = { b: Array(16).fill(-1).with(5, 6).with(10, 9).with(3, 13), hand: 4, turn: 0, over: null, two: false }

const Piece = ({ p, x, y, u, lit }) => { // x, y is where it stands; u is half its width
  const h = p & 1 ? u * 2.5 : u * 1.35, dark = p & 2, [top, a, c, hole] = dark ? ['#8a5a3a', '#5d3821', '#432513', '#2c170b'] : ['#f0d5a4', '#d8b073', '#b98c50', '#8d6632'], e = u * 0.5, t = y - h
  return (
    <Fragment>
      <Path d={`M${x - u} ${y}A${u} ${e} 0 0 0 ${x + u} ${y}A${u} ${e} 0 0 0 ${x - u} ${y}Z`} fill="#0b1712" opacity={0.35} />
      {p & 4 ? <><Path d={`M${x - u} ${t}V${y}A${u} ${e} 0 0 0 ${x + u} ${y}V${t}Z`} fill={{ from: a, to: c, angle: 90 }} /><Path d={`M${x - u} ${t}A${u} ${e} 0 0 0 ${x + u} ${t}A${u} ${e} 0 0 0 ${x - u} ${t}Z`} fill={top} /></>
        : <><Poly points={[[x - u, t], [x, t + e], [x, y + e], [x - u, y]]} closed fill={a} /><Poly points={[[x + u, t], [x, t + e], [x, y + e], [x + u, y]]} closed fill={c} /><Poly points={[[x - u, t], [x, t - e], [x + u, t], [x, t + e]]} closed fill={top} /></>}
      {!!(p & 8) && <Path d={`M${x - u * 0.45} ${t}A${u * 0.45} ${e * 0.45} 0 0 0 ${x + u * 0.45} ${t}A${u * 0.45} ${e * 0.45} 0 0 0 ${x - u * 0.45} ${t}Z`} fill={hole} />}
      {lit && <Path d={`M${x - u * 1.12} ${y}A${u * 1.12} ${e * 1.12} 0 0 0 ${x + u * 1.12} ${y}`} stroke="accent" strokeW={3} />}
    </Fragment>
  )
}

export default function SixteenWoods() {
  const [g, setG] = useSaved('board', FIRST)
  const games = useRecords('./games')
  const { b, hand, turn, over, two } = g, line = winner(b), rest = left(b, hand)
  const names = two ? ['First', 'Second'] : ['You', 'The machine'], machine = !two && turn === 1 && !over
  const end = (board, who) => { if (!two) games.add({ who: who === null ? 'level' : who ? 'machine' : 'you', pieces: board.filter(p => p >= 0).length }) }
  const put = i => {
    if (over || hand === null || b[i] >= 0 || machine) return
    const n = b.with(i, hand), won = winner(n), full = n.every(p => p >= 0)
    if (won || full) end(n, won ? turn : null)
    setG({ ...g, b: n, hand: null, over: won ? { who: turn } : full ? { who: null } : null })
  }
  // Hands a piece over; it is then the other's turn to place it.
  const give = p => { if (!over && hand === null && !machine && rest.includes(p)) setG({ ...g, hand: p, turn: 1 - turn }) }
  useInterval(() => { const a = answer(b, hand), n = b.with(a.at, hand), won = winner(n), full = n.every(p => p >= 0); if (won || full) end(n, won ? 1 : null); setG({ ...g, b: n, hand: won || full ? null : a.give, turn: won || full ? 1 : 0, over: won ? { who: 1 } : full ? { who: null } : null }) }, machine && hand !== null ? 700 : null)
  const start = (t = two) => setG({ b: Array(16).fill(-1), hand: null, turn: 0, over: null, two: t })
  const small = screen.narrow, W = small ? screen.width : screen.width - 340, H = small ? 610 : screen.height, a = small ? 44 : Math.min(84, (W - 250) / 8.2), e = a * 0.56, cx = small ? W / 2 : (W - 210) / 2, cy = small ? 110 : H / 2 - e * 2.6
  const spot = i => [cx + (i % 4 - Math.floor(i / 4)) * a, cy + (i % 4 + Math.floor(i / 4) + 1) * e], u = a * 0.44, tu = small ? 15 : 24
  const tray = p => small ? [W * (p % 8 + 0.5) / 8, 455 + Math.floor(p / 8) * 88] : [W - 160 + Math.floor(p / 8) * 88, (p % 8 + 0.86) * H / 8.3]
  const press = q => {
    const i = b.findIndex((_, k) => { const [x, y] = spot(k); return Math.abs(q.x - x) / a + Math.abs(q.y - y) / e < 1 }); if (i >= 0 && b[i] < 0) { put(i); return }
    const p = rest.find(k => { const [x, y] = tray(k); return Math.abs(q.x - x) < (small ? W / 16 : 42) && q.y < y + tu && q.y > y - (small ? 64 : 76) }); if (p !== undefined) give(p)
  }
  const board = (
    <Draw w={W} h={H} label="Board" cursor="pointer" onPress={press}>
      {[14, 0].map(d => <Poly key={d} points={[[cx, cy - e * 0.7 + d], [cx + a * 4.7, cy + e * 4 + d], [cx, cy + e * 8.7 + d], [cx - a * 4.7, cy + e * 4 + d]]} closed fill={d ? '#5a2f1b' : { from: '#a5663d', to: '#7e4727', angle: 120 }} />)}
      {b.map((p, i) => { const [x, y] = spot(i), on = line?.includes(i); return <Path key={'c' + i} d={`M${x - a * 0.68} ${y}A${a * 0.68} ${e * 0.68} 0 0 0 ${x + a * 0.68} ${y}A${a * 0.68} ${e * 0.68} 0 0 0 ${x - a * 0.68} ${y}Z`} stroke={on ? '#f8dfa8' : '#d9a470'} strokeW={on ? 5 : 1.6} fill={on ? '#c98d4f' : undefined} opacity={hand !== null && p < 0 && !machine ? 1 : on ? 1 : 0.55} /> })}
      {b.map((p, i) => p >= 0 && <Piece key={'p' + p} p={p} x={spot(i)[0]} y={spot(i)[1]} u={u} />)}
      {rest.map(p => { const [x, y] = tray(p); return <Piece key={'t' + p} p={p} x={x} y={y} u={tu} lit={hand === null && !over && !machine} /> })}
    </Draw>
  )
  const trait = line && kindOf([1, 2, 4, 8].find(m => alike(b, line) & m))[b[line[0]] & [1, 2, 4, 8].find(m => alike(b, line) & m) ? 0 : 1]
  const say = over ? (over.who === null ? 'Level' : two ? `${names[over.who]} player wins` : over.who ? 'The machine wins' : 'You win') : machine ? 'The machine is thinking' : hand !== null ? (two ? `${names[turn]}: place this` : 'Place this one') : two ? `${names[turn]}: choose for the other` : 'Choose one for the machine'
  const about = over ? (over.who === null ? 'All sixteen lie, and no line is alike.' : `Four ${trait} ones in a line.`) : 'Tall or short, dark or light, round or square, hollow or solid. Four in a line that share one of these win, whoever placed them.'
  const won = games.filter(q => q.who === 'you').length
  const held = <Draw w={small ? 74 : 200} h={small ? 74 : 190}>{hand !== null ? <Piece p={hand} x={small ? 37 : 70} y={small ? 60 : 150} u={small ? 19 : 46} lit /> : <Circle cx={small ? 37 : 70} cy={small ? 46 : 130} r={small ? 18 : 44} stroke="line" strokeW={2} dash={[4, 7]} />}</Draw>
  const tools = <Row gap={8}><Button kind={over ? 'primary' : 'outline'} size="lg" onPress={() => start()}>New game</Button><Button kind="quiet" size="lg" onPress={() => start(!two)}>{two ? 'Play the machine' : 'Play as two'}</Button></Row>
  return small
    ? <Col w="fill" minH={screen.height} gap={0}><Row w="fill" pad={[14, 16, 0, 16]} gap={12}><Col grow gap={4}><Text size={27} weight={600} leading={1.1}>{say}</Text><Text size={14} color="muted" leading={1.4}>{over ? about : 'Four in a line that share a trait win.'}</Text></Col>{held}</Row>{board}<Col pad={[16, 4]}>{tools}</Col></Col>
    : <Row w="fill" h={H} gap={0} align="stretch"><Col w={340} h={H} pad={[40, 44]} gap={18}><Text size={44} weight={600} leading={1.05} track={-1}>{say}</Text><Text size={16} color="muted" leading={1.5}>{about}</Text>{held}<Space />{tools}<Text size={15} color="muted">You won {won} of {games.length} against the machine</Text></Col>{board}</Row>
}
