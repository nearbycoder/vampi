export const page = { title: 'By Ones and Fours', icon: 'hash', about: 'A patience of counting, on the blackboard', style: {
  dark: true, colors: { bg: '#23302c', surface: '#2c3b36', raised: '#354741', line: '#82968d', text: '#f2f0e4', muted: '#a9b8ad', accent: '#f4d35e', onAccent: '#23302c', pink: '#f59ca9', blue: '#9cd3ea', green: '#b5e2a0' },
  fonts: { body: 'hand', title: 'hand' }, radius: { control: 14, card: 6 } } }

const RANKS = ['K', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q'], CHALK = ['accent', 'pink', 'blue', 'green']
// Row k starts with k + 1 and counts on by k + 1, past the king and round again, until the king itself.
const due = (k, n) => (k + 1) * (n + 1) % 13, asks = (g, k) => (g.rows[k] < 13 ? due(k, g.rows[k]) : -1)
function deal() { const d = []; for (let r = 0; r < 13; r++) for (let s = 0; s < (r >= 1 && r <= 4 ? 3 : 4); s++) d.push(r); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]] } return { rows: [1, 1, 1, 1], piles: [[], [], [], []], stock: d, state: 'play' } }
function finish(n) { if (n.rows.every(v => v === 13)) n.state = 'won'; else if (!n.stock.length && !n.piles.some(p => p.length && [0, 1, 2, 3].some(k => asks(n, k) === p.at(-1)))) n.state = 'stuck'; return n }
function raise(g, from, row) {
  const c = from < 0 ? g.stock.at(-1) : g.piles[from].at(-1); if (c === undefined) return null
  const k = row ?? [0, 1, 2, 3].filter(i => asks(g, i) === c).sort((a, b) => g.rows[a] - g.rows[b])[0]; if (k === undefined || asks(g, k) !== c) return null
  return finish({ ...g, rows: g.rows.with(k, g.rows[k] + 1), stock: from < 0 ? g.stock.slice(0, -1) : g.stock, piles: from < 0 ? g.piles : g.piles.with(from, g.piles[from].slice(0, -1)) })
}
const lay = (g, i) => (g.stock.length ? finish({ ...g, piles: g.piles.with(i, [...g.piles[i], g.stock.at(-1)]), stock: g.stock.slice(0, -1) }) : null)

export default function OnesAndFours() {
  const [saved, setG] = useSaved('game', null), [rec, setRec] = useSaved('record', { won: 0, played: 0, best: 0 }), [past, setPast] = useState([]), [note, setNote] = useState('')
  const first = useMemo(deal, []), g = saved ?? first, small = screen.narrow, count = l => l.reduce((a, b) => a + b, 0)
  const play = (n, no = '') => { if (g.state !== 'play') return; setNote(n ? '' : no); if (!n) return; setPast([...past.slice(-60), g]); setG(n); if (n.state !== 'play') setRec({ won: rec.won + (n.state === 'won' ? 1 : 0), played: rec.played + 1, best: Math.max(rec.best, count(n.rows)) }) }
  const again = () => { setG(deal()); setPast([]); setNote('') }, undo = () => { if (past.length) { if (g.state !== 'play') setRec({ ...rec, played: rec.played - 1, won: rec.won - (g.state === 'won' ? 1 : 0) }); setG(past.at(-1)); setPast(past.slice(0, -1)); setNote('') } }
  const pile = i => { const n = raise(g, i); if (n && !(g.stock.length && raise(g, -1))) play(n); else play(lay(g, i), 'Nothing left to lay down') }, card = () => play(raise(g, -1), 'No row is waiting for it')
  useKey(['space', 'enter'], () => (g.state === 'play' ? card() : again())); ['1', '2', '3', '4'].forEach((k, i) => useKey(k, () => pile(i))); ['q', 'w', 'e', 'r'].forEach((k, i) => useKey(k, () => play(raise(g, i), 'No row is waiting for it'))); useKey('u', undo)
  const top = g.stock.at(-1), W = small ? 358 : 1090, rh = small ? 62 : 84, cell = (W - (small ? 40 : 74)) / 13, left = small ? 40 : 74
  const board = (
    <Draw w={W} h={rh * 4}>
      {[0, 1, 2, 3].map(k => <Fragment key={k}>
        <Label x={0} y={rh * k + rh * 0.62} size={small ? 21 : 34} font="hand" color={CHALK[k]}>{`+${k + 1}`}</Label>
        <Path d={`M${left - 4} ${rh * (k + 1) - (small ? 12 : 14)}q${W * 0.3} ${k % 2 ? 3 : -3} ${W - left} ${k % 2 ? -1 : 2}`} stroke="#52655d" strokeW={1.4} />
        {Array.from({ length: 13 }, (_, n) => { const on = n < g.rows[k], now = n === g.rows[k]; return <Label key={n} x={left + cell * (n + 0.5)} y={rh * k + rh * 0.62} anchor="center" size={now ? (small ? 25 : 46) : small ? 18 : 32} font="hand" color={on ? CHALK[k] : now ? 'text' : 'line'}>{RANKS[due(k, n)]}</Label> })}
        {g.rows[k] < 13 && <Path d={(() => { const x = left + cell * (g.rows[k] + 0.5), y = rh * k + rh * 0.44, r = small ? 15 : 32, q = small ? 19 : 30; return `M${x + r} ${y - 3}C${x + r * 0.8} ${y - q * 1.2} ${x - r} ${y - q * 1.1} ${x - r} ${y + 2}C${x - r * 0.9} ${y + q * 1.1} ${x + r} ${y + q * 1.2} ${x + r + 1} ${y - 6}` })()} stroke={CHALK[k]} strokeW={small ? 1.6 : 2.2} />}
      </Fragment>)}
    </Draw>
  )
  const Slip = ({ r, w, h, dim, onPress, label }) => <Row w={w} h={h} radius={5} justify="center" bg={r === undefined ? undefined : 'text'} border={r === undefined ? 'line' : 'text'} borderW={2} opacity={dim ? 0.5 : 1} onPress={onPress} label={label}>{r !== undefined && <Text size={small ? 32 : 46} color={[0, 1, 2, 3].some(k => asks(g, k) === r) ? '#a3422c' : 'bg'}>{RANKS[r]}</Text>}</Row>
  const cw = small ? 62 : 84, ch = small ? 74 : 100, wait = l => l.slice(0, -1).reverse().map(r => RANKS[r])
  const piles = <Row gap={small ? 10 : 26} align="start">{g.piles.map((l, i) => <Col key={i} w={cw} gap={6} align="center"><Slip r={l.at(-1)} w={cw} h={ch} onPress={() => pile(i)} label={`Pile ${i + 1}${l.length ? `, ${RANKS[l.at(-1)]}` : ', empty'}`} /><Text size={small ? 15 : 18} color="muted" align="center" lines={2} leading={1.15}>{wait(l).slice(0, small ? 7 : 9).join(' ') || ' '}</Text></Col>)}</Row>
  const say = g.state === 'won' ? 'It all comes out' : g.state === 'stuck' ? `${count(g.rows)} of 52 on the board` : note || (top === undefined ? 'Only the piles are left' : raise(g, -1) ? 'It fits a row' : 'Lay it on a pile')
  const hand = <Row gap={16} align="center"><Slip r={top} w={cw + 10} h={ch + 12} onPress={card} label={top === undefined ? 'No card' : `Turned ${RANKS[top]}`} /><Col gap={0}><Text size={small ? 19 : 26}>{say}</Text><Text size={small ? 15 : 18} color="muted">{`${g.stock.length} cards in hand`}</Text></Col></Row>
  const tools = <Row gap={10}><Button icon="undo" off={!past.length} onPress={undo}>Undo</Button><Button kind={g.state === 'play' ? 'plain' : 'primary'} onPress={again}>New deal</Button></Row>
  const about = small ? 'Fill each row in order. What fits none waits on a pile, last one first.' : 'Every row counts on by its own number, past the king and round again. A card that fits no row waits on one of four piles, and only the last one laid can leave.'
  return small ? <Col w="fill" minH={screen.height} pad={16} gap={14} justify="between"><Row w="fill" justify="between" align="end"><Text size={30}>{`${count(g.rows)} of 52`}</Text><Text size={16} color="muted">{rec.played ? `Won ${rec.won} of ${rec.played}` : 'New board'}</Text></Row>{board}{hand}{piles}<Text size={16} color="muted" leading={1.3}>{about}</Text>{tools}</Col>
    : <Col w="fill" minH={screen.height} pad={[54, 34]} justify="between"><Row w="fill" justify="between" align="end"><Text size={48}>By ones and fours</Text><Text size={20} color="muted">{rec.played ? `Won ${rec.won} of ${rec.played}, most on the board ${rec.best}` : `${count(g.rows)} of 52 on the board`}</Text></Row>{board}<Row w="fill" justify="between" align="start">{hand}{piles}</Row><Row w="fill" justify="between" align="center" gap={50}><Text size={18} color="muted" maxW={760} leading={1.35}>{`${about} Space plays the card, 1 to 4 lay it down, Q W E R lift a pile.`}</Text>{tools}</Row></Col>
}
