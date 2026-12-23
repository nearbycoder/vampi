export const page = { title: 'Klondike', icon: 'layers', about: 'The old patience on green cloth', style: {
  dark: true, colors: { bg: '#17513d', card: '#fdfcf8', surface: '#124432', raised: '#1f614a', line: '#3b7b62', text: '#f3f5ec', muted: '#a9cbb9', accent: '#f0d37a', onAccent: '#1b3326', ink: '#1a1f24', red: '#c9252d' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 8, card: 8 } } }

// A card is a number: suit times 13 plus rank, the ace being 0. Suits 1 and 2 are red.
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], red = c => c > 12 && c < 39, rank = c => c % 13, suit = c => Math.floor(c / 13)
const SUITS = ['M12 1.5C12 1.5 3 9 3 14A4.6 4.6 0 0 0 11 17L9 22H15L13 17A4.6 4.6 0 0 0 21 14C21 9 12 1.5 12 1.5Z', 'M12 21C5 15 2 11.5 2 7.6C2 4.6 4.3 2.5 7 2.5C9 2.5 11 3.6 12 5.6C13 3.6 15 2.5 17 2.5C19.7 2.5 22 4.6 22 7.6C22 11.5 19 15 12 21Z', 'M12 1.5L20.5 12L12 22.5L3.5 12Z', 'M12 1.8a4.6 4.6 0 0 1 3.9 7.1a4.7 4.7 0 1 1 -2.9 7.9L15 22H9L11 16.8a4.7 4.7 0 1 1 -2.9 -7.9A4.6 4.6 0 0 1 12 1.8Z']
const shuffle = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l }
function deal(three) { const d = shuffle(Array.from({ length: 52 }, (_, i) => i)), cols = Array.from({ length: 7 }, (_, i) => d.splice(0, i + 1).map((c, k) => ({ c, up: k === i }))); return { cols, stock: d, waste: [], home: [0, 0, 0, 0], moves: 0, three, secs: 0, done: false } }

const fits = (n, c, i) => { const t = n.cols[i].at(-1); return t ? t.up && red(t.c) !== red(c) && rank(t.c) === rank(c) + 1 : rank(c) === 12 }
const goesHome = (n, c) => n.home[suit(c)] === rank(c)
// Finds the best legal place for a card, or for a run that starts with it. Gives the new game, or null.
function move(n, from, k) {
  const g = { ...n, cols: n.cols.map(l => [...l]), home: [...n.home], waste: [...n.waste], moves: n.moves + 1 }
  const run = from === 'waste' ? [{ c: g.waste.at(-1), up: true }] : g.cols[from].slice(k); if (!run[0] || run[0].c === undefined || !run[0].up) return null
  const c = run[0].c, lift = () => { if (from === 'waste') g.waste.pop(); else { g.cols[from] = g.cols[from].slice(0, k); const t = g.cols[from].at(-1); if (t && !t.up) g.cols[from][g.cols[from].length - 1] = { ...t, up: true } } }
  if (run.length === 1 && goesHome(n, c)) { lift(); g.home[suit(c)] += 1; g.done = g.home.every(v => v === 13); return g }
  const to = [0, 1, 2, 3, 4, 5, 6].filter(i => i !== from && fits(n, c, i) && !(k === 0 && !n.cols[i].length)).sort((a, b) => n.cols[b].length - n.cols[a].length)[0]
  if (to === undefined) return null
  lift(); g.cols[to] = [...g.cols[to], ...run]; return g
}
function turn(n) { if (!n.stock.length) return n.waste.length ? { ...n, stock: [...n.waste].reverse(), waste: [], moves: n.moves + 1 } : null; const k = Math.min(n.three ? 3 : 1, n.stock.length); return { ...n, stock: n.stock.slice(0, -k), waste: [...n.waste, ...n.stock.slice(-k).reverse()], moves: n.moves + 1 } }
function easy(n) { for (const f of ['waste', 0, 1, 2, 3, 4, 5, 6]) { const c = f === 'waste' ? n.waste.at(-1) : n.cols[f].at(-1)?.c; if (c !== undefined && goesHome(n, c)) return move(n, f, f === 'waste' ? 0 : n.cols[f].length - 1) } return null }

function Card({ c, up, x, y, w, h, onPress, still }) {
  const ink = red(c) ? 'red' : 'ink', big = w > 70
  if (!up) return <Col x={x} y={y} w={w} h={h} radius={w * 0.075} bg="#0f3d2d" border="#fdfcf8" borderW={big ? 4 : 2} motion="smooth" onPress={onPress} label="Face down" />
  return (
    <Stack x={x} y={y} w={w} h={h} radius={w * 0.075} bg="card" border="#b9c4bb" motion="smooth" onPress={onPress} label={`${RANKS[rank(c)]} of ${['spades', 'hearts', 'diamonds', 'clubs'][suit(c)]}`}>
      <Text x={w * 0.09} y={big ? 5 : 2} size={big ? 26 : 18} weight={600} leading={1.15} track={rank(c) === 9 ? -1.5 : 0} color={ink}>{RANKS[rank(c)]}</Text>
      <Draw x={big ? w - 30 : w - 16} y={big ? 10 : 6} w={big ? 20 : 12} h={big ? 20 : 12} view={[24, 24]}><Path d={SUITS[suit(c)]} fill={ink} /></Draw>
      {!still && <Draw x={w * 0.22} y={h * 0.38} w={w * 0.56} h={w * 0.56} view={[24, 24]}><Path d={SUITS[suit(c)]} fill={ink} /></Draw>}
    </Stack>
  )
}

export default function Klondike() {
  const [saved, setG] = useSaved('game', null), [rec, setRec] = useSaved('record', { won: 0, played: 0, best: 0 }), [past, setPast] = useState([]), small = screen.narrow
  const first = useMemo(() => deal(false), []), g = saved ?? first
  const play = n => { if (!n || g.done) return; setPast([...past.slice(-60), g]); setG(n); if (n.done) setRec({ ...rec, won: rec.won + 1, best: rec.best ? Math.min(rec.best, n.moves) : n.moves }) }
  const fresh = three => { if (g.moves) setRec({ ...rec, played: rec.played + 1 }); setPast([]); setG(deal(three)) }, undo = () => { if (past.length && !g.done) { setG(past.at(-1)); setPast(past.slice(0, -1)) } }
  const open = g.cols.every(l => l.every(q => q.up)) && !g.stock.length && g.waste.length < 2, [run, setRun] = useState(false)
  useInterval(() => { const n = easy(g); if (n) play(n); else setRun(false) }, run && !g.done ? 90 : null); useKey(['space', 'd'], () => play(turn(g))); useKey('u', undo); useKey('h', () => play(easy(g))); useKey('w', () => play(move(g, 'waste', 0)))
  ;['1', '2', '3', '4', '5', '6', '7'].forEach((k, i) => useKey(k, () => { const l = g.cols[i]; for (let j = l.findIndex(q => q.up); j >= 0 && j < l.length; j++) { const n = move(g, i, j); if (n) return play(n) } }))
  const gap = small ? 5 : 20, wide = small ? screen.width - 16 : 936, w = (wide - gap * 6) / 7, h = w * 1.42, top = h + (small ? 18 : 30), high = screen.height - (small ? 176 : 64), at = i => i * (w + gap)
  const cards = []
  g.cols.forEach((l, i) => { const down = l.filter(q => !q.up).length, ups = l.length - down, d = small ? 7 : 11, u = Math.min(small ? 24 : 36, (high - top - h - down * d) / Math.max(1, ups - 1)); let y = top; l.forEach((q, k) => { cards.push(<Card key={'c' + q.c} c={q.c} up={q.up} x={at(i)} y={y} w={w} h={h} still={k < l.length - 1} onPress={() => play(move(g, i, k))} />); y += q.up ? u : d }) })
  g.home.forEach((n, s) => { for (let r = Math.max(0, n - 2); r < n; r++) cards.push(<Card key={'c' + (s * 13 + r)} c={s * 13 + r} up x={at(s + 3)} y={0} w={w} h={h} />) })
  const seen = g.waste.slice(-3), side = small ? w * 0.42 : w * 0.3
  seen.forEach((c, i) => cards.push(<Card key={'c' + c} c={c} up x={at(1) + (g.three || small ? i * side * (small ? 1 : 0.9) : 0)} y={0} w={w} h={h} onPress={i === seen.length - 1 ? () => play(move(g, 'waste', 0)) : undefined} />))
  const Slot = ({ x, y, icon, s, onPress, label }) => <Row x={x} y={y} w={w} h={h} radius={w * 0.075} border="line" borderW={2} justify="center" onPress={onPress} label={label}>{s !== undefined ? <Draw w={w * 0.4} h={w * 0.4} view={[24, 24]}><Path d={SUITS[s]} fill="line" /></Draw> : icon ? <Icon name={icon} size={w * 0.3} color="line" /> : null}</Row>
  const table = <Stack w={wide} h={high}>{[3, 4, 5, 6].map((i, s) => <Slot key={i} x={at(i)} y={0} s={s} />)}{g.cols.map((l, i) => !l.length && <Slot key={'e' + i} x={at(i)} y={top} />)}<Slot x={0} y={0} icon="refresh" label="Turn the pile over" onPress={() => play(turn(g))} />{g.stock.length > 0 && <Card c={99} x={0} y={0} w={w} h={h} onPress={() => play(turn(g))} />}{cards}</Stack>
  const left = 52 - g.home.reduce((a, b) => a + b), say = g.done ? `Out in ${g.moves} moves` : `${left} cards to go`
  const three = <Choice value={g.three ? 3 : 1} options={[{ value: 1, label: 'One' }, { value: 3, label: 'Three' }]} onChange={v => fresh(v === 3)} />
  const tools = <><Button icon="undo" off={!past.length || g.done} onPress={undo}>Undo</Button>{open && !g.done ? <Button kind="primary" onPress={() => setRun(true)}>Finish</Button> : <Button kind={g.done ? 'primary' : 'plain'} onPress={() => fresh(g.three)}>New deal</Button>}</>
  const facts = <Text size={14} color="muted" leading={1.5}>{rec.played + rec.won ? `Won ${rec.won} of ${Math.max(rec.played, rec.won)}${rec.best ? `, shortest ${rec.best} moves` : ''}` : 'Press a card and it goes where it can'}</Text>
  if (small) return <Col w="fill" minH={screen.height} pad={[8, 12]} gap={12} justify="between" align="center"><Row w="fill" justify="between" pad={[6, 0]}><Text size={22} weight={500}>{say}</Text><Text size={15} color="muted">{`${g.moves} moves`}</Text></Row>{table}<Row w="fill" gap={8} justify="between">{three}{tools}</Row></Col>
  return <Row w="fill" h={screen.height} pad={[36, 32]} justify="between" align="stretch">{table}<Col w={160} justify="between"><Col gap={4}><Text size={64} weight={300} leading={1}>{g.done ? 'Out' : left}</Text><Text size={15} color="muted">{g.done ? say : `cards to go, ${g.moves} moves`}</Text></Col><Col gap={10} align="start"><Text size={14} color="muted">Cards at a time</Text>{three}{tools}</Col><Col gap={10}>{facts}<Text size={14} color="muted" leading={1.5}>Space turns, 1 to 7 move a column, W the turned card, H sends one home.</Text></Col></Col></Row>
}
