export const page = { title: 'State sketch', icon: 'share', about: 'Draw a state machine, then walk through it', style: {
  dark: false, colors: { bg: '#e9efe6', surface: '#f7faf4', raised: '#dce6d6', line: '#b9c8b1', text: '#1b2a20', muted: '#5c6f61', accent: '#1d6b45', onAccent: '#ffffff', warn: '#c65a11' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 14, md: 15, lg: 18, xl: 24, title: 30, hero: 44 }, radius: { control: 10, card: 14 } } }
export const samples = {
  './states': [{ id: 'idle', name: 'Idle', x: 0.1, y: 0.5, first: true }, { id: 'load', name: 'Loading', x: 0.34, y: 0.2 }, { id: 'ready', name: 'Ready', x: 0.86, y: 0.2 }, { id: 'fail', name: 'Failed', x: 0.38, y: 0.88 }, { id: 'shut', name: 'Closed', x: 0.96, y: 0.72 }],
  './moves': [{ from: 'idle', to: 'load', on: 'open' }, { from: 'load', to: 'ready', on: 'answer' }, { from: 'load', to: 'fail', on: 'time out' }, { from: 'fail', to: 'load', on: 'retry' }, { from: 'ready', to: 'load', on: 'refresh' }, { from: 'fail', to: 'idle', on: 'give up' }, { from: 'ready', to: 'shut', on: 'close' }] }

export default function StateSketch() {
  const n = screen.narrow, states = useRecords('./states'), moves = useRecords('./moves')
  const [now1, setNow] = useSaved('now', 'load')
  const [trail, setTrail] = useSaved('trail', ['idle', 'load'])
  const [pick, setPick] = useState('load')
  const [grab, setGrab] = useState(null)
  const [to, setTo] = useState(null)
  const [word, setWord] = useState('')
  const [event, setEvent] = useState('')
  const first = states.find(s => s.first) ?? states[0], here = states.get(now1) ?? first, sel = states.get(pick), R = n ? 32 : 46, H = n ? 480 : Math.max(480, screen.height - 210)
  const spot = (s, w) => { const p = grab?.id === s.id ? grab : s; return { x: R + 10 + p.x * (w - 2 * R - 20), y: R + 14 + p.y * (H - 2 * R - 28) } }
  const hit = (e, w) => states.find(s => { const p = spot(s, w); return Math.hypot(e.x - p.x, e.y - p.y) < R + 4 })
  const start = () => { if (first) { setNow(first.id); setTrail([first.id]) } }, go = m => { setNow(m.to); setTrail([...trail, m.to].slice(-12)); setPick(m.to) }
  const press = e => { const s = hit(e, e.w); if (to && s) { moves.add({ from: to, to: s.id, on: event.trim() || 'next' }); setTo(null); setEvent('') } else { setTo(null); setPick(s?.id ?? null) } }
  const drag = e => {
    if (e.phase === 'start') { const s = !to && hit(e, e.w); if (s) { setGrab({ id: s.id, x: s.x, y: s.y }); setPick(s.id) } return }
    if (!grab) return
    const fit = v => Math.max(0, Math.min(1, v)), x = fit((e.x - R - 10) / (e.w - 2 * R - 20)), y = fit((e.y - R - 14) / (H - 2 * R - 28))
    if (e.phase === 'end') { states.put(grab.id, { x, y }); setGrab(null) } else setGrab({ ...grab, x, y })
  }
  const add = () => { if (!word.trim()) return; setPick(states.add({ name: word.trim(), x: 0.5, y: 0.5, first: !states.length })); setWord('') }
  const drop = () => { moves.filter(m => m.from === pick || m.to === pick).forEach(m => moves.remove(m.id)); states.remove(pick); setPick(null); if (now1 === pick) setNow('') }
  // Which states can be reached from the first one, and which have no way out.
  const seen = new Set(first ? [first.id] : []); for (let k = 0; k < states.length; k++) moves.forEach(m => seen.has(m.from) && seen.add(m.to))
  const lost = states.filter(s => !seen.has(s.id)), ends = states.filter(s => !moves.some(m => m.from === s.id)), out = moves.filter(m => m.from === here?.id), said = l => l.map(s => s.name).join(', ')
  const line = (m, w) => {
    const a = spot(states.get(m.from), w), b = spot(states.get(m.to), w)
    if (m.from === m.to) return { d: `M${a.x - 14} ${a.y - R + 4}C${a.x - 40} ${a.y - R - 46} ${a.x + 40} ${a.y - R - 46} ${a.x + 14} ${a.y - R + 4}`, x: a.x, y: a.y - R - 34, tip: [a.x + 14, a.y - R + 2, 1.85] }
    const D = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / D, uy = (b.y - a.y) / D, bow = moves.some(o => o.from === m.to && o.to === m.from) ? Math.min(84, D * (n ? 0.26 : 0.4)) : 0, cx = (a.x + b.x) / 2 - uy * bow, cy = (a.y + b.y) / 2 + ux * bow
    const edge = (p, q) => { const l = Math.hypot(q[0] - p.x, q[1] - p.y) || 1; return [p.x + (q[0] - p.x) / l * (R + 5), p.y + (q[1] - p.y) / l * (R + 5)] }, s = edge(a, [cx, cy]), t = edge(b, [cx, cy])
    return { d: `M${s[0]} ${s[1]}Q${cx} ${cy} ${t[0]} ${t[1]}`, x: (s[0] + t[0]) / 4 + cx / 2, y: (s[1] + t[1]) / 4 + cy / 2, tip: [t[0], t[1], Math.atan2(t[1] - cy, t[0] - cx)] }
  }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 12 : 28} gap={n ? 14 : 18}>
      <Row w="fill" gap={n ? 10 : 14} wrap>
        <Text size={n ? 'xl' : 32} weight={800} minW={n ? 340 : 150}>{here?.name ?? 'No states yet'}</Text>
        {out.map(m => <Button key={m.id} kind="primary" iconEnd="arrow-right" onPress={() => go(m)}>{m.on}</Button>)}{here && !out.length && <Text color="muted">Nothing leads on from here.</Text>}
        <Button kind="quiet" icon="refresh" onPress={start}>From the start</Button>
      </Row>
      <Draw w="fill" h={H} bg="surface" radius={14} label="Sketch: drag a state" cursor={to ? 'pointer' : 'move'} onPress={press} onDrag={drag}>{({ w }) => (<>
        <Path d={Array.from({ length: Math.floor(w / 28) * Math.floor(H / 28) }, (_, i) => { const c = Math.floor(w / 28); return `M${14 + i % c * 28} ${14 + Math.floor(i / c) * 28}h0.1` }).join('')} stroke="line" strokeW={2} opacity={0.7} />
        {moves.filter(m => states.get(m.from) && states.get(m.to)).map(m => { const q = line(m, w), live = m.from === here?.id, [x, y, a] = q.tip, c = live ? 'accent' : 'muted', wide = m.on.length * 7.6 + 14; return (<Fragment key={m.id}><Path d={q.d} stroke={c} strokeW={live ? 3 : 1.8} />
          <Poly closed points={[[x, y], [x - 12 * Math.cos(a - 0.42), y - 12 * Math.sin(a - 0.42)], [x - 12 * Math.cos(a + 0.42), y - 12 * Math.sin(a + 0.42)]]} fill={c} /><Rect x={q.x - wide / 2} y={q.y - 11} w={wide} h={22} r={11} fill="surface" /><Label x={q.x} y={q.y} anchor="center" base="middle" size={14} weight={700} color={live ? 'accent' : 'muted'}>{m.on}</Label></Fragment>) })}
        {states.map(s => { const { x, y } = spot(s, w), on = s.id === here?.id, end = ends.includes(s); return (<Fragment key={s.id}><Circle cx={x} cy={y} r={R} fill={on ? 'accent' : lost.includes(s) ? 'surface' : 'raised'} stroke={s.id === pick || s.id === to ? 'text' : on ? 'accent' : 'muted'} strokeW={s.id === pick || s.id === to ? 3 : 1.6} dash={lost.includes(s) ? [5, 6] : undefined} />{end && <Circle cx={x} cy={y} r={R - 6} stroke={on ? 'onAccent' : 'muted'} strokeW={1.6} />}
          {s === first && <Path d={`M${x - R - 22} ${y}H${x - R - 5}M${x - R - 12} ${y - 6}L${x - R - 5} ${y}L${x - R - 12} ${y + 6}`} stroke="text" strokeW={2.4} />}<Label x={x} y={y} anchor="center" base="middle" size={n ? 13 : 16} weight={800} color={on ? 'onAccent' : 'text'}>{s.name.slice(0, n ? 9 : 12)}</Label></Fragment>) })}
      </>)}</Draw>
      <Row w="fill" gap={n ? 14 : 28} align="start" wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n} gap={10}>{sel ? <><Row w="fill" gap={8} wrap><Input w={150} label="Name" value={sel.name} onChange={v => states.put(pick, { name: v })} /><Input w={n ? 170 : 190} label="Event" placeholder={`Event leaving ${sel.name}`} value={event} onChange={setEvent} /><Button kind={to ? 'primary' : 'plain'} icon="arrow-right" onPress={() => setTo(to ? null : pick)}>{to ? 'Press where it goes' : 'Draw an arrow'}</Button><Button kind="quiet" icon="trash" label="Remove state" onPress={drop} /></Row>
          <Row w="fill" gap={8} wrap>{moves.filter(m => m.from === pick).map(m => <Row key={m.id} h={n ? 40 : 28} pad={[10, 0]} gap={6} radius={14} bg="raised"><Text size="sm">{m.on} to {states.get(m.to)?.name}</Text><Icon name="close" size={14} label={`Remove ${m.on}`} onPress={() => moves.remove(m.id)} /></Row>)}</Row></> : <Text color="muted">Press a state to rename it, join it or remove it. Drag it to move it.</Text>}</Col>
        <Col w={n ? '100%' : 340} gap={8}><Input placeholder="Add a state" value={word} onChange={setWord} onEnter={add} end={<Icon name="plus" size={16} label="Add this state" onPress={add} />} /><Text size="sm" color="muted" lines={2}>{trail.map(id => states.get(id)?.name).filter(Boolean).join('  ›  ')}</Text>{lost.length > 0 && <Text size="sm" weight={700} color="warn">Never reached: {said(lost)}</Text>}{ends.length > 0 && <Text size="sm" color="muted">No way out of: {said(ends)}</Text>}</Col>
      </Row>
    </Col>
  )
}
