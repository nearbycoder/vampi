export const page = { title: 'Near and Far', icon: 'compass', about: 'Now, next and later as distance from where you stand', style: {
  dark: false, colors: { bg: '#f6c9a0', surface: '#fff3e6', raised: '#f1b98a', line: '#d08a5a', text: '#33160f', muted: '#6b3a28', accent: '#33160f', onAccent: '#fff3e6' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 20, card: 16 } } }
export const samples = { './things': [{ name: 'Repair the ferry steps', r: 0.19, a: 0.22 }, { name: 'New tide tables', r: 0.28, a: 0.84 }, { name: 'Second boat', r: 0.42, a: 0.16 }, { name: 'Tickets by phone', r: 0.5, a: 0.5 }, { name: 'Winter timetable', r: 0.59, a: 0.86 }, { name: 'Electric engine', r: 0.72, a: 0.34 }, { name: 'Night crossings', r: 0.77, a: 0.64 }, { name: 'Sister harbour', r: 0.86, a: 0.88 }, { name: 'A café on the pier', r: 0.9, a: 0.14 }] }
const RINGS = [['Now', 0.36, '#b5341c'], ['Next', 0.66, '#de6b35'], ['Later', 1, '#ee9a5c']], ring = r => r < 0.36 ? 0 : r < 0.66 ? 1 : 2, MOST = [3, 5]

export default function NearAndFar() {
  const things = useRecords('./things'), small = screen.narrow
  const [held, setHeld] = useState(null), [sel, setSel] = useState(null), [name, setName] = useState('')
  // You stand at the foot in the middle; the horizon is the outer edge.
  const W = screen.width, H = small ? Math.max(560, screen.height - 160) : screen.height - 20, R = small ? H - 84 : Math.min(H - 40, W * 0.48), cx = W / 2, cy = H - (small ? 26 : 10)
  const at = t => { const s = held?.id === t.id ? held : t, a = (-90 + (s.a - 0.5) * (small ? 44 : 150)) * Math.PI / 180; return { x: cx + Math.cos(a) * s.r * R, y: cy + Math.sin(a) * s.r * R } }
  const spot = (x, y) => { const r = Math.max(0.14, Math.min(0.95, Math.hypot(x - cx, y - cy) / R)), a = (Math.atan2(y - cy, x - cx) * 180 / Math.PI + 90) / (small ? 44 : 150) + 0.5; return { r, a: Math.max(0.02, Math.min(0.98, y > cy ? (x > cx ? 0.98 : 0.02) : a)) } }
  const near = e => things.map(t => { const p = at(t); return { t, d: Math.abs(p.x - e.x) * 0.45 + Math.abs(p.y - e.y) } }).filter(o => o.d < 40).sort((a, b) => a.d - b.d)[0]?.t
  const drag = e => {
    if (e.phase === 'start') { const t = near(e); if (t) { const p = at(t); setSel(t.id); setHeld({ id: t.id, r: t.r, a: t.a, ox: e.x - p.x, oy: e.y - p.y }) } }
    else if (held && e.phase === 'move') setHeld({ ...held, ...spot(e.x - held.ox, e.y - held.oy) })
    else if (held) { things.put(held.id, { r: held.r, a: held.a }); setHeld(null) }
  }
  const count = i => things.filter(t => ring(held?.id === t.id ? held.r : t.r) === i).length, full = MOST.findIndex((m, i) => count(i) > m), one = things.get(sel)
  const add = () => { if (name.trim() && !things.some(t => t.name === name.trim())) setSel(things.add({ name: name.trim(), r: 0.82, a: (0.15 + things.length * 0.29) % 0.9 })); setName('') }
  const Bar = (
    <Col w={small ? W : 340} gap={10} pad={small ? [16, 16] : 0}>
      <Text size={small ? 25 : 38} weight={600} leading={1.05}>{full === 0 ? 'Too much for now' : full === 1 ? 'Next is crowded' : count(0) ? `${count(0)} within reach` : 'Nothing within reach'}</Text>
      <Text size={16} color="muted" leading={1.4}>{full >= 0 ? `More than ${MOST[full]} here. Push something further out.` : 'Drag things closer as you get to them.'}</Text>
      <Row w="fill" h={46} pad={[16, 0]} gap={8} radius={23} bg="surface"><Entry grow size={16} placeholder="Something on the horizon" value={name} onChange={setName} onEnter={add} /><Icon name="plus" label="Add" onPress={add} /></Row>
      {one && <Row w="fill" gap={8} enter="fade"><Row grow h={46} pad={[16, 0]} radius={23} border="text" borderW={1.5}><Entry grow size={16} weight={600} label="Name" value={one.name} onChange={name => things.put(one.id, { name })} /></Row><Button kind="primary" h={46} onPress={() => { things.remove(one.id); setSel(null) }}>Done</Button></Row>}
    </Col>
  )
  const Field2 = (
    <Draw w={W} h={H} onDrag={drag} onPress={e => setSel(near(e)?.id ?? null)} cursor="pointer" label="Near and far">
      {[...RINGS].reverse().map(([l, r, c]) => <Circle key={l} cx={cx} cy={cy} r={r * R} fill={c} />)}
      <Circle cx={cx} cy={cy} r={(small ? 0.075 : 0.07) * R} fill="text" />
      {RINGS.map(([l, r], i) => <Label key={l} x={cx} y={cy - r * R + (small ? 24 : 32)} anchor="center" size={small ? 17 : 22} weight={600} color={i === 0 ? '#ffd9bd' : 'text'}>{`${l} ${count(i)}`}</Label>)}
      {things.map(t => {
        const p = at(t), tw = t.name.length * (small ? 6.9 : 8.6) + (small ? 20 : 32), h = small ? 28 : 38, x = Math.max(4, Math.min(W - tw - 4, p.x - tw / 2)), on = sel === t.id
        return <Fragment key={t.id}><Rect x={x} y={p.y - h / 2} w={tw} h={h} r={h / 2} fill={on ? 'text' : 'surface'} motion={held ? undefined : 'spring'} /><Label x={x + tw / 2} y={p.y} anchor="center" base="middle" size={small ? 13 : 16} weight={600} color={on ? 'surface' : 'text'}>{t.name}</Label></Fragment>
      })}
    </Draw>
  )
  return small ? <Col w="fill" minH={screen.height} gap={0}>{Bar}{Field2}</Col> : <Stack w="fill" h={screen.height} clip><Col x={0} y={20}>{Field2}</Col><Col x={44} y={38}>{Bar}</Col></Stack>
}
