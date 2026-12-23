export const page = { title: 'Latency budget', icon: 'clock', about: 'What one request spends its time on, and what is worth making faster' }
export const samples = { './spans': [
  { name: 'Name and handshake', start: 0, ms: 45, note: 'Kept open after the first call' }, { name: 'Check the session', start: 45, ms: 20, note: '' }, { name: 'Read the basket', start: 65, ms: 35, note: '' },
  { name: 'Prices', start: 100, ms: 60, note: 'One question for each line of the basket' }, { name: 'Stock at the warehouse', start: 100, ms: 95, note: 'Answers from another country' }, { name: 'Reviews', start: 100, ms: 40, note: '' }, { name: 'Draw the page', start: 195, ms: 35, note: '' }, { name: 'Send it', start: 230, ms: 25, note: '' }] }
// The chain that decides the end: from the last part back, each time to the part that ended latest before it began.
function chain(l) { const out = []; let p = [...l].sort((a, b) => b.start + b.ms - a.start - a.ms)[0]; while (p && !out.includes(p.id)) { out.push(p.id); const s = p.start; p = l.filter(x => !out.includes(x.id) && x.start + x.ms <= s).sort((a, b) => b.start + b.ms - a.start - a.ms)[0] } return out }

export default function LatencyBudget() {
  const n = screen.narrow, all = useRecords('./spans'), list = [...all].sort((a, b) => a.start - b.start || b.ms - a.ms || (a.id < b.id ? -1 : 1))
  const [goal, setGoal] = useSaved('goal', 200)
  const [at, setAt] = useState(null)
  const hold = useRef(null)
  const end = Math.max(0, ...list.map(s => s.start + s.ms)), path = chain(list), me = all.get(at), over = end - goal, scale = Math.max(goal, end, 10) * 1.12, rowH = n ? 54 : 48, H = list.length * rowH + 34, big = path.map(id => all.get(id)).sort((a, b) => b.ms - a.ms)[0]
  const tick = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 30000].find(t => scale / t <= (n ? 5 : 9)) ?? 60000, snap = scale > 1500 ? 10 : scale > 200 ? 5 : 1, near = v => Math.round(v / snap) * snap
  // Taking hold of the last bit of a bar changes its length, anywhere else moves it.
  const drag = e => {
    const v = e.x / e.w * scale
    if (e.phase === 'start') { const s = list[Math.floor((e.y - 24) / rowH)]; hold.current = s ? { id: s.id, from: v, start: s.start, ms: s.ms, pull: v > s.start + s.ms - Math.min(s.ms / 3, scale / 40), scale } : null; if (s) setAt(s.id); return }
    const h = hold.current; if (!h) return; const by = e.x / e.w * h.scale - h.from
    all.put(h.id, h.pull ? { ms: Math.max(snap, near(h.ms + by)) } : { start: Math.max(0, near(h.start + by)) }); if (e.phase === 'end') hold.current = null
  }
  const without = me ? Math.max(0, ...pack(list, me.id).map(s => s.start + s.ms)) : 0
  const Num = ({ label, value, on }) => <Row gap={8}><Text color="muted">{label}</Text><Input w={86} label={label} value={String(value)} onChange={v => on(Math.min(99999, +v.replace(/\D/g, '') || 0))} /></Row>
  return (
    <Col w="fill" minH={screen.height} pad={n ? 16 : [44, 36]} gap={n ? 20 : 28}>
      <Row w="fill" gap={n ? 14 : 28} align="end" wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n} gap={6}><Text size={n ? 28 : 38} weight={700} leading={1.1} track={-0.6}>{!list.length ? 'No parts yet' : over > 0 ? `${over} ms over the budget` : over === 0 ? 'Exactly on the budget' : `${-over} ms to spare`}</Text><Text color="muted" leading={1.5}>{list.length ? `The answer is there after ${end} ms. ${path.length} of ${list.length} parts decide that; the longest of them is “${big.name}”.` : 'Add the first thing a request waits for.'}</Text></Col>
        <Row gap={10}><Num label="Budget in ms" value={goal} on={setGoal} /><Button kind="primary" icon="plus" onPress={() => setAt(all.add({ name: 'New part', start: end, ms: Math.max(snap, near(scale / 10)), note: '' }))}>Part</Button></Row></Row>
      {list.length ? <Draw w="fill" h={H} label="Parts of the request over time. Drag a bar to move it, its end to stretch it" cursor="grab" onDrag={drag} onPress={e => { const s = list[Math.floor((e.y - 24) / rowH)]; setAt(s && s.id !== at ? s.id : null) }}>{({ w, h }) => { const X = v => v / scale * w; return <>
        {Array.from({ length: Math.floor(scale / tick) + 1 }, (_, i) => <Fragment key={i}><Line x1={X(i * tick)} x2={X(i * tick)} y1={24} y2={h} stroke="line" />{X(i * tick) < w - 30 && Math.abs(i * tick - goal) > tick * 0.6 && <Label x={X(i * tick)} y={14} anchor={i ? 'center' : 'start'} size={12} color="muted">{String(i * tick)}</Label>}</Fragment>)}
        <Line x1={X(goal)} x2={X(goal)} y1={20} y2={h} stroke="bad" strokeW={2} />
        {end > goal && <Rect x={X(goal)} y={24} w={X(end) - X(goal)} h={h - 24} fill="bad/12" />}
        {list.map((s, i) => { const on = path.includes(s.id), y = 24 + i * rowH, x = X(s.start), W = Math.max(4, X(s.ms)), right = x > w * 0.55; return <Fragment key={s.id}>{s.id === at && <Rect x={0} y={y + 1} w={w} h={rowH - 2} fill="raised" opacity={0.7} />}<Rect x={x} y={y + rowH - 21} w={W} h={13} r={3} fill={on ? 'accent' : 'muted'} opacity={on ? 1 : 0.45} />{W > 16 && <Rect x={x + W - 6} y={y + rowH - 18} w={2} h={7} fill="bg" opacity={0.8} />}
          <Label x={right ? x + W : x} y={y + 19} anchor={right ? 'end' : 'start'} size={14} weight={on ? 600 : 400} color={on ? 'text' : 'muted'}>{`${s.name}, ${s.ms} ms`}</Label></Fragment> })}
        <Label x={X(goal)} y={14} anchor="center" size={12} weight={700} color="bad">{String(goal)}</Label></> }}</Draw> : <Empty icon="clock" title="Nothing is measured yet">Add the parts of a request, one after another or side by side.</Empty>}
      {me ? <Col w="fill" gap={12} border="line" borders="t" pad={[0, 18]}>
        <Row w="fill" gap={12} wrap><Col grow minW={n ? 340 : 220}><Input label="Name" value={me.name} onChange={v => all.put(at, { name: v })} /></Col><Num label="Starts at" value={me.start} on={v => all.put(at, { start: v })} /><Num label="takes" value={me.ms} on={v => all.put(at, { ms: v })} /><Button kind="quiet" icon="trash" label="Remove this part" onPress={() => { all.remove(at); setAt(null) }} /></Row>
        <Row w="fill" gap={20} wrap={n}><Entry w={n ? '100%' : undefined} grow={!n} label="Note" placeholder="What is known about it?" value={me.note} onChange={v => all.put(at, { note: v })} pad={0} /><Text color="muted">{end - without > 0 ? `Without it the answer would come ${end - without} ms sooner.` : 'Making it faster would change nothing.'}</Text></Row></Col>
        : list.length > 0 && <Row w="fill" gap={12} wrap><Text grow color="muted">Drag a bar to move it, its right end to stretch it. The coloured parts decide the end.</Text><Button size="sm" kind="outline" icon="copy" onPress={() => app.copy(list.map(s => `${s.start}-${s.start + s.ms} ms\t${s.name}\t${s.note}`).join('\n'))}>Copy as text</Button></Row>}
    </Col>
  )
}
// The same request without one part: everything behind it moves up to what it still waits for.
function pack(list, gone) {
  const done = {}; return list.map(s => { const before = list.filter(x => x.id !== s.id && x.start + x.ms <= s.start && done[x.id] !== undefined), wait = s.start - Math.max(0, ...before.map(x => x.start + x.ms)), start = Math.max(0, ...before.map(x => done[x.id])) + wait, ms = s.id === gone ? 0 : s.ms; done[s.id] = start + ms; return { start, ms } })
}
