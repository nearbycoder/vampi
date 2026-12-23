export const page = { title: 'Delivery Rounds', icon: 'truck', about: 'Put the stops in order and see who gets theirs in time' }
export const samples = { './stops': [
  { who: 'Café Lumen', what: '6 trays of bread', x: 0.22, y: 0.3, by: '08:30', i: 0, done: false }, { who: 'Hill School', what: '40 lunches', x: 0.4, y: 0.12, by: '11:30', i: 1, done: false }, { who: 'Mrs Okonjo', what: 'Weekly box', x: 0.74, y: 0.22, by: '12:00', i: 4, done: false },
  { who: 'Station kiosk', what: '2 trays of rolls', x: 0.86, y: 0.6, by: '09:00', i: 3, done: false }, { who: 'Pier Hotel', what: 'Pastries for 30', x: 0.62, y: 0.84, by: '09:30', i: 2, done: false }, { who: 'Union offices', what: 'Sandwiches', x: 0.3, y: 0.72, by: '12:00', i: 5, done: false }] }
const HOME = { x: 0.5, y: 0.48 }, ACROSS = 26, STOP = 6, far = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 0.8) * ACROSS, mins = t => { const [h, m] = String(t).split(':').map(Number); return (h || 0) * 60 + (m || 0) }, clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m) % 60).padStart(2, '0')}`

// Minutes to each stop in this order, and how late each one is.
const drive = (list, start) => { let t = start, at = HOME, late = 0, road = 0; const eta = {}; for (const s of list) { const d = far(at, s); t += d; road += d; eta[s.id] = t; late += Math.max(0, t - mins(s.by)); t += STOP; at = s } road += far(at, HOME); return { eta, late, road, end: t + far(at, HOME) } }
// Tries every swap and every turned-round piece until nothing helps. Being late weighs most.
const better = (list, start) => { let best = list.toSorted((a, b) => mins(a.by) - mins(b.by)), cost = l => { const r = drive(l, start); return r.late * 20 + r.road }, c = cost(best); for (let go = true, k = 0; go && k < 40; k++) { go = false; for (let i = 0; i < best.length; i++) for (let j = 0; j < best.length; j++) { if (i === j) continue; const moved = best.toSpliced(i, 1).toSpliced(j, 0, best[i]), a = Math.min(i, j), b = Math.max(i, j), turned = [...best.slice(0, a), ...best.slice(a, b + 1).toReversed(), ...best.slice(b + 1)]; for (const l of [moved, turned]) if (cost(l) < c - 0.01) { best = l; c = cost(l); go = true } } } return best }

export default function DeliveryRounds() {
  const stops = useRecords('./stops'), list = stops.by('i')
  const [start, setStart] = useSaved('start', 470)
  const [at, setAt] = useState(null)
  const [who, setWho] = useState('')
  const narrow = screen.narrow, left = list.filter(s => !s.done), run = drive(left, start), order = l => l.forEach((s, i) => stops.put(s.id, { i })), best = better(left, start), gain = drive(best, start), worth = left.length > 1 && gain.late * 20 + gain.road < run.late * 20 + run.road - 0.5
  const held = useRef(null), mw = narrow ? screen.width - 24 : Math.min(660, screen.width * 0.54), mh = narrow ? 300 : screen.height - 72
  const near = e => list.map(s => [s, Math.hypot(e.x - s.x * mw, e.y - s.y * mh)]).sort((a, b) => a[1] - b[1])[0]
  const drag = e => { if (e.phase === 'start') { const n = near(e); held.current = n && n[1] < 34 ? n[0].id : null; setAt(held.current) } if (held.current) stops.put(held.current, { x: Math.max(0.04, Math.min(0.96, +(e.x / mw).toFixed(3))), y: Math.max(0.05, Math.min(0.95, +(e.y / mh).toFixed(3))) }) }
  const add = () => { if (!who.trim()) return; const k = stops.length; setAt(stops.add({ who: who.trim(), what: '', x: 0.15 + (k * 0.37) % 0.7, y: 0.15 + (k * 0.23) % 0.7, by: '12:00', i: 99 + k, done: false })); setWho('') }
  const move = (s, d) => { const j = left.findIndex(x => x.id === s.id), l = left.toSpliced(j, 1).toSpliced(j + d, 0, s); if (j + d >= 0 && j + d < left.length) order([...list.filter(x => x.done), ...l]) }
  const path = [HOME, ...left, HOME]
  const map = (
    <Draw w={mw} h={mh} label="Map of the round, drag a stop to where it is" onDrag={drag} onPress={e => { const n = near(e); setAt(n && n[1] < 34 ? n[0].id : null) }} cursor="grab">
      <Rect x={0} y={0} w={mw} h={mh} r={18} fill="surface" />
      {[0.25, 0.5, 0.75, 1].map(r => <Circle key={r} cx={HOME.x * mw} cy={HOME.y * mh} r={r * Math.min(mw, mh) * 0.48} stroke="line" strokeW={1} />)}
      <Path d={path.map((p, i) => `${i ? 'L' : 'M'}${p.x * mw} ${p.y * mh}`).join('')} stroke="accent" strokeW={3} cap="round" />
      {path.slice(1).map((p, i) => { const q = path[i], x = (p.x + q.x) / 2 * mw, y = (p.y + q.y) / 2 * mh, a = Math.atan2((p.y - q.y) * mh, (p.x - q.x) * mw); return left.length > 0 && <Path key={i} d={`M${x - Math.cos(a - 0.6) * 9} ${y - Math.sin(a - 0.6) * 9}L${x} ${y}L${x - Math.cos(a + 0.6) * 9} ${y - Math.sin(a + 0.6) * 9}`} stroke="accent" strokeW={3} cap="round" /> })}
      <Rect x={HOME.x * mw - 13} y={HOME.y * mh - 13} w={26} h={26} r={6} fill="text" />
      {list.map(s => { const n = left.findIndex(x => x.id === s.id), late = !s.done && run.eta[s.id] > mins(s.by), x = s.x * mw, y = s.y * mh, r = narrow ? 13 : 16; return <Fragment key={s.id}><Circle cx={x} cy={y} r={r} fill={s.done ? 'raised' : late ? 'accent' : 'text'} stroke={s.id === at ? 'accent' : 'surface'} strokeW={3} /><Label x={x} y={y + 1} base="middle" anchor="center" size={narrow ? 12 : 14} weight={700} color={s.done ? 'muted' : late ? 'onAccent' : 'bg'}>{s.done ? '–' : n + 1}</Label></Fragment> })}
      {!narrow && list.map(s => { const x = s.x * mw, y = s.y * mh, lw = s.who.length * 7.4 + 8; return <Fragment key={s.id}><Rect x={x - lw / 2} y={y + (s.y > 0.8 ? -39 : 20)} w={lw} h={20} fill="surface" /><Label x={x} y={y + (s.y > 0.8 ? -24 : 34)} anchor="center" size={13} color="muted">{s.who}</Label></Fragment> })}
    </Draw>
  )
  const side = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={18}>
      <Row w="fill" align="end" gap={16}><Col grow gap={0}><Text size={narrow ? 42 : 54} weight={600} font="title" leading={1.1}>{left.length ? clock(run.end) : 'All out'}</Text><Text color="muted">{left.length ? `back in the yard, ${Math.round(run.road)} minutes of road` : 'Every stop has been made.'}</Text></Col><Col gap={4} align="end"><Text size="sm" color="muted">Leave at {clock(start)}</Text><Row gap={4}><Button icon="minus" label="Leave ten minutes earlier" onPress={() => setStart(Math.max(0, start - 10))} /><Button icon="plus" label="Leave ten minutes later" onPress={() => setStart(Math.min(1430, start + 10))} /></Row></Col></Row>
      {worth && <Row w="fill" bg="accent" radius="card" pad={[16, 12]} gap={14}><Text grow color="onAccent" weight={500}>{run.late > 0.5 ? gain.late > 0.5 ? 'Another order is less late.' : 'In another order nobody waits.' : `Another order saves ${Math.max(1, Math.round(run.road - gain.road))} minutes.`}</Text><Text color="onAccent" weight={700} underline onPress={() => order([...list.filter(x => x.done), ...best])}>Take it</Text></Row>}
      <Col w="fill" gap={0}>
        {left.map((s, n) => { const late = Math.ceil(run.eta[s.id] - mins(s.by)), on = s.id === at; return (
          <Col key={s.id} w="fill" border="line" borders="b" gap={0}>
            <Row w="fill" gap={12} h={54} onPress={() => setAt(on ? null : s.id)} label={s.who}><Text w={20} weight={700} color="muted">{n + 1}</Text><Col grow gap={0}><Text weight={500} lines={1}>{s.who}</Text><Text size="sm" color="muted" lines={1}>{s.what || 'Nothing noted'}</Text></Col><Col gap={0} align="end"><Text weight={600} color={late > 0 ? 'accent' : 'text'}>{clock(run.eta[s.id])}</Text><Text size="sm" color="muted">{late > 0 ? `${late} min late` : `by ${s.by}`}</Text></Col></Row>
            {on && <Col w="fill" gap={8} pad={[0, 0, 0, 12]}><Row w="fill" gap={8}><Input grow placeholder="What they get" value={s.what} onChange={v => stops.put(s.id, { what: v })} /><Input w={112} type="time" label="By when" value={s.by} onChange={v => stops.put(s.id, { by: v })} /></Row><Row gap={6}><Button kind="primary" size="sm" icon="check" onPress={() => stops.put(s.id, { done: true })}>Delivered</Button><Button size="sm" icon="arrow-up" label="Earlier" onPress={() => move(s, -1)} /><Button size="sm" icon="arrow-down" label="Later" onPress={() => move(s, 1)} /><Button size="sm" kind="danger" icon="trash" label="Remove" onPress={() => stops.remove(s.id)} /></Row></Col>}
          </Col>) })}
      </Col>
      <Row w="fill" gap={8}><Input placeholder="Another stop" grow value={who} onChange={setWho} onEnter={add} /><Button icon="plus" label="Add the stop" onPress={add} />{list.some(s => s.done) && <Button kind="quiet" onPress={() => list.forEach(s => stops.put(s.id, { done: false }))}>New day</Button>}</Row>
    </Col>
  )
  return narrow ? <Col w="fill" minH={screen.height} pad={[12, 14]} gap={20}>{map}{side}</Col> : <Row w="fill" minH={screen.height} pad={36} gap={44} align="start">{map}{side}</Row>
}
