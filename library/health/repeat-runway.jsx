export const page = { title: 'Repeat runway', icon: 'calendar', about: 'When each medicine runs out and when to order' }

export const samples = { './meds': [
  { name: 'Metformin 500 mg', left: 46, daily: 2, pack: 120, days: 7 }, { name: 'Ramipril 5 mg', left: 61, daily: 1, pack: 100, days: 7 }, { name: 'Levothyroxine 75 µg', left: 9, daily: 1, pack: 100, days: 5 },
  { name: 'Salbutamol spray', left: 80, daily: 2, pack: 200, days: 3, ordered: false }, { name: 'Test strips', left: 34, daily: 3, pack: 50, days: 4, ordered: true }].map(m => ({ ordered: false, ...m, counted: today() })) }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), short = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`
const gone = d => Math.round((new Date(today() + 'T12:00:00Z') - new Date(d + 'T12:00:00Z')) / 864e5)

export default function RepeatRunway() {
  const meds = useRecords('./meds')
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, span = narrow ? 45 : 70
  // What was counted once goes down by itself, day by day.
  const list = meds.map(m => { const left = Math.max(0, m.left - gone(m.counted) * m.daily), run = Math.floor(left / Math.max(0.25, m.daily)); return { ...m, left, run, order: run - m.days } }).sort((a, b) => a.run - b.run), next = list.filter(m => !m.ordered).sort((a, b) => a.order - b.order)[0]
  const save = () => { const { id, run, order, ...f } = form; if (!f.name.trim()) return; const clean = { ...f, left: +f.left || 0, counted: today() }; if (id) meds.put(id, clean); else meds.add(clean); setForm(null) }
  const receive = m => meds.put(m.id, { left: m.left + m.pack, counted: today(), ordered: false })
  const months = Array.from({ length: span + 1 }, (_, i) => i).filter(i => i > 3 && today(i).endsWith('-01')), H = 74
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 24] : [56, 48]} gap={narrow ? 24 : 32}>
      <Row w="fill" align="end" gap={20} wrap={narrow}>
        <Col grow minW={260} gap={6}>
          <Text color="muted">{next ? `${next.name}, ${next.run} ${next.run === 1 ? 'day' : 'days'} left` : list.length ? 'Everything is on its way' : 'No medicines yet'}</Text>
          <Text size={narrow ? 40 : 68} weight={600} leading={1} track={-2}>{!next ? 'Nothing to order' : next.order <= 0 ? 'Order today' : `Order by ${short(today(next.order))}`}</Text>
        </Col>
        <Row w="hug" gap={8}>
          {next && <Button size="lg" kind="primary" icon="check" onPress={() => meds.put(next.id, { ordered: true })}>I ordered it</Button>}
          <Button size="lg" icon="plus" onPress={() => setForm({ name: '', left: 30, daily: 1, pack: 100, days: 7, ordered: false, counted: today() })}>Add</Button>
        </Row>
      </Row>
      <Col w="fill" gap={0}>
        <Draw w="fill" h={30} label="Weeks ahead">{({ w }) => <>
          <Label x={0} y={16} size={12} weight={600} color="text">Today</Label>
          {Array.from({ length: Math.floor(span / 7) }, (_, i) => (i + 1) * 7).filter(d => !months.some(m => Math.abs(m - d) < 4) && (!narrow || d % 14 === 0)).map(d => <Label key={d} x={d / span * w} y={16} anchor={d === span ? 'end' : 'center'} size={12} color="muted">{short(today(d))}</Label>)}
          {months.map(m => <Label key={m} x={m / span * w} y={16} anchor="center" size={12} weight={600} color="text">{MON[+today(m).slice(5, 7) - 1]}</Label>)}
        </>}</Draw>
        {list.map(m => {
          const late = m.order <= 0 && !m.ordered, ink = m.ordered ? 'good' : late ? 'accent' : 'text'
          return (
            <Col key={m.id} w="fill" gap={6} border="line" borders="t" pad={[0, 14]}>
              <Row w="fill" gap={12}>
                <Text weight={500} size="lg" onPress={() => setForm({ ...m })} label={`Change ${m.name}`} grow lines={1}>{m.name}</Text>
                <Text color="muted" size="sm">{m.left} left{narrow ? '' : `, ${m.daily} a day`}</Text>
                {m.ordered ? <Button size="sm" icon="package" onPress={() => receive(m)}>It arrived</Button> : <Button size="sm" kind={late && m.id !== next?.id ? 'primary' : 'quiet'} onPress={() => meds.put(m.id, { ordered: true })}>Ordered</Button>}
              </Row>
              <Draw w="fill" h={H - 30} label={`${m.name} lasts ${m.run} days`}>{({ w }) => { const x = d => Math.max(0, Math.min(span, d)) / span * w, end = x(m.run); return <>
                {Array.from({ length: span + 1 }, (_, d) => <Line key={d} x1={x(d)} x2={x(d)} y1={d % 7 ? 17 : 12} y2={d % 7 ? 23 : 28} stroke="line" strokeW={1} />)}
                <Rect x={0} y={14} w={Math.max(4, end)} h={12} r={2} fill={ink} opacity={m.ordered ? 0.9 : 1} motion="smooth" />
                {!m.ordered && m.order > 0 && <Rect x={x(m.order)} y={14} w={end - x(m.order)} h={12} fill="accent" motion="smooth" />}
                {m.ordered && <Rect x={end} y={14} w={x(m.run + m.pack / m.daily) - end} h={12} r={2} stroke="good" strokeW={1.5} dash={[4, 4]} />}
                <Label x={Math.max(60, Math.min(w, end))} y={42} anchor="end" size={12} color={late ? 'accent' : 'muted'}>{m.run > span ? `lasts to ${short(today(m.run))}` : `empty ${short(today(m.run))}`}</Label>
              </> }}</Draw>
            </Col>)
        })}
        {!list.length && <Empty icon="pill" title="Nothing on the runway">Add a medicine with how many are left and how many a day you take.</Empty>}
      </Col>
      {list.length > 0 && <Row gap={18} wrap><Row gap={8}><Col w={22} h={8} bg="text" /><Text size="sm" color="muted">in the house</Text></Row><Row gap={8}><Col w={22} h={8} bg="accent" /><Text size="sm" color="muted">time the pharmacy needs</Text></Row><Row gap={8}><Col w={22} h={8} bg="good" /><Text size="sm" color="muted">ordered</Text></Row></Row>}
      {form && <Dialog title={form.id ? form.name : 'New medicine'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { meds.remove(form.id); setForm(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Name and strength" value={form.name} onChange={name => setForm({ ...form, name })} />
        <Field label="How many are left today" type="number" value={String(form.left)} onChange={left => setForm({ ...form, left })} />
        {[['Taken a day', 'daily', 1, 1, 12], ['In a pack', 'pack', 10, 10, 500], ['Days the pharmacy needs', 'days', 1, 0, 21]].map(([t, k, step, min, max]) => <Row key={k} w="fill"><Text grow>{t}</Text><Stepper value={form[k]} step={step} min={min} max={max} onChange={v => setForm({ ...form, [k]: v })} /></Row>)}
      </Dialog>}
    </Col>
  )
}
