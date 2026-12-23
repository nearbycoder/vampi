export const page = { title: 'Up to A0', icon: 'file', about: 'Join two sheets to make the next paper size', style: {
  dark: true, colors: { bg: '#1f6b5b', surface: '#2a7a69', raised: '#185448', line: '#5fa594', text: '#f4f7f2', muted: '#b9d8cf', accent: '#f4f7f2', onAccent: '#174a40' },
  fonts: { body: 'mono', title: 'grotesk' }, radius: { control: 3, card: 3 } } }
export const samples = { './stacks': [{ best: 4, joins: 141, area: 1.02 }, { best: 5, joins: 78, area: 0.55 }, { best: 3, joins: 268, area: 1.94 }] }

// A sheet's size runs from A10 (26 by 37 mm) to A0 (841 by 1189 mm): each is two of the one before.
const MM = [[841, 1189], [594, 841], [420, 594], [297, 420], [210, 297], [148, 210], [105, 148], [74, 105], [52, 74], [37, 52], [26, 37]]
const STOCK = ['#ffffff', '#fbd34d', '#f58e6c', '#f6b5c4', '#ffffff', '#bfe0ee', '#fdf0b5', '#dcead0', '#efe7da', '#f7f7f4', '#e3ebe8']
const line = (d, k) => Array.from({ length: 4 }, (_, i) => d === 'left' ? k * 4 + i : d === 'right' ? k * 4 + 3 - i : d === 'up' ? i * 4 + k : (3 - i) * 4 + k)
function slide(tiles, d) {
  const by = new Map(tiles.map(t => [t.at, t])), out = [], gone = []; let joins = 0, moved = false
  for (let k = 0; k < 4; k++) {
    const spots = line(d, k), row = spots.map(i => by.get(i)).filter(Boolean); let n = 0
    for (let i = 0; i < row.length; i++) {
      const a = row[i], b = row[i + 1], at = spots[n++]
      if (b && a.size === b.size && a.size > 0) { out.push({ ...a, at, size: a.size - 1, fresh: true }); gone.push(b.id); joins++; moved = true; i++ } else { out.push({ ...a, at, fresh: false }); if (a.at !== at) moved = true }
    }
  }
  return { tiles: out, joins, moved }
}
const drop = (tiles, id) => { const free = Array.from({ length: 16 }, (_, i) => i).filter(i => !tiles.some(t => t.at === i)); return [...tiles, { id, at: free[Math.floor(Math.random() * free.length)], size: Math.random() < 0.9 ? 10 : 9, fresh: true }] }
const FIRST = { tiles: [{ id: 1, at: 5, size: 10 }, { id: 2, at: 14, size: 10 }], id: 3, joins: 0, over: false }
const area = tiles => tiles.reduce((s, t) => s + 1 / 2 ** t.size, 0)

export default function PaperSizes() {
  const [g, setG] = useSaved('mat', FIRST)
  const [before, setBefore] = useState(null)
  const stacks = useRecords('./stacks', { sort: 'best' })
  const { tiles, joins, over } = g, best = Math.min(...tiles.map(t => t.size))
  const go = d => {
    if (over) return
    const s = slide(tiles, d)
    if (!s.moved) return
    const next = drop(s.tiles, g.id), end = ['left', 'right', 'up', 'down'].every(q => !slide(next, q).moved)
    if (end) stacks.add({ best: Math.min(...next.map(t => t.size)), joins: joins + s.joins, area: Math.round(area(next) * 100) / 100 })
    setBefore(g); setG({ tiles: next, id: g.id + 1, joins: joins + s.joins, over: end })
  }
  for (const d of ['left', 'right', 'up', 'down']) useKey(d, () => go(d))
  const again = () => { if (joins && !over) stacks.add({ best, joins, area: Math.round(area(tiles) * 100) / 100 }); setG({ ...FIRST, tiles: drop(drop([], g.id), g.id + 1), id: g.id + 2 }); setBefore(null) }
  const small = screen.narrow, size = small ? screen.width : Math.min(screen.height, screen.width - 420), c = size / 4
  const mat = (
    <Stack w={size} h={size} bg="#1a5d4f" clip label="Cutting mat" onDrag={e => { if (e.phase === 'end' && Math.max(Math.abs(e.dx), Math.abs(e.dy)) > 24) go(Math.abs(e.dx) > Math.abs(e.dy) ? (e.dx > 0 ? 'right' : 'left') : e.dy > 0 ? 'down' : 'up') }}>
      <Draw x={0} y={0} w={size} h={size}>{Array.from({ length: 41 }, (_, k) => { const p = k * size / 40, w = k % 10 ? 0.7 : 2, o = k % 10 ? 0.22 : 0.6; return <Fragment key={k}><Line x1={p} x2={p} y1={0} y2={size} stroke="#cfe9e0" strokeW={w} opacity={o} /><Line y1={p} y2={p} x1={0} x2={size} stroke="#cfe9e0" strokeW={w} opacity={o} /></Fragment> })}</Draw>
      {tiles.toSorted((a, b) => a.id - b.id).map(t => {
        const h = c * (0.94 - t.size * 0.046), w = h / Math.SQRT2, x = (t.at % 4 + 0.5) * c, y = (Math.floor(t.at / 4) + 0.5) * c
        return (
          <Col key={t.id} x={x - w / 2} y={y - h / 2} w={w} h={h} bg={STOCK[t.size]} align="center" justify={small ? 'center' : 'between'} pad={[0, h * 0.09]} gap={0} shadow={{ x: 2, y: 5, blur: 10, color: '#0a2f2788' }} motion="smooth" enter="pop">
            <Text size={c * (0.17 + (10 - t.size) * 0.015)} font="grotesk" weight={700} color="#12332c" leading={1.1} lines={1} track={-0.5}>A{t.size}</Text>
            {!small && <Text size={Math.max(11, c * 0.062)} color="#3d5c54" lines={1}>{MM[t.size].join('×')}</Text>}
          </Col>
        )
      })}
    </Stack>
  )
  const [mw, mh] = MM[best], u = (small ? 90 : 300) / 1189
  // The largest sheet so far, drawn against the sheet it is on the way to.
  const scale = (
    <Draw w={841 * u + 4} h={1189 * u + 4} label="Largest sheet against A0"><Rect x={2} y={2} w={841 * u} h={1189 * u} stroke="#cfe9e0" strokeW={1.5} dash={[5, 5]} />{MM.slice(best).map(([a, b], k) => <Rect key={k} x={2} y={2 + (1189 - (k % 1 ? a : b)) * u} w={a * u} h={b * u} fill={k ? undefined : STOCK[best]} stroke="#174a40" strokeW={k ? 1 : 0} opacity={k ? 0.5 : 1} motion="smooth" />)}</Draw>
  )
  const top = stacks[0]
  const tools = <Row gap={8}>{over ? <Button kind="primary" size="lg" onPress={again}>Fresh mat</Button> : <><Button size="lg" kind="outline" off={!before} onPress={() => { setG(before); setBefore(null) }}>Take back</Button><Button size="lg" kind="quiet" onPress={again}>Fresh mat</Button></>}</Row>
  const say = best === 0 ? 'A full A0' : over ? 'No room left' : `Largest: A${best}`
  return small
    ? <Col w="fill" minH={screen.height} gap={0}><Row w="fill" pad={[18, 14]} gap={16}><Col grow gap={6}><Text font="grotesk" size={36} weight={700} leading={1} track={-1}>{say}</Text><Text size={14} color="muted" leading={1.4}>{mw} × {mh} mm, {joins} joins</Text><Text size={14} color="muted">{top ? `Best mat reached A${top.best}` : 'No mat finished yet'}</Text></Col>{scale}</Row>{mat}<Col w="fill" gap={12} pad={[18, 16]}><Text size={14} color="muted" leading={1.5}>Swipe to push all sheets one way. Two of a size meet and become the next one up.</Text>{tools}</Col></Col>
    : <Row w="fill" h={screen.height} gap={0} align="stretch">{mat}<Col grow h={screen.height} pad={[40, 38]} gap={18}><Text font="grotesk" size={58} weight={700} leading={0.95} track={-2}>{say}</Text><Text size={15} color="muted" leading={1.55}>{over ? `${area(tiles).toFixed(2)} square metres of paper in ${joins} joins.` : 'Push all sheets one way with the arrow keys. Two of a size become the next one up, all the way from a stamp to a poster.'}</Text><Row gap={20} align="end">{scale}<Col gap={2}><Text font="grotesk" size={30} weight={700}>{joins}</Text><Text size={14} color="muted">joins</Text></Col></Row><Space />{tools}<Text size={14} color="muted">{top ? `Best mat: A${top.best} in ${top.joins} joins` : 'No mat finished yet'}</Text></Col></Row>
}
