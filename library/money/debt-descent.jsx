export const page = { title: 'Debt Descent', icon: 'mountain', about: 'Pay debts off in the order that ends them soonest' }
export const samples = { './debts': [
  { name: 'Credit card', left: 3400, rate: 21.9, pay: 90 }, { name: 'Car', left: 8200, rate: 6.4, pay: 210 }, { name: 'Student loan', left: 11600, rate: 4.1, pay: 130 }, { name: 'Sofa on credit', left: 940, rate: 12.5, pay: 45 },
] }
const usd = n => '$' + Math.round(n).toLocaleString('en-US'), INK = ['#ee7f76', '#d6a65a', '#7fb394', '#6f9df5', '#5fb8c4', '#b48ce0']
// Month by month. What a finished debt no longer needs goes to the next one in the order.
const plan = (debts, order, extra) => {
  const left = Object.fromEntries(debts.map(d => [d.id, d.left])), path = Object.fromEntries(debts.map(d => [d.id, [d.left]])), budget = debts.reduce((a, d) => a + d.pay, 0) + extra
  let cost = 0, m = 0
  for (; m < 480 && Object.values(left).some(v => v > 0.005); m++) {
    let cash = budget
    for (const d of debts) { const i = left[d.id] * d.rate / 1200; cost += i; left[d.id] += i }
    for (const d of debts) { const p = Math.min(d.pay, left[d.id], cash); left[d.id] -= p; cash -= p }
    for (const id of order) { const p = Math.min(cash, left[id]); left[id] -= p; cash -= p }
    for (const d of debts) path[d.id].push(Math.max(0, left[d.id]))
  }
  return { path, cost, months: m, stuck: m >= 480 }
}
const span = m => m < 12 ? `${m} month${m === 1 ? '' : 's'}` : `${Math.floor(m / 12)} y ${m % 12} m`

export default function DebtDescent() {
  const debts = useRecords('./debts')
  const [extra, setExtra] = useSaved('extra', 150)
  const [way, setWay] = useSaved('way', 'dear')
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, by = { dear: [...debts].sort((a, b) => b.rate - a.rate), small: [...debts].sort((a, b) => a.left - b.left) }
  const plans = { dear: plan(debts, by.dear.map(d => d.id), extra), small: plan(debts, by.small.map(d => d.id), extra) }, p = plans[way], none = plan(debts, by.dear.map(d => d.id), 0), other = plans[way === 'dear' ? 'small' : 'dear']
  const months = Math.max(6, Math.min(480, p.months)), done = d => p.path[d.id].findIndex((v, i) => i > 0 && v < 0.01), list = [...debts].sort((a, b) => done(a) - done(b)), top = Math.max(1, ...debts.map(d => d.left))
  const when = m => { const d = new Date(Date.parse(today()) + m * 30.44 * 864e5); return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }) }
  const save = () => { const n = k => Math.max(0, parseFloat(form[k]) || 0); if (!form.name.trim() || !n('left')) return; const f = { name: form.name.trim(), left: n('left'), rate: n('rate'), pay: n('pay') }; if (form.id) debts.put(form.id, f); else debts.add(f); setForm(null) }
  const each = narrow ? 84 : 96, foot = 24, H = list.length * each + foot
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [18, 22] : [56, 40]} gap={narrow ? 22 : 26} justify="between">
      <Col w="fill" gap={narrow ? 16 : 22}>
        <Text size={narrow ? 32 : 46} weight={600} leading={1.08} track={-1.2}>{!debts.length ? 'You owe nothing.' : p.stuck ? 'These payments never end the debt.' : <>Debt free in {when(p.months)}<Text color="muted">, after {usd(p.cost)} of interest.</Text></>}</Text>
        <Row w="fill" gap={12} wrap><Choice value={way} onChange={setWay} options={[{ value: 'dear', label: 'Dearest first' }, { value: 'small', label: 'Smallest first' }]} /><Text color="muted">{Math.abs(other.cost - p.cost) < 1 ? 'Both ways cost the same.' : other.cost > p.cost ? `The other way costs ${usd(other.cost - p.cost)} more.` : `The other way costs ${usd(p.cost - other.cost)} less.`}</Text></Row>
      </Col>
      {debts.length > 0 && <Draw w="fill" h={H} label="Debts over time">
        {({ w }) => { const x = m => m / months * (w - 4) + 2; return <>
          {Array.from({ length: Math.floor(months / 12) + 1 }, (_, i) => <Fragment key={i}><Line x1={x(i * 12)} x2={x(i * 12)} y1={0} y2={H - foot} stroke="line" strokeW={1} />{x(i * 12) < w - 30 && <Label x={x(i * 12) + (i ? 0 : 0)} y={H - 6} anchor={i ? 'center' : 'start'} size={12} color="muted">{i ? `${i} y` : 'now'}</Label>}</Fragment>)}
          {list.map((d, r) => { const base = (r + 1) * each - 4, tall = (each - 46) * Math.sqrt(d.left / top) , e = done(d), end = e < 0 ? months : e, pts = p.path[d.id].slice(0, end + 1), ink = INK[debts.findIndex(q => q.id === d.id) % INK.length]; return (
            <Fragment key={d.id}>
              <Path d={'M' + x(0) + ' ' + base + pts.map((v, m) => `L${x(m).toFixed(1)} ${(base - tall * v / d.left).toFixed(1)}`).join('') + `L${x(end)} ${base}Z`} fill={ink} motion="smooth" onPress={() => setForm({ ...d, left: String(d.left), rate: String(d.rate), pay: String(d.pay) })} />
              <Line x1={0} x2={w} y1={base} y2={base} stroke="line" strokeW={1} />
              <Label x={x(end) > w * 0.55 ? w - 4 : x(end) + 12} y={base - (x(end) > w * 0.55 ? tall + 8 < each - 26 ? each - 24 : each - 24 : 26)} anchor={x(end) > w * 0.55 ? 'end' : 'start'} size={narrow ? 14 : 17} weight={600} color="text">{d.name}</Label>
              <Label x={x(end) > w * 0.55 ? w - 4 : x(end) + 12} y={base - (x(end) > w * 0.55 ? each - 42 : 8)} anchor={x(end) > w * 0.55 ? 'end' : 'start'} size={12} color="muted">{`${usd(d.left)} at ${d.rate}%, ${e < 0 ? 'no end' : 'gone in ' + span(e)}`}</Label>
            </Fragment>) })}
        </> }}
      </Draw>}
      <Row w="fill" gap={narrow ? 14 : 36} align="end" wrap={narrow}>
        <Col grow gap={6} minW={220}><Row w="fill"><Text color="muted" grow>On top of the minimum each month</Text><Text size="lg" weight={600}>{usd(extra)}</Text></Row><Slider label="Extra a month" value={extra} max={1000} step={10} onChange={setExtra} /></Col>
        {!narrow && !p.stuck && <Text color="muted" w={210}>{extra && !none.stuck ? `Saves ${usd(none.cost - p.cost)} and ${span(none.months - p.months)}.` : 'Every bit extra shortens the slopes.'}</Text>}
        <Button icon="plus" size="lg" onPress={() => setForm({ name: '', left: '', rate: '', pay: '' })}>Add a debt</Button>
      </Row>
      {form && (
        <Dialog title={form.id ? form.name || 'Debt' : 'Another debt'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { debts.remove(form.id); setForm(null) }}>Delete</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
          <Field label="Name" value={form.name} onChange={v => setForm({ ...form, name: v })} />
          <Row w="fill" gap={12}>{[['left', 'Owed'], ['rate', 'Interest %'], ['pay', 'Minimum']].map(([k, t]) => <Field key={k} label={t} type="number" value={form[k]} onChange={v => setForm({ ...form, [k]: v })} />)}</Row>
        </Dialog>
      )}
    </Col>
  )
}
