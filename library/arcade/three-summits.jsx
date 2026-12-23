export const page = { title: 'Three Summits', icon: 'mountain', about: 'Clear three peaks, one step up or down', style: {
  dark: false, colors: { bg: '#cfe3ea', surface: '#ffffff', raised: '#b6d2dc', line: '#86aebc', text: '#16303d', muted: '#3f6171', accent: '#e8553a', onAccent: '#ffffff', red: '#d23f27' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 20, card: 10 } } }

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
const SUITS = ['M12 1.5C12 1.5 3 9 3 14A4.6 4.6 0 0 0 11 17L9 22H15L13 17A4.6 4.6 0 0 0 21 14C21 9 12 1.5 12 1.5Z', 'M12 21C5 15 2 11.5 2 7.6C2 4.6 4.3 2.5 7 2.5C9 2.5 11 3.6 12 5.6C13 3.6 15 2.5 17 2.5C19.7 2.5 22 4.6 22 7.6C22 11.5 19 15 12 21Z', 'M12 1.5L20.5 12L12 22.5L3.5 12Z', 'M12 1.8a4.6 4.6 0 0 1 3.9 7.1a4.7 4.7 0 1 1 -2.9 7.9L15 22H9L11 16.8a4.7 4.7 0 1 1 -2.9 -7.9A4.6 4.6 0 0 1 12 1.8Z']
// Places: half steps across and the row. Each card lies under the two of the next row that touch it.
const PLACES = [...[3, 9, 15].map(x => [x, 0]), ...[2, 4, 8, 10, 14, 16].map(x => [x, 1]), ...[1, 3, 5, 7, 9, 11, 13, 15, 17].map(x => [x, 2]), ...Array.from({ length: 10 }, (_, i) => [i * 2, 3])]
const OVER = PLACES.map(([x, r]) => PLACES.map((q, j) => j).filter(j => PLACES[j][1] === r + 1 && Math.abs(PLACES[j][0] - x) === 1))
function deal(score = 0, climb = 1) { const d = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]] } return { hill: d.slice(0, 28), stock: d.slice(29), top: d[28], row: 0, long: 0, score, climb, undo: null, state: 'play' } }
const free = (g, i) => g.hill[i] !== null && OVER[i].every(j => g.hill[j] === null), next = (a, b) => [1, 12].includes(Math.abs(a % 13 - b % 13)), moves = g => g.hill.map((c, i) => i).filter(i => free(g, i) && next(g.hill[i], g.top))
function take(g, i) {
  if (!free(g, i) || !next(g.hill[i], g.top)) return g
  const n = { ...g, hill: g.hill.with(i, null), top: g.hill[i], row: g.row + 1, undo: g }; n.long = Math.max(n.long, n.row); n.score += n.row * 10 + (i < 3 ? 150 : 0)
  if (n.hill.every(c => c === null)) { n.state = 'clear'; n.score += 300 + n.stock.length * 50 } else if (!n.stock.length && !moves(n).length) n.state = 'over'
  return n
}
function flip(g) { if (g.state !== 'play' || !g.stock.length) return g; const n = { ...g, top: g.stock.at(-1), stock: g.stock.slice(0, -1), row: 0, undo: g }; if (!n.stock.length && !moves(n).length) n.state = 'over'; return n }

function Card({ c, x, y, w, h, open, on, onPress }) {
  const r = c % 13, s = Math.floor(c / 13), ink = s === 1 || s === 2 ? 'red' : 'text', big = w > 60
  return open ? (
    <Stack x={x} y={y} w={w} h={h} radius={w * 0.12} bg="surface" border={on ? 'accent' : '#9dbdca'} borderW={on ? 3 : 1} motion="smooth" onPress={onPress} label={`${RANKS[r]} of ${['spades', 'hearts', 'diamonds', 'clubs'][s]}`} align="center" justify="center"><Text size={big ? 42 : 23} weight={800} leading={1} track={r === 9 ? -2 : 0} color={ink}>{RANKS[r]}</Text><Draw x={w - (big ? 24 : 14)} y={h - (big ? 26 : 15)} w={big ? 17 : 10} h={big ? 17 : 10} view={[24, 24]}><Path d={SUITS[s]} fill={ink} /></Draw></Stack>
  ) : <Stack x={x} y={y} w={w} h={h} radius={w * 0.12} bg="#2f6377" border="#dff0f5" borderW={big ? 3 : 2} label="Covered" align="center" justify="center"><Draw w={w * 0.55} h={w * 0.4} view={[30, 20]}><Path d="M0 20L10 4L16 13L20 8L30 20Z" fill="#4b8298" /></Draw></Stack>
}

export default function ThreeSummits() {
  const [saved, setG] = useSaved('climb', null), [best, setBest] = useSaved('best', 0), first = useMemo(() => deal(), []), g = saved ?? first, small = screen.narrow
  const play = n => { setG(n); if (n.state !== 'play' && n.score > best) setBest(n.score) }, go = () => (g.state === 'clear' ? setG(deal(g.score, g.climb + 1)) : g.state === 'over' ? setG(deal()) : play(flip(g)))
  useKey(['space', 'enter'], go); useKey('u', () => g.undo && g.state === 'play' && setG(g.undo)); useKey('h', () => { const m = moves(g)[0]; if (m !== undefined) play(take(g, m)) }); useKey('*', k => { const r = { a: 0, t: 9, j: 10, q: 11, k: 12 }[k] ?? (k >= '2' && k <= '9' ? Number(k) - 1 : -1), i = moves(g).find(m => g.hill[m] % 13 === r); if (i !== undefined) play(take(g, i)) })
  const W = small ? screen.width - 12 : 1120, w = W / 10 - (small ? 2 : 14), h = w * (small ? 1.75 : 1.28), step = W / 20, down = h * (small ? 0.74 : 0.56), H = down * 3 + h, can = g.state === 'play' ? moves(g) : []
  // Three painted mountains stand behind the cards, their snow where the tops lie.
  const sky = small ? 470 : 640, peak = x => (x + 1) * step + (screen.width - W) / 2, base = sky, lift = small ? 150 : 96
  const hills = <Draw x={0} y={0} w={screen.width} h={screen.height} view={[screen.width, screen.height]}><Circle cx={screen.width * 0.84} cy={small ? 96 : 110} r={small ? 26 : 46} fill="#fff6d8" />{[[9, '#9cc3d0'], [3, '#85b2c1'], [15, '#76a6b7']].map(([x, c]) => { const t = lift - (small ? 26 : 50), s = W * 0.3, p = peak(x); return <Fragment key={x}><Path d={`M${p - s} ${base}L${p} ${t}L${p + s} ${base}Z`} fill={c} /><Path d={`M${p} ${t}L${p + s * 0.2} ${t + (base - t) * 0.2}L${p + s * 0.07} ${t + (base - t) * 0.16}L${p - s * 0.05} ${t + (base - t) * 0.23}L${p - s * 0.2} ${t + (base - t) * 0.2}Z`} fill="#f4fafb" /></Fragment> })}<Path d={`M0 ${base - 14}Q${screen.width * 0.3} ${base - 46} ${screen.width * 0.55} ${base - 12}T${screen.width} ${base - 24}V${screen.height}H0Z`} fill="#e9f3ee" /></Draw>
  const hill = <Stack x={(screen.width - W) / 2} y={lift} w={W} h={H}>{g.hill.map((c, i) => c !== null && <Card key={'c' + c} c={c} open={free(g, i)} on={can.includes(i)} x={(PLACES[i][0] + 1) * step - w / 2} y={PLACES[i][1] * down} w={w} h={h} onPress={() => play(take(g, i))} />)}</Stack>
  const cw = small ? 78 : 104, ch = cw * 1.34, left = g.hill.filter(c => c !== null).length, title = { play: g.row > 1 ? `${g.row} in a row` : can.length ? (small ? 'One up or one down' : 'Take a card one up or one down') : 'Turn the next card', clear: 'All three cleared', over: `${left} cards left on the hill` }[g.state]
  const hand = <Row gap={small ? 14 : 22}><Stack w={cw + 12} h={ch} onPress={go} label="Turn a card">{[...Array(Math.min(4, Math.ceil(g.stock.length / 6)))].map((_, i) => <Col key={i} x={i * 4} y={0} w={cw} h={ch} radius={cw * 0.12} bg="#2f6377" border="#dff0f5" borderW={3} />)}{!g.stock.length && <Col x={0} y={0} w={cw} h={ch} radius={cw * 0.12} border="line" borderW={2} />}{g.stock.length > 0 && <Row x={Math.min(3, Math.ceil(g.stock.length / 6) - 1) * 4} y={0} w={cw} h={ch} justify="center"><Text size={small ? 24 : 30} weight={800} color="#dff0f5">{g.stock.length}</Text></Row>}</Stack><Stack w={cw} h={ch}><Card key={'c' + g.top} c={g.top} open x={0} y={0} w={cw} h={ch} /></Stack></Row>
  const words = <Col gap={2} align={small ? 'center' : 'start'} grow={!small}><Text size={small ? 22 : 30} weight={800}>{title}</Text><Text size={15} color="muted">{g.state === 'play' ? (small ? `Best row ${g.long}` : `Longest row ${g.long}. Every card in a row is worth ten more. Space turns, U takes back`) : g.score >= best ? 'Your best climb' : `Best climb ${best}`}</Text></Col>
  const act = g.state !== 'play' ? <Button kind="primary" size="lg" onPress={go}>{g.state === 'clear' ? 'Next hill' : 'Climb again'}</Button> : <Button icon="undo" off={!g.undo} onPress={() => setG(g.undo)}>Undo</Button>
  const score = <Col x={small ? 16 : 40} y={small ? 14 : 28}><Text size={small ? 34 : 50} weight={800} leading={1}>{g.score.toLocaleString('en')}</Text><Text size={14} color="muted">{`Hill ${g.climb}`}</Text></Col>
  return <Stack w="fill" h={screen.height} clip>{hills}{score}{hill}{small ? <Col x={0} y={screen.height - 300} w={screen.width} h={300} align="center" justify="between" pad={[14, 14]}>{words}{hand}{act}</Col> : <Row x={40} y={screen.height - 176} w={screen.width - 80} h={150} gap={40}>{hand}{words}{act}</Row>}</Stack>
}
