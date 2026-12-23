export const page = { title: 'Shift Costs', icon: 'users', about: 'Plan a day of shifts against what it will sell' }
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export const samples = {
  './crew': [{ id: 'c1', name: 'Odile', rate: 17.5 }, { id: 'c2', name: 'Marek', rate: 15 }, { id: 'c3', name: 'Tess', rate: 13.8 }, { id: 'c4', name: 'Yusuf', rate: 13.8 }, { id: 'c5', name: 'Clara', rate: 13.2 }],
  './shifts': [[0, 'c1', 8, 15], [0, 'c3', 11, 17], [1, 'c1', 8, 15], [1, 'c4', 11, 18], [2, 'c2', 8, 16], [2, 'c3', 11, 18], [2, 'c5', 16, 21], [3, 'c1', 8, 16], [3, 'c4', 12, 20], [3, 'c5', 16, 22], [4, 'c1', 8, 16], [4, 'c2', 11, 19], [4, 'c4', 15, 23], [4, 'c5', 17, 23], [5, 'c1', 9, 17], [5, 'c2', 10, 18], [5, 'c3', 12, 20], [5, 'c4', 16, 24], [5, 'c5', 17, 24], [6, 'c2', 9, 16], [6, 'c3', 10, 17]].map(([d, who, from, to]) => ({ id: `${d}-${who}`, d, who, from, to })) }
const FROM = 7, TO = 24, eur = n => '€' + Math.round(n).toLocaleString('en-US'), at24 = h => `${Math.floor(h)}${h % 1 ? ':30' : ''}`

export default function ShiftCosts() {
  const crew = useRecords('./crew'), shifts = useRecords('./shifts')
  const [day, setDay] = useState(4)
  const [sales, setSales] = useSaved('sales', [620, 680, 940, 1180, 1960, 2420, 1150])
  const [aim, setAim] = useSaved('aim', 28)
  const [grab, setGrab] = useState(null)
  const [name, setName] = useState('')
  const narrow = screen.narrow, rate = id => crew.get(id)?.rate ?? 0, cost = d => shifts.where({ d }).reduce((a, s) => a + (s.to - s.from) * rate(s.who), 0), share = d => sales[d] ? cost(d) / sales[d] * 100 : cost(d) ? 100 : 0
  const here = share(day), over = here > aim, week = DAYS.reduce((a, _, d) => a + cost(d), 0), sold = sales.reduce((a, b) => a + b, 0), top = Math.max(aim * 1.6, ...DAYS.map((_, d) => share(d)))
  // The ends of a bar stretch it, its middle moves it, an empty row starts a new shift.
  const drag = c => e => {
    const s = shifts.get(`${day}-${c.id}`), h = Math.round((FROM + e.x / e.w * (TO - FROM)) * 2) / 2
    if (e.phase === 'start' || !e.phase) { if (!s) { const f = Math.max(FROM, Math.min(TO - 5, h)); shifts.put(`${day}-${c.id}`, { d: day, who: c.id, from: f, to: f + 5 }); return setGrab({ part: 'to', off: 0 }) } return setGrab({ part: h < s.from + 1 ? 'from' : h > s.to - 1 ? 'to' : 'all', off: h - s.from }) }
    if (!grab || !s || e.phase === 'end') return setGrab(null)
    const len = s.to - s.from, f = grab.part === 'all' ? Math.max(FROM, Math.min(TO - len, h - grab.off)) : s.from
    shifts.put(s.id, grab.part === 'from' ? { from: Math.max(FROM, Math.min(s.to - 1, h)) } : grab.part === 'to' ? { to: Math.min(TO, Math.max(s.from + 1, h)) } : { from: f, to: f + len })
  }
  const hire = () => { if (name.trim()) { crew.add({ name: name.trim(), rate: 13.2 }); setName('') } }
  const count = h => shifts.where({ d: day }).filter(s => s.from <= h && s.to > h).length, H = narrow ? 48 : 52, side = narrow ? 74 : 150
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [56, 38]} gap={narrow ? 20 : 34}>
      <Draw w="fill" h={narrow ? 132 : 170} label="Wages as a part of sales, by day" cursor="pointer" onPress={e => setDay(Math.max(0, Math.min(6, Math.floor(e.x / e.w * 7))))}>
        {({ w, h }) => { const s = w / 7, g = h - 26, y = v => g - (g - 6) * v / top; return <>
          {DAYS.map((t, d) => { const v = share(d), on = d === day; return <Fragment key={t}><Rect x={d * s + 2} y={y(v)} w={s - 4} h={g - y(v)} r={4} fill={v > aim ? 'bad' : on ? 'text' : 'line'} opacity={v > aim && !on ? 0.5 : 1} motion="smooth" /><Label x={d * s + s / 2} y={g - y(v) > 30 ? g - 10 : y(v) - 6} anchor="center" size={narrow ? 12 : 16} weight={600} color={on && v <= aim && g - y(v) > 30 ? 'bg' : 'text'}>{v.toFixed(0)}%</Label><Label x={d * s + s / 2} y={h - 6} anchor="center" size={narrow ? 12 : 14} weight={on ? 600 : 400} color={on ? 'text' : 'muted'}>{narrow ? t.slice(0, 2) : t}</Label></Fragment> })}
          <Line x1={0} x2={w} y1={y(aim)} y2={y(aim)} stroke="warn" strokeW={1.5} dash={[5, 5]} />
        </> }}
      </Draw>
      <Row w="fill" gap={narrow ? 12 : 32} align="end" wrap={narrow}>
        <Text size={narrow ? 24 : 38} weight={600} leading={1.12} track={-0.8} grow minW={230}>{DAYS[day]} costs {eur(cost(day))}<Text color={over ? 'bad' : 'muted'}>{over ? `, ${eur(cost(day) - sales[day] * aim / 100)} more than it should.` : `, with room for ${eur(sales[day] * aim / 100 - cost(day))}.`}</Text></Text>
        <Field label="Expected sales" w={130} type="number" value={String(sales[day])} onChange={v => setSales(sales.map((x, i) => i === day ? Math.max(0, parseFloat(v) || 0) : x))} />
        <Field label="Wages up to %" w={110} type="number" value={String(aim)} onChange={v => setAim(Math.max(1, Math.min(100, parseFloat(v) || 1)))} />
      </Row>
      <Col w="fill" gap={0}>
        {crew.map((c, i) => { const s = shifts.get(`${day}-${c.id}`); return (
          <Row key={c.id} w="fill" h={H} gap={10} border="line" borders="t">
            <Col w={side} gap={0}><Entry w="fill" label="Name" weight={600} value={c.name} onChange={v => crew.put(c.id, { name: v })} /><Row gap={3}><Text size={12} color="muted">€</Text><Entry w={46} type="number" label="Hourly rate" size={12} color="muted" value={String(c.rate)} onChange={v => crew.put(c.id, { rate: Math.max(0, parseFloat(v) || 0) })} /></Row></Col>
            <Draw grow h={H - 8} label={`Shift of ${c.name}`} onDrag={drag(c)} onPress={s ? undefined : drag(c)} cursor="pointer">
              {({ w, h }) => { const x = t => (t - FROM) / (TO - FROM) * w; return <>
                {Array.from({ length: TO - FROM }, (_, k) => <Line key={k} x1={x(FROM + k)} x2={x(FROM + k)} y1={0} y2={h} stroke="line" strokeW={1} opacity={0.6} />)}
                {s ? <><Rect x={x(s.from)} y={5} w={x(s.to) - x(s.from)} h={h - 10} r={6} fill="accent" /><Rect x={x(s.from) + 5} y={h / 2 - 7} w={3} h={14} r={1.5} fill="onAccent" opacity={0.6} /><Rect x={x(s.to) - 8} y={h / 2 - 7} w={3} h={14} r={1.5} fill="onAccent" opacity={0.6} /><Label x={(x(s.from) + x(s.to)) / 2} y={h / 2} anchor="center" base="middle" size={narrow ? 12 : 14} weight={600} color="onAccent">{`${at24(s.from)} to ${at24(s.to)}`}</Label></> : <Label x={8} y={h / 2} base="middle" size={13} color="muted">Off</Label>}
              </> }}
            </Draw>
            {!narrow && <Text w={56} align="right">{s ? eur((s.to - s.from) * c.rate) : ''}</Text>}
            <Icon name={s ? 'minus' : 'trash'} size={15} color="muted" label={s ? `Give ${c.name} the day off` : `Remove ${c.name}`} onPress={() => { if (s) shifts.remove(s.id); else { shifts.where({ who: c.id }).forEach(x => shifts.remove(x.id)); crew.remove(c.id) } }} />
          </Row>) })}
        <Row w="fill" gap={10} h={46} border="line" borders="t"><Text w={side} size="sm" color="muted" lines={1}>{narrow ? 'At work' : 'At work together'}</Text><Draw grow h={34}>{({ w, h }) => Array.from({ length: TO - FROM }, (_, k) => { const n = count(FROM + k), s = w / (TO - FROM); return <Fragment key={k}><Rect x={k * s + 1} y={0} w={s - 2} h={18} r={2} fill="text" opacity={Math.min(0.8, n * 0.18)} /><Label x={k * s + 1} y={h - 2} size={11} color="muted">{k % (narrow ? 3 : 1) ? '' : FROM + k}</Label></Fragment> })}</Draw><Space w={narrow ? 15 : 81} /></Row>
      </Col>
      <Row w="fill" gap={12}><Input w={narrow ? 190 : 220} placeholder="New person" value={name} onChange={setName} onEnter={hire} /><Button icon="plus" label="Add person" onPress={hire} /><Text grow color="muted" align="right">Week: {eur(week)}, {sold ? (week / sold * 100).toFixed(1) : 0}% of sales</Text></Row>
    </Col>
  )
}
