export const page = { title: 'Chess for two', icon: 'chess', about: 'A board, a scoresheet and all the rules', style: {
  dark: false, colors: { bg: '#f3f0e2', surface: '#fbf9ef', raised: '#e4e0cb', line: '#bdb99c', text: '#2b3022', muted: '#656a52', accent: '#66763a', onAccent: '#fbf9ef' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 2, card: 2 } } }
export const samples = { './games': [{ day: '2026-12-14', result: '1-0', how: 'mate', moves: 31 }, { day: '2026-12-20', result: '½-½', how: 'stalemate', moves: 58 }] }

const BACK = 'rnbqkbnr', FIRST = { b: [...BACK, ...'pppppppp', ...Array(32).fill(''), ...'PPPPPPPP', ...BACK.toUpperCase()], turn: 'w', castle: 'KQkq', ep: -1, half: 0 }
const sideOf = p => p ? (p === p.toUpperCase() ? 'w' : 'b') : '', other = t => t === 'w' ? 'b' : 'w', name = i => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8))
const go = (i, a, b) => { const x = i % 8 + a, y = Math.floor(i / 8) + b; return x < 0 || y < 0 || x > 7 || y > 7 ? -1 : y * 8 + x }
const ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]], BISHOP = [[1, 1], [1, -1], [-1, 1], [-1, -1]], KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
const WAYS = { r: ROOK, b: BISHOP, q: [...ROOK, ...BISHOP], k: [...ROOK, ...BISHOP], n: KNIGHT }

function hits(b, i) { // squares the piece on i bears on
  const p = b[i], k = p.toLowerCase(), o = []
  if (k === 'p') return [-1, 1].map(a => go(i, a, p === 'P' ? -1 : 1)).filter(j => j >= 0)
  for (const [x, y] of WAYS[k]) for (let j = go(i, x, y); j >= 0; j = go(j, x, y)) { o.push(j); if (b[j] || k === 'k' || k === 'n') break }
  return o
}
const attacked = (b, sq, by) => b.some((p, i) => sideOf(p) === by && hits(b, i).includes(sq))
const inCheck = (b, t) => attacked(b, b.indexOf(t === 'w' ? 'K' : 'k'), other(t))
function play(s, { from, to, promo }) {
  const b = [...s.b], p = b[from], k = p.toLowerCase(), took = b[to] || (k === 'p' && to === s.ep)
  b[to] = promo ? (s.turn === 'w' ? promo.toUpperCase() : promo) : p; b[from] = ''
  if (k === 'p' && to === s.ep) b[to + (p === 'P' ? 8 : -8)] = ''
  if (k === 'k' && Math.abs(to - from) === 2) { b[(from + to) / 2] = b[to > from ? from + 3 : from - 4]; b[to > from ? from + 3 : from - 4] = '' }
  const lost = { 60: 'KQ', 63: 'K', 56: 'Q', 4: 'kq', 7: 'k', 0: 'q' }, gone = (lost[from] ?? '') + (lost[to] ?? '')
  return { b, turn: other(s.turn), castle: [...s.castle].filter(c => !gone.includes(c)).join(''), ep: k === 'p' && Math.abs(to - from) === 16 ? (from + to) / 2 : -1, half: took || k === 'p' ? 0 : s.half + 1 }
}
function legal(s, i) {
  const { b, turn } = s, p = b[i], k = p.toLowerCase()
  if (sideOf(p) !== turn) return []
  let to
  if (k === 'p') {
    const d = turn === 'w' ? -8 : 8, home = turn === 'w' ? 6 : 1
    to = hits(b, i).filter(j => b[j] ? sideOf(b[j]) !== turn : j === s.ep)
    if (!b[i + d]) { to.push(i + d); if (Math.floor(i / 8) === home && !b[i + 2 * d]) to.push(i + 2 * d) }
  } else to = hits(b, i).filter(j => sideOf(b[j]) !== turn)
  if (k === 'k' && !inCheck(b, turn)) {
    const [K, Q] = turn === 'w' ? 'KQ' : 'kq'
    if (s.castle.includes(K) && !b[i + 1] && !b[i + 2] && !attacked(b, i + 1, other(turn))) to.push(i + 2)
    if (s.castle.includes(Q) && !b[i - 1] && !b[i - 2] && !b[i - 3] && !attacked(b, i - 1, other(turn))) to.push(i - 2)
  }
  return to.filter(j => !inCheck(play(s, { from: i, to: j }).b, turn))
}
const anyMove = s => s.b.some((_, i) => legal(s, i).length)
function written(s, m, next) {
  const p = s.b[m.from], k = p.toUpperCase(), took = s.b[m.to] || (k === 'P' && m.to === s.ep), check = inCheck(next.b, next.turn) ? (anyMove(next) ? '+' : '#') : ''
  if (k === 'K' && Math.abs(m.to - m.from) === 2) return (m.to > m.from ? 'O-O' : 'O-O-O') + check
  const twins = k === 'P' ? [] : s.b.flatMap((q, i) => q === p && i !== m.from && legal(s, i).includes(m.to) ? [i] : [])
  const which = !twins.length ? '' : twins.every(i => i % 8 !== m.from % 8) ? name(m.from)[0] : twins.every(i => Math.floor(i / 8) !== Math.floor(m.from / 8)) ? name(m.from)[1] : name(m.from)
  return (k === 'P' ? (took ? name(m.from)[0] : '') : k + which) + (took ? 'x' : '') + name(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '') + check
}
const few = b => { const l = b.filter(Boolean).map(p => p.toLowerCase()).filter(p => p !== 'k'); return l.length === 0 || (l.length === 1 && 'nb'.includes(l[0])) }

// Outlines on a square of 45, each begun at a point and drawn in steps from there.
const SHAPE = {
  p: [13, 39, 'h19v-3c0 -6 -6 -7 -6 -15h3v-2.5h-13v2.5h3c0 8 -6 9 -6 15z'], r: [11, 39, 'h23v-3.5h-2.5l-1.5 -17h2.5v-9h-4.5v3.5h-3.5v-3.5h-4v3.5h-3.5v-3.5h-4.5v9h2.5l-1.5 17h-2.5z'],
  b: [12, 39, 'h21v-3.5h-4.5c-1 -3 -1 -4 -1 -5c3.5 -2.5 5 -5.5 5 -9c0 -6.5 -6.5 -9 -10 -13.5c-3.5 4.5 -10 7 -10 13.5c0 3.5 1.5 6.5 5 9c0 1 0 2 -1 5h-4.5z'],
  n: [12, 39, 'h22c0 -12 -1 -21 -8 -26l-1 -5l-4.5 3.5c-6 1.5 -9 7 -12 14.5c-0.7 2 0.8 4.5 3 4.5c2 0 3 -2.5 5.5 -3.5l3.5 -0.5c-1 5 -7.5 7 -8.5 12.5z'],
  q: [12, 39, 'h21v-3.5h-2c-0.5 -3 0 -5 1 -7l4 -16l-6.5 8l-1.5 -11.5l-5.5 11l-5.5 -11l-1.5 11.5l-6.5 -8l4 16c1 2 1.5 4 1 7h-2z'],
  k: [12, 39, 'h21v-3.5h-2c-0.5 -2.5 0 -4.5 1 -6c4 -3 5.5 -6 4.5 -9.5c-1.2 -4.5 -9 -6 -14 -0.5c-5 -5.5 -12.8 -4 -14 0.5c-1 3.5 0.5 6.5 4.5 9.5c1 1.5 1.5 3.5 1 6h-2z'],
}
const DOTS = { p: [[22.5, 13.5, 5.2]], b: [[22.5, 6.5, 2.4]], q: [[36, 11.5, 2], [28, 7.5, 2], [17, 7.5, 2], [9, 11.5, 2]] }
function Piece({ p, x, y }) {
  const k = p.toLowerCase(), w = sideOf(p) === 'w', fill = w ? '#fffdf4' : '#2b3022', ink = w ? '#2b3022' : '#f3f0e2', [sx, sy, d] = SHAPE[k]
  return (
    <Fragment>
      {k === 'k' && <Path d={`M${x + 22.5} ${y + 18}v-12.5M${x + 18.5} ${y + 8.5}h8`} stroke="#2b3022" strokeW={w ? 2 : 2.8} />}
      <Path d={`M${x + sx} ${y + sy}${d}`} fill={fill} stroke="#2b3022" strokeW={1.5} />{(DOTS[k] ?? []).map(([a, b, r]) => <Circle key={a} cx={x + a} cy={y + b} r={r} fill={fill} stroke="#2b3022" strokeW={1.5} />)}
      {k !== 'n' && k !== 'p' && <Line x1={x + 14.5} x2={x + 30.5} y1={y + 35.3} y2={y + 35.3} stroke={ink} strokeW={1.3} />}{k === 'n' && <Circle cx={x + 19.5} cy={y + 17.5} r={1.4} fill={ink} />}{k === 'b' && <Path d={`M${x + 22.5} ${y + 15}v9M${x + 18.5} ${y + 19}h8`} stroke={ink} strokeW={1.5} />}
    </Fragment>
  )
}

export default function ChessForTwo() {
  const [moves, setMoves] = useSaved('moves', [])
  const [held, setHeld] = useState(-1)
  const [crown, setCrown] = useState(null)
  const [flip, setFlip] = useState(false)
  const [gone, setGone] = useSaved('gone', '')
  const games = useRecords('./games')
  const line = useMemo(() => { const l = [FIRST]; for (const m of moves) l.push(play(l.at(-1), m)); return l }, [moves]), s = line.at(-1)
  const endOf = l => { const n = l.at(-1), key = q => q.b.join('.') + q.turn + q.castle + q.ep; return !anyMove(n) ? (inCheck(n.b, n.turn) ? [n.turn === 'w' ? '0-1' : '1-0', 'mate'] : ['½-½', 'stalemate']) : few(n.b) ? ['½-½', 'too few men'] : n.half > 99 ? ['½-½', 'fifty moves'] : l.filter(q => key(q) === key(n)).length > 2 ? ['½-½', 'the same position three times'] : null }
  const end = useMemo(() => endOf(line), [line]) ?? (gone ? [gone, 'resignation'] : null), can = held >= 0 && !end ? legal(s, held) : [], check = inCheck(s.b, s.turn)
  const make = m => {
    const next = play(s, m), over = endOf([...line, next])
    setMoves([...moves, { ...m, san: written(s, m, next) }]); setHeld(-1); setCrown(null)
    if (over) games.add({ day: today(), result: over[0], how: over[1], moves: Math.ceil((moves.length + 1) / 2) })
  }
  const press = i => {
    if (end || crown) return
    if (can.includes(i)) { if (s.b[held].toLowerCase() === 'p' && (i < 8 || i > 55)) setCrown({ from: held, to: i }); else make({ from: held, to: i }); return }
    setHeld(sideOf(s.b[i]) === s.turn && i !== held ? i : -1)
  }
  const resign = () => { const r = s.turn === 'w' ? '0-1' : '1-0'; setGone(r); games.add({ day: today(), result: r, how: 'resignation', moves: Math.ceil(moves.length / 2) }) }
  const fresh = () => { setMoves([]); setGone(''); setHeld(-1); setCrown(null) }
  const small = screen.narrow, size = small ? screen.width : Math.min(screen.height, screen.width - 420), spot = i => flip ? 63 - i : i, last = moves.at(-1), who = s.turn === 'w' ? 'White' : 'Black'
  const say = end ? (end[0] === '½-½' ? `Drawn by ${end[1]}` : `${end[0] === '1-0' ? 'White' : 'Black'} wins by ${end[1]}`) : crown ? 'Promote to' : `${who} to move${check ? ', in check' : ''}`
  const lines = Array.from({ length: Math.max(small ? 6 : 14, Math.ceil(moves.length / 2) + 1) }, (_, i) => [moves[i * 2]?.san, moves[i * 2 + 1]?.san])
  const Flow = small ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="start">
      <Draw w={size} h={size} view={[360, 360]} label="Chessboard" cursor="pointer" onPress={e => press(spot(Math.min(7, Math.floor(e.y / e.h * 8)) * 8 + Math.min(7, Math.floor(e.x / e.w * 8))))}>
        <Rect x={0} y={0} w={360} h={360} fill="#e9e5cf" />
        {FIRST.b.map((_, i) => { const x = i % 8, y = Math.floor(i / 8), q = spot(i), mark = q === held || q === last?.from || q === last?.to; return ((x + y) % 2 === 1 || mark) && <Rect key={i} x={x * 45} y={y * 45} w={45} h={45} fill={q === held ? '#d9b44a' : mark ? '#c4c06f' : '#8b9a5b'} /> })}
        {check && !end && <Rect x={spot(s.b.indexOf(s.turn === 'w' ? 'K' : 'k')) % 8 * 45} y={Math.floor(spot(s.b.indexOf(s.turn === 'w' ? 'K' : 'k')) / 8) * 45} w={45} h={45} fill="#c8553a" opacity={0.7} />}
        {!small && Array.from({ length: 8 }, (_, i) => <Fragment key={i}><Label x={2} y={i * 45 + 8} size={6.5} font="type" weight={700} color={i % 2 ? '#e9e5cf' : '#6d7a42'}>{name(spot(i * 8))[1]}</Label><Label x={i * 45 + 43} y={357.5} anchor="end" size={6.5} font="type" weight={700} color={i % 2 ? '#6d7a42' : '#e9e5cf'}>{name(spot(56 + i))[0]}</Label></Fragment>)}
        {s.b.map((p, i) => p !== '' && <Piece key={i} p={p} x={spot(i) % 8 * 45} y={Math.floor(spot(i) / 8) * 45} />)}
        {can.map(i => s.b[i] ? <Circle key={'t' + i} cx={spot(i) % 8 * 45 + 22.5} cy={Math.floor(spot(i) / 8) * 45 + 22.5} r={20.5} stroke="#d9b44a" strokeW={3} /> : <Circle key={'t' + i} cx={spot(i) % 8 * 45 + 22.5} cy={Math.floor(spot(i) / 8) * 45 + 22.5} r={5.5} fill="#2b3022" opacity={0.35} />)}
      </Draw>
      <Col grow={!small} w={small ? 'fill' : undefined} h={small ? undefined : screen.height} pad={small ? [18, 14] : [36, 28]} gap={small ? 12 : 18}>
        <Row w="fill" minH={52} gap={10}><Text grow size={small ? 22 : 27} weight={700} leading={1.15}>{say}</Text>
          {crown && <Row gap={4}>{['q', 'r', 'b', 'n'].map(k => <Col key={k} w={50} h={50} bg="surface" border="line" onPress={() => make({ ...crown, promo: k })} label={{ q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' }[k]}><Draw w={48} h={48} view={[45, 45]}><Piece p={s.turn === 'w' ? k.toUpperCase() : k} x={0} y={0} /></Draw></Col>)}</Row>}
        </Row>
        <Row w="fill" gap={8} wrap>{end ? <Button kind="primary" size="lg" onPress={fresh}>New game</Button> : <Button size="lg" onPress={() => { setMoves(moves.slice(0, -1)); setHeld(-1); setCrown(null) }} off={!moves.length} icon="undo">Take back</Button>}<Button size="lg" onPress={() => setFlip(!flip)}>Turn</Button>{!end && moves.length > 1 && <Button size="lg" kind="quiet" onPress={resign}>Resign</Button>}</Row>
        <Scroll w="fill" h={small ? 230 : undefined} grow={!small} stick="end" border="text" borders="tb" borderW={1.5}>
          {lines.map(([a, b], i) => <Row key={i} w="fill" h={34} border="line" borders="b"><Text w={44} size={15} color="muted">{i + 1}.</Text><Text grow size={17}>{a ?? ''}</Text><Text grow size={17}>{b ?? ''}</Text></Row>)}
        </Scroll>
        <Col w="fill" gap={4}>{games.slice(-3).reverse().map(g => <Row key={g.id} w="fill" gap={10}><Text size={14} w={44} weight={700}>{g.result}</Text><Text size={14} grow lines={1} color="muted">{g.how}, {g.moves} moves</Text><Text size={14} color="muted">{g.day.slice(8)}.{g.day.slice(5, 7)}.</Text></Row>)}</Col>
      </Col>
    </Flow>
  )
}
