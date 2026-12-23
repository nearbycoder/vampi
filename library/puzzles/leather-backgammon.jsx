export const page = { title: 'Leather backgammon', icon: 'dice', about: 'The race home, against the machine, first to five', style: {
  dark: true, colors: { bg: '#3c1216', surface: '#54191e', raised: '#6d262b', line: '#8d4a45', text: '#f6e7cf', muted: '#d2a898', accent: '#e9c07a', onAccent: '#3c1216' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 24, card: 12 } } }
export const samples = { './matches': [{ you: 5, them: 3 }, { you: 2, them: 5 }] }

// Points 0 to 23. You (+) go down to 0 and enter from 24; the machine (-) goes up and enters from -1.
const START = Array(24).fill(0).with(23, 2).with(12, 5).with(7, 3).with(5, 5).with(0, -2).with(11, -5).with(16, -3).with(18, -5)
const fresh = { b: START, bar: [0, 0], off: [0, 0] }, sign = p => p ? -1 : 1
const home = (s, p) => !s.bar[p] && s.b.every((n, i) => n * sign(p) <= 0 || (p ? i > 17 : i < 6))
function step(s, p, from, d) {
  const g = sign(p), entry = p ? -1 : 24, to = from - g * d
  if (s.bar[p] ? from !== entry : from === entry || !(s.b[from] * g > 0)) return null
  if (to < 0 || to > 23) {
    if (!home(s, p)) return null
    if ((p ? to > 24 : to < -1) && s.b.some((n, i) => n * g > 0 && (p ? i < from : i > from))) return null
    return { b: s.b.with(from, s.b[from] - g), bar: s.bar, off: s.off.with(p, s.off[p] + 1) }
  }
  if (s.b[to] * g < -1) return null
  const b = [...s.b], hit = s.b[to] * g === -1; let bar = s.bar
  if (from === entry) bar = bar.with(p, bar[p] - 1); else b[from] -= g
  if (hit) { b[to] = g; bar = bar.with(1 - p, bar[1 - p] + 1) } else b[to] += g
  return { b, bar, off: s.off }
}
// Every whole play: as many dice as can be used, and the larger one if only one can.
function plays(s, p, dice) {
  let best = 0; const out = new Map(), twin = dice.length > 1 && dice[0] === dice[1], seen = new Set()
  const go = (at, left, moves) => {
    const key = at.b.join() + '|' + at.bar.join() + '|' + left.length + (twin ? '' : left.join())
    if (seen.has(key)) return
    seen.add(key); let any = false
    for (const d of twin ? left.slice(0, 1) : left) for (let i = -1; i < 25; i++) { const n = step(at, p, i, d); if (!n) continue; any = true; const k = left.indexOf(d); go(n, left.filter((_, j) => j !== k), [...moves, [i, d]]) }
    if (!any && moves.length >= best) { if (moves.length > best) { best = moves.length; out.clear() } out.set(key, { s: at, moves }) }
  }
  go(s, dice, [])
  let l = [...out.values()].filter(q => q.moves.length)
  if (best === 1 && dice.length === 2 && !twin) { const big = Math.max(...dice); if (l.some(q => q.moves[0][1] === big)) l = l.filter(q => q.moves[0][1] === big) }
  return l
}
// What may be moved now: any single step that still leaves the longest play open.
function steps(s, p, dice) {
  const most = plays(s, p, dice)[0]?.moves.length ?? 0, o = []
  if (!most) return o
  for (const d of new Set(dice)) for (let i = -1; i < 25; i++) { const n = step(s, p, i, d); if (!n) continue; const k = dice.indexOf(d), rest = dice.filter((_, j) => j !== k); if (1 + (rest.length ? plays(n, p, rest)[0]?.moves.length ?? 0 : 0) === most && !(most === 1 && dice.length === 2 && d < Math.max(...dice) && plays(s, p, dice).every(q => q.moves[0][1] !== d))) o.push({ from: i, d, to: Math.max(-1, Math.min(24, i - sign(p) * d)), s: n }) }
  return o
}
const pips = (s, p) => s.b.reduce((t, n, i) => t + (n * sign(p) > 0 ? Math.abs(n) * (p ? 24 - i : i + 1) : 0), s.bar[p] * 25)
function worth(s) { // for the machine: ahead in the race, points held, few lone men in reach
  let v = pips(s, 0) - pips(s, 1) + s.bar[0] * 9 + s.off[1] * 3, wall = 0
  const back = s.bar[0] ? 24 : s.b.findLastIndex(n => n > 0)
  for (let i = 0; i < 24; i++) {
    const n = -s.b[i]
    if (n >= 2) { v += i > 17 ? 5 : i > 11 ? 3 : i > 5 ? 1.5 : 2; wall++; if (wall > 2) v += 2.5; if (n > 3) v -= (n - 3) * 1.2 } else wall = 0
    if (n === 1 && back > i) { let near = 0; for (let k = 1; k <= 12; k++) if (i + k < 24 ? s.b[i + k] > 0 : i + k === 24 && s.bar[0]) near += k < 7 ? 11 : 3; v -= Math.min(near, 28) / 36 * (i + 7) }
  }
  return v
}
const roll = () => { const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6); return a === b ? [a, a, a, a] : [a, b] }
const deal = (score, turn = 0) => ({ ...fresh, turn, dice: [], cast: [], back: [], score, won: null })
const FIRST = { ...deal([1, 2]), dice: [5, 3], cast: [5, 3] }

export default function LeatherBackgammon() {
  const [g, setG] = useSaved('board', FIRST)
  const [pick, setPick] = useState(null)
  const matches = useRecords('./matches')
  const { b, bar, off, turn, dice, cast, score, won } = g, over = won !== null, match = Math.max(...score) >= 5, small = screen.narrow
  const can = useMemo(() => turn === 0 && dice.length && !over ? steps(g, 0, dice) : [], [g]), from = bar[0] ? 24 : pick, goes = can.filter(m => m.from === from)
  const finish = n => {
    const p = n.off.findIndex(v => v === 15); if (p < 0) return n
    const points = n.off[1 - p] ? 1 : 2, now = n.score.with(p, n.score[p] + points)
    if (Math.max(...now) >= 5) matches.add({ you: now[0], them: now[1] })
    return { ...n, won: p, points, score: now }
  }
  const play = m => { const n = finish({ ...g, ...m.s, dice: dice.filter((_, i) => i !== dice.indexOf(m.d)), back: [...g.back, { b, bar, off, dice }] }); setG(n); setPick(null) }
  const pass = () => { setG({ ...g, turn: 1 - turn, dice: [], cast: [], back: [] }); setPick(null) }
  const cup = () => { const d = roll(); setG({ ...g, dice: d, cast: d, back: [] }) }
  const undo = () => { const l = g.back.at(-1); if (l && !over) { setG({ ...g, ...l, back: g.back.slice(0, -1) }); setPick(null) } }
  // The machine throws, then moves its men one at a time.
  useInterval(() => {
    if (!cast.length) { cup(); return }
    const plan = g.plan ?? plays(g, 1, dice).map(q => [worth(q.s) + (q.s.off[1] - off[1]) * 6, q.moves]).reduce((a, q) => !a || q[0] > a[0] ? q : a, null)?.[1] ?? []
    if (!plan.length) { setG({ ...g, plan: undefined, turn: 0, dice: [], cast: [], back: [] }); return }
    const [i, d] = plan[0], rest = plan.slice(1)
    setG(finish({ ...g, ...step(g, 1, i, d), dice: dice.filter((_, k) => k !== dice.indexOf(d)), plan: rest }))
  }, turn === 1 && !over ? 620 : null)
  useKey('space', () => { if (turn === 0 && !over && !cast.length) cup(); else if (turn === 0 && !over && !can.length) pass() }); useKey('z', undo)
  const W = small ? screen.width : Math.min(screen.width - 40, 1180), H = small ? 470 : screen.height - 170, rim = small ? 9 : 26, col = (W - rim * 2) / 14, r = Math.min(col * 0.46, (H - rim * 2) / 24), high = (H - rim * 2) * 0.41
  const X = i => rim + col * ((i < 12 ? 11 - i : i - 12) + ((i < 12 ? i < 6 : i > 17) ? 1 : 0) + 0.5), low = i => i < 12, bx = rim + col * 6.5, tx = rim + col * 13.5
  const spot = (i, k, n) => { const gap = Math.min(r * 2, (high * 1.04 - r) / Math.max(1, n - 1)); return low(i) ? H - rim - r - k * gap : rim + r + k * gap }
  const press = e => {
    if (turn || over || !dice.length) return
    const c = Math.floor((e.x - rim) / col), t = c >= 13 ? -1 : c === 6 ? 24 : (() => { const q = c > 6 ? c - 1 : c; return e.y > H / 2 ? 11 - q : 12 + q })()
    const m = goes.filter(q => q.to === t).sort((x, y) => x.d - y.d)[0]
    if (m) { play(m); return }
    setPick(can.some(q => q.from === t) && t !== pick ? t : null)
  }
  const man = (x, y, p, key, lit) => <Fragment key={key}><Circle cx={x + 1.5} cy={y + 3} r={r} fill="#200608" opacity={0.45} /><Circle cx={x} cy={y} r={r - 0.5} fill={p ? { from: '#4a3a36', to: '#1a1110', angle: 145 } : { from: '#fff8e8', to: '#dcc59a', angle: 145 }} stroke={lit ? '#e9c07a' : p ? '#0d0706' : '#b1935e'} strokeW={lit ? 3 : 1} /><Circle cx={x} cy={y} r={r * 0.62} stroke={p ? '#6b5650' : '#c4a873'} strokeW={1.2} /></Fragment>
  const die = (x, y, v, used, p) => { const s = small ? 30 : 46, dots = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]][v]; return <Fragment key={'d' + x}><Rect x={x - s / 2} y={y - s / 2} w={s} h={s} r={s * 0.18} fill={p ? '#241716' : '#fbf0d9'} opacity={used ? 0.35 : 1} />{dots.map(([a, c], i) => <Circle key={i} cx={x + a * s * 0.26} cy={y + c * s * 0.26} r={s * 0.085} fill={p ? '#f6e7cf' : '#3c1216'} opacity={used ? 0.35 : 1} />)}</Fragment> }
  const shown = cast.map((v, i) => [v, i >= dice.length]), order = cast.length === 2 && dice.length === 1 ? [[cast[0], cast[0] !== dice[0]], [cast[1], cast[0] === dice[0]]] : shown
  const board = (
    <Draw w={W} h={H} label="Board" cursor="pointer" onPress={press}>
      <Rect x={0} y={0} w={W} h={H} r={small ? 0 : 16} fill="#6b1f25" />{!small && <Rect x={9} y={9} w={W - 18} h={H - 18} r={10} stroke="#d9a878" strokeW={2} dash={[8, 6]} />}
      {[0, 7].map(c => <Rect key={c} x={rim + c * col} y={rim} w={col * 6} h={H - rim * 2} fill="#c79a6b" />)}<Rect x={rim + col * 13 + 5} y={rim} w={col - 5} h={H - rim * 2} fill="#481419" />
      {b.map((_, i) => { const x = X(i), y = low(i) ? H - rim : rim, tip = low(i) ? y - high : y + high, on = goes.some(m => m.to === i); return <Fragment key={'p' + i}><Poly points={[[x - col / 2 + 1, y], [x, tip], [x + col / 2 - 1, y]]} closed fill={i % 2 ? '#7c2329' : '#f0dfbd'} />{on && <Circle cx={x} cy={low(i) ? tip - 12 : tip + 12} r={small ? 5 : 8} fill="#fff3d6" stroke="#7c2329" strokeW={2} />}</Fragment> })}
      {b.flatMap((n, i) => Array.from({ length: Math.abs(n) }, (_, k) => man(X(i), spot(i, k, Math.abs(n)), n < 0 ? 1 : 0, i + '-' + k, n > 0 && k === n - 1 && (pick === i || (pick === null && can.some(m => m.from === i))))))}
      {[0, 1].flatMap(p => Array.from({ length: bar[p] }, (_, k) => man(bx, H / 2 + (p ? 1 : -1) * (r * 1.2 + k * r * 1.5), p, 'bar' + p + k, !p && k === bar[0] - 1 && can.length > 0)))}
      {[0, 1].flatMap(p => Array.from({ length: off[p] }, (_, k) => { const h = (H / 2 - rim - 16) / 15; return <Rect key={'o' + p + k} x={rim + col * 13 + 10} y={p ? rim + 4 + k * h : H - rim - 4 - (k + 1) * h} w={col - 15} h={h - 2} r={2} fill={p ? '#1a1110' : '#f3e3c1'} /> }))}
      {goes.some(m => m.to === -1) && <Rect x={rim + col * 13 + 7} y={H / 2} w={col - 9} h={H / 2 - rim} r={4} stroke="#fff3d6" strokeW={3} />}
      {order.map(([v, used], i) => die(rim + col * (turn ? 3 : 10) + (i - (order.length - 1) / 2) * (small ? 35 : 56), H / 2, v, used, turn))}
    </Draw>
  )
  const say = over ? `${won ? 'The machine takes' : 'You take'} ${g.points === 2 ? 'two points' : 'the game'}` : turn ? 'The machine to move' : !cast.length ? 'Your throw' : !can.length ? (dice.length ? 'No move left' : 'Done') : bar[0] ? 'Come in from the bar' : pick === null ? 'Your move' : 'Where to?'
  const act = over ? <Button kind="primary" size="lg" onPress={() => { setG(deal(match ? [0, 0] : score, won)); setPick(null) }}>{match ? 'New match' : 'Next game'}</Button> : <Button kind="primary" size="lg" off={turn === 1 || (cast.length > 0 && can.length > 0)} onPress={cast.length ? pass : cup}>{cast.length ? 'End turn' : 'Throw'}</Button>
  const tally = p => <Col gap={0} align={p && !small ? 'end' : 'start'}><Row gap={10} align="baseline"><Text size={small ? 34 : 50} leading={1}>{score[p]}</Text><Text size={15} color="muted">{p ? 'machine' : 'you'}</Text></Row><Text size={14} color="muted">{pips(g, p)} to run</Text></Col>
  const tools = <Row gap={8}>{act}<Button size="lg" kind="outline" off={!g.back.length || turn === 1 || over} onPress={undo}>Undo</Button></Row>
  const kept = `${matches.filter(m => m.you > m.them).length} of ${matches.length} matches won`
  return small
    ? <Col w="fill" minH={screen.height} gap={14}><Row w="fill" pad={[16, 16, 0, 16]} justify="between">{tally(1)}<Text size={14} color="muted">{kept}</Text></Row>{board}<Row w="fill" pad={[16, 0]} justify="between">{tally(0)}<Text size={19} align="right">{say}</Text></Row><Col w="fill" pad={[16, 0]}>{tools}</Col></Col>
    : <Col w="fill" minH={screen.height} align="center" justify="center" gap={16}>{board}<Row w={W} gap={40}>{tally(0)}<Col grow gap={2}><Text size={26}>{say}</Text><Text size={15} color="muted">First to five, two points if the other has not borne off a man. {kept}.</Text></Col>{tools}{tally(1)}</Row></Col>
}
