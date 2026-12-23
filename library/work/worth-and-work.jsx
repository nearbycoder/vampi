export const page = { title: 'Worth and Work', icon: 'target', about: 'Place ideas on two axes and read off the order', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f1f1f1', line: '#dedede', text: '#0a0a0a', muted: '#767676', accent: '#ff4a00', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 20, card: 0 } } }
export const samples = { './ideas': [
  { name: 'Sign in with a code', x: 0.18, y: 0.86 }, { name: 'New invoices', x: 0.52, y: 0.78 }, { name: 'Offline maps', x: 0.86, y: 0.9 }, { name: 'Faster search', x: 0.38, y: 0.62 },
  { name: 'Dark receipts', x: 0.12, y: 0.24 }, { name: 'Gift cards', x: 0.66, y: 0.44 }, { name: 'Rewrite the importer', x: 0.9, y: 0.2 }, { name: 'Shorter emails', x: 0.08, y: 0.55 },
] }
const rate = i => (i.y + 0.05) / (i.x + 0.12)

export default function WorthAndWork() {
  const ideas = useRecords('./ideas'), small = screen.narrow
  const [held, setHeld] = useState(null), [sel, setSel] = useState(null), [name, setName] = useState(''), [room, setRoom] = useSaved('room', 1.5)
  const W = small ? screen.width - 32 : screen.width - 380, H = small ? 430 : screen.height - 40, p = small ? 14 : 34
  const at = i => { const s = held?.id === i.id ? held : i; return { x: p + s.x * (W - p * 2), y: H - p - s.y * (H - p * 2) } }
  const near = e => ideas.map(i => ({ i, d: Math.hypot(at(i).x - e.x, at(i).y - e.y) })).filter(o => o.d < 34).sort((a, b) => a.d - b.d)[0]?.i
  const drag = e => {
    if (e.phase === 'start') { const i = near(e); if (i) { setHeld({ id: i.id, x: i.x, y: i.y }); setSel(i.id) } }
    else if (held && e.phase === 'move') setHeld({ ...held, x: Math.max(0, Math.min(1, (e.x - p) / (W - p * 2))), y: Math.max(0, Math.min(1, (H - p - e.y) / (H - p * 2))) })
    else if (held) { ideas.put(held.id, { x: held.x, y: held.y }); setHeld(null) }
  }
  const order = ideas.map(i => held?.id === i.id ? { ...i, ...held } : i).sort((a, b) => rate(b) - rate(a))
  let used = 0; const fits = new Set(order.filter(i => (used += i.x + 0.1) <= room).map(i => i.id))
  const add = () => { if (name.trim() && !ideas.some(i => i.name === name.trim())) setSel(ideas.add({ name: name.trim(), x: 0.5, y: 0.5 })); setName('') }
  const Plot = (
    <Draw w={W} h={H} onDrag={drag} onPress={e => setSel(near(e)?.id ?? null)} cursor="pointer" label="Worth upwards, work to the right">
      <Line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke="text" strokeW={1} />
      <Line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke="text" strokeW={1} />
      {[['Do first', 6, 18, 'start'], ['Plan well', W - 6, 18, 'end'], ['In a spare hour', 6, H - 8, 'start'], ['Leave out', W - 6, H - 8, 'end']].map(([t, x, y, a]) => <Label key={t} x={x} y={y} anchor={a} size={small ? 14 : 16} weight={500} color="muted">{t}</Label>)}
      {order.map((i, n) => {
        const q = at(i), on = fits.has(i.id), r = small ? 14 : 19, left = q.x > W * (small ? 0.6 : 0.8)
        return (
          <Fragment key={i.id}>
            <Circle cx={q.x} cy={q.y} r={r} fill={on ? 'accent' : 'bg'} stroke={on ? 'accent' : 'text'} strokeW={sel === i.id ? 4 : 1.5} motion={held ? undefined : 'spring'} />
            <Label x={q.x} y={q.y} anchor="center" base="middle" size={small ? 12 : 14} weight={700} color={on ? 'onAccent' : 'text'}>{n + 1}</Label>
            <Label x={left ? q.x - r - 7 : q.x + r + 7} y={q.y} anchor={left ? 'end' : 'start'} base="middle" size={small ? 12 : 14} weight={sel === i.id ? 700 : 500} color="text">{i.name}</Label>
          </Fragment>
        )
      })}
    </Draw>
  )
  return (
    <Row w="fill" minH={screen.height} wrap={small} align="start" gap={0}>
      <Col w={W + (small ? 32 : 40)} pad={small ? [16, 16, 0, 16] : 20}>{Plot}</Col>
      <Col w={small ? screen.width : 340} pad={small ? 20 : [30, 40, 30, 20]} gap={20}>
        <Col gap={6} w="fill">
          <Text size={small ? 30 : 38} weight={500} leading={1} track={-1}>{fits.size} of {ideas.length} fit</Text>
          <Text color="muted" size={15}>Most worth for the work comes first. Slide to say how much work you have room for.</Text>
          <Slider label="Room" value={room} min={0.2} max={5} step={0.1} onChange={setRoom} />
        </Col>
        <Col w="fill" gap={0}>
          {order.map((i, n) => (
            <Row key={i.id} w="fill" minH={small ? 44 : 38} gap={12} border="line" borders="b" onPress={() => setSel(i.id)} label={i.name}>
              <Text w={20} weight={700} color={fits.has(i.id) ? 'accent' : 'muted'}>{n + 1}</Text>
              {sel === i.id ? <><Entry grow label="Name" size={15} weight={700} value={i.name} onChange={name => ideas.put(i.id, { name })} /><Icon name="close" size={16} color="muted" label="Remove" onPress={() => { ideas.remove(i.id); setSel(null) }} /></>
                : <Text grow size={15} lines={1} color={fits.has(i.id) ? 'text' : 'muted'}>{i.name}</Text>}
            </Row>
          ))}
          <Row w="fill" h={46} gap={12}><Icon name="plus" size={16} color="muted" label="Add" onPress={add} /><Entry grow size={15} placeholder="Another idea" value={name} onChange={setName} onEnter={add} /></Row>
        </Col>
      </Col>
    </Row>
  )
}
