export const page = { title: 'Tincture shelf', icon: 'flask', about: 'Pour until every bottle holds one colour', style: {
  dark: false, colors: { bg: '#f3f0ea', surface: '#ffffff', raised: '#e6e0d5', line: '#cfc6b6', text: '#20262b', muted: '#6d6a62', accent: '#20262b', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 4, card: 4 } } }
export const samples = { './shelves': [{ shelf: 1, pours: 9 }, { shelf: 2, pours: 14 }] }

const INKS = [['Iodine', '#a34a12'], ['Cobalt', '#2456b8'], ['Madder', '#c42a44'], ['Verdigris', '#1f9384'], ['Sulphur', '#ecc02a'], ['Orchil', '#8a3f9c'], ['Lampblack', '#33383d'], ['Rosewater', '#ef9bb0'], ['Absinthe', '#8fb52c'], ['Smalt', '#86b9e6']]
const count = shelf => Math.min(10, 3 + Math.ceil(shelf / 2)), top = b => { let n = 0; for (let i = b.length - 1; i >= 0 && b[i] === b.at(-1); i--) n++; return n }
const can = (l, a, b) => a !== b && l[a].length > 0 && l[b].length < 4 && (!l[b].length || l[b].at(-1) === l[a].at(-1))
const pour = (l, a, b) => { const n = Math.min(top(l[a]), 4 - l[b].length), c = l[a].at(-1); return l.map((v, i) => i === a ? v.slice(0, v.length - n) : i === b ? [...v, ...Array(n).fill(c)] : v) }
const ready = l => l.every(b => !b.length || (b.length === 4 && top(b) === 4))
// Looks for a short way through, trying the tidiest shelves first; gives the pours, or null.
const mess = l => l.reduce((s, b) => s + b.filter((c, i) => i && c !== b[i - 1]).length, 0) + l.filter(b => b.length).length
function way(first) {
  const seen = new Set(), todo = [[[first, null, null, 0]]]
  for (let tries = 0, k = 0; k < todo.length && tries < 3000;) {
    const at = todo[k]?.pop()
    if (!at) { k++; continue }
    const [l, , , deep] = at, key = l.map(b => b.join('')).sort().join()
    if (seen.has(key)) continue
    seen.add(key); tries++
    if (ready(l)) { const o = []; for (let q = at; q[1]; q = q[1]) o.unshift(q[2]); return o }
    const spare = l.findIndex(b => !b.length)
    l.forEach((b, a) => {
      if (!b.length || top(b) === 4) return
      l.forEach((c, i) => { if (!can(l, a, i) || (!c.length && (i !== spare || top(b) === b.length))) return; const next = pour(l, a, i), f = deep + 1 + mess(next) * 3; (todo[f] ??= []).push([next, at, [a, i], deep + 1]); if (f < k) k = f })
    })
  }
  return null
}
function stock(shelf) {
  let s = (shelf * 7919 + 31) % 2147483646 + 1
  const r = k => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * k), n = count(shelf)
  for (;;) { const all = Array.from({ length: n * 4 }, (_, i) => i % n); for (let i = all.length - 1; i > 0; i--) { const j = r(i + 1); [all[i], all[j]] = [all[j], all[i]] } const l = [...Array.from({ length: n }, (_, i) => all.slice(i * 4, i * 4 + 4)), [], []]; if (l.every(b => top(b) < 4) && way(l)) return l }
}
const fresh = shelf => ({ shelf, l: stock(shelf), pours: 0, back: [], plan: [] }), FIRST = fresh(3)

const Bottle = ({ x, y, w, h, fill, tag, full }) => { // x is its middle, y the shelf it stands on
  const a = w / 2, neck = w * 0.2, body = h * 0.72, r = w * 0.16, u = (body - r) / 4.25
  const glass = `M${x - neck} ${y - h}V${y - body - w * 0.12}Q${x - neck} ${y - body} ${x - a + r} ${y - body}Q${x - a} ${y - body} ${x - a} ${y - body + r}V${y - r}Q${x - a} ${y} ${x - a + r} ${y}H${x + a - r}Q${x + a} ${y} ${x + a} ${y - r}V${y - body + r}Q${x + a} ${y - body} ${x + a - r} ${y - body}Q${x + neck} ${y - body} ${x + neck} ${y - body - w * 0.12}V${y - h}Z`
  return (
    <Fragment>
      <Path d={glass} fill="#ffffff" opacity={0.75} />
      {fill.map((c, i) => i ? <Rect key={i} x={x - a + 4} y={y - 4 - r - (i + 1) * u + (r - r)} w={w - 8} h={u + 0.8} fill={INKS[c][1]} motion="smooth" /> : <Path key={i} d={`M${x - a + 4} ${y - 4 - r - u}H${x + a - 4}V${y - r}Q${x + a - 4} ${y - 4} ${x + a - r} ${y - 4}H${x - a + r}Q${x - a + 4} ${y - 4} ${x - a + 4} ${y - r}Z`} fill={INKS[c][1]} />)}
      {fill.length > 0 && <Rect x={x - a + 4} y={y - 4 - r - fill.length * u} w={w - 8} h={3} fill="#ffffff" opacity={0.45} />}
      <Rect x={x - a + w * 0.12} y={y - body + r} w={w * 0.07} h={body - r * 2.4} r={w * 0.035} fill="#ffffff" opacity={0.45} />
      <Path d={glass} stroke="#20262b" strokeW={1.8} /><Rect x={x - neck - w * 0.07} y={y - h - w * 0.05} w={(neck + w * 0.07) * 2} h={w * 0.12} r={3} fill={full ? '#b98652' : '#ffffff'} stroke="#20262b" strokeW={1.8} />
      {full && <><Rect x={x - neck * 0.8} y={y - h - w * 0.24} w={neck * 1.6} h={w * 0.2} r={2} fill="#b98652" stroke="#20262b" strokeW={1.8} /><Rect x={x - a * 0.82} y={y - body * 0.62} w={w * 0.82} h={body * 0.3} fill="#fbf8f1" stroke="#20262b" strokeW={1} /><Label x={x} y={y - body * 0.465} anchor="center" base="middle" size={Math.max(11, w * 0.155)} font="serif" italic>{tag}</Label></>}
    </Fragment>
  )
}

export default function TinctureShelf() {
  const [g, setG] = useSaved('shelf', FIRST)
  const [from, setFrom] = useState(-1)
  const [stuck, setStuck] = useState(false)
  const shelves = useRecords('./shelves')
  const { l, shelf, pours } = g, done = ready(l), rec = shelves.find(s => s.shelf === shelf)
  const go = (a, b, plan = []) => {
    const next = pour(l, a, b)
    if (ready(next)) { if (!rec) shelves.add({ shelf, pours: pours + 1 }); else if (pours + 1 < rec.pours) shelves.put(rec.id, { pours: pours + 1 }) }
    setG({ ...g, l: next, pours: pours + 1, back: [...g.back, l].slice(-200), plan }); setFrom(-1); setStuck(false)
  }
  const press = i => { if (done) return; if (from < 0) { if (l[i].length && top(l[i]) < 4) setFrom(i) } else if (can(l, from, i)) go(from, i); else setFrom(from === i || !l[i].length ? -1 : i) }
  const start = n => { setG(fresh(n)); setFrom(-1); setStuck(false) }
  const undo = () => { if (g.back.length && !done) { setG({ ...g, l: g.back.at(-1), plan: [], pours: pours - 1, back: g.back.slice(0, -1) }); setFrom(-1); setStuck(false) } }
  const help = () => { const w = g.plan?.length ? g.plan : way(l); if (w) go(...w[0], w.slice(1)); else setStuck(true) }
  useKey('z', undo)
  const small = screen.narrow, W = small ? screen.width : screen.width - 330, per = small ? (l.length > 8 ? 4 : 3) : Math.ceil(l.length / 2), rows = Math.ceil(l.length / per), H = small ? 560 : screen.height, gap = W / (per + 0.4), high = H / rows, bh = Math.min(high - (small ? 34 : 70), 290), bw = Math.min(gap * 0.74, bh * 0.46)
  const at = i => [W / 2 + (i % per - (Math.min(per, l.length - Math.floor(i / per) * per) - 1) / 2) * gap, (Math.floor(i / per) + 1) * high - (small ? 14 : 34)]
  const wall = (
    <Draw w={W} h={H} label="Shelves" cursor="pointer" onPress={e => { const r = Math.min(rows - 1, Math.floor(e.y / high)), here = l.map((_, i) => i).filter(i => Math.floor(i / per) === r), i = here.reduce((m, k) => Math.abs(at(k)[0] - e.x) < Math.abs(at(m)[0] - e.x) ? k : m); if (Math.abs(at(i)[0] - e.x) < gap / 2) press(i) }}>
      {Array.from({ length: rows }, (_, r) => <Fragment key={r}><Rect x={small ? 0 : 20} y={(r + 1) * high - (small ? 14 : 34)} w={W - (small ? 0 : 40)} h={9} fill="#20262b" /><Rect x={small ? 0 : 20} y={(r + 1) * high - (small ? 5 : 25)} w={W - (small ? 0 : 40)} h={small ? 5 : 14} fill="#d9d1c2" /></Fragment>)}
      {l.map((b, i) => { const [x, y] = at(i); return <Bottle key={i} x={x} y={y - (from === i ? 16 : 0)} w={bw} h={bh * 0.92} fill={b} full={b.length === 4 && top(b) === 4} tag={INKS[b[0]]?.[0] ?? ''} /> })}
    </Draw>
  )
  const say = done ? 'All sorted' : stuck ? 'No way on from here' : `Shelf ${shelf}`
  const words = (
    <Col w={small ? 'fill' : 330} h={small ? undefined : H} pad={small ? [18, 10] : [36, 44]} gap={small ? 10 : 20}>
      <Row w="fill" align="end"><Text grow font="serif" size={small ? 34 : 54} leading={1}>{say}</Text>{small && <Text size={17} color="muted">{pours} pours</Text>}</Row>
      <Text size={small ? 15 : 17} leading={1.5} color="muted">{done ? `${count(shelf)} tinctures in ${pours} pours.` : stuck ? 'Take back a few pours and try another bottle.' : small ? 'Press a bottle, then the one to pour into.' : 'Press a bottle, then the one to pour into. A colour goes only on its own colour or into an empty bottle. A bottle holds four measures.'}</Text>
      {!small && <Row gap={12} align="baseline"><Text font="serif" size={72} leading={1}>{pours}</Text><Text size={16} color="muted">{rec ? `pours, your best is ${rec.pours}` : 'pours'}</Text></Row>}
      {!small && <Space />}
      <Row gap={6}>{done ? <Button kind="primary" size="lg" onPress={() => start(shelf + 1)}>Next shelf</Button> : <><Button kind="primary" size="lg" onPress={help}>Pour one for me</Button><Button size="lg" off={!g.back.length} onPress={undo}>Undo</Button></>}{(small || done) && <Button size="lg" kind="quiet" onPress={() => start(shelf)}>Again</Button>}</Row>
      <Row gap={6}><Button kind="quiet" off={shelf < 2} onPress={() => start(shelf - 1)}>Shelf before</Button><Button kind="quiet" onPress={() => start(shelf + 1)}>Shelf after</Button>{!small && <Button kind="quiet" onPress={() => start(shelf)}>Again</Button>}</Row>
    </Col>
  )
  return small ? <Col w="fill" minH={screen.height} gap={0}>{words}{wall}</Col> : <Row w="fill" h={H} gap={0} align="stretch">{words}{wall}</Row>
}
