export const page = { title: 'Turncoats', icon: 'refresh', about: 'Outflank discs and turn them to your side', style: {
  dark: false, colors: { bg: '#f7a072', surface: '#fff4ea', raised: '#f9b78f', line: '#0f3d4c', text: '#0f3d4c', muted: '#31586a', accent: '#0f3d4c', onAccent: '#fff4ea' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 0, card: 0 } } }
export const samples = { './games': [{ rival: 'machine', dark: 38, light: 26 }, { rival: 'machine', dark: 21, light: 43 }] }

const DARK = '#0f3d4c', LIGHT = '#fff4ea', ALL = Array.from({ length: 64 }, (_, i) => i)
const WORTH = [100, -25, 12, 6, 6, 12, -25, 100, -25, -45, -4, -4, -4, -4, -45, -25, 12, -4, 4, 2, 2, 4, -4, 12, 6, -4, 2, 1, 1, 2, -4, 6]
const worth = i => WORTH[i < 32 ? i : (7 - Math.floor(i / 8)) * 8 + i % 8]
// From every square, the squares met going each of the eight ways.
const RAYS = ALL.map(i => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => { const o = []; let x = i % 8 + a, y = Math.floor(i / 8) + b; while (x >= 0 && y >= 0 && x < 8 && y < 8) { o.push(y * 8 + x); x += a; y += b } return o }).filter(r => r.length > 1))
function turned(b, i, who) {
  if (b[i]) return []
  const all = []
  for (const ray of RAYS[i]) {
    let n = 0
    while (n < ray.length && b[ray[n]] === 3 - who) n++
    if (n && n < ray.length && b[ray[n]] === who) for (let k = 0; k < n; k++) all.push(ray[k])
  }
  return all
}
const movesOf = (b, who) => ALL.filter(i => !b[i] && turned(b, i, who).length)
const after = (b, i, who) => { const n = [...b]; for (const j of turned(b, i, who)) n[j] = who; n[i] = who; return n }
const count = (b, who) => b.filter(v => v === who).length
const START = ALL.map(i => i === 28 || i === 35 ? 1 : i === 27 || i === 36 ? 2 : 0)
function value(b, who, deep, low, high) {
  const mine = movesOf(b, who)
  if (!deep || !mine.length) {
    const free = 64 - count(b, 1) - count(b, 2)
    if (!free || (!mine.length && !movesOf(b, 3 - who).length)) return (count(b, who) - count(b, 3 - who)) * 1000
    if (!mine.length && deep) return -value(b, 3 - who, deep - 1, -high, -low)
    return b.reduce((a, v, i) => a + (v ? (v === who ? 1 : -1) * worth(i) : 0), 0) + (mine.length - movesOf(b, 3 - who).length) * 7
  }
  for (const i of mine) { const v = -value(after(b, i, who), 3 - who, deep - 1, -high, -low); if (v > low) low = v; if (low >= high) break }
  return low
}
function answer(b) {
  let top = -1e9, best = -1
  for (const i of movesOf(b, 2)) { const v = -value(after(b, i, 2), 1, 2, -1e9, 2 - top) + Math.random(); if (v > top) { top = v; best = i } }
  return best
}

export default function Turncoats() {
  const [game, setGame] = useSaved('game', { b: START, turn: 1, last: -1, rival: 'machine', end: false, note: '' })
  const games = useRecords('./games')
  const { b, turn, end, rival } = game, open = end ? [] : movesOf(b, turn), one = count(b, 1), two = count(b, 2)
  const place = i => {
    if (end || !open.includes(i)) return
    const n = after(b, i, turn), other = 3 - turn, next = movesOf(n, other).length ? other : movesOf(n, turn).length ? turn : 0
    if (!next) games.add({ rival, dark: count(n, 1), light: count(n, 2) })
    setGame({ ...game, b: n, turn: next || turn, last: i, end: !next, note: next === turn ? `${other === 1 ? 'Dark' : 'Light'} has no move and passes` : '' })
  }
  useInterval(() => place(answer(b)), rival === 'machine' && turn === 2 && !end ? 700 : null)
  const start = r => setGame({ b: START, turn: 1, last: -1, rival: r, end: false, note: '' })
  const small = screen.narrow, w = screen.width, h = screen.height, size = small ? w - 32 : Math.min(h - 80, w * 0.56), c = size / 8, share = one / (one + two)
  const bx = small ? 16 : (w - size) / 2, by = small ? 190 : (h - size) / 2
  const press = e => { if (!(rival === 'machine' && turn === 2)) place(Math.min(7, Math.floor(e.y / c)) * 8 + Math.min(7, Math.floor(e.x / c))) }
  const mine = games.filter(g => g.rival === 'machine'), won = mine.filter(g => g.dark > g.light).length
  const say = end ? (one === two ? 'Level at the end' : `${one > two ? 'Dark' : 'Light'} holds the board`) : game.note || (turn === 1 ? 'Dark to place' : rival === 'machine' ? 'Light is thinking' : 'Light to place')
  const side = (n, name, ink, active) => <Col gap={0} align={small ? 'start' : undefined}><Text font="black" size={small ? 62 : 104} leading={0.95} color={ink}>{n}</Text><Row gap={8} h={26}>{active && <Col w={10} h={10} radius={5} bg={ink} />}<Text size={16} weight={600} color={ink}>{name}</Text></Row></Col>
  const board = (
    <Draw x={bx} y={by} w={size} h={size} label="Board" cursor="pointer" onPress={press}>
      <Rect x={0} y={0} w={size} h={size} fill="#e5734a" />
      {ALL.map(i => (i + Math.floor(i / 8)) % 2 === 0 && <Rect key={'q' + i} x={i % 8 * c} y={Math.floor(i / 8) * c} w={c} h={c} fill="#ec8159" />)}
      {ALL.map(i => {
        const x = (i % 8 + 0.5) * c, y = (Math.floor(i / 8) + 0.5) * c, v = b[i]
        if (v) return <Fragment key={i}><Circle cx={x} cy={y + c * 0.05} r={c * 0.4} fill="#7c2f14" opacity={0.45} /><Circle cx={x} cy={y} r={c * 0.4} fill={v === 1 ? DARK : LIGHT} motion="smooth" />{i === game.last && <Circle cx={x} cy={y} r={c * 0.1} fill={v === 1 ? '#f7a072' : '#e5734a'} />}</Fragment>
        return open.includes(i) && (rival !== 'machine' || turn === 1) && <Circle key={i} cx={x} cy={y} r={c * 0.13} fill={turn === 1 ? DARK : LIGHT} opacity={0.55} />
      })}
    </Draw>
  )
  // The page itself is the score: the dark side of it grows with the dark discs.
  return (
    <Stack w={w} h={small ? Math.max(h, 780) : h} clip bg="#f7a072">
      {small ? <Col x={0} y={0} w={Math.round(w * share)} h={168} bg={DARK} motion="smooth" /> : <Col x={0} y={0} w={Math.round((w - size) / 2 + size * share)} h={h} bg={DARK} motion="smooth" />}
      {small ? <Row x={16} y={36} w={w - 32} justify="between">{side(one, 'Dark', LIGHT, turn === 1 && !end)}{side(two, 'Light', DARK, turn === 2 && !end)}</Row> : (
        <>
          <Col x={44} y={40} w={bx - 70} h={h - 80} gap={18}>
            {side(one, rival === 'machine' ? 'Dark, you' : 'Dark', LIGHT, turn === 1 && !end)}
            <Space />
            <Text size={24} weight={600} color={LIGHT} leading={1.2}>{say}</Text>
            <Text size={14} color="#b8d0d6" leading={1.5}>Trap a run of the other side between two of yours and it turns. Dots show where you may place.</Text>
          </Col>
          <Col x={bx + size + 36} y={40} w={bx - 60} h={h - 80} gap={10}>
            {side(two, rival === 'machine' ? 'Light, machine' : 'Light', DARK, turn === 2 && !end)}
            <Space />
            <Text size={14} color={DARK}>{won} of {mine.length} won against the machine</Text>
            <Button kind="primary" size="lg" wide onPress={() => start('machine')}>Play the machine</Button>
            <Button kind="outline" size="lg" wide onPress={() => start('friend')}>Two at the table</Button>
          </Col>
        </>
      )}
      {board}
      {small && (
        <Col x={16} y={by + size + 18} w={w - 32} gap={14}>
          <Text size={22} weight={600}>{say}</Text>
          <Row w="fill" gap={8}><Button grow kind="primary" size="lg" onPress={() => start('machine')}>Play the machine</Button><Button grow kind="outline" size="lg" onPress={() => start('friend')}>Two at the table</Button></Row>
          <Text size={14} color="muted">{won} of {mine.length} won against the machine</Text>
        </Col>
      )}
    </Stack>
  )
}
