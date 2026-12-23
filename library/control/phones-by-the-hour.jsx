export const page = { title: 'Phones by the hour', icon: 'phone-call', about: 'Calls that come against people who answer, half hour by half hour; move the shifts. Sample calls' }
const START = 8, SLOTS = 22, CALLS = [9, 16, 27, 38, 44, 47, 43, 36, 28, 24, 29, 37, 41, 39, 34, 31, 27, 22, 17, 12, 8, 5], TALK = 3.8 // minutes a call lasts
const w = (name, from, len, pause) => ({ name, from, len, pause }) // in half hours from eight
export const samples = { './shifts': [w('Amina', 0, 16, 8), w('Bo', 0, 14, 7), w('Carla', 1, 16, 9), w('Dmitri', 2, 16, 10), w('Eve', 2, 12, 7), w('Farid', 3, 12, 8), w('Greta', 4, 16, 11), w('Hugo', 7, 14, 13), w('Ines', 9, 13, 14)] }
const clock = s => `${START + Math.floor(s / 2)}:${s % 2 ? '30' : '00'}`, on = (q, s) => s >= q.from && s < q.from + q.len && s !== q.pause
// Erlang C: the share of callers answered within twenty seconds, and the wait on average.
const wait = (calls, staff) => {
  const a = calls * TALK / 30; if (staff <= a) return { in20: 0, mean: null, need: a }
  let term = 1, sum = 1; for (let k = 1; k < staff; k++) { term *= a / k; sum += term } term *= a / staff; const c = term * staff / (staff - a), p = c / (sum + c)
  return { in20: 1 - p * Math.exp(-(staff - a) * 20 / (TALK * 60)), mean: p * TALK * 60 / (staff - a) }
}
const enough = calls => { let k = 1; while (wait(calls, k).in20 < 0.8) k++; return k }

export default function PhonesByTheHour() {
  const n = screen.narrow, all = useRecords('./shifts'), s = useStyle()
  const [busy, setBusy] = useSaved('busy', 100)
  const [sel, setSel] = useState('s7')
  const [grab, setGrab] = useState(null)
  const slots = CALLS.map((c, i) => { const calls = c * busy / 100, staff = all.filter(q => on(q, i)).length; return { i, calls, staff, need: enough(calls), ...wait(calls, staff) } })
  const total = slots.reduce((a, q) => a + q.calls, 0), good = slots.reduce((a, q) => a + q.calls * q.in20, 0) / total, short = slots.filter(q => q.staff < q.need), worst = [...slots].sort((a, b) => b.need - b.staff - (a.need - a.staff))[0], me = all.get(sel)
  const L = n ? 58 : 92, top = Math.max(...slots.map(q => Math.max(q.need, q.staff))) + 1
  const drag = q => e => { const at = (e.x - L) / ((e.w - L) / SLOTS); if (e.phase === 'start') { setSel(q.id); setGrab({ off: at - q.from, from: q.from, pause: q.pause, end: at > q.from + q.len - 1.2 }) } else if (grab) { if (grab.end) all.put(q.id, { len: Math.max(q.pause - q.from + 2, Math.min(SLOTS - q.from, Math.round(at) - q.from + 1)) }); else { const from = Math.max(0, Math.min(SLOTS - q.len, Math.round(at - grab.off))); all.put(q.id, { from, pause: from + grab.pause - grab.from }) } } if (e.phase === 'end') setGrab(null) }
  const demand = ({ w: W, h }) => {
    const u = (W - L) / SLOTS, Y = v => h - 24 - v / top * (h - 34)
    return (<>{Array.from({ length: Math.floor(top / 3) + 1 }, (_, k) => k * 3).map(v => <Fragment key={v}><Line x1={L} x2={W} y1={Y(v)} y2={Y(v)} stroke="line" strokeW={1} /><Label x={L - 8} y={Y(v)} anchor="end" base="middle" size={12} color="muted">{v}</Label></Fragment>)}
      {slots.map(q => <Fragment key={q.i}><Rect x={L + q.i * u + 1} y={Y(Math.min(q.staff, q.need))} w={u - 2} h={Y(0) - Y(Math.min(q.staff, q.need))} fill="muted" opacity={0.55} motion="smooth" />{q.staff > q.need && <Rect x={L + q.i * u + 1} y={Y(q.staff)} w={u - 2} h={Y(q.need) - Y(q.staff) - 1} fill="muted" opacity={0.22} motion="smooth" />}{q.staff < q.need && <Rect x={L + q.i * u + 1} y={Y(q.need)} w={u - 2} h={Y(q.staff) - Y(q.need) - 1} fill="bad" motion="smooth" />}</Fragment>)}
      <Path d={slots.map(q => `${q.i ? 'L' : 'M'}${(L + q.i * u).toFixed(1)} ${Y(q.need).toFixed(1)}H${(L + (q.i + 1) * u).toFixed(1)}`).join('')} stroke="text" strokeW={2} />
      {Array.from({ length: n ? 6 : 11 }, (_, k) => k * (n ? 4 : 2)).map(k => <Label key={k} x={L + k * u} y={h - 5} size={12} color="muted">{START + k / 2}</Label>)}</>)
  }
  const bar = q => ({ w: W, h }) => { const u = (W - L) / SLOTS, r = Math.min(8, s.radius.control), mine = q.id === sel; return (<><Rect x={0} y={0} w={W} h={h} opacity={0.01} fill="bg" /><Label x={0} y={h / 2} base="middle" size={14} weight={mine ? 600 : 400} color={mine ? 'text' : 'muted'}>{q.name}</Label><Line x1={L} x2={W} y1={h / 2} y2={h / 2} stroke="line" strokeW={1} /><Rect x={L + q.from * u + 1} y={4} w={q.len * u - 2} h={h - 8} r={r} fill={mine ? 'accent' : 'muted'} opacity={mine ? 1 : 0.6} /><Rect x={L + q.pause * u + 1} y={4} w={u - 2} h={h - 8} fill="bg" /><Line x1={L + (q.from + q.len) * u - 6} x2={L + (q.from + q.len) * u - 6} y1={h / 2 - 5} y2={h / 2 + 5} stroke={mine ? 'onAccent' : 'bg'} strokeW={2} /></>) }
  return (
    <Col w="fill" minH={screen.height} pad={n ? [14, 18] : [44, 30]} gap={n ? 16 : 20} justify="center">
      <Row w="fill" wrap={n} gap={n ? 10 : 40} align="end">
        <Text grow minW={n ? 340 : 0} size={n ? 27 : 40} weight={600} leading={1.1} track={-0.8}>{short.length ? `${worst.need - worst.staff} more ${worst.need - worst.staff === 1 ? 'person' : 'people'} needed at ${clock(worst.i)}.` : 'Enough people all day.'}</Text>
        <Row gap={12} align="baseline"><Text size={n ? 27 : 40} weight={600} leading={1.1} color={good >= 0.8 ? 'good' : 'bad'}>{Math.round(good * 100)}%</Text><Text color="muted">of {Math.round(total)} callers{'\n'}answered in 20 seconds</Text></Row>
      </Row>
      <Col w="fill" gap={6}><Draw w="fill" h={n ? 170 : 220} label="People needed and people there">{demand}</Draw><Row w="fill" gap={n ? 12 : 20} wrap><Row gap={7}><Col w={16} h={2} bg="text" /><Text size="sm" color="muted">people needed</Text></Row><Row gap={7}><Col w={12} h={12} bg="muted" opacity={0.55} /><Text size="sm" color="muted">people there</Text></Row><Row gap={7}><Col w={12} h={12} bg="bad" /><Text size="sm" color="muted">missing</Text></Row></Row></Col>
      <Col w="fill" gap={0}>{all.map(q => <Draw key={q.id} w="fill" h={n ? 36 : 30} label={`${q.name}, ${clock(q.from)} to ${clock(q.from + q.len)}. Drag to move, drag the end to change its length`} cursor="grab" onPress={() => setSel(q.id)} onDrag={drag(q)}>{bar(q)}</Draw>)}</Col>
      <Row w="fill" gap={10} wrap>
        {me ? <><Input w={n ? 140 : 150} label="Name" value={me.name} onChange={name => all.put(me.id, { name })} /><Text color="muted" w={n ? 170 : 110}>{clock(me.from)} to {clock(me.from + me.len)}</Text><Button h={n ? 44 : 36} onPress={() => all.put(me.id, { pause: me.pause + 1 < me.from + me.len - 1 ? me.pause + 1 : me.from + 1 })}>Break at {clock(me.pause)}, later</Button><Button h={n ? 44 : 36} kind="danger" icon="trash" label="Remove this person" onPress={() => { all.remove(me.id); setSel(null) }} /></> : <Text color="muted">Drag a bar to move a shift, its end to stretch it.</Text>}
        <Button h={n ? 44 : 36} icon="plus" onPress={() => { const from = Math.max(0, Math.min(SLOTS - 10, worst.i - 4)); setSel(all.add(w('New', from, 10, from + (worst.i === from + 5 ? 6 : 5)))) }}>Somebody more</Button><Space /><Text color="muted">Calls</Text><Stepper value={busy} min={50} max={200} step={10} onChange={setBusy} /><Text color="muted">%</Text>
      </Row>
    </Col>
  )
}
