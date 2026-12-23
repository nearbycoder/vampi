export const page = { title: 'Reorder Line', icon: 'trending-down', about: 'See the day stock runs out and pull the line that says order now' }
export const samples = { './stock': [
  { name: 'Olive oil, 5 litres', have: 34, day: 2.4, lead: 6, mark: 22, lot: 40, cost: 21.5 }, { name: 'Espresso beans, 1 kg', have: 18, day: 3.1, lead: 4, mark: 20, lot: 48, cost: 14.2 },
  { name: 'Paper bags, medium', have: 410, day: 36, lead: 9, mark: 250, lot: 1000, cost: 0.06 }, { name: 'Sea salt, 250 g', have: 61, day: 1.3, lead: 12, mark: 18, lot: 60, cost: 1.9 },
  { name: 'Oat drink', have: 22, day: 5.5, lead: 2, mark: 16, lot: 72, cost: 1.35 }, { name: 'Candles, box of 12', have: 9, day: 0.4, lead: 20, mark: 6, lot: 15, cost: 7.8 }] }
const SPAN = 42, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const when = d => { const [, m, x] = today(d).split('-').map(Number); return d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `${x} ${MON[m - 1]}` }
// Day by day: sell, order when at or under the mark, receive after the lead time.
const plan = s => {
  let have = s.have, due = s.due ?? null, first = null, dry = null; const line = [have], orders = []
  for (let d = 0; d < SPAN; d++) {
    if (due === null && have <= s.mark) { due = d + s.lead; orders.push(d); first ??= d }
    have = Math.max(0, have - s.day)
    if (due !== null && due <= d + 1) { have += s.lot; due = null }
    if (have <= 0) dry ??= d + 1
    line.push(have)
  }
  return { line, orders, first, dry }
}
const wise = s => Math.ceil(s.day * s.lead * 1.25)

function Saw({ s, h, big, onMark }) {
  const p = plan(s), top = Math.max(...p.line, s.mark) * 1.12
  const move = e => { if (onMark) onMark(Math.max(0, Math.round((1 - (e.y - 14) / (e.h - 44)) * top))) }
  return (
    <Draw w="fill" h={h} label={big ? 'Drag the order line' : undefined} onDrag={big ? move : undefined} onPress={big ? move : undefined} cursor={big ? 'row-resize' : undefined}>
      {({ w }) => {
        const L = big ? 14 : 2, foot = big ? h - 30 : h - 2, y = v => L + (foot - L) * (1 - v / top), x = d => d / SPAN * w
        const d = p.line.map((v, i) => { if (!i) return `M0 ${y(v)}`; const jump = v > p.line[i - 1]; return jump ? `L${x(i)} ${y(Math.max(0, p.line[i - 1] - s.day))}V${y(v)}` : `L${x(i)} ${y(v)}` }).join('')
        return (
          <>
            {big && Array.from({ length: 7 }, (_, i) => <Fragment key={i}><Line x1={x(i * 7)} x2={x(i * 7)} y1={L} y2={foot} stroke="line" strokeW={1} /><Label x={Math.min(w - 2, x(i * 7) + (i ? 0 : 2))} y={h - 8} anchor={i === 6 ? 'end' : i ? 'center' : 'start'} size={11} color="muted">{when(i * 7)}</Label></Fragment>)}
            <Path d={d + `V${foot}H0Z`} fill={big ? 'text/10' : 'text/15'} />
            {big && p.orders.map(o => <Rect key={o} x={x(o)} y={L} w={Math.max(1, Math.min(w, x(o + s.lead)) - x(o))} h={foot - L} fill="accent/15" />)}
            <Path d={d} stroke="text" strokeW={big ? 2.5 : 1.5} />
            <Line x1={0} x2={w} y1={y(s.mark)} y2={y(s.mark)} stroke="accent" strokeW={big ? 2.5 : 1.2} />
            {big && <><Rect x={w - 108} y={y(s.mark) - 14} w={108} h={28} r={4} fill="accent" /><Label x={w - 54} y={y(s.mark)} anchor="center" base="middle" size={13} weight={600} color="onAccent">Order at {s.mark}</Label></>}
            {big && p.orders.map(o => <Circle key={o} cx={Math.max(6, x(o))} cy={y(p.line[o])} r={6} fill="accent" stroke="bg" strokeW={2} />)}
          </>
        )
      }}
    </Draw>
  )
}

export default function ReorderLine() {
  const stock = useRecords('./stock')
  const [at, setAt] = useSaved('at', null)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, ranked = stock.map(s => ({ s, p: plan(s) })).toSorted((a, b) => (a.s.due != null) - (b.s.due != null) || (a.p.first ?? 99) - (b.p.first ?? 99))
  const s = stock.get(at) ?? ranked[0]?.s, p = s && plan(s), num = v => Math.max(0, parseFloat(v) || 0)
  const save = () => { if (!form.name.trim()) return; const have = num(form.have), day = num(form.day) || 1, lead = Math.round(num(form.lead)) || 1; setAt(stock.add({ name: form.name.trim(), have, day, lead, mark: Math.ceil(day * lead * 1.25), lot: Math.ceil(day * 21), cost: num(form.cost) })); setForm(null) }
  const state = (s, p) => s.due != null ? `Coming ${when(s.due)}` : p.first === 0 ? 'Order now' : p.first == null ? 'Nothing to order' : `Order ${when(p.first)}`
  const list = (
    <Col w={narrow ? 'fill' : 330} gap={0}>
      {ranked.map(({ s: q, p: r }) => (
        <Row key={q.id} w="fill" gap={14} pad={[14, 12]} border="line" borders="b" bg={q.id === s.id ? 'raised' : undefined} onPress={() => setAt(q.id)} hover={{ bg: 'raised' }} label={q.name}>
          <Col grow gap={2}><Text weight={500} lines={1}>{q.name}</Text><Text size="sm" color={q.due == null && r.first === 0 ? 'warn' : 'muted'}>{state(q, r)}</Text></Col>
          <Col w={84}><Saw s={q} h={34} /></Col>
        </Row>
      ))}
      <Row pad={[12, 0]}><Button kind="quiet" icon="plus" onPress={() => setForm({ name: '', have: '', day: '', lead: '', cost: '' })}>Add an article</Button></Row>
    </Col>
  )
  if (!s) return <Page title="Reorder Line"><Empty icon="box" title="Nothing on the shelves" action={<Button kind="primary" onPress={() => stock.add({ name: 'New article', have: 20, day: 1, lead: 7, mark: 9, lot: 20, cost: 5 })}>Add an article</Button>} /></Page>
  const put = f => stock.put(s.id, f), Number2 = ({ t, k, step = 1, unit }) => <Row w="fill" gap={8} h={46} border="line" borders="b"><Text grow color="muted">{t}</Text><Button size="sm" kind="quiet" icon="minus" label={`${t}, less`} onPress={() => put({ [k]: Math.max(step, +(s[k] - step).toFixed(1)) })} /><Text minW={64} align="center" weight={600}>{+s[k].toFixed(1)}{unit}</Text><Button size="sm" kind="quiet" icon="plus" label={`${t}, more`} onPress={() => put({ [k]: +(s[k] + step).toFixed(1) })} /></Row>
  const detail = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={narrow ? 18 : 26}>
      <Row w="fill" gap={16} align="end">
        <Col grow gap={6}><Text color="muted">{s.name}</Text><Text size={narrow ? 34 : 52} font="title" weight={600} leading={1.05}>{p.dry && (p.first === null || p.dry <= p.first + s.lead) ? `Empty ${when(p.dry)}` : p.first === 0 && s.due == null ? 'Order today' : state(s, p)}</Text></Col>
        <Menu items={[{ label: 'Remove article', icon: 'trash', danger: true, onPress: () => stock.remove(s.id) }]} />
      </Row>
      <Saw s={s} h={narrow ? 240 : 340} big onMark={v => put({ mark: v })} />
      <Text color="muted">{s.mark < s.day * s.lead ? `The line is too low: ${Math.ceil(s.day * s.lead)} are sold before a delivery arrives.` : `Shaded days are the wait for a delivery. ${wise(s)} would cover it with a quarter to spare.`}</Text>
      <Grid cols={narrow ? 1 : 2} gap={narrow ? 0 : [48, 0]}><Number2 t="In stock" k="have" step={s.day > 10 ? 10 : 1} /><Number2 t="Sold a day" k="day" step={s.day > 10 ? 1 : 0.1} /><Number2 t="Delivery takes" k="lead" unit=" days" /><Number2 t="Order size" k="lot" step={s.lot > 200 ? 50 : 1} /></Grid>
      <Row w="fill" gap={10} wrap>
        {s.due == null ? <Button kind="primary" icon="truck" onPress={() => put({ due: s.lead })}>Order {s.lot} for €{(s.lot * s.cost).toFixed(0)}</Button> : <Button kind="primary" icon="check" onPress={() => put({ have: s.have + s.lot, due: null })}>{s.lot} arrived</Button>}
        <Button icon="target" off={s.mark === wise(s)} onPress={() => put({ mark: wise(s) })}>Set the line at {wise(s)}</Button>
      </Row>
    </Col>
  )
  return (
    <Col w="fill" pad={narrow ? [18, 16] : [44, 40]}>
      {narrow ? <Col w="fill" gap={26}>{detail}{list}</Col> : <Row w="fill" gap={52} align="start">{list}{detail}</Row>}
      {form && <Dialog title="A new article" onClose={() => setForm(null)} actions={<Button kind="primary" off={!form.name.trim()} onPress={save}>Add it</Button>}>
        <Field label="Name" value={form.name} onChange={v => setForm({ ...form, name: v })} />
        <Grid cols={2} gap={12}>{[['have', 'In stock'], ['day', 'Sold a day'], ['lead', 'Delivery, days'], ['cost', 'Cost each']].map(([k, t]) => <Field key={k} label={t} type="number" value={form[k]} onChange={v => setForm({ ...form, [k]: v })} />)}</Grid>
      </Dialog>}
    </Col>
  )
}
