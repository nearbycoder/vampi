export const page = { title: 'Quay planner', icon: 'anchor', about: 'Which ship lies where, and when. Sample calls', style: {
  dark: false, colors: { bg: '#f3ecd8', surface: '#fbf7ea', raised: '#e6dcc0', line: '#b9ab86', text: '#1d2a33', muted: '#5e6656', accent: '#a5306b', onAccent: '#fff7f0', good: '#2f6f5e', warn: '#a35a00', bad: '#c22f22' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 34, hero: 60 }, radius: { control: 2, card: 2 } } }
const c = (name, cargo, len, draught, eta, stay, from, start) => ({ name, cargo, len, draught, eta, stay, from, start })
export const samples = { './calls': [c('Marguerite', 'Grain', 140, 7.2, 2, 14, 0, 2), c('Nordhavn', 'Containers', 190, 11.4, 0, 11, 395, 0), c('Sao Tiago', 'Timber', 115, 6.1, 9, 12, 160, 9), c('Kestrel', 'Fish', 60, 4.2, 5, 6, 290, 5), c('Aldebaran', 'Containers', 210, 12.6, 14, 13, 380, 14), c('Lina Marie', 'Cement', 95, 6.8, 20, 10, 30, 20), c('Port Vale', 'Cars', 165, 8.4, 26, 9, 150, 25), c('Ostrava', 'Steel', 130, 9.6, 30, 12, 250, 34)] }
// The quay is 600 metres long and gets deeper to the east.
const DEPTH = [[0, 260, 8, '#cfe3e4'], [260, 380, 10.5, '#b4d3da'], [380, 600, 13.5, '#95bfcc']], HOURS = 48
const INK = { Grain: '#d9a441', Containers: '#c8644a', Timber: '#8d6a43', Fish: '#6d8fa8', Cement: '#9b978c', Cars: '#5f7f5a', Steel: '#6b6480' }
const when = h => `${h < 24 ? 'Wed' : 'Thu'} ${String(Math.floor(h) % 24).padStart(2, '0')}:00`
const wrong = (s, all) => {
  const deep = Math.min(...DEPTH.filter(([a, b]) => s.from < b && s.from + s.len > a).map(d => d[2]))
  if (s.draught + 0.5 > deep) return `needs ${(s.draught + 0.5).toFixed(1)} m of water, has ${deep}`
  const hit = all.find(o => o.id !== s.id && o.from < s.from + s.len + 10 && s.from < o.from + o.len + 10 && o.start < s.start + s.stay && s.start < o.start + o.stay)
  return hit ? `lies where ${hit.name} is` : s.start < s.eta ? `is only here at ${when(s.eta)}` : ''
}

export default function Quay() {
  const n = screen.narrow, calls = useRecords('./calls')
  const [pick, setPick] = useState(null)
  const [held, setHeld] = useState(null) // while a finger moves a ship: { id, from, start }
  const [adding, setAdding] = useState(null)
  const grab = useRef(null)
  const all = calls.map(s => held?.id === s.id ? { ...s, ...held } : s), chosen = all.find(s => s.id === pick)
  const wait = all.reduce((a, s) => a + Math.max(0, s.start - s.eta), 0), faults = all.filter(s => wrong(s, all))
  const L = n ? 34 : 64, T = 46, high = n ? 520 : Math.max(560, screen.height - 150), scale = (w, h) => ({ X: m => L + m / 600 * (w - L - 4), Y: t => T + t / HOURS * (h - T - 8), m: x => (x - L) / (w - L - 4) * 600, t: y => (y - T) / (h - T - 8) * HOURS })
  const drag = e => {
    const { m, t } = scale(e.w, e.h)
    if (e.phase === 'start') { const s = [...all].reverse().find(q => m(e.x) >= q.from && m(e.x) <= q.from + q.len && t(e.y) >= q.start && t(e.y) <= q.start + q.stay); grab.current = s ? { id: s.id, dm: m(e.x) - s.from, dt: t(e.y) - s.start, len: s.len, stay: s.stay } : null; setPick(s ? s.id : null); return }
    const g = grab.current; if (!g) return
    const to = { id: g.id, from: Math.max(0, Math.min(600 - g.len, Math.round((m(e.x) - g.dm) / 5) * 5)), start: Math.max(0, Math.min(HOURS - g.stay, Math.round(t(e.y) - g.dt))) }
    if (e.phase === 'end') { calls.put(g.id, { from: to.from, start: to.start }); setHeld(null); grab.current = null } else setHeld(to)
  }
  const save = () => { const len = Number(adding.len), draught = Number(adding.draught); if (!adding.name.trim() || !(len >= 20 && len <= 400) || !(draught > 0)) { app.notify('A ship needs a name, a length of 20 to 400 m and a draught'); return } setPick(calls.add({ name: adding.name.trim(), cargo: adding.cargo, len, draught, eta: 0, stay: 8, from: 0, start: 38 })); setAdding(null) }
  const plan = ({ w, h }) => {
    const { X, Y } = scale(w, h)
    return (<>
      {DEPTH.map(([a, b, d, ink]) => <Fragment key={a}><Rect x={X(a)} y={T} w={X(b) - X(a)} h={h - T - 8} fill={ink} /><Label x={(X(a) + X(b)) / 2} y={T - 9} anchor="center" size={14} italic color="text">{d} m{n ? '' : ' deep'}</Label></Fragment>)}
      <Rect x={X(0)} y={0} w={X(600) - X(0)} h={22} fill="#c9b98d" /><Path d={Array.from({ length: 31 }, (_, i) => `M${X(i * 20).toFixed(1)} ${i % 5 ? 16 : 11}V22`).join('')} stroke="text" strokeW={1} />
      {[0, 200, 400].map(m => <Label key={m} x={X(m) + 5} y={12} size={12} color="text">{m} m</Label>)}
      {[0, 6, 12, 18, 24, 30, 36, 42].map(t => <Fragment key={t}><Line x1={L - 6} x2={w} y1={Y(t)} y2={Y(t)} stroke="#4f7582" strokeW={t % 24 ? 0.7 : 1.6} opacity={0.6} /><Label x={L - 9} y={Y(t) + 4} anchor="end" size={12} color="muted">{n || t % 24 ? `${t % 24}h` : t ? 'Thu 0h' : 'Wed 0h'}</Label></Fragment>)}
      {all.map(s => { const x = X(s.from), y = Y(s.start), a = X(s.from + s.len) - x, b = Y(s.start + s.stay) - y, bad = wrong(s, all); return (
        <Fragment key={s.id}>
          {s.start > s.eta && <Path d={`M${x + a / 2} ${Y(s.eta)}V${y}M${x + a / 2 - 5} ${Y(s.eta)}H${x + a / 2 + 5}`} stroke="text" strokeW={1.4} dash={[3, 3]} />}
          <Path d={`M${x} ${y}H${x + a - Math.min(16, a / 4)}Q${x + a} ${y} ${x + a} ${y + b / 2}Q${x + a} ${y + b} ${x + a - Math.min(16, a / 4)} ${y + b}H${x}Z`} fill={INK[s.cargo] ?? '#8a8f86'} stroke={bad ? 'bad' : s.id === pick ? 'text' : '#fbf7ea'} strokeW={bad || s.id === pick ? 3.5 : 1.5} opacity={held?.id === s.id ? 0.8 : 1} />
          {a > 44 && <Label x={x + 8} y={y + 18} size={n ? 12 : 15} weight={600} color={/Gr|Ce/.test(s.cargo) ? 'text' : '#fffaf0'}>{s.name.length * (n ? 7 : 8.5) > a - 12 ? s.name.slice(0, Math.floor((a - 12) / 8)) : s.name}</Label>}
          {a > 84 && b > 44 && <Label x={x + 8} y={y + 36} size={13} color={/Gr|Ce/.test(s.cargo) ? 'text' : '#fffaf0'}>{s.len} m, {s.draught}</Label>}
        </Fragment>) })}
    </>)
  }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="start" gap={n ? 20 : 40} pad={n ? 14 : [36, 32]}>
      <Col w={n ? '100%' : undefined} grow={!n} gap={10}><Draw w="fill" h={high} label="Quay across, hours downwards. Drag a ship" cursor="grab" onDrag={drag}>{plan}</Draw></Col>
      <Col w={n ? '100%' : 320} gap={20}>
        <Col gap={4}><Text size={34} leading={1.05}>Quay planner</Text><Text color="muted">West on the left, time runs down. Drag a ship to another berth or hour; the dashed line is the time it waits.</Text></Col>
        <Row w="fill" align="end" border="text" borders="tb" pad={[0, 10]}><Text grow size={56} leading={0.95}>{wait}</Text><Text align="end" color="muted">hours at anchor,{'\n'}all ships together</Text></Row>
        {chosen ? (
          <Col w="fill" gap={8} bg="surface" border="line" pad={16} enter="fade">
            <Row w="fill"><Text size="xl" grow>{chosen.name}</Text><Button size="sm" kind="quiet" icon="trash" label={`Remove ${chosen.name}`} onPress={() => { calls.remove(chosen.id); setPick(null) }} /></Row>
            <Text color="muted">{chosen.cargo}, {chosen.len} m long, {chosen.draught} m draught</Text>
            <Text>Alongside {when(chosen.start)} at {chosen.from} to {chosen.from + chosen.len} m</Text>
            <Row w="fill"><Text grow>Hours alongside</Text><Stepper value={chosen.stay} min={2} max={24} onChange={stay => calls.put(chosen.id, { stay, start: Math.min(chosen.start, HOURS - stay) })} /></Row>
            <Row w="fill"><Text grow>Arrives {when(chosen.eta)}</Text><Stepper value={chosen.eta} min={0} max={40} onChange={eta => calls.put(chosen.id, { eta })} /></Row>
          </Col>
        ) : <Text color="muted">Press a ship to change its call.</Text>}
        <Col w="fill" gap={8}><Text size="lg">{faults.length ? 'Cannot stand' : 'The plan holds'}</Text>{faults.map(s => <Text key={s.id} color="bad" onPress={() => setPick(s.id)}>{s.name} {wrong(s, all)}</Text>)}</Col>
        {adding ? <Col gap={8} w="fill"><Input focus placeholder="Name of the ship" value={adding.name} onChange={name => setAdding({ ...adding, name })} /><Row w="fill" gap={8}><Input grow type="number" placeholder="Length, m" value={adding.len} onChange={len => setAdding({ ...adding, len })} /><Input grow type="number" placeholder="Draught, m" value={adding.draught} onChange={draught => setAdding({ ...adding, draught })} /></Row>
          <Row w="fill" gap={8}><Select value={adding.cargo} options={Object.keys(INK)} onChange={cargo => setAdding({ ...adding, cargo })} /><Button kind="primary" onPress={save}>Add</Button><Button kind="quiet" onPress={() => setAdding(null)}>Cancel</Button></Row></Col>
          : <Button kind="outline" icon="plus" onPress={() => setAdding({ name: '', len: '', draught: '', cargo: 'Grain' })}>Another call</Button>}
      </Col>
    </Row>
  )
}
