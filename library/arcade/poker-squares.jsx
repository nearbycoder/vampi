export const page = { title: 'Poker Squares', icon: 'grid', about: 'Twenty-five cards, ten hands at once', style: {
  dark: false, colors: { bg: '#dfe4d6', surface: '#f8f9f2', raised: '#cfd6c3', line: '#aab59a', text: '#24301f', muted: '#5f6d56', accent: '#c2532d', onAccent: '#ffffff', red: '#c2402d' },
  fonts: { body: 'sans', title: 'slab' }, radius: { control: 8, card: 6 } } }

const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], N = [0, 1, 2, 3, 4]
const SUITS = ['M12 1.5C12 1.5 3 9 3 14A4.6 4.6 0 0 0 11 17L9 22H15L13 17A4.6 4.6 0 0 0 21 14C21 9 12 1.5 12 1.5Z', 'M12 21C5 15 2 11.5 2 7.6C2 4.6 4.3 2.5 7 2.5C9 2.5 11 3.6 12 5.6C13 3.6 15 2.5 17 2.5C19.7 2.5 22 4.6 22 7.6C22 11.5 19 15 12 21Z', 'M12 1.5L20.5 12L12 22.5L3.5 12Z', 'M12 1.8a4.6 4.6 0 0 1 3.9 7.1a4.7 4.7 0 1 1 -2.9 7.9L15 22H9L11 16.8a4.7 4.7 0 1 1 -2.9 -7.9A4.6 4.6 0 0 1 12 1.8Z']
const VALUE = [['Royal flush', 100], ['Straight flush', 75], ['Four alike', 50], ['Full house', 25], ['Flush', 20], ['Straight', 15], ['Three alike', 10], ['Two pairs', 5], ['Pair', 2], ['', 0]]
// The best name for up to five cards; runs and flushes need all five.
function hand(l) {
  const c = l.filter(v => v !== null), r = c.map(v => v % 13).sort((a, b) => a - b), m = Object.values(r.reduce((o, v) => ({ ...o, [v]: (o[v] ?? 0) + 1 }), {})).sort((a, b) => b - a), full = c.length === 5
  const flush = full && c.every(v => Math.floor(v / 13) === Math.floor(c[0] / 13)), run = full && m[0] === 1 && (r[4] - r[0] === 4 || (r[4] === 12 && r[3] === 3))
  return VALUE[flush && run ? (r[0] === 8 ? 0 : 1) : m[0] === 4 ? 2 : m[0] === 3 && m[1] === 2 ? 3 : flush ? 4 : run ? 5 : m[0] === 3 ? 6 : m[1] === 2 ? 7 : m[0] === 2 ? 8 : 9]
}
function deal() { const d = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]] } return { deck: d.slice(0, 25), at: 0, grid: Array(25).fill(null), last: null } }
const lines = g => [...N.map(r => N.map(c => g.grid[r * 5 + c])), ...N.map(c => N.map(r => g.grid[r * 5 + c]))].map(hand), total = g => lines(g).reduce((s, h) => s + h[1], 0)

function Card({ c, w, h }) {
  const ink = [1, 2].includes(Math.floor(c / 13)) ? 'red' : 'text', big = w > 70
  return <Stack w={w} h={h} radius={6} bg="surface" border="line" enter="pop"><Text x={big ? 9 : 5} y={big ? 4 : 2} size={big ? 34 : 23} weight={700} font="slab" leading={1.15} track={c % 13 === 8 ? -2 : 0} color={ink}>{RANKS[c % 13]}</Text><Draw x={w - (big ? 40 : 24)} y={h - (big ? 42 : 25)} w={big ? 31 : 19} h={big ? 31 : 19} view={[24, 24]}><Path d={SUITS[Math.floor(c / 13)]} fill={ink} /></Draw></Stack>
}

export default function PokerSquares() {
  const [saved, setG] = useSaved('game', null), games = useRecords('./games', { sort: '-score' }), first = useMemo(deal, []), g = saved ?? first, small = screen.narrow, [at, setAt] = useState(null)
  const now = g.at < 25 ? g.deck[g.at] : null, sums = lines(g), score = total(g), done = now === null, avg = games.length ? Math.round(games.reduce((s, q) => s + q.score, 0) / games.length) : 0
  const put = i => { if (done || g.grid[i] !== null) return; const n = { ...g, grid: g.grid.with(i, now), at: g.at + 1, last: i }; setG(n); if (n.at === 25) games.add({ score: total(n), day: today() }) }
  const undo = () => { if (g.last !== null && !done) setG({ ...g, grid: g.grid.with(g.last, null), at: g.at - 1, last: null }) }, again = () => { setG(deal()); setAt(null) }
  const go = (x, y) => setAt(v => { const c = v ?? 12; return (Math.floor(c / 5) + y + 5) % 5 * 5 + (c % 5 + x + 5) % 5 })
  useKey('left', () => go(-1, 0)); useKey('right', () => go(1, 0)); useKey('up', () => go(0, -1)); useKey('down', () => go(0, 1)); useKey(['space', 'enter'], () => (done ? again() : at !== null && put(at))); useKey('u', undo)
  const gap = small ? 5 : 9, w = small ? (screen.width - 24 - 50 - gap * 5) / 5 : 96, h = small ? w * 1.18 : 118, side = small ? 50 : 100
  const Sum = ({ v, flat }) => <Col w={flat ? w : side} h={flat ? (small ? 40 : 46) : h} justify="center" align={flat ? 'center' : 'start'} pad={[flat ? 0 : small ? 5 : 12, 0]}><Text size={small ? 20 : 25} weight={700} font="slab" leading={1} color={v[1] > 9 ? 'accent' : v[1] ? 'text' : 'muted'}>{v[1]}</Text>{(!small || v[1] > 0) && <Text size={small ? 11 : 13} color="muted" lines={small && flat ? 1 : 2} leading={1.1} align={flat ? 'center' : 'left'}>{v[0] || ' '}</Text>}</Col>
  const board = <Col gap={gap} w="hug">{N.map(r => <Row key={r} gap={gap}>{N.map(c => { const i = r * 5 + c, v = g.grid[i], would = v === null && !done && !small && at === i; return v !== null ? <Card key={c} c={v} w={w} h={h} /> : <Row key={'e' + c} w={w} h={h} radius={6} bg={would ? 'surface' : 'raised'} border={would ? 'accent' : 'raised'} borderW={2} hover={{ bg: 'surface' }} onPress={() => put(i)} label={`Row ${r + 1}, column ${c + 1}`} />})}<Sum v={sums[r]} /></Row>)}<Row gap={gap}>{N.map(c => <Sum key={c} flat v={sums[5 + c]} />)}</Row></Col>
  const say = done ? (score >= Math.max(...games.map(q => q.score)) ? 'Your best square' : score > 119 ? 'A fine square' : 'All twenty-five are down') : `Card ${g.at + 1} of 25`, cw = small ? 74 : 140
  const card = done ? <Button kind="primary" size="lg" onPress={again}>Deal again</Button> : <Card key={'n' + now} c={now} w={cw} h={cw * 1.3} />
  const back = <Button icon="undo" off={g.last === null || done} onPress={undo}>Take back</Button>
  const table = <Grid w="fill" cols={small ? 3 : 1} gap={small ? 6 : 5}>{VALUE.slice(0, 9).map(([n, v]) => { const k = sums.filter(q => q[0] === n).length; return <Row key={n} w="fill" justify="between"><Text size={small ? 13 : 15} weight={k ? 700 : 400} color={k ? 'text' : 'muted'} lines={1}>{n}</Text><Text size={small ? 13 : 15} color={k ? 'accent' : 'muted'}>{v}</Text></Row> })}</Grid>
  const past = games.length > 0 && <Text size={14} color="muted">{`${games.length} ${games.length === 1 ? 'square' : 'squares'}, best ${games[0].score}, average ${avg}`}</Text>
  return small ? (
    <Col w="fill" minH={screen.height} pad={12} gap={12} justify="between"><Row w="fill" justify="between" align="center" h={98}><Col gap={0}><Text size={58} font="slab" weight={700} leading={1}>{score}</Text><Text size={15} color="muted">{say}</Text></Col>{card}</Row>{board}{table}<Row w="fill" justify="between">{past || <Text size={14} color="muted">Rows and columns both count</Text>}{!done && back}</Row></Col>
  ) : (
    <Row w="fill" h={screen.height} pad={[40, 40]} gap={48} align="stretch"><Col w={210} justify="between"><Col gap={0}><Text size={104} font="slab" weight={700} leading={1}>{score}</Text><Text size={18} color="muted">{say}</Text></Col>{card}<Col gap={14} align="start">{!done && back}<Text size={14} color="muted" leading={1.5}>Put each card down where it stays. Every row and every column is a poker hand.</Text></Col></Col><Col justify="center">{board}</Col><Col grow minW={150} justify="between" pad={[0, 10]}>{table}{past || <Text size={14} color="muted">A hundred is good, a hundred and twenty very good</Text>}</Col></Row>
  )
}
