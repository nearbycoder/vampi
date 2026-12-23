export const page = { title: 'Nine stones', icon: 'target', about: 'Mill, cut into a slab: three in a row takes one', style: {
  dark: false, colors: { bg: '#cdc8bc', surface: '#dcd8cd', raised: '#bdb7a8', line: '#979080', text: '#2e2a24', muted: '#575145', accent: '#8f3b26', onAccent: '#f6efe4' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 4, card: 4 } } }
export const samples = { './games': [{ rival: 'machine', won: 1 }, { rival: 'machine', won: 2 }, { rival: 'friend', won: 1 }] }

// Three squares, eight points each, numbered clockwise from the top left corner. Odd points are joined across the squares.
const P = Array.from({ length: 24 }, (_, i) => { const r = 3 - Math.floor(i / 8), [x, y] = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]][i % 8]; return [x * r, y * r] })
const NEXT = P.map((_, i) => { const s = Math.floor(i / 8) * 8, k = i % 8, o = [s + (k + 1) % 8, s + (k + 7) % 8]; if (k % 2) { if (i > 7) o.push(i - 8); if (i < 16) o.push(i + 8) } return o })
const MILLS = [...[0, 8, 16].flatMap(s => [0, 2, 4, 6].map(k => [s + k, s + k + 1, s + (k + 2) % 8])), ...[1, 3, 5, 7].map(k => [k, k + 8, k + 16])]
const OF = P.map((_, i) => MILLS.filter(m => m.includes(i)))
const milled = (b, i) => OF[i].some(m => m.every(j => b[j] === b[i])), men = (b, who) => b.filter(v => v === who).length
const prey = (b, who) => { const all = b.flatMap((v, i) => v === who ? [i] : []), free = all.filter(i => !milled(b, i)); return free.length ? free : all }
// A turn is [from, to, taken], with -1 for what does not apply.
function turns(b, hand, who) {
  const o = [], add = (from, to) => { const n = [...b]; if (from >= 0) n[from] = 0; n[to] = who; if (milled(n, to)) for (const t of prey(n, 3 - who)) o.push([from, to, t]); else o.push([from, to, -1]) }
  if (hand[who - 1]) b.forEach((v, i) => !v && add(-1, i))
  else b.forEach((v, i) => { if (v === who) (men(b, who) === 3 ? b.map((_, j) => j) : NEXT[i]).forEach(j => !b[j] && add(i, j)) })
  return o
}
const act = (b, hand, who, [from, to, t]) => { const n = [...b]; if (from >= 0) n[from] = 0; n[to] = who; if (t >= 0) n[t] = 0; return [n, from < 0 ? hand.with(who - 1, hand[who - 1] - 1) : hand] }
const lost = (b, hand, who) => !hand[who - 1] && (men(b, who) < 3 || !turns(b, hand, who).length)
function rate(b, who) {
  let s = (men(b, who) - men(b, 3 - who)) * 30
  for (const m of MILLS) { let a = 0, z = 0; for (const i of m) if (b[i] === who) a++; else if (b[i]) z++; if (!z) s += [0, 1, 6, 9][a]; if (!a) s -= [0, 1, 6, 9][z] }
  b.forEach((v, i) => { if (v) for (const j of NEXT[i]) if (!b[j]) s += v === who ? 1 : -1 })
  return s
}
function look(b, hand, who, deep, low, high) {
  if (lost(b, hand, who)) return -5000 - deep
  if (!deep) return rate(b, who)
  for (const t of turns(b, hand, who)) { const [n, h] = act(b, hand, who, t), v = -look(n, h, 3 - who, deep - 1, -high, -low); if (v > low) low = v; if (low >= high) break }
  return low
}
function answer(b, hand) {
  let best = null, top = -1e6
  const all = turns(b, hand, 2), deep = all.length > 14 ? 1 : 2
  for (const t of all) { const [n, h] = act(b, hand, 2, t), v = -look(n, h, 1, deep, -1e6, 3 - top) + Math.random() * 2; if (v > top) { top = v; best = t } }
  return best
}
const START = { b: Array(24).fill(0), hand: [9, 9], turn: 1, take: false, rival: 'machine', won: 0, last: [], quiet: 0 }

export default function NineStones() {
  const [g, setG] = useSaved('game', START)
  const [held, setHeld] = useState(-1)
  const games = useRecords('./games')
  const { b, hand, turn, take, rival, won } = g, auto = rival === 'machine' && turn === 2 && !won, flying = !hand[turn - 1] && men(b, turn) === 3
  const finish = (n, h, next, more) => {
    const quiet = more.taken ? 0 : g.quiet + 1, over = lost(n, h, next) ? 3 - next : quiet > 80 ? 3 : 0
    if (over) games.add({ rival, won: over })
    setG({ ...g, b: n, hand: h, turn: next, take: false, won: over, last: more.last, quiet }); setHeld(-1)
  }
  const set = (from, to) => {
    const [n, h] = act(b, hand, turn, [from, to, -1])
    if (milled(n, to)) { setG({ ...g, b: n, hand: h, take: true, last: [to] }); setHeld(-1) } else finish(n, h, 3 - turn, { last: [from, to] })
  }
  const press = i => {
    if (auto || won) return
    if (take) { if (prey(b, 3 - turn).includes(i)) finish(b.with(i, 0), hand, 3 - turn, { taken: true, last: [i] }); return }
    if (hand[turn - 1]) { if (!b[i]) set(-1, i); return }
    if (b[i] === turn) setHeld(held === i ? -1 : i); else if (held >= 0 && !b[i] && (flying || NEXT[held].includes(i))) set(held, i)
  }
  useInterval(() => { const t = answer(b, hand); if (!t) return; const [n, h] = act(b, hand, 2, t); finish(n, h, 1, { taken: t[2] >= 0, last: t.filter(i => i >= 0) }) }, auto ? 700 : null)
  const start = r => { setG({ ...START, rival: r }); setHeld(-1) }
  const small = screen.narrow, size = small ? screen.width : Math.min(screen.height, screen.width - 400), u = size / 7.6, mid = size / 2, at = i => [mid + P[i][0] * u, mid + P[i][1] * u], r = u * 0.36
  const names = rival === 'machine' ? ['', 'You', 'The machine'] : ['', 'Red', 'Black'], targets = take ? prey(b, 3 - turn) : held >= 0 ? b.flatMap((v, i) => !v && (flying || NEXT[held].includes(i)) ? [i] : []) : []
  const say = won ? (won === 3 ? 'Eighty quiet moves. A draw.' : `${names[won]} ${won === 1 && rival === 'machine' ? 'win' : 'wins'}`) : auto ? 'The machine considers' : take ? 'Three in a row. Take a stone.' : hand[turn - 1] ? `${names[turn]}${rival === 'machine' ? ', set' : ' sets'} a stone` : flying ? `${names[turn]} may fly anywhere` : `${names[turn]}${rival === 'machine' ? ', slide' : ' slides'} along a line`
  const groove = (x1, y1, x2, y2, k) => <Fragment key={k}><Line x1={x1 + 1.5} y1={y1 + 2} x2={x2 + 1.5} y2={y2 + 2} stroke="#f4f0e6" strokeW={5} /><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#857d6c" strokeW={5} /><Line x1={x1 - 0.5} y1={y1 - 1} x2={x2 - 0.5} y2={y2 - 1} stroke="#5d5647" strokeW={2} /></Fragment>
  const Stone = ({ x, y, who, big }) => <Fragment><Circle cx={x + 3} cy={y + 5 + big} r={r} fill="#4a4335" opacity={0.4} /><Circle cx={x} cy={y - big} r={r} fill={who === 1 ? { from: '#c96a4c', to: '#7c2f1d', angle: 150 } : { from: '#6b6d6c', to: '#262827', angle: 150 }} /><Circle cx={x - r * 0.1} cy={y - r * 0.14 - big} r={r * 0.72} fill={who === 1 ? { from: '#d88163', to: '#a34a31', angle: 150 } : { from: '#7d807e', to: '#414443', angle: 150 }} /></Fragment>
  const heap = who => <Draw w={small ? 160 : 300} h={small ? 30 : 38} label={`${hand[who - 1]} in hand`}>{Array.from({ length: 9 }, (_, i) => <Circle key={i} cx={(small ? 10 : 16) + i * (small ? 17 : 33)} cy={small ? 15 : 19} r={small ? 7.5 : 13} fill={i < hand[who - 1] ? (who === 1 ? { from: '#d07252', to: '#7c2f1d', angle: 150 } : { from: '#6b6d6c', to: '#262827', angle: 150 }) : '#bab4a5'} />)}</Draw>
  const vs = games.filter(x => x.rival === 'machine'), Flow = small ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align={small ? 'start' : 'center'} bg={{ from: '#d8d4c9', to: '#beb8aa', angle: 150 }}>
      <Draw w={size} h={size} label="Slab" cursor="pointer" onPress={e => { const i = P.findIndex((_, k) => Math.hypot(at(k)[0] - e.x, at(k)[1] - e.y) < u * 0.5); if (i >= 0) press(i) }}>
        {Array.from({ length: 60 }, (_, i) => <Circle key={'f' + i} cx={i * 7919 % 997 / 997 * size} cy={i * 6091 % 991 / 991 * size} r={i % 5 / 2 + 0.7} fill={i % 2 ? '#9b9484' : '#ece8dd'} opacity={0.6} />)}
        {[1, 2, 3].flatMap(k => [[-k, -k, k, -k], [k, -k, k, k], [k, k, -k, k], [-k, k, -k, -k]].map(([a, c, d, e], j) => groove(mid + a * u, mid + c * u, mid + d * u, mid + e * u, k + '.' + j)))}
        {[[0, -3, 0, -1], [3, 0, 1, 0], [0, 3, 0, 1], [-3, 0, -1, 0]].map(([a, c, d, e], j) => groove(mid + a * u, mid + c * u, mid + d * u, mid + e * u, 'j' + j))}
        {P.map((_, i) => <Fragment key={i}><Circle cx={at(i)[0]} cy={at(i)[1]} r={r * 0.36} fill={{ from: '#5d5647', to: '#a79f8d' }} />{b[i] > 0 && <Stone x={at(i)[0]} y={at(i)[1]} who={b[i]} big={i === held ? 6 : 0} />}{targets.includes(i) && <Circle cx={at(i)[0]} cy={at(i)[1]} r={take ? r * 1.15 : r * 0.55} stroke="#fff6df" strokeW={3} dash={take ? [6, 5] : undefined} />}{!take && g.last.includes(i) && b[i] > 0 && <Circle cx={at(i)[0]} cy={at(i)[1]} r={r * 0.2} fill="#f4f0e6" />}</Fragment>)}
      </Draw>
      <Col grow={!small} w={small ? 'fill' : undefined} gap={small ? 12 : 24} pad={small ? [20, 0, 24, 20] : [44, 40, 40, 10]}>
        {!small && <Text size={52} font="serif" weight={600} leading={1.1} color="#5a5346">Nine stones</Text>}
        <Text size={small ? 25 : 28} leading={1.2}>{say}</Text>
        <Flow gap={small ? 2 : 10} w="fill"><Col gap={0}>{heap(1)}</Col></Flow>{heap(2)}
        {!small && <Text size={16} color="muted" leading={1.5}>Set nine stones each, then slide them along the grooves. Three in a line lifts one of the other side. With three left you may jump. With two, or no move, you have lost.</Text>}
        <Row gap={8} wrap><Button size="lg" kind="primary" onPress={() => start('machine')}>Play the machine</Button><Button size="lg" kind="outline" onPress={() => start('friend')}>For two</Button></Row>
        <Text size={15} color="muted">{vs.filter(x => x.won === 1).length} of {vs.length} won against the machine</Text>
      </Col>
    </Flow>
  )
}
