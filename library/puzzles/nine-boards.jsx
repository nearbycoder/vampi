export const page = { title: 'Nine boards', icon: 'grid', about: 'Noughts and crosses on nine boards at once', style: {
  dark: false, colors: { bg: '#18a05e', surface: '#1fb069', raised: '#138a50', line: '#0f7a45', text: '#06281a', muted: '#0b3d27', accent: '#06281a', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 30, card: 0 } } }
export const samples = { './games': [{ level: 1, won: 'you', moves: 41 }, { level: 1, won: 'machine', moves: 48 }, { level: 0, won: 'you', moves: 33 }] }

const THREES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], SPOT = [3, 2, 3, 2, 4, 2, 3, 2, 3]
const done = (c, at, p) => THREES.some(l => c[at + l[0]] === p && c[at + l[1]] === p && c[at + l[2]] === p)
// c: 81 cells, b: nine boards (0 open, 1 nought, 2 cross, 3 full), next: the board to play in, or -1 for any.
const open = s => { const o = []; for (let k = 0; k < 9; k++) if (!s.b[k] && (s.next < 0 || s.next === k)) for (let i = 0; i < 9; i++) if (!s.c[k * 9 + i]) o.push(k * 9 + i); return o }
function put(s, m, p) {
  const c = s.c.with(m, p), k = Math.floor(m / 9), to = m % 9, full = () => { for (let i = 0; i < 9; i++) if (!c[k * 9 + i]) return false; return true }
  const b = done(c, k * 9, p) ? s.b.with(k, p) : full() ? s.b.with(k, 3) : s.b
  return { c, b, next: b[to] ? -1 : to }
}
const closed = s => done(s.b, 0, 1) ? 1 : done(s.b, 0, 2) ? 2 : s.b.every(Boolean) ? 3 : 0
const row = (c, at, l) => { let a = 0, b = 0; for (const i of l) { const v = c[at + i]; if (v === 2) a++; else if (v) { if (v === 1) b++; else return 0 } } return b && a ? 0 : a === 2 ? 4 : a === 1 ? 1 : b === 2 ? -4 : b === 1 ? -1 : 0 }
function worth(s) { // for the crosses
  let v = 0; const big = [0, 0, 0, 0, 0, 0, 0, 0, 0]
  for (let k = 0; k < 9; k++) { if (s.b[k] === 2) v += 14 + SPOT[k] * 2; else if (s.b[k] === 1) v -= 14 + SPOT[k] * 2; else if (!s.b[k]) for (const l of THREES) big[k] += row(s.c, k * 9, l); v += big[k] * 0.35 * SPOT[k] }
  for (const l of THREES) v += row(s.b, 0, l) * 9
  return v
}
function search(s, p, deep, lo, hi) {
  const w = closed(s); if (w) return w === 2 ? 900 + deep : w === 1 ? -900 - deep : 0
  if (!deep) return worth(s) + (s.next < 0 ? (p === 2 ? 5 : -5) : 0)
  for (const m of open(s)) { const v = search(put(s, m, p), 3 - p, deep - 1, lo, hi); if (p === 2) { if (v > lo) lo = v } else if (v < hi) hi = v; if (lo >= hi) break }
  return p === 2 ? lo : hi
}
function answer(s, level) {
  const l = open(s), deep = level === 0 ? 0 : l.length > 20 ? 1 : level === 1 ? 2 : 3, noise = level === 0 ? 14 : 1.5
  let best = -Infinity, pick = l[0]
  for (const m of l) { const v = search(put(s, m, 2), 1, deep, best - noise, Infinity) + Math.random() * noise; if (v > best) { best = v; pick = m } }
  return pick
}
const LEVELS = ['Gentle', 'Steady', 'Sharp'], blank = (level, first = 1) => ({ c: Array(81).fill(0), b: Array(9).fill(0), next: -1, turn: first, last: -1, level, first, back: [] })
const FIRST = [40, 37, 13, 38, 20, 24, 58, 40 + 3, 63 + 8].reduce((g, m, i) => ({ ...g, ...put(g, m, i % 2 ? 2 : 1), turn: i % 2 ? 1 : 2, last: m }), blank(1))

export default function NineBoards() {
  const [g, setG] = useSaved('boards', FIRST)
  const games = useRecords('./games')
  const { c, b, next, turn, last, level } = g, end = closed(g), two = level === 3
  const play = m => { const n = { ...g, ...put(g, m, turn), turn: 3 - turn, last: m, back: [...g.back, { c, b, next, last, turn }].slice(-90) }, w = closed(n); if (w && !two) games.add({ level, won: w === 1 ? 'you' : w === 2 ? 'machine' : 'level', moves: n.c.filter(Boolean).length }); setG(n) }
  useInterval(() => play(answer(g, level)), !two && turn === 2 && !end ? 480 : null)
  const start = l => setG(blank(l, l === level && !two ? 3 - g.first : 1))
  const undo = () => { const k = two ? 1 : g.back.findLastIndex(q => q.turn === 1); const q = two ? g.back.at(-1) : g.back[k]; if (q && !end) setG({ ...g, ...q, back: two ? g.back.slice(0, -1) : g.back.slice(0, k) }) }
  const small = screen.narrow, size = small ? screen.width : screen.height, m = small ? 8 : 26, gap = small ? 8 : 18, bs = (size - m * 2 - gap * 2) / 3, cs = bs / 3
  const at = k => [m + k % 3 * (bs + gap), m + Math.floor(k / 3) * (bs + gap)], live = k => !end && !b[k] && (next < 0 || next === k)
  const press = e => { const x = Math.floor((e.x - m) / (bs + gap)), y = Math.floor((e.y - m) / (bs + gap)); if (x < 0 || y < 0 || x > 2 || y > 2) return; const k = y * 3 + x, [bx, by] = at(k), i = Math.floor((e.y - by) / cs) * 3 + Math.floor((e.x - bx) / cs); if (!live(k) || i < 0 || i > 8 || c[k * 9 + i] || (!two && turn === 2)) return; play(k * 9 + i) }
  const mark = (p, x, y, s, w, o = 1) => p === 1 ? <Circle cx={x} cy={y} r={s} stroke="#ffffff" strokeW={w} opacity={o} /> : <Path d={`M${x - s} ${y - s}L${x + s} ${y + s}M${x + s} ${y - s}L${x - s} ${y + s}`} stroke="#06281a" strokeW={w} cap="butt" opacity={o} />
  const line = end === 1 || end === 2 ? THREES.find(l => l.every(k => b[k] === end)) : null
  const field = (
    <Draw w={size} h={size} label="Boards" cursor="pointer" onPress={press}>
      {b.map((v, k) => {
        const [x, y] = at(k), on = live(k)
        return (
          <Fragment key={k}>
            <Rect x={x} y={y} w={bs} h={bs} fill={on ? '#5fd394' : v ? '#138a50' : '#1cab65'} motion="smooth" />
            {!v && [1, 2].map(q => <Fragment key={q}><Line x1={x + q * cs} x2={x + q * cs} y1={y + 6} y2={y + bs - 6} stroke={on ? '#18a05e' : '#0f7a45'} strokeW={small ? 1.5 : 2.5} /><Line y1={y + q * cs} y2={y + q * cs} x1={x + 6} x2={x + bs - 6} stroke={on ? '#18a05e' : '#0f7a45'} strokeW={small ? 1.5 : 2.5} /></Fragment>)}
            {Array.from({ length: 9 }, (_, i) => { const p = c[k * 9 + i]; return p ? <Fragment key={i}>{k * 9 + i === last && !v && <Rect x={x + i % 3 * cs + 2} y={y + Math.floor(i / 3) * cs + 2} w={cs - 4} h={cs - 4} fill="#ffe14a" opacity={0.75} />}{mark(p, x + (i % 3 + 0.5) * cs, y + (Math.floor(i / 3) + 0.5) * cs, cs * 0.26, cs * 0.13, v ? 0.22 : 1)}</Fragment> : null })}
            {(v === 1 || v === 2) && mark(v, x + bs / 2, y + bs / 2, bs * 0.34, bs * 0.13)}
            {line?.includes(k) && <Rect x={x - gap / 4} y={y - gap / 4} w={bs + gap / 2} h={bs + gap / 2} stroke="#ffe14a" strokeW={small ? 4 : 8} />}
          </Fragment>
        )
      })}
    </Draw>
  )
  const mine = games.filter(q => q.level === level), say = end ? (end === 3 ? 'Level' : two ? `${end === 1 ? 'Noughts' : 'Crosses'} win` : end === 1 ? 'You win' : 'The machine wins') : two ? `${turn === 1 ? 'Noughts' : 'Crosses'} to play` : turn === 1 ? 'Your nought' : 'Thinking'
  const words = (
    <Col w={small ? 'fill' : screen.width - size} h={small ? undefined : size} pad={small ? [16, 8] : [30, 40]} gap={small ? 10 : 18}>
      <Text size={small ? 38 : 62} weight={700} leading={0.98} track={-1.5}>{say}</Text>
      <Text size={small ? 16 : 18} leading={1.45} color="muted">{end ? `After ${c.filter(Boolean).length} marks.` : small ? (next < 0 ? 'Play in any open board.' : 'Play in the light board.') : 'The square you take sends the other to the board in the same place. Win a board to mark it; three boards in a row win. If that board is closed, any will do.'}</Text>
      {!small && <Space />}
      {!small && !two && <Row gap={12} align="baseline"><Text size={64} weight={700} leading={1}>{mine.filter(q => q.won === 'you').length}</Text><Text size={17} color="muted">won of {mine.length}, {LEVELS[level].toLowerCase()}</Text></Row>}
      <Row gap={8}><Button size="lg" kind="primary" onPress={() => start(level)}>New game</Button><Button size="lg" kind="outline" off={!g.back.length || end > 0} onPress={undo}>Undo</Button></Row>
      <Row gap={4} wrap>{[...LEVELS, 'For two'].map((n, k) => <Col key={n} h={44} pad={[14, 0]} justify="center" radius={22} bg={k === level ? '#ffffff' : undefined} onPress={() => start(k)} label={n}><Text size={16} weight={600}>{n}</Text></Col>)}</Row>
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height} gap={6}>{field}{words}</Col> : <Row w="fill" h={size} gap={0} align="stretch">{field}{words}</Row>
}
