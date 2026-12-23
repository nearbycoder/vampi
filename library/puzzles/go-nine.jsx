export const page = { title: 'Go on nine lines', icon: 'grid', about: 'The small board, for two', style: {
  dark: false, colors: { bg: '#f8f6f1', surface: '#ffffff', raised: '#ece8df', line: '#d5cfc2', text: '#1d1c1a', muted: '#706b61', accent: '#1d1c1a', onAccent: '#f8f6f1' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 99, card: 4 } } }
export const samples = { './games': [{ size: 9, black: 43, white: 43.5, day: '2026-12-18' }, { size: 9, black: 49, white: 37.5, day: '2026-12-21' }] }

const KOMI = 5.5, STARS = { 9: [20, 24, 40, 56, 60], 13: [42, 48, 84, 120, 126] }
const beside = (i, n) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n].filter(j => j >= 0 && j < n * n)
// Everything joined to i of the same kind, and what it touches.
function group(b, i, n) {
  const all = new Set([i]), edge = new Set(), todo = [i]
  while (todo.length) for (const j of beside(todo.pop(), n)) { if (b[j] !== b[i]) edge.add(j); else if (!all.has(j)) { all.add(j); todo.push(j) } }
  return { all: [...all], edge: [...edge] }
}
const breathes = (b, i, n) => group(b, i, n).edge.some(j => !b[j])
function place(b, i, who, n) {
  const next = b.with(i, who)
  let took = 0
  for (const j of beside(i, n)) if (next[j] === 3 - who && !breathes(next, j, n)) for (const k of group(next, j, n).all) { next[k] = 0; took++ }
  return took || breathes(next, i, n) ? { b: next, took } : null
}
// Stones on the board and the empty points only one side touches.
function count(b, dead, n) {
  const c = b.map((v, i) => dead.includes(i) ? 0 : v), own = [...c], seen = new Set()
  c.forEach((v, i) => { if (v || seen.has(i)) return; const g = group(c, i, n), who = [...new Set(g.edge.map(j => c[j]))]; g.all.forEach(j => { seen.add(j); if (who.length === 1) own[j] = who[0] }) })
  return { own, black: own.filter(v => v === 1).length, white: own.filter(v => v === 2).length + KOMI }
}
const start = n => ({ n, b: Array(n * n).fill(0), turn: 1, took: [0, 0], passes: 0, last: -1, was: '', dead: [], over: false })

const Stone = ({ x, y, r, who, faint }) => (
  <Fragment>
    {!faint && <Circle cx={x + r * 0.08} cy={y + r * 0.16} r={r} fill="#5b4420" opacity={0.35} />}
    <Circle cx={x} cy={y} r={r} fill={who === 1 ? { from: '#55524e', to: '#0f0e0d', angle: 150 } : { from: '#ffffff', to: '#d9d4c8', angle: 150 }} opacity={faint ? 0.35 : 1} />
    {!faint && who === 1 && <Circle cx={x - r * 0.32} cy={y - r * 0.36} r={r * 0.16} fill="#ffffff" opacity={0.22} />}
  </Fragment>
)

export default function GoNine() {
  const [g, setG] = useSaved('game', start(9))
  const [past, setPast] = useState([])
  const [no, setNo] = useState('')
  const games = useRecords('./games')
  const { n, b, turn } = g, marking = g.passes > 1 && !g.over, tally = useMemo(() => count(b, g.dead, n), [b, g.dead, n]), empty = b.every(v => !v)
  const move = next => { setPast([...past, g].slice(-200)); setG({ ...g, ...next }); setNo('') }
  const press = i => {
    if (g.over) return
    if (marking) { if (b[i]) { const all = group(b, i, n).all; setG({ ...g, dead: g.dead.includes(i) ? g.dead.filter(j => !all.includes(j)) : [...g.dead, ...all] }) } return }
    if (b[i]) return
    const p = place(b, i, turn, n)
    if (!p) { setNo('That stone would have no liberty.'); return }
    if (p.b.join('') === g.was) { setNo('Ko: play elsewhere first.'); return }
    move({ b: p.b, turn: 3 - turn, took: g.took.with(turn - 1, g.took[turn - 1] + p.took), passes: 0, last: i, was: b.join('') })
  }
  const pass = () => move({ turn: 3 - turn, passes: g.passes + 1, last: -1, was: '' })
  const settle = () => { setG({ ...g, over: true }); games.add({ size: n, black: tally.black, white: tally.white, day: today() }) }
  const fresh = size => { setG(start(size)); setPast([]); setNo('') }
  const small = screen.narrow, size = small ? screen.width - 16 : Math.min(screen.height - 70, screen.width - 520), c = size / (n + 0.35), at = i => [(i % n + 0.675) * c, (Math.floor(i / n) + 0.675) * c]
  const board = (
    <Draw w={size} h={size} label="Go board" cursor="pointer" onPress={e => press(Math.max(0, Math.min(n - 1, Math.round(e.y / c - 0.675))) * n + Math.max(0, Math.min(n - 1, Math.round(e.x / c - 0.675))))}>
      <Rect x={0} y={0} w={size} h={size} r={3} fill={{ from: '#edcb8d', to: '#dcb06a', angle: 100 }} />
      {Array.from({ length: 22 }, (_, i) => <Path key={i} d={`M${size * (i + 0.5) / 22} 0q${(i * 7 % 5 - 2) * 3} ${size * 0.5} ${(i * 11 % 7 - 3) * 2} ${size}`} stroke="#c08f45" strokeW={i % 4 ? 0.6 : 1.4} opacity={0.35} />)}
      {Array.from({ length: n }, (_, k) => <Fragment key={k}><Line x1={at(k)[0]} x2={at(k)[0]} y1={at(0)[1]} y2={at(n * n - 1)[1]} stroke="#3b2a10" strokeW={k % (n - 1) ? 1 : 2} /><Line y1={at(k)[0]} y2={at(k)[0]} x1={at(0)[0]} x2={at(n * n - 1)[0]} stroke="#3b2a10" strokeW={k % (n - 1) ? 1 : 2} /></Fragment>)}
      {STARS[n].map(i => <Circle key={i} cx={at(i)[0]} cy={at(i)[1]} r={3.5} fill="#3b2a10" />)}
      {b.map((v, i) => v > 0 && <Stone key={'s' + i} x={at(i)[0]} y={at(i)[1]} r={c * 0.47} who={v} faint={g.dead.includes(i)} />)}
      {g.last >= 0 && b[g.last] > 0 && <Circle cx={at(g.last)[0]} cy={at(g.last)[1]} r={c * 0.2} stroke={b[g.last] === 1 ? '#ffffff' : '#1d1c1a'} strokeW={2} />}
      {(marking || g.over) && tally.own.map((v, i) => v > 0 && (!b[i] || g.dead.includes(i)) && <Rect key={'o' + i} x={at(i)[0] - c * 0.12} y={at(i)[1] - c * 0.12} w={c * 0.24} h={c * 0.24} fill={v === 1 ? '#1d1c1a' : '#ffffff'} />)}
    </Draw>
  )
  // Each player has a seat: Black below on the left, White above on the right.
  const seat = who => {
    const on = turn === who && !marking && !g.over, points = who === 1 ? tally.black : tally.white, ahead = who === 1 ? tally.black > tally.white : tally.white > tally.black
    return (
      <Col w={small ? undefined : 190} grow={small} gap={small ? 4 : 10}>
        <Row gap={12}><Draw w={small ? 30 : 46} h={small ? 30 : 46}><Stone x={small ? 14 : 21} y={small ? 13 : 20} r={small ? 12 : 19} who={who} /></Draw><Text size={small ? 20 : 30} weight={on ? 600 : 400} color={on || g.over ? 'text' : 'muted'}>{who === 1 ? 'Black' : 'White'}</Text></Row>
        {marking || g.over ? <Text size={small ? 26 : 44} weight={300} leading={1}>{points}</Text> : <Text size={15} color="muted">{g.took[who - 1]} captured{who === 2 ? `\n${KOMI} points for second` : ''}</Text>}
        <Text size={15} weight={500}>{g.over ? (ahead ? `Wins by ${Math.abs(tally.black - tally.white)}` : ' ') : on ? (no || (g.passes ? 'The other side passed' : 'To play')) : ' '}</Text>
      </Col>
    )
  }
  const tools = marking ? <><Button size="lg" kind="primary" onPress={settle}>Count it</Button><Button size="lg" kind="quiet" onPress={() => setG({ ...g, passes: 0, dead: [] })}>Play on</Button></>
    : g.over ? <Button size="lg" kind="primary" onPress={() => fresh(n)}>New game</Button> : <><Button size="lg" kind="outline" onPress={pass}>Pass</Button><Button size="lg" kind="quiet" icon="undo" label="Take back" off={!past.length} onPress={() => { setG(past.at(-1)); setPast(past.slice(0, -1)); setNo('') }} /></>
  const sizes = <Row gap={4}>{[9, 13].map(k => <Button key={k} size="lg" kind={k === n ? 'plain' : 'quiet'} label={`New ${k} by ${k}`} onPress={() => fresh(k)}>{k} × {k}</Button>)}</Row>
  const rules = <Text size={15} color="muted" leading={1.55}>{marking ? 'Both passed. Press stones that cannot live to lift them, then count: stones on the board and the points they enclose.' : 'Surround more of the board than the other side. A group with no free point beside it is taken. Two passes end the game.'}</Text>
  const log = <Col w="fill" gap={5}>{games.slice(-3).reverse().map(r => <Row key={r.id} w="fill"><Text size={14} grow>{r.black > r.white ? 'Black' : 'White'} by {Math.abs(r.black - r.white)}</Text><Text size={14} color="muted">{r.size} × {r.size}</Text></Row>)}</Col>
  return small ? (
    <Col w="fill" minH={screen.height} align="center" gap={14} pad={[8, 16]}>
      <Row w="fill" gap={12} align="start" pad={[10, 0]}>{seat(1)}{seat(2)}</Row>{board}<Row w="fill" gap={6} pad={[10, 0]}>{tools}<Space />{!marking && empty | g.over ? sizes : null}</Row><Col w="fill" gap={16} pad={[12, 0]}>{rules}{log}</Col>
    </Col>
  ) : (
    <Row w="fill" h={screen.height} justify="center" align="stretch" gap={44} pad={[20, 35]}>
      <Col w={196} gap={22}><Text size={17} weight={600}>Go</Text>{rules}<Space />{seat(1)}</Col>{board}<Col w={196} gap={22}>{seat(2)}<Space />{log}<Row gap={8}>{tools}</Row>{sizes}</Col>
    </Row>
  )
}
