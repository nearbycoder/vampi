export const page = { title: 'Mind map', icon: 'brain', about: 'One idea in the middle, the rest grows out of it', style: {
  dark: false, colors: { bg: '#fdfcf8', surface: '#ffffff', raised: '#f0eee6', line: '#dedacb', text: '#191713', muted: '#7c776a', accent: '#191713', onAccent: '#fdfcf8' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 8, card: 14 } } }

const M = (id, up, text, x, y) => ({ id, up, text, x, y })
export const samples = { './ideas': [
  M('root', null, 'The French Revolution', 0, 0),
  M('c', 'root', 'Causes', -210, -150), M('c1', 'c', 'Empty treasury', -390, -230), M('c2', 'c', 'Bread prices', -420, -160), M('c3', 'c', 'Three estates', -400, -92),
  M('e', 'root', 'Events', 215, -165), M('e1', 'e', 'Bastille, 14 July 1789', 400, -262), M('e2', 'e', 'Republic, 1792', 420, -190), M('e3', 'e', 'King executed, 1793', 415, -120),
  M('p', 'root', 'People', 230, 130), M('p1', 'p', 'Robespierre', 410, 70), M('p2', 'p', 'Marie Antoinette', 425, 140), M('p3', 'p', 'Danton', 390, 212),
  M('r', 'root', 'What came of it', -230, 140), M('r1', 'r', 'Rights of Man', -420, 90), M('r2', 'r', 'Metric system', -430, 160), M('r3', 'r', 'Napoleon', -380, 232)] }
const INK = ['#d1495b', '#1f6f8b', '#4b7f52', '#c77d0a', '#6c4f96', '#a23e2a']

export default function MindMap() {
  const ideas = useRecords('./ideas')
  const [at, setAt] = useState('root')
  const [text, setText] = useState('')
  const [pan, setPan] = useState([0, 0])
  const [hold, setHold] = useState(null)
  const [gone, setGone] = useState(null)
  const root = ideas.find(i => !i.up), cur = ideas.get(at), W = screen.width, H = screen.height - (screen.narrow ? 128 : 84), k = Math.min(1.12, W / 1130)
  const kids = id => ideas.filter(i => i.up === id)
  const depth = i => { let d = 0, x = i; while (x?.up && d < 20) { x = ideas.get(x.up); d++ } return d }
  const inkOf = i => { let x = i, n = 0; while (x?.up && x.up !== root?.id && n++ < 20) x = ideas.get(x.up); const l = kids(root?.id); return x === root || !x?.up ? '#191713' : INK[Math.max(0, l.findIndex(y => y.id === x.id)) % INK.length] }
  const small = screen.narrow, kx = small ? 0.36 : k, ky = small ? 1.1 : k, sizeOf = d => d === 0 ? (small ? 19 : 27) : d === 1 ? (small ? 16 : 20) : small ? 13 : 15
  const wide = i => { const d = depth(i); return i.text.length * sizeOf(d) * 0.27 + (small ? 8 : 14) }
  // On a phone the map is folded narrower and nothing starts outside the screen.
  const P = i => { const x = W / 2 + i.x * kx, w = wide(i) + 6; return [(small ? Math.max(w, Math.min(W - w, x)) : x) + pan[0], H / 2 + pan[1] + (!small || !i.up ? i.y : depth(i) === 1 ? i.y * 0.55 : i.y + Math.sign(i.y) * 48) * ky] }
  const hit = e => [...ideas].reverse().find(i => { const [x, y] = P(i); return Math.abs(e.x - x) < wide(i) + 4 && Math.abs(e.y - y) < (depth(i) ? 17 : 28) })
  const under = id => [id, ...kids(id).flatMap(c => under(c.id))]
  const drag = e => {
    if (e.phase === 'start') { const h = hit(e); if (h) { setAt(h.id); setText('') } setHold(h ? { ids: under(h.id).map(id => { const i = ideas.get(id); return [id, i.x, i.y] }) } : { pan }); return }
    if (!hold) return
    if (hold.pan) setPan([hold.pan[0] + e.dx, hold.pan[1] + e.dy])
    else for (const [id, x, y] of hold.ids) if (ideas.get(id)) ideas.put(id, { x: Math.round(x + e.dx / kx), y: Math.round(y + e.dy / ky) })
    if (e.phase === 'end') setHold(null)
  }
  const grow = () => {
    if (!cur || !text.trim()) return
    const l = kids(cur.id), side = cur.up ? (cur.x < 0 ? -1 : 1) : l.length % 2 ? -1 : 1, low = l.length ? Math.max(...l.filter(i => cur.up || Math.sign(i.x) === side).map(i => i.y), cur.y - 60) : cur.y - 60
    ideas.add({ up: cur.id, text: text.trim(), x: Math.round(cur.x + side * (cur.up ? 180 : 220)), y: Math.round(low + 68) }); setText('')
  }
  const cut = () => { if (!cur?.up) return; const l = under(cur.id).map(id => ideas.get(id)); setGone(l); l.forEach(i => ideas.remove(i.id)); setAt(cur.up) }
  // A branch is thick where it leaves and thin where it arrives.
  const branch = (a, b, w1, w2) => { const m = (a[0] + b[0]) / 2; return `M${a[0]} ${a[1] - w1}C${m} ${a[1] - w1} ${m} ${b[1] - w2} ${b[0]} ${b[1] - w2}L${b[0]} ${b[1] + w2}C${m} ${b[1] + w2} ${m} ${a[1] + w1} ${a[0]} ${a[1] + w1}Z` }
  return (
    <Col w="fill" h={screen.height} gap={0}>
      <Draw w="fill" h={H} onDrag={drag} onPress={e => { const h = hit(e); if (h) { setAt(h.id); setText('') } }} label="The map" cursor="grab">
        {ideas.map(i => { const u = ideas.get(i.up); if (!u) return null; const d = depth(i), a = P(u), b = P(i), s = Math.sign(b[0] - a[0]) || 1
          return <Path key={'b' + i.id} d={branch(d === 1 ? a : [a[0] + s * wide(u), a[1]], d === 1 ? b : [b[0] - s * wide(i), b[1]], d === 1 ? 9 : 2.6, d === 1 ? 3 : 1)} fill={inkOf(i)} opacity={d === 1 ? 0.92 : 0.75} /> })}
        {ideas.map(i => { const [x, y] = P(i), d = depth(i), w = wide(i), on = i.id === at, ink = inkOf(i)
          return <Fragment key={i.id}>
            {d < 2 ? <Rect x={x - w - (d ? 4 : 14)} y={y - (d ? 18 : 30)} w={2 * w + (d ? 8 : 28)} h={d ? 36 : 60} r={d ? 18 : 30} fill={d ? ink : '#191713'} /> : <Rect x={x - w} y={y - 13} w={2 * w} h={26} r={13} fill="bg" />}
            {on && <Rect x={x - w - (d ? 8 : 20)} y={y - (d ? 22 : 36)} w={2 * w + (d ? 16 : 40)} h={d ? 44 : 72} r={d ? 22 : 36} stroke={d ? ink : 'text'} strokeW={1.5} dash={[3, 4]} />}
            <Label x={x} y={y} anchor="center" base="middle" size={sizeOf(d)} font={d < 1 ? 'serif' : 'sans'} weight={d < 2 ? 600 : 500} color={d < 2 ? '#fdfcf8' : 'text'}>{i.text}</Label>
          </Fragment> })}
      </Draw>
      <Row w="fill" h={screen.height - H} gap={10} wrap={screen.narrow} pad={screen.narrow ? [16, 10] : [28, 0]} border="line" borders="t" bg="surface">
        {cur ? <>
          <Row w={screen.narrow ? 'fill' : 300} gap={8}><Col w={12} h={12} radius={6} bg={inkOf(cur)} /><Entry grow value={cur.text} onChange={v => ideas.put(cur.id, { text: v })} weight={600} size="lg" label="This idea" placeholder="Name this idea" /></Row>
          <Input grow value={text} onChange={setText} onEnter={grow} placeholder="Add an idea to it" />
          <Button kind="primary" icon="plus" label="Add" onPress={grow} />
          {cur.up && <Button icon="scissors" label="Cut this branch" onPress={cut} />}
        </> : <Button kind="primary" onPress={() => { setAt(root?.id ?? ideas.add({ up: null, text: 'New map', x: 0, y: 0 })) }}>{root ? 'Choose the middle' : 'Start a map'}</Button>}
        {gone && <Button icon="undo" label="Put the branch back" onPress={() => { gone.forEach(({ id, ...i }) => ideas.put(id, i)); setGone(null) }} />}
        <Button kind="quiet" icon="maximize" label="Back to the middle" onPress={() => setPan([0, 0])} />
      </Row>
    </Col>
  )
}
