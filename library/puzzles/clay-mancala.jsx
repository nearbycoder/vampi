export const page = { title: 'Clay mancala', icon: 'pot', about: 'Sow the bowls, gather more than half', style: {
  dark: true, colors: { bg: '#3a1f17', surface: '#4a2a1f', raised: '#5a3526', line: '#7b4c37', text: '#f6e3cf', muted: '#cfa88d', accent: '#e8a13c', onAccent: '#2b140c' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 30, card: 24 } } }
export const samples = { './games': [{ skill: 'Steady', you: 27, it: 21 }, { skill: 'Steady', you: 19, it: 29 }] }

// Bowls 0 to 5 are yours and 6 is your store; 7 to 12 and 13 are the machine's. Seeds go round in that order.
const START = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], SEEDS = ['#f1d9a8', '#7fb5a6', '#d9593a', '#e8a13c', '#c9b7e0', '#f6efe4']
const mine = (i, who) => who === 1 ? i < 6 : i > 6 && i < 13
function sow(b, i, who) {
  const n = [...b], steps = [], store = who === 1 ? 6 : 13, skip = who === 1 ? 13 : 6
  let hand = n[i], at = i
  n[i] = 0; steps.push([...n])
  while (hand) { at = (at + 1) % 14; if (at === skip) continue; n[at]++; hand--; steps.push([...n]) }
  if (mine(at, who) && n[at] === 1 && n[12 - at]) { n[store] += n[12 - at] + 1; n[at] = 0; n[12 - at] = 0; steps.push([...n]) }
  const a = n.slice(0, 6).reduce((s, v) => s + v, 0), z = n.slice(7, 13).reduce((s, v) => s + v, 0), end = !a || !z
  if (end) { for (let k = 0; k < 13; k++) if (k !== 6) n[k] = 0; n[6] += a; n[13] += z; steps.push([...n]) }
  return { b: n, steps, next: at === store ? who : 3 - who, end }
}
const open = (b, who) => [0, 1, 2, 3, 4, 5].map(k => who === 1 ? 5 - k : 12 - k).filter(i => b[i])
function look(b, who, deep, low, high) { // worth to `who`, the side to move
  if (!deep) return (b[13] - b[6]) * (who === 2 ? 1 : -1)
  for (const i of open(b, who)) {
    const s = sow(b, i, who), v = s.end ? (s.b[13] - s.b[6]) * (who === 2 ? 100 : -100) : s.next === who ? look(s.b, who, deep - 1, low, high) : -look(s.b, 3 - who, deep - 1, -high, -low)
    if (v > low) low = v
    if (low >= high) break
  }
  return low
}
function answer(b, skill) {
  let best = -1, top = -1e6
  for (const i of open(b, 2)) {
    const s = sow(b, i, 2), deep = skill === 'Steady' ? 4 : 1, v = (s.end ? (s.b[13] - s.b[6]) * 100 : s.next === 2 ? look(s.b, 2, deep, -1e6, 1e6) : -look(s.b, 1, deep, -1e6, 1e6)) + Math.random() * (skill === 'Steady' ? 0.5 : 5)
    if (v > top) { top = v; best = i }
  }
  return best
}

export default function ClayMancala() {
  const [g, setG] = useSaved('game', { b: START, turn: 1, end: false })
  const [skill, setSkill] = useSaved('skill', 'Steady')
  const [show, setShow] = useState([])
  const games = useRecords('./games')
  const b = show[0] ?? g.b, was = useRef(START), busy = show.length > 0
  useInterval(() => { was.current = b; setShow(show.slice(1)) }, busy ? 170 : null)
  const move = i => {
    if (busy || g.end || !g.b[i] || !mine(i, g.turn)) return
    const s = sow(g.b, i, g.turn)
    was.current = g.b; setShow(s.steps); setG({ b: s.b, turn: s.next, end: s.end })
    if (s.end) games.add({ skill, you: s.b[6], it: s.b[13] })
  }
  useInterval(() => move(answer(g.b, skill)), g.turn === 2 && !busy && !g.end ? 600 : null)
  const start = k => { setSkill(k); setShow([]); setG({ b: START, turn: 1, end: false }) }
  useKey('*', k => { if (/^[1-6]$/.test(k) && g.turn === 1) move(Number(k) - 1) })
  const small = screen.narrow, w = small ? screen.width - 20 : screen.width - 72, h = small ? 620 : Math.min(400, screen.height - 330), long = small ? h : w, wide = small ? w : h
  const step = long / 8.4, r = Math.min(step * 0.43, wide * 0.2)
  // Along the board and across it; a phone stands the same board on its end.
  const at = i => { const store = i === 6 || i === 13, a = store ? (i === 6 ? long - step * 0.75 : step * 0.75) : i < 6 ? step * (1.95 + i * 0.9) : step * (1.95 + (12 - i) * 0.9), c = store ? wide / 2 : wide * (i < 6 ? 0.735 : 0.265); return small ? [wide - c, a] : [a, c] }
  const press = e => { let best = 0; for (let i = 1; i < 13; i++) if (Math.hypot(at(i)[0] - e.x, at(i)[1] - e.y) < Math.hypot(at(best)[0] - e.x, at(best)[1] - e.y)) best = i; if (best !== 6 && g.turn === 1) move(best) }
  const say = busy ? 'Sowing' : g.end ? (g.b[6] === g.b[13] ? 'Twenty-four each' : g.b[6] > g.b[13] ? 'You gathered more' : 'The machine gathered more') : g.turn === 1 ? 'Your turn to sow' : 'The machine is counting'
  const bowl = i => {
    const [x, y] = at(i), store = i === 6 || i === 13, n = b[i], got = n > was.current[i], live = !busy && !g.end && g.turn === 1 && i < 6 && n > 0, rx = store && !small ? r * 0.92 : store ? wide * 0.36 : r, ry = store && !small ? wide * 0.36 : store ? r * 0.92 : r
    return (
      <Fragment key={i}>
        <Rect x={x - rx} y={y - ry} w={rx * 2} h={ry * 2} r={Math.min(rx, ry)} fill={{ from: '#7e3a22', to: '#a9532f' }} stroke={live ? '#f2b75c' : got ? '#ffe0a8' : '#8f4526'} strokeW={live ? 3 : 2} />
        {Array.from({ length: Math.min(n, 30) }, (_, k) => { const t = k * 2.4 + i, d = Math.sqrt((k + 0.4) / Math.max(6, Math.min(n, 30))), sr = Math.min(store ? r * 0.19 : r * 0.21, 13), X = x + Math.cos(t) * d * (rx - sr * 1.6), Y = y + Math.sin(t) * d * (ry - sr * 1.6); return <Fragment key={k}><Circle cx={X + 1} cy={Y + 2.5} r={sr} fill="#451a0c" opacity={0.6} /><Circle cx={X} cy={Y} r={sr} fill={SEEDS[(k * 7 + i * 3) % 6]} /></Fragment> })}
        {!store && <Label x={small ? (i < 6 ? x + r + 20 : x - r - 20) : x} y={small ? y : i < 6 ? y + r + 22 : y - r - 14} anchor="center" base="middle" size={19} weight={600} color="#4a1c0c">{n}</Label>}
      </Fragment>
    )
  }
  const vs = games.filter(x => x.skill === skill)
  const total = (n, l) => <Col gap={0} align={l === 'You' ? 'end' : 'start'}><Text size={small ? 54 : 120} weight={200} leading={0.95} track={-3} color={l === 'You' ? 'accent' : 'text'}>{n}</Text><Text size={16} color="muted">{l}</Text></Col>
  const board = (
    <Draw w={w} h={h} label="Mancala board" cursor="pointer" onPress={press}>
      <Rect x={0} y={8} w={w} h={h - 8} r={Math.min(w, h) * 0.24} fill="#23100a" /><Rect x={0} y={0} w={w} h={h - 10} r={Math.min(w, h) * 0.24} fill={{ from: '#d07a4c', to: '#b45d34', angle: 165 }} />
      <Rect x={9} y={9} w={w - 18} h={h - 28} r={Math.min(w, h) * 0.22} stroke="#e39a6c" strokeW={2} dash={[2, 9]} />
      {b.map((_, i) => bowl(i))}
    </Draw>
  )
  const tools = <Row gap={8} wrap justify={small ? 'center' : 'start'}>{g.end && <Button size="lg" kind="primary" onPress={() => start(skill)}>Play again</Button>}{['Gentle', 'Steady'].map(k => <Button key={k} size="lg" kind={k === skill && !g.end ? 'plain' : 'quiet'} onPress={() => start(k)} label={`New ${k} game`}>{k}</Button>)}</Row>
  return small ? (
    <Col w="fill" minH={screen.height} align="center" gap={14} pad={[10, 16]}>
      <Row w="fill" pad={[12, 0]} align="start" justify="between">{total(b[13], 'Machine')}<Text size={18} weight={500} align="center" maxW={130}>{say}</Text>{total(b[6], 'You')}</Row>{board}{tools}
      <Text size={14} color="muted" align="center">{vs.filter(x => x.you > x.it).length} of {vs.length} won. Press one of your bowls, on the left.</Text>
    </Col>
  ) : (
    <Col w="fill" h={screen.height} pad={[36, 34]} justify="between">
      <Row w="fill" align="start" justify="between">{total(b[13], 'Machine')}<Col align="center" gap={10} pad={[0, 14]}><Text size={30} weight={500}>{say}</Text><Text size={15} color="muted" align="center" maxW={470} leading={1.5}>Lift a bowl from your near row and sow one seed in each that follows. End in your store and sow again; end in an empty bowl of yours and take what lies across.</Text></Col>{total(b[6], 'You')}</Row>
      {board}
      <Row w="fill" justify="between">{tools}<Text size={15} color="muted">{vs.filter(x => x.you > x.it).length} of {vs.length} won against the {skill.toLowerCase()} machine</Text></Row>
    </Col>
  )
}
