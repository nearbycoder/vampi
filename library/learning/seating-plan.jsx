export const page = { title: 'Seating plan', icon: 'school', about: 'Room 12 from above, with who must not sit together', style: {
  dark: true, colors: { bg: '#17408b', surface: '#1d4a9c', raised: '#2858ad', line: '#6f95d8', text: '#f2f6ff', muted: '#b3c8ef', accent: '#ffffff', onAccent: '#17408b', bad: '#ffb199', good: '#b9f0c8' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 2, card: 2 } } }

const S = (name, seat, front, apart) => ({ name, seat, front: !!front, apart: apart ?? [] })
export const samples = { './pupils': [
  { id: 'ada', ...S('Ada', 0) }, { id: 'ben', ...S('Ben', 1, 0, ['tom']) }, { id: 'chloe', ...S('Chloe', 2) }, { id: 'dev', ...S('Dev', 3, 1) }, { id: 'elif', ...S('Elif', 5) }, { id: 'finn', ...S('Finn', 6, 0, ['noah']) },
  { id: 'grace', ...S('Grace', 7) }, { id: 'hugo', ...S('Hugo', 9) }, { id: 'ines', ...S('Ines', 10, 1) }, { id: 'jack', ...S('Jack', 12) }, { id: 'kofi', ...S('Kofi', 13) }, { id: 'lena', ...S('Lena', 14) },
  { id: 'mila', ...S('Mila', 16) }, { id: 'noah', ...S('Noah', 11) }, { id: 'omar', ...S('Omar', 18) }, { id: 'pia', ...S('Pia', 19) }, { id: 'ravi', ...S('Ravi', 21) }, { id: 'sofia', ...S('Sofia', 22) }, { id: 'tom', ...S('Tom', 8) }, { id: 'uma', ...S('Uma', null) }] }

const ROWS = 4, COLS = 6 // seats stand in pairs, 0 to 23 from the board to the back
const near = (a, b) => a != null && b != null && Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS)) <= 1 && Math.abs(a % COLS - b % COLS) <= 1 && a !== b
const faults = l => { const f = []; for (const p of l) { if (p.front && p.seat != null && p.seat >= COLS) f.push([p.id]); for (const o of p.apart) { const q = l.find(x => x.id === o); if (q && near(p.seat, q.seat)) f.push([p.id, o]) } } return f }

export default function SeatingPlan() {
  const pupils = useRecords('./pupils', { sort: 'name' })
  const [at, setAt] = useState(null)
  const [held, setHeld] = useState(null)
  const [name, setName] = useState('')
  const narrow = screen.narrow, W = narrow ? screen.width - 24 : Math.min(860, screen.width - 390), pair = W / 3, sw = pair * 0.43, sh = narrow ? 58 : Math.max(74, Math.min(104, (screen.height - 440) / 4)), top = narrow ? 70 : 96, gapY = narrow ? 34 : 42, H = top + ROWS * (sh + gapY) + (narrow ? 64 : 70)
  const XY = i => [Math.floor(i % COLS / 2) * pair + pair * 0.07 + (i % 2) * sw, top + Math.floor(i / COLS) * (sh + gapY)]
  const loose = pupils.filter(p => p.seat == null), bad = faults(pupils), isBad = id => bad.some(f => f.includes(id)), cur = pupils.get(at), lx = i => [8 + i * (narrow ? 62 : 84), H - (narrow ? 46 : 50)]
  const seatAt = (x, y) => { for (let i = 0; i < ROWS * COLS; i++) { const [a, b] = XY(i); if (x >= a && x < a + sw && y >= b - 8 && y < b + sh + 14) return i } return null }
  const who = (x, y) => { const s = seatAt(x, y); if (s !== null) return pupils.find(p => p.seat === s); return loose.find((_, i) => { const [a, b] = lx(i); return x >= a && x < a + (narrow ? 58 : 78) && y > b - 6 }) }
  const sit = (p, s) => { const q = pupils.find(x => x.seat === s && s !== null); if (q && q.id !== p.id) pupils.put(q.id, { seat: p.seat ?? null }); pupils.put(p.id, { seat: s }) }
  const drag = e => {
    if (e.phase === 'start') { const p = who(e.x, e.y); setHeld(p ? { id: p.id, x: e.x, y: e.y } : null); if (p) setAt(p.id); return }
    if (!held) return
    if (e.phase === 'move') { setHeld({ ...held, x: e.x, y: e.y }); return }
    const p = pupils.get(held.id), s = seatAt(e.x, e.y)
    if (p && (s !== null || e.y > H - 70)) sit(p, s)
    setHeld(null)
  }
  // Tries many random plans and keeps the one with the fewest faults.
  const deal = () => {
    let best = null, few = Infinity
    for (let n = 0; n < 120 && few > 0; n++) {
      const seats = Array.from({ length: ROWS * COLS }, (_, i) => i), l = []
      const take = lim => { const free = seats.filter(s => s < lim), pool = free.length ? free : seats, s = pool[Math.floor(Math.random() * pool.length)]; seats.splice(seats.indexOf(s), 1); return s ?? null }
      for (const p of [...pupils.filter(p => p.front), ...pupils.filter(p => !p.front)]) l.push({ ...p, seat: take(p.front ? COLS : Math.max(COLS, pupils.length + 2)) })
      const f = faults(l).length; if (f < few) { few = f; best = l }
    }
    best?.forEach(p => pupils.put(p.id, { seat: p.seat }))
  }
  const add = () => { if (name.trim() && pupils.length < 24) { setAt(pupils.add({ name: name.trim(), seat: null, front: false, apart: [] })); setName('') } }
  const Box = narrow ? Col : Row
  return (
    <Box w="fill" minH={screen.height} align="start" justify="center" gap={narrow ? 18 : 44} pad={narrow ? 12 : [36, 34]}>
      <Draw w={W} h={H} onDrag={drag} label="The room" cursor="grab">
        <Rect x={1} y={1} w={W - 2} h={H - (narrow ? 62 : 68)} stroke="text" strokeW={3} />
        <Rect x={W * 0.25} y={8} w={W * 0.5} h={9} fill="text" /><Label x={W / 2} y={34} anchor="center" size={12} track={2}>BOARD</Label>
        {Array.from({ length: ROWS * COLS }, (_, i) => { const [x, y] = XY(i), p = pupils.find(q => q.seat === i), on = p && p.id === at, b = p && isBad(p.id)
          return <Fragment key={i}>
            <Rect x={x + 1.5} y={y} w={sw - 3} h={sh * 0.62} fill={on ? 'text' : b ? '#a8412f' : 'surface'} stroke="text" strokeW={1.4} motion="smooth" />
            <Path d={`M${x + sw * 0.28} ${y + sh * 0.75}h${sw * 0.44}v${sh * 0.1}q0 ${sh * 0.14} -${sw * 0.22} ${sh * 0.14}t-${sw * 0.22} -${sh * 0.14}z`} stroke={p ? 'text' : 'line'} strokeW={1.2} fill={p ? 'raised' : undefined} />
            {p && held?.id !== p.id && <Label x={x + sw / 2} y={y + sh * 0.32} anchor="center" base="middle" size={narrow ? 12 : 15} weight={600} color={on ? 'bg' : 'text'}>{p.name.slice(0, narrow ? 7 : 11)}</Label>}
            {p?.front && <Circle cx={x + sw - 9} cy={y + 8} r={3} fill={on ? 'bg' : 'text'} />}
          </Fragment> })}
        {bad.filter(f => f[1]).map(([a, b]) => { const [x1, y1] = XY(pupils.get(a).seat), [x2, y2] = XY(pupils.get(b).seat); return <Line key={a + b} x1={x1 + sw / 2} y1={y1 + sh * 0.6} x2={x2 + sw / 2} y2={y2 + sh * 0.1} stroke="bad" strokeW={3} dash={[2, 7]} /> })}
        {loose.map((p, i) => { const [x, y] = lx(i); return <Fragment key={p.id}><Rect x={x} y={y} w={narrow ? 58 : 78} h={34} stroke="text" fill={at === p.id ? 'text' : 'surface'} strokeW={1.2} dash={[4, 3]} /><Label x={x + (narrow ? 29 : 39)} y={y + 17} anchor="center" base="middle" size={13} weight={600} color={at === p.id ? 'bg' : 'text'}>{p.name.slice(0, 7)}</Label></Fragment> })}
        {held && <><Rect x={held.x - sw / 2} y={held.y - 20} w={sw} h={40} fill="text" opacity={0.92} /><Label x={held.x} y={held.y} anchor="center" base="middle" size={15} weight={700} color="bg">{pupils.get(held.id)?.name}</Label></>}
      </Draw>
      <Col w={narrow ? 'fill' : 270} gap={20}>
        <Col gap={4}><Text size={narrow ? 26 : 34} weight={600} leading={1.1}>{bad.length ? `${bad.length} ${bad.length === 1 ? 'seat' : 'seats'} to rethink` : 'Everyone fits'}</Text><Text color="muted">{pupils.length} pupils, {24 - pupils.length + loose.length} seats free. Drag a name to a desk; two names change places.</Text></Col>
        <Button kind="primary" icon="shuffle" onPress={deal}>Deal the seats again</Button>
        {cur ? <Col w="fill" gap={12} pad={[16, 0]} border="line" borders="tb">
          <Row w="fill"><Text grow size="xl" weight={600}>{cur.name}</Text><Button size="sm" kind="quiet" icon="trash" label={`Remove ${cur.name}`} onPress={() => { pupils.remove(cur.id); setAt(null) }} /></Row>
          <Switch checked={cur.front} onChange={front => pupils.put(cur.id, { front })}>Needs the front row</Switch>
          <Row gap={6} wrap>{cur.apart.map(o => pupils.get(o) && <Button key={o} size="sm" iconEnd="close" label={`${pupils.get(o).name} may sit near again`} onPress={() => pupils.put(cur.id, { apart: cur.apart.filter(x => x !== o) })}>{pupils.get(o).name}</Button>)}
            <Select placeholder="Keep apart from" value={null} options={pupils.filter(p => p.id !== cur.id && !cur.apart.includes(p.id)).map(p => ({ value: p.id, label: p.name }))} onChange={o => pupils.put(cur.id, { apart: [...cur.apart, o] })} /></Row>
        </Col> : <Text color="muted" size="sm">Tap a name for its rules. A dot marks the front row.</Text>}
        <Input value={name} onChange={setName} onEnter={add} placeholder={pupils.length < 24 ? 'New pupil' : 'The room is full'} end={<Icon name="plus" label="Add the pupil" onPress={add} />} />
      </Col>
    </Box>
  )
}
