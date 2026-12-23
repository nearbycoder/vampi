export const page = { title: 'Spider', icon: 'columns', about: 'Ten columns, eight runs from king to ace', style: {
  dark: false, colors: { bg: '#eceae3', surface: '#fffefb', raised: '#dfdcd2', line: '#b8b3a4', text: '#22262b', muted: '#6b6a62', accent: '#2f5d50', onAccent: '#ffffff', red: '#b4372d', back: '#2f5d50' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 0, card: 0 } } }

// A card is { id, r, s }: ranks 0 to 12, and one or two suits, black and red.
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
function deal(suits) {
  const d = Array.from({ length: 104 }, (_, i) => ({ id: i, r: i % 13, s: suits === 2 ? Math.floor(i / 13) % 2 : 0, up: false }))
  for (let i = 103; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]] }
  const cols = Array.from({ length: 10 }, (_, i) => d.splice(0, i < 4 ? 6 : 5).map((c, k, l) => ({ ...c, up: k === l.length - 1 }))); return { suits, cols, stock: d, runs: [], moves: 0, done: false }
}
const linked = (a, b) => a.up && b.up && a.s === b.s && a.r === b.r + 1
const loose = (l, k) => l[k]?.up && l.slice(k).every((c, i, r) => !i || linked(r[i - 1], c))
function settle(n) {
  n.cols = n.cols.map(l => {
    l = [...l]; const end = l.slice(-13)
    if (end.length === 13 && end[0].r === 12 && end.every((c, i) => !i || linked(end[i - 1], c))) { n.runs = [...n.runs, end[0].s]; l = l.slice(0, -13) }
    const t = l.at(-1); if (t && !t.up) l[l.length - 1] = { ...t, up: true }
    return l
  })
  n.done = n.runs.length === 8; return n
}
function move(n, i, k) {
  const run = n.cols[i].slice(k); if (!loose(n.cols[i], k)) return null
  const tail = l => { let j = l.length - 1; while (j > 0 && linked(l[j - 1], l[j])) j--; return l.length - j }
  const to = n.cols.map((l, j) => { const t = l.at(-1); return j === i ? [0] : !t ? [k ? 1 : 0, j] : t.r === run[0].r + 1 ? [t.s === run[0].s ? 20 + tail(l) : 10, j] : [0] }).sort((a, b) => b[0] - a[0])[0]
  if (!to[0]) return null
  return settle({ ...n, moves: n.moves + 1, cols: n.cols.map((l, j) => (j === i ? l.slice(0, k) : j === to[1] ? [...l, ...run] : l)) })
}
const more = n => (n.stock.length && n.cols.every(l => l.length) ? settle({ ...n, moves: n.moves + 1, cols: n.cols.map((l, i) => [...l, { ...n.stock[i], up: true }]), stock: n.stock.slice(10) }) : null)

export default function Spider() {
  const [saved, setG] = useSaved('game', null), [rec, setRec] = useSaved('record', {}), [past, setPast] = useState([]), [say, setSay] = useState('')
  const first = useMemo(() => deal(1), []), g = saved ?? first, small = screen.narrow
  const play = (n, no) => { if (g.done) return; if (!n) return setSay(no); setSay(n.runs.length > g.runs.length ? 'A run is complete' : ''); setPast([...past.slice(-50), g]); setG(n); if (n.done) setRec({ ...rec, [n.suits]: { won: (rec[n.suits]?.won ?? 0) + 1, best: Math.min(rec[n.suits]?.best ?? 9999, n.moves) } }) }
  const undo = () => { if (past.length && !g.done) { setG(past.at(-1)); setPast(past.slice(0, -1)); setSay('') } }, fresh = s => { setPast([]); setSay(''); setG(deal(s)) }
  const next = () => play(more(g), g.stock.length ? 'Fill the empty columns first' : 'Nothing left to deal'), grab = i => { const l = g.cols[i]; for (let k = 0; k < l.length; k++) if (loose(l, k)) return play(move(g, i, k), 'It fits nowhere') }
  useKey(['space', 'd'], next); useKey('u', undo); ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].forEach((k, i) => useKey(k, () => grab(i)))
  const gap = small ? 3 : 14, wide = screen.width - (small ? 12 : 72), w = (wide - gap * 9) / 10, h = small ? 52 : 112, high = screen.height - (small ? 172 : 190), cards = []
  g.cols.forEach((l, i) => {
    const down = l.filter(c => !c.up).length, d = small ? 6 : 9, u = Math.min(small ? 27 : 32, (high - h - down * d) / Math.max(1, l.length - down - 1)); let y = 0
    l.forEach((c, k) => {
      const ok = c.up && loose(l, k), ink = c.s ? 'red' : 'text', last = k === l.length - 1
      cards.push(c.up
        ? <Stack key={'c' + c.id} x={i * (w + gap)} y={y} w={w} h={h} bg={ok ? 'surface' : 'raised'} border={ok ? 'text' : 'line'} motion="smooth" onPress={() => play(move(g, i, k), ok ? 'It fits nowhere' : 'Only a run in order moves together')} label={`${RANKS[c.r]}${g.suits === 2 ? (c.s ? ' red' : ' black') : ''}`}><Text x={small ? 3 : 10} y={small ? 2 : 4} size={small ? 17 : 21} weight={600} track={c.r === 9 && small ? -3 : 0} leading={1.15} color={ok ? ink : c.s ? 'red' : 'muted'}>{RANKS[c.r]}</Text>{!small && <Draw x={w - 26} y={11} w={14} h={14} view={[14, 14]}>{c.s ? <Circle cx={7} cy={7} r={6} fill="red" /> : <Rect x={1} y={1} w={12} h={12} fill="text" />}</Draw>}{!small && last && <Row x={10} y={50} w={w - 20} h={52} gap={3} align="end">{Array.from({ length: 13 }, (_, q) => <Col key={q} grow h={6 + q * 3.4} bg={q <= c.r ? ink : 'raised'} />)}</Row>}</Stack>
        : <Col key={'c' + c.id} x={i * (w + gap)} y={y} w={w} h={h} bg="back" border="bg" motion="smooth" />)
      y += c.up ? u : d
    })
  })
  const table = <Stack w={wide} h={high}>{g.cols.map((l, i) => <Col key={'s' + i} x={i * (w + gap)} y={0} w={w} h={high} borders="t" border="line" borderW={2} />)}{cards}</Stack>
  const runs = <Row gap={small ? 4 : 6} label={`${g.runs.length} of 8 runs`}>{Array.from({ length: 8 }, (_, i) => <Row key={i} w={small ? 17 : 26} h={small ? 24 : 36} justify="center" border={i < g.runs.length ? 'accent' : 'line'} bg={i < g.runs.length ? (g.runs[i] ? 'red' : 'accent') : undefined}>{i < g.runs.length && <Text size={small ? 13 : 15} weight={600} color="onAccent">K</Text>}</Row>)}</Row>
  const best = rec[g.suits], state = g.done ? `Finished in ${g.moves} moves` : say || (g.moves ? `${g.moves} moves` : best ? `Won ${best.won}, best ${best.best} moves` : small ? 'Press a card to move it' : 'Press a card and it goes to its best place')
  const deals = <Button kind={g.stock.length && !g.done ? 'primary' : 'plain'} off={!g.stock.length} icon="arrow-down" onPress={next}>{g.stock.length ? `Deal, ${g.stock.length / 10} left` : 'No deals left'}</Button>
  const suits = <Choice value={g.suits} options={[{ value: 1, label: 'One suit' }, { value: 2, label: 'Two suits' }]} onChange={fresh} />, back = <Button icon="undo" label="Undo" off={!past.length || g.done} onPress={undo}>{small ? undefined : 'Undo'}</Button>, again = <Button kind={g.done ? 'primary' : 'plain'} icon={small ? 'refresh' : undefined} label="New game" onPress={() => fresh(g.suits)}>{small ? undefined : 'New game'}</Button>
  return small ? (
    <Col w="fill" minH={screen.height} pad={[6, 12]} gap={10} justify="between" align="center"><Row w="fill" pad={[6, 0]} justify="between">{runs}{suits}</Row><Text size={14} w="fill" align="center" color="muted">{state}</Text>{table}<Row w="fill" pad={[6, 0]} justify="between">{deals}<Row gap={8}>{back}{again}</Row></Row></Col>
  ) : (
    <Col w="fill" minH={screen.height} pad={[36, 28]} gap={24} justify="between"><Row w="fill" justify="between" align="center"><Row gap={28}><Text size={34} weight={600}>Spider</Text>{runs}</Row><Text size={15} color="muted">{state}</Text></Row>{table}<Row w="fill" justify="between"><Row gap={10}>{deals}{back}</Row><Text size={14} color="muted">Keys 1 to 0 move a column, space deals, U undoes</Text><Row gap={10}>{suits}{again}</Row></Row></Col>
  )
}
