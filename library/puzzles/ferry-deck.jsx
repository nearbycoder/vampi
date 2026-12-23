export const page = { title: 'Ferry deck', icon: 'truck', about: 'Shunt the cars and let the red one off', style: {
  dark: false, colors: { bg: '#0f8f94', surface: '#ffffff', raised: '#e3efee', line: '#b9cfce', text: '#07363a', muted: '#d6f1ef', accent: '#e4272b', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 10, card: 10 } } }
export const samples = { './crossings': [{ n: 1, moves: 5 }, { n: 2, moves: 8 }] }

// Each car: h or v, its length, its lane, and where it stands. The first is the red one. The number is the fewest moves.
const DECKS = [[5, 'h220 v221 v342 h214 v210 v232 v352'], [6, 'h222 v224 v310 v353 h250 v251 h202 h212 v241 h204'], [7, 'h222 v350 v303 v214 v230 h254 h232 v311 v240 v234 v201 v242'], [8, 'h222 h204 v341 v333 h254 v224 v351'], [9, 'h220 h311 v241 v352 v234 h254 v204 h251 v250 h203 h233 v222'], [10, 'h221 h343 h350 v200 v213 v340 v302 v223 v232'], [11, 'h221 v254 v300 v232 h240 h203 h252 v252 h250 v220 h242'], [12, 'h222 v223 h212 v202 h253 v311 h234 v340 h251 h240 v233'], [13, 'h220 h333 h204 h202 v210 h342 v313 h252 v222 v303 h214 v254'], [14, 'h220 v331 h201 h203 v243 h353 v214 h230 v200 h242'], [16, 'h220 h214 h233 h212 v352 v200 h202 h254 v313 v234 h204 v322'], [17, 'h220 v230 h340 v353 h214 v222 v200 v220'], [18, 'h220 v340 v214 v200 h342 h211 v222 v252 h201 h230 v254']]
const cars = n => DECKS[n - 1][1].split(' ').map(s => ({ v: s[0] === 'v', l: Number(s[1]), f: Number(s[2]), p: Number(s[3]) }))
const PAINT = ['#e4272b', '#f3b61f', '#2f5fb3', '#f2f0ea', '#3a8f5c', '#28343b', '#ef7d2d', '#7fb8d8', '#a43e6b', '#c9ccc6', '#6d8f2f', '#5a4a8c']
const load = n => ({ n, at: cars(n).map(c => c.p), moves: 0, back: [], last: -1 })

export default function FerryDeck() {
  const [g, setG] = useSaved('deck', load(1))
  const [hold, setHold] = useState(null)
  const runs = useRecords('./crossings')
  const all = useMemo(() => cars(g.n), [g.n]), off = g.at[0] === 4, rec = runs.find(r => r.n === g.n), fewest = DECKS[g.n - 1][0]
  const spot = (k, q, p) => all[k].v ? (p + q) * 6 + all[k].f : all[k].f * 6 + p + q
  const full = new Map(); all.forEach((c, k) => { for (let q = 0; q < c.l; q++) full.set(spot(k, q, g.at[k]), k) })
  const range = k => { let a = g.at[k], b = a; while (a > 0 && !full.has(spot(k, 0, a - 1))) a--; while (b + all[k].l < 6 && !full.has(spot(k, all[k].l - 1, b + 1))) b++; return [a, b] }
  const put = (k, p) => {
    if (p === g.at[k] || off) return
    const same = g.last === k, moves = g.moves + (same ? 0 : 1), at = g.at.with(k, p)
    // Pushing the same car on is still one move.
    setG({ ...g, at, moves, last: k, back: [...g.back, [g.at, g.moves, g.last]].slice(-200) })
    if (at[0] === 4) { if (!rec) runs.add({ n: g.n, moves }); else if (moves < rec.moves) runs.put(rec.id, { moves }) }
  }
  const small = screen.narrow, c = small ? (screen.width - 66) / 6 : Math.min((screen.height - 130) / 6, (screen.width - 620) / 6, 108), rim = small ? 14 : 34, W = c * 6 + rim * 2, H = c * 6 + rim * 2
  const car = e => { const x = Math.floor((e.x - rim) / c), y = Math.floor((e.y - rim) / c); return x < 0 || y < 0 || x > 5 || y > 5 ? undefined : full.get(y * 6 + x) }
  const drag = e => {
    if (e.phase === 'start') { const k = car(e); setHold(k === undefined || off ? null : { k, d: 0 }); return }
    if (!hold) return
    const [a, b] = range(hold.k), p = Math.max(a, Math.min(b, g.at[hold.k] + (all[hold.k].v ? e.dy : e.dx) / c))
    if (e.phase === 'end') { put(hold.k, Math.round(p)); setHold(null) } else setHold({ k: hold.k, d: p - g.at[hold.k] })
  }
  const press = e => { // a press on the front or back half sends the car as far as it goes that way
    const k = car(e); if (k === undefined) return
    const q = all[k], along = ((q.v ? e.y : e.x) - rim) / c - g.at[k], [a, b] = range(k), way = b === g.at[k] ? -1 : a === g.at[k] ? 1 : along * 2 > q.l ? 1 : -1
    put(k, way > 0 ? b : a)
  }
  const deck = (
    <Draw w={W + (small ? 26 : 90)} h={H} label="Car deck" cursor="pointer" onPress={press} onDrag={drag}>
      <Rect x={5} y={9} w={W} h={H - 9} r={rim} fill="#075c61" opacity={0.6} /><Rect x={0} y={0} w={W} h={H - 9} r={rim} fill="#ffffff" />
      <Rect x={W - rim - 2} y={rim + c * 2} w={rim + (small ? 28 : 92)} h={c} fill="#e9d9a6" />{Array.from({ length: small ? 3 : 8 }, (_, k) => <Line key={k} x1={W - rim + 8 + k * 14} x2={W - rim + 8 + k * 14} y1={rim + c * 2 + 6} y2={rim + c * 3 - 6} stroke="#b89f56" strokeW={3} />)}
      <Rect x={rim - 4} y={rim - 4} w={c * 6 + 8} h={c * 6 - 1} r={6} fill="#5f7c80" />
      {[1, 2, 3, 4, 5].map(k => <Line key={k} x1={rim} x2={rim + c * 6} y1={rim + k * c} y2={rim + k * c} stroke="#ffffff" strokeW={2} dash={[c * 0.2, c * 0.3]} opacity={0.35} />)}
      <Rect x={rim + c * 6 - 1} y={rim + c * 2} w={rim + 6} h={c} fill="#5f7c80" />
      {all.map((q, k) => {
        const p = g.at[k] + (hold?.k === k ? hold.d : 0) + (k === 0 && off ? (small ? 0.2 : 1.1) : 0), len = q.l * c, x = rim + (q.v ? q.f : p) * c, y = rim + (q.v ? p : q.f) * c, m = c * 0.1, paint = PAINT[k % 12], glass = paint === '#28343b' ? '#9fb4bd' : '#1f3138'
        const box = (from, to, inset, fill, r) => q.v ? <Rect x={x + m + inset} y={y + len * from + 3} w={c - 2 * m - 2 * inset} h={len * (to - from) - 6} r={r} fill={fill} motion={hold ? undefined : 'smooth'} /> : <Rect x={x + len * from + 3} y={y + m + inset} w={len * (to - from) - 6} h={c - 2 * m - 2 * inset} r={r} fill={fill} motion={hold ? undefined : 'smooth'} />
        const long = q.l === 3, [a, b] = long ? [0.8, 0.92] : [0.6, 0.76]
        return <Fragment key={k}><Rect x={x + m + 3} y={y + m + 5} w={(q.v ? c : len) - 2 * m} h={(q.v ? len : c) - 2 * m} r={c * 0.17} fill="#1c3236" opacity={0.35} motion={hold ? undefined : 'smooth'} />{box(0, 1, 0, paint, c * (long ? 0.08 : 0.2))}{box(a, b, c * 0.07, glass, c * 0.07)}{long ? box(0.03, 0.72, c * 0.06, '#ffffff', c * 0.03) : box(0.14, 0.27, c * 0.09, glass, c * 0.05)}{long && box(0.32, 0.44, c * 0.06, paint, 0)}</Fragment>
      })}
    </Draw>
  )
  const list = <Row gap={6} wrap>{DECKS.map((_, k) => { const r = runs.find(q => q.n === k + 1), on = k + 1 === g.n; return <Col key={k} w={small ? 44 : 50} h={small ? 44 : 50} radius={25} align="center" justify="center" bg={on ? 'surface' : undefined} border={r ? 'surface' : '#5fb9bb'} borderW={2} color={on ? 'text' : '#ffffff'} onPress={() => { setG(load(k + 1)); setHold(null) }} label={`Crossing ${k + 1}`}><Text size={18} weight={600}>{k + 1}</Text></Col> })}</Row>
  const tools = <Row gap={8}>{off ? <Button kind="primary" size="lg" iconEnd="chevron-right" onPress={() => setG(load(g.n % DECKS.length + 1))}>Next crossing</Button> : <Button size="lg" icon="undo" off={!g.back.length} onPress={() => { const [at, moves, last] = g.back.at(-1); setG({ ...g, at, moves, last, back: g.back.slice(0, -1) }) }}>Undo</Button>}<Button size="lg" onPress={() => setG(load(g.n))}>Start again</Button></Row>
  const words = (
    <Col w={small ? 'fill' : 340} gap={small ? 12 : 22} color="#ffffff" pad={small ? [18, 0] : 0}>
      {!small && <Text size={62} weight={700} leading={0.95} track={-2}>{off ? 'Ashore' : 'Ferry deck'}</Text>}
      <Text size={small ? 16 : 18} leading={1.45} color="muted">{off ? `The red car is off in ${g.moves} moves. ${g.moves === fewest ? 'It cannot be done in fewer.' : `It can be done in ${fewest}.`}` : 'Cars roll only forwards and back. Slide them aside until the red one can drive down the ramp.'}</Text>
      {!small && <Row gap={12} align="baseline"><Text size={76} weight={700} leading={1}>{g.moves}</Text><Text size={18} color="muted">{rec ? `moves, your best is ${rec.moves}` : `moves, ${fewest} would do`}</Text></Row>}
      {tools}{list}
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height} gap={14} pad={[0, 14]}><Row w="fill" pad={[18, 0]} align="end" color="#ffffff"><Text grow size={34} weight={700} track={-1} leading={1}>{off ? 'Ashore' : 'Ferry deck'}</Text><Text size={20} weight={600}>{g.moves} moves</Text></Row><Row pad={[6, 0]}>{deck}</Row>{words}</Col> : <Row w="fill" minH={screen.height} justify="center" gap={64}>{deck}{words}</Row>
}
