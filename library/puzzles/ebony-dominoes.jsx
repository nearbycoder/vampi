export const page = { title: 'Ebony dominoes', icon: 'dice', about: 'Double-six draw game, first to a hundred', style: {
  dark: false, colors: { bg: '#e9e6e1', surface: '#f7f5f2', raised: '#dbd6ce', line: '#bfb8ad', text: '#1b1a19', muted: '#69645c', accent: '#9c6b1f', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 6, card: 6 } } }
export const samples = { './games': [{ you: 104, them: 71, rounds: 6 }, { you: 58, them: 112, rounds: 7 }] }

const ALL = Array.from({ length: 7 }, (_, a) => Array.from({ length: a + 1 }, (_, b) => [a, b])).flat(), pips = l => l.reduce((s, [a, b]) => s + a + b, 0)
const same = (a, b) => a[0] === b[0] && a[1] === b[1]
function deal(score, rounds, rnd = Math.random) {
  const l = [...ALL]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] }
  const you = l.slice(0, 7), them = l.slice(7, 14), high = h => Math.max(...h.map(([a, b]) => a === b ? 100 + a : a + b))
  return { you, them, pile: l.slice(14), chain: [], turn: high(you) > high(them) ? 0 : 1, passed: 0, score, rounds, over: null }
}
let seed = 77; const FIRST = deal([24, 17], 2, () => (seed = seed * 16807 % 2147483647) / 2147483647)
const ends = c => c.length ? [c[0][0], c.at(-1)[1]] : []
const goes = (c, t) => !c.length ? [1] : [0, 1].filter(e => t.includes(ends(c)[e]))
const lay = (c, t, e) => { if (!c.length) return [t]; const v = ends(c)[e], [a, b] = t; return e ? [...c, a === v ? [a, b] : [b, a]] : [b === v ? [a, b] : [b, a], ...c] }
function after(g, chain, who, hand) {
  const n = { ...g, chain, [who ? 'them' : 'you']: hand, turn: 1 - who, passed: 0 }
  return hand.length ? n : finish(n, who)
}
// The one who goes out counts the other's dots; when nobody can go on, the lighter hand counts the difference.
function finish(g, who) {
  const a = pips(g.you), b = pips(g.them), win = who ?? (a === b ? null : a < b ? 0 : 1), pts = who === undefined ? Math.abs(a - b) : who ? a : b
  return { ...g, over: { win, pts, blocked: who === undefined }, score: g.score.map((s, k) => k === win ? s + pts : s) }
}
// Keeps a hand that can answer many numbers, and gets rid of heavy and double ones.
function choose(g) {
  let best = null
  for (const t of g.them) for (const e of goes(g.chain, t)) {
    const chain = lay(g.chain, t, e), rest = g.them.filter(q => q !== t), open = ends(chain), known = v => rest.concat(chain).filter(q => q.includes(v)).length
    const s = t[0] + t[1] + (t[0] === t[1] ? 5 : 0) + rest.filter(q => q.some(v => open.includes(v))).length * 4 + known(open[0]) * 1.5 + known(open[1]) * 1.5
    if (!best || s > best.s) best = { t, e, s }
  }
  return best
}

const DOTS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]]
const Tile = ({ x, y, u, t, up = false, back = false, lit = false }) => { // x, y is the middle; u is half its length
  const w = up ? u : u * 2, h = up ? u * 2 : u, m = u * 0.03, half = s => up ? [x, y + s * u / 2] : [x + s * u / 2, y]
  return (
    <Fragment>
      <Rect x={x - w / 2 + m + 2} y={y - h / 2 + m + 4} w={w - 2 * m} h={h - 2 * m} r={u * 0.14} fill="#4a4238" opacity={0.3} motion="smooth" /><Rect x={x - w / 2 + m} y={y - h / 2 + m} w={w - 2 * m} h={h - 2 * m} r={u * 0.14} fill={{ from: '#3b3836', to: '#141312', angle: 150 }} stroke={lit ? '#d9a441' : '#000000'} strokeW={lit ? 2.5 : 1} motion="smooth" />
      {back ? <Circle cx={x} cy={y} r={u * 0.13} stroke="#c8973f" strokeW={1.5} /> : <>
        {up ? <Line x1={x - u * 0.34} x2={x + u * 0.34} y1={y} y2={y} stroke="#c8973f" strokeW={Math.max(1, u * 0.035)} motion="smooth" /> : <Line x1={x} x2={x} y1={y - u * 0.34} y2={y + u * 0.34} stroke="#c8973f" strokeW={Math.max(1, u * 0.035)} motion="smooth" />}
        {[0, 1].flatMap(k => { const [cx, cy] = half(k ? 1 : -1); return DOTS[t[k]].map(([a, b], i) => <Circle key={k + '-' + i} cx={cx + (up ? a : b) * u * 0.25} cy={cy + (up ? b : a) * u * 0.25} r={u * 0.085} fill="#f4efe4" motion="smooth" />) })}
      </>}
    </Fragment>
  )
}
// Lays the chain out in rows that turn back at the edge; doubles lie across. Units are half tiles.
function snake(chain, wide) {
  const out = []; let x = 0, y = 0, dir = 1, turned = true
  chain.forEach((t, i) => {
    const room = dir > 0 ? wide - x : x, dbl = t[0] === t[1]
    if (room < 2) { out.push({ t, up: true, x: x - dir * 0.5, y: y + 1.5 }); y += 3; dir = -dir; turned = true; return }
    if (dbl && room >= 3 && !turned) { out.push({ t, up: true, x: x + dir * 0.5, y }); x += dir; return }
    out.push({ t: dir > 0 ? t : [t[1], t[0]], up: false, x: x + dir, y }); x += dir * 2; turned = false
  })
  return out
}

export default function EbonyDominoes() {
  const [g, setG] = useSaved('table', FIRST)
  const [pick, setPick] = useState(null)
  const games = useRecords('./games')
  const { you, them, pile, chain, turn, over, score } = g, mine = turn === 0 && !over, fits = you.filter(t => goes(chain, t).length), won = Math.max(...score) >= 100
  const save = n => { if (n.over && Math.max(...n.score) >= 100) games.add({ you: n.score[0], them: n.score[1], rounds: n.rounds }); setG(n); setPick(null) }
  const play = (t, e) => save(after(g, lay(chain, t, e), 0, you.filter(q => !same(q, t))))
  const press = t => { if (!mine) return; const e = goes(chain, t); if (!e.length) return; if (e.length === 1 || ends(chain)[0] === ends(chain)[1]) play(t, e.at(-1)); else setPick(pick && same(pick, t) ? null : t) }
  const pass = () => save(g.passed ? finish(g) : { ...g, turn: 1 - turn, passed: 1 })
  useInterval(() => { const c = choose(g); if (c) save(after(g, lay(chain, c.t, c.e), 1, them.filter(q => q !== c.t))); else if (pile.length) setG({ ...g, them: [...them, pile[0]], pile: pile.slice(1) }); else pass() }, turn === 1 && !over ? 650 : null)
  const next = () => save(deal(won ? [0, 0] : score, won ? 1 : g.rounds + 1))
  const small = screen.narrow, W = screen.width, H = small ? 400 : screen.height - 292, u = small ? 25 : 46, wide = Math.floor((W - (small ? 24 : 90)) / u), l = snake(chain, wide), xs = l.flatMap(p => [p.x - (p.up ? 0.5 : 1), p.x + (p.up ? 0.5 : 1)]), ys = l.flatMap(p => [p.y - (p.up ? 1 : 0.5), p.y + (p.up ? 1 : 0.5)])
  const z = l.length ? Math.min(u, (H - 20) / (Math.max(...ys) - Math.min(...ys))) : u, ox = W / 2 - (l.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : 0) * z, oy = H / 2 - (l.length ? (Math.min(...ys) + Math.max(...ys)) / 2 : 0) * z
  const ringed = pick && [l[0], l.at(-1)]
  const table = (
    <Draw w={W} h={H} label="Table" onPress={e => { if (!pick) return; const d = ringed.map(p => (ox + p.x * z - e.x) ** 2 + (oy + p.y * z - e.y) ** 2); play(pick, d[0] < d[1] ? 0 : 1) }}>
      {['M-20 90C200 10 320 180 560 96S980 20 1240 150', 'M-20 300C160 380 300 250 520 330S900 420 1240 280', 'M300 -10C360 120 270 210 400 330S520 480 470 560', 'M880 -10C820 90 930 190 860 300S960 460 900 560'].map((d, k) => <Path key={k} d={d} stroke="#b9b2a8" strokeW={k % 2 ? 1 : 2.4} opacity={0.38} />)}
      {!chain.length && <Label x={W / 2} y={H / 2} anchor="center" base="middle" size={small ? 17 : 22} color="muted">{turn ? 'The machine opens' : 'You open with any tile'}</Label>}
      {l.map(({ t, up, x, y }) => <Tile key={[...t].sort().join()} x={ox + x * z} y={oy + y * z} u={z} t={t} up={up} />)}
      {pick && ringed.map((p, k) => <Circle key={'r' + k} cx={ox + p.x * z} cy={oy + p.y * z} r={z * 1.25} stroke="accent" strokeW={3} dash={[6, 6]} />)}
    </Draw>
  )
  const hu = small ? Math.min(44, (W - 20) / Math.max(7, Math.ceil(you.length / (you.length > 7 ? 2 : 1))) - 4) : Math.min(62, (W - 420) / Math.max(7, you.length)), two = small && you.length > 7, perRow = two ? Math.ceil(you.length / 2) : you.length, hw = small ? W : W - 440, hh = small ? (two ? 4.3 : 2.3) * hu + 12 : 150
  const spot = i => [hw / 2 + (i % perRow - (Math.min(perRow, you.length - Math.floor(i / perRow) * perRow) - 1) / 2) * (hu + (small ? 3 : 5)), (small ? hu * 1.15 : 80) + Math.floor(i / perRow) * hu * 2.1]
  const hand = (
    <Draw w={hw} h={hh} label="Your tiles" cursor="pointer" onPress={e => { const i = you.findIndex((_, k) => Math.abs(spot(k)[0] - e.x) < hu / 2 + 2 && Math.abs(spot(k)[1] - e.y) < hu + 6); if (i >= 0) press(you[i]) }}>
      {you.map((t, i) => { const ok = mine && goes(chain, t).length > 0; return <Tile key={t.join()} x={spot(i)[0]} y={spot(i)[1] - (ok && !small ? 9 : 0)} u={hu} t={t} up lit={ok} /> })}
    </Draw>
  )
  const say = over ? (won ? (score[0] > score[1] ? 'You win the game' : 'The machine wins the game') : over.win === null ? 'Blocked, and level' : `${over.blocked ? 'Blocked. ' : ''}${over.win ? 'Machine takes' : 'You take'} ${over.pts}`) : turn ? 'The machine is thinking' : pick ? 'Which end?' : fits.length ? 'Your turn' : pile.length ? 'Nothing fits, draw a tile' : 'Nothing fits'
  const act = over ? <Button kind="primary" size="lg" onPress={next}>{won ? 'New game' : 'Next round'}</Button> : pile.length ? <Button size="lg" kind={mine && !fits.length ? 'primary' : 'outline'} off={!mine || fits.length > 0} onPress={() => setG({ ...g, you: [...you, pile[0]], pile: pile.slice(1) })}>{`Draw, ${pile.length} left`}</Button> : <Button size="lg" kind={mine && !fits.length ? 'primary' : 'outline'} off={!mine || fits.length > 0} onPress={pass}>Pass</Button>
  const wins = games.filter(q => q.you > q.them).length
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" h={small ? 96 : 132} pad={small ? [16, 0] : [44, 0]} gap={small ? 14 : 40}>
        <Col gap={0}><Text size={small ? 40 : 64} weight={300} leading={1}>{score[1]}</Text><Text size={14} color="muted">machine</Text></Col>
        <Draw grow h={small ? 40 : 70}>{({ w }) => { const v = small ? 17 : 32, gap = Math.min(v + 5, (w - v) / Math.max(1, them.length - 1)); return over && !small ? them.map((t, i) => <Tile key={i} x={v / 2 + 2 + i * gap} y={35} u={v} t={t} up />) : them.map((_, i) => <Tile key={i} x={v / 2 + 2 + i * gap} y={small ? 20 : 35} u={v} t={[0, 0]} up back />) }}</Draw>
        <Text size={14} color="muted" align="right">Round {g.rounds}{small ? '' : `, ${wins} of ${games.length} games won`}</Text>
      </Row>
      {table}
      {small ? <Col w="fill" gap={10} pad={[0, 0, 16, 0]}><Row w="fill" pad={[16, 0]} gap={14}><Text size={40} weight={300} leading={1}>{score[0]}</Text><Text grow size={16} weight={600}>{say}</Text>{act}</Row>{hand}</Col>
        : <Row w="fill" h={160} pad={[0, 44, 0, 44]} gap={24}><Col gap={0} w={110}><Text size={64} weight={300} leading={1}>{score[0]}</Text><Text size={14} color="muted">you</Text></Col>{hand}<Col w={180} gap={10} align="end"><Text size={16} weight={600} align="right">{say}</Text>{act}</Col></Row>}
    </Col>
  )
}
