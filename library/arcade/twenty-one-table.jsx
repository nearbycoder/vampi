export const page = { title: 'Twenty-One', icon: 'target', about: 'Closest to twenty-one, first to seven', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#ececec', line: '#d0d0d0', text: '#0a0a0a', muted: '#6a6a6a', accent: '#e4002b', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 0, card: 0 } } }

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], NEED = 7
function total(l) { let s = 0, aces = 0; for (const c of l) { const r = c % 13; s += Math.min(10, r + 1); if (!r) aces += 1 } const soft = aces && s <= 11; return { n: soft ? s + 10 : s, soft: !!soft } }
const natural = l => l.length === 2 && total(l).n === 21
function pack() { const d = Array.from({ length: 104 }, (_, i) => i % 52); for (let i = 103; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]] } return d }
const start = () => ({ deck: pack(), you: [], house: [], score: [0, 0], stake: 1, state: 'deal', said: 'First to seven', row: 0, wait: 0, log: [] })
const draw = (n, who) => { if (n.deck.length < 20) n.deck = pack(); n[who] = [...n[who], n.deck.at(-1)]; n.deck = n.deck.slice(0, -1) }
function open(o) { const n = { ...o, you: [], house: [], stake: 1, state: 'play' }; if (Math.max(...n.score) >= NEED) { n.score = [0, 0]; n.log = [] } draw(n, 'you'); draw(n, 'house'); draw(n, 'you'); draw(n, 'house'); n.said = `The house shows ${RANKS[n.house[0] % 13] === 'A' ? 'an ace' : Math.min(10, n.house[0] % 13 + 1)}`; if (natural(n.you) || natural(n.house)) { n.state = 'house'; n.wait = 10 } return n }
function close(n) {
  const a = total(n.you).n, b = total(n.house).n, na = natural(n.you), nb = natural(n.house), win = a > 21 ? -1 : na && !nb ? 1 : nb && !na ? -1 : b > 21 || a > b ? 1 : a < b ? -1 : 0, pts = na && win > 0 ? 2 : n.stake
  n.state = 'done'; n.log = [...n.log, win]; n.row = win > 0 ? Math.max(1, n.row + 1) : win < 0 ? 0 : n.row
  if (win) n.score = n.score.with(win > 0 ? 0 : 1, n.score[win > 0 ? 0 : 1] + pts)
  n.said = a > 21 ? 'Too many' : na && win > 0 ? 'Twenty-one in two, counts double' : b > 21 ? 'The house has too many' : win > 0 ? `${a} beats ${b}` : win < 0 ? `${b} beats ${a}` : 'Level. Nobody scores'
}
// The house draws to seventeen; so does everybody who keeps a bank.
function tick(n) { n.wait -= 1; if (n.wait > 0) return; if (total(n.you).n > 21 || natural(n.you) || total(n.house).n >= 17) close(n); else { draw(n, 'house'); n.wait = 11 } }

function Card({ c, w, hide }) {
  const h = w * 1.4, s = Math.floor(c / 13), ink = s === 1 || s === 2 ? 'accent' : 'text'
  if (hide) return <Draw w={w} h={h} view={[100, 140]}><Rect x={1} y={1} w={98} h={138} fill="text" /><Path d={Array.from({ length: 9 }, (_, i) => `M${10 + i * 10} 12V128`).join('')} stroke="#ffffff" strokeW={2} /></Draw>
  return <Draw w={w} h={h} view={[100, 140]} label={`${RANKS[c % 13]} of ${['spades', 'hearts', 'diamonds', 'clubs'][s]}`}><Rect x={1} y={1} w={98} h={138} fill="surface" stroke="text" strokeW={2} /><Label x={9} y={62} size={66} font="condensed" weight={600} track={-3} color={ink}>{RANKS[c % 13]}</Label><SuitMark s={s} ink={ink} /></Draw>
}
function SuitMark({ s, ink }) {
  const x = 55, y = 102
  if (s === 1) return <Path d={`M${x + 12} ${y + 28}C${x - 8} ${y + 12} ${x - 14} ${y + 3} ${x - 14} ${y - 7}C${x - 14} ${y - 21} ${x + 6} ${y - 24} ${x + 12} ${y - 9}C${x + 18} ${y - 24} ${x + 38} ${y - 21} ${x + 38} ${y - 7}C${x + 38} ${y + 3} ${x + 32} ${y + 12} ${x + 12} ${y + 28}Z`} fill={ink} />
  if (s === 2) return <Path d={`M${x + 12} ${y - 24}L${x + 34} ${y + 2}L${x + 12} ${y + 28}L${x - 10} ${y + 2}Z`} fill={ink} />
  return <><Path d={`M${x + 12} ${y + 2}L${x + 20} ${y + 28}H${x + 4}Z`} fill={ink} />{s === 0 ? <Path d={`M${x + 12} ${y - 24}C${x + 18} ${y - 12} ${x + 38} ${y - 5} ${x + 38} ${y + 8}C${x + 38} ${y + 23} ${x + 18} ${y + 22} ${x + 12} ${y + 12}C${x + 6} ${y + 22} ${x - 14} ${y + 23} ${x - 14} ${y + 8}C${x - 14} ${y - 5} ${x + 6} ${y - 12} ${x + 12} ${y - 24}Z`} fill={ink} /> : <><Circle cx={x + 12} cy={y - 11} r={11.5} fill={ink} /><Circle cx={x - 1} cy={y + 8} r={11.5} fill={ink} /><Circle cx={x + 25} cy={y + 8} r={11.5} fill={ink} /></>}</>
}

export default function TwentyOne() {
  const [g, setG] = useState(() => open(start())), [rec, setRec] = useSaved('record', { won: 0, lost: 0, row: 0 }), small = screen.narrow, act = f => setG(o => { const n = { ...o }; f(n); return n })
  const over = g.state === 'done' && Math.max(...g.score) >= NEED, mine = g.state === 'play', a = total(g.you), b = total(g.house), shown = g.state === 'play' ? total(g.house.slice(0, 1)) : b
  useInterval(() => act(tick), g.state === 'house' ? 50 : null)
  useEffect(() => { if (g.state !== 'done') return; const won = g.score[0] >= NEED ? 1 : 0, lost = g.score[1] >= NEED ? 1 : 0; if (won || lost || g.row > rec.row) setRec({ won: rec.won + won, lost: rec.lost + lost, row: Math.max(rec.row, g.row) }) }, [g.log.length])
  const hit = () => mine && act(n => { draw(n, 'you'); n.said = 'Another?'; if (total(n.you).n >= 21) { n.state = 'house'; n.wait = 12 } }), stand = () => mine && act(n => { n.state = 'house'; n.wait = 8; n.said = 'The house draws to seventeen' }), last = () => mine && g.you.length === 2 && act(n => { n.stake = 2; draw(n, 'you'); n.state = 'house'; n.wait = 14; n.said = 'One card, two points' }), next = () => setG(open(g))
  useKey(['space', 'h'], () => (mine ? hit() : g.state === 'house' ? undefined : next())); useKey('s', stand); useKey('d', last); useKey('enter', () => (mine ? stand() : g.state !== 'house' && next()))
  const fit = l => Math.min(small ? 74 : 140, ((small ? screen.width - 40 : 640) - 6 * l.length) / Math.max(1, l.length))
  const Side = ({ who, l, n, soft, hide }) => <Row w="fill" grow justify="between" align="center" gap={20} borders={who ? 't' : 'b'} border="text" borderW={small ? 3 : 5} pad={[0, small ? 12 : 24]}>
    <Col gap={0} justify="between" minW={small ? 84 : 240}><Text size={small ? 16 : 22} weight={500}>{who ? 'You' : 'House'}</Text><Text size={small ? 104 : 176} weight={600} leading={0.9} track={small ? -5 : -8} color={n > 21 ? 'accent' : 'text'}>{l.length ? n : 0}</Text><Text size={small ? 15 : 18} color="muted">{n > 21 ? 'Too many' : soft ? `or ${n - 10}` : hide ? 'and one hidden' : ' '}</Text></Col>
    <Row gap={6} justify="end" wrap={small} maxW={small ? 244 : 680}>{l.map((c, i) => <Card key={i} c={c} w={fit(l)} hide={hide && i === 1} />)}</Row></Row>
  const Tally = ({ i }) => <Row gap={small ? 3 : 5}>{Array.from({ length: NEED }, (_, k) => <Col key={k} w={small ? 12 : 24} h={small ? 12 : 24} bg={k < g.score[i] ? (i ? 'text' : 'accent') : 'raised'} />)}</Row>
  const Act = ({ children, on, main, onPress }) => <Row grow h={small ? 58 : 66} justify="center" bg={!on ? 'raised' : main ? 'accent' : 'text'} onPress={onPress}><Text size={small ? 20 : 24} weight={600} color={on ? 'bg' : 'muted'}>{children}</Text></Row>
  const say = over ? (g.score[0] >= NEED ? `${g.said}. You win the table` : `${g.said}. The house wins the table`) : g.said
  return (
    <Col w="fill" minH={screen.height} pad={small ? [18, 14] : [56, 30]} gap={small ? 10 : 16}>
      <Row w="fill" justify="between" align="center"><Tally i={1} />{!small && <Text size={18} color="muted">{`Tables ${rec.won} to ${rec.lost}, longest row ${rec.row}`}</Text>}</Row>
      <Side who={0} l={g.house} n={g.house.length ? shown.n : 0} soft={!mine && b.soft && b.n < 21} hide={mine} />
      <Text size={small ? 24 : 40} weight={600} lines={small ? 2 : 1}>{say}</Text>
      <Side who={1} l={g.you} n={a.n} soft={a.soft && a.n < 21} />
      <Row w="fill" justify="between" align="center"><Tally i={0} />{small && <Text size={14} color="muted">{`Tables ${rec.won} to ${rec.lost}`}</Text>}</Row>
      {mine || g.state === 'house' ? <Row w="fill" gap={8}><Act main on={mine} onPress={hit}>Card</Act><Act on={mine} onPress={stand}>Stand</Act><Act on={mine && g.you.length === 2} onPress={last}>{small ? 'Last, for two' : 'One last card, for two points'}</Act></Row> : <Row w="fill"><Act main on onPress={next}>{over ? 'New table' : g.state === 'deal' ? 'Deal' : 'Next hand'}</Act></Row>}
    </Col>
  )
}
