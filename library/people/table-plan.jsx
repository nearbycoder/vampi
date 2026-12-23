export const page = { title: 'Table plan', icon: 'users', about: 'Drag your guests to round tables, and keep the peace', style: {
  dark: true, colors: { bg: '#351a34', surface: '#452545', raised: '#573257', line: '#7a5479', text: '#fbeee6', muted: '#cdb0c3', accent: '#f3b562', onAccent: '#351a34', bad: '#ff9d8a', good: '#a9d6a4' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 22, card: 18 } } }
export const samples = { './guests': [['Noor', 0, 0, 'Sam'], ['Sam', 0, 1, 'Noor'], ['Aunt Greta', 0, 2, '', 'Klaus'], ['Diego', 0, 4], ['Klaus', 1, 0, '', 'Aunt Greta'], ['Hye-jin', 1, 1, 'Marlon'], ['Marlon', 1, 2, 'Hye-jin'], ['Tova', 1, 3], ['Ifeoma', 1, 5], ['Pascal', 2, 0], ['Leila', 2, 1, 'Zoran'], ['Zoran', 3, 3, 'Leila'], ['Mr Abara', 3, 0], ['Wen', 3, 1], ['Alba', -1, 0, 'Diego'], ['Rufus', -1, 0], ['Yara', -1, 0]].map(([name, table, seat, near = '', apart = '']) => ({ id: name, name, table, seat, near, apart })) }
const SEATS = 8

export default function Plan() {
  const guests = useRecords('./guests'), small = screen.narrow
  const [tables, setTables] = useSaved('tables', 4)
  const [hand, setHand] = useState(null) // the guest who is picked up, and where the finger is
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const W = small ? screen.width : screen.width - 340, cols = small ? 2 : Math.min(3, Math.ceil(Math.sqrt(tables))), rows = Math.ceil(tables / cols), cw = W / cols, ch = small ? cw * 1.06 : Math.min(cw, (screen.height - 20) / rows), H = ch * rows
  const R = Math.min(cw, ch) * .24, S = small ? 19 : Math.min(30, R * .36), orbit = R + S + (small ? 5 : 9)
  const mid = t => [cw * (t % cols + .5), ch * (Math.floor(t / cols) + .5)], spot = (t, s) => { const a = (s / SEATS * 360 - 90) * Math.PI / 180, [x, y] = mid(t); return [x + Math.cos(a) * orbit, y + Math.sin(a) * orbit] }
  const sitting = (t, s) => guests.find(g => g.table === t && g.seat === s), wait = guests.filter(g => g.table < 0 || g.table >= tables), held = guests.get(hand)
  const nearest = e => { let best = null; for (let t = 0; t < tables; t++) for (let s = 0; s < SEATS; s++) { const [x, y] = spot(t, s), d = Math.hypot(e.x - x, e.y - y); if (d < S * 1.5 && (!best || d < best.d)) best = { t, s, d } } return best }
  const seat = (g, p) => { const was = sitting(p.t, p.s); if (was && was.id !== g.id) guests.put(was.id, { table: g.table, seat: g.seat }); guests.put(g.id, { table: p.t, seat: p.s }); setHand(null); setAt(null) }
  const press = e => { const p = nearest(e); if (!p) { setHand(null); return } const who = sitting(p.t, p.s); if (held && who !== held) seat(held, p); else setHand(who && who !== held ? who.id : null) }
  const drag = e => {
    if (e.phase === 'start') { const p = nearest(e), who = p && sitting(p.t, p.s); if (who) { setHand(who.id); setAt([e.x, e.y]) } return }
    if (!held || !at) return
    if (e.phase === 'end') { const p = nearest(e); p ? seat(held, p) : (setAt(null), setHand(null)); return }
    setAt([e.x, e.y]) }
  const beside = (a, b) => a.table === b.table && a.table >= 0 && [1, SEATS - 1].includes(Math.abs(a.seat - b.seat))
  const trouble = guests.flatMap(g => { if (g.table < 0 || g.table >= tables) return []; const n = guests.get(g.near), f = guests.get(g.apart), out = []
    if (n && !beside(g, n) && !(n.near === g.id && n.id < g.id)) out.push({ who: [g.id, n.id], text: `${g.name} would like to sit by ${n.name}` }); if (f && f.table === g.table && !(f.apart === g.id && f.id < g.id)) out.push({ who: [g.id, f.id], text: `${g.name} and ${f.name} share a table` }); return out })
  const upset = new Set(trouble.flatMap(t => t.who))
  // Everyone still waiting gets the free chair that suits them best.
  const place = () => { const full = new Set(guests.filter(g => g.table >= 0 && g.table < tables).map(g => g.table + ' ' + g.seat)), now = guests.map(g => ({ ...g, table: g.table < tables ? g.table : -1 }))
    for (const g of now.filter(q => q.table < 0)) { let best = null; for (let t = 0; t < tables; t++) for (let s = 0; s < SEATS; s++) { if (full.has(t + ' ' + s)) continue; const here = now.filter(q => q.table === t), me = { table: t, seat: s }, v = here.length + (here.some(q => q.id === g.near || q.near === g.id) ? 10 : 0) + (now.some(q => (q.id === g.near || q.near === g.id) && beside(me, q)) ? 20 : 0) - (here.some(q => q.id === g.apart || q.apart === g.id) ? 60 : 0); if (!best || v > best.v) best = { t, s, v } }
      if (!best) break; g.table = best.t; g.seat = best.s; full.add(best.t + ' ' + best.s); guests.put(g.id, { table: best.t, seat: best.s }) } }
  const add = () => { const n = name.trim(); if (n && !guests.get(n)) guests.put(n, { name: n, table: -1, seat: 0, near: '', apart: '' }); setName('') }
  const others = held ? [{ value: '', label: 'Nobody' }, ...guests.filter(g => g !== held).map(g => ({ value: g.id, label: g.name }))] : []
  const room = (
    <Draw w={W} h={H} onPress={press} onDrag={drag} cursor="grab" label="Room with round tables">
      {Array.from({ length: tables }, (_, t) => { const [x, y] = mid(t), here = guests.filter(g => g.table === t).length; return (
        <Fragment key={t}><Circle cx={x} cy={y + 4} r={R} fill="#1e0c1e" opacity={0.5} /><Circle cx={x} cy={y} r={R} fill="#fbeee6" /><Circle cx={x} cy={y} r={R - 7} stroke="#e3c7ba" strokeW={1} />
          {Array.from({ length: 16 }, (_, i) => <Circle key={i} cx={x + Math.cos(i * .393) * R * .72} cy={y + Math.sin(i * .393) * R * .72} r={R * (i % 2 ? .035 : .055)} fill={['#d96c5f', '#7f9a6a', '#f3b562', '#7f9a6a'][(i + t * 2) % 4]} />)}
          <Label x={x} y={y - 4} anchor="center" base="middle" font="title" size={R * .52} weight={700} color="#351a34">{t + 1}</Label><Label x={x} y={y + R * .5} anchor="center" size={small ? 11 : 13} color="#7a4a62">{here === SEATS ? 'Full' : `${SEATS - here} free`}</Label>
          {Array.from({ length: SEATS }, (_, s) => { const [a, b] = spot(t, s), g = sitting(t, s), up = g && g.id === hand; return (
            <Fragment key={s}><Circle cx={up && at ? at[0] : a} cy={up && at ? at[1] : b} r={S} fill={up ? 'accent' : g ? (upset.has(g.id) ? '#ff9d8a' : '#e9d3e2') : 'raised'} stroke={up ? '#ffffff' : g ? 'bg' : held ? 'accent' : 'line'} strokeW={g ? 2 : 1.2} dash={g ? undefined : [2, 4]} />
              {g && <Label x={up && at ? at[0] : a} y={up && at ? at[1] : b} anchor="center" base="middle" size={small ? 11 : 12} weight={600} color="#351a34">{g.name.split(' ').at(-1).slice(0, small ? 5 : 7)}</Label>}</Fragment>) })}
        </Fragment>) })}
    </Draw>)
  const side = (
    <Col w={small ? 'fill' : 340} minH={small ? undefined : screen.height} gap={18} pad={small ? 18 : [28, 34]} bg="surface">
      <Text font="title" size={32} weight={700} leading={1.1}>{wait.length ? `${wait.length} still standing` : trouble.length ? 'All seated, nearly happy' : 'All seated, all content'}</Text>
      <Row wrap gap={6}>{wait.map(g => <Row key={g.id} h={small ? 40 : 34} pad={[14, 0]} radius="control" bg={g.id === hand ? 'accent' : 'raised'} onPress={() => setHand(g.id === hand ? null : g.id)} label={g.name}><Text weight={600} color={g.id === hand ? 'onAccent' : 'text'}>{g.name}</Text></Row>)}</Row>
      <Row w="fill" gap={8}><Input grow placeholder="Add a guest" value={name} onChange={setName} onEnter={add} /><Button kind="primary" h={small ? 44 : 36} off={!wait.length} onPress={place}>Seat all</Button></Row>
      <Row w="fill"><Text grow color="muted">Tables of eight</Text><Stepper value={tables} min={1} max={9} onChange={setTables} /></Row>
      {held ? <Col w="fill" gap={10} pad={16} radius="card" bg="raised"><Row w="fill"><Text grow size={18} weight={600}>{held.name}</Text>{held.table >= 0 && <Button size="sm" kind="quiet" onPress={() => { guests.put(held.id, { table: -1 }); setHand(null) }}>Stand up</Button>}<Button size="sm" kind="quiet" icon="trash" label="Remove guest" onPress={() => { guests.remove(held.id); setHand(null) }} /></Row>
        <Text size="sm" color="muted">Press a chair to sit there.</Text><Field label="Beside"><Select w="fill" value={held.near} options={others} onChange={near => guests.put(held.id, { near })} /></Field><Field label="Never at a table with"><Select w="fill" value={held.apart} options={others} onChange={apart => guests.put(held.id, { apart })} /></Field></Col>
        : <Col w="fill" gap={0}>{trouble.slice(0, 7).map(t => <Row key={t.text} w="fill" gap={10} pad={[0, 9]} border="line" borders="t" onPress={() => setHand(t.who[0])}><Icon name="alert" size={16} color="bad" /><Text grow>{t.text}</Text></Row>)}{!trouble.length && <Text color="muted">Pick up a guest to say whom they sit beside, or never with.</Text>}</Col>}
    </Col>)
  return small ? <Col gap={0}>{room}{side}</Col> : <Row w="fill" gap={0} align="start"><Col w={W} h={screen.height} justify="center">{room}</Col>{side}</Row>
}
