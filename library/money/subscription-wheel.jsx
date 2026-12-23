export const page = { title: 'Subscription Wheel', icon: 'repeat', about: 'A year of renewals, and what stopping one saves', style: {
  dark: true, colors: { bg: '#0b1512', surface: '#12211c', raised: '#1a2e27', line: '#28433a', text: '#e8f3ec', muted: '#87a397', accent: '#ff7a59', onAccent: '#1a0a05' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 999, card: 14 }, chart: ['#ff7a59', '#f6d365', '#6fd6a8', '#7db8ff', '#f29ac0', '#c4d94a', '#e8f3ec', '#4fc3c9'] } }
export const samples = { './subs': [
  { id: 's1', name: 'Photo storage', price: 2.99, every: 1, month: 0, day: 4 }, { id: 's2', name: 'Music', price: 10.99, every: 1, month: 0, day: 11 }, { id: 's3', name: 'Climbing gym', price: 54, every: 1, month: 0, day: 1 },
  { id: 's4', name: 'Newspaper', price: 36, every: 3, month: 1, day: 18 }, { id: 's5', name: 'Domain names', price: 44, every: 12, month: 4, day: 9 }, { id: 's6', name: 'Photo editor', price: 143, every: 12, month: 0, day: 27 }, { id: 's7', name: 'Bike insurance', price: 98, every: 12, month: 8, day: 3, stop: true },
] }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const eur = n => '€' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })
const yearly = s => s.price * 12 / s.every, dues = s => Array.from({ length: 12 / s.every }, (_, i) => (s.month + i * s.every) % 12).sort((a, b) => a - b)

export default function SubscriptionWheel() {
  const subs = useRecords('./subs')
  const [at, setAt] = useState(null)
  const [form, setForm] = useState(null)
  const { chart } = useStyle(), narrow = screen.narrow, size = narrow ? 350 : 640, C = size / 2
  const m = +today().slice(5, 7) - 1, d = +today().slice(8), s = subs.get(at)
  const total = subs.reduce((a, x) => a + (x.stop ? 0 : yearly(x)), 0), saved = subs.reduce((a, x) => a + (x.stop ? yearly(x) : 0), 0)
  const hue = i => chart[i % chart.length], angle = (mo, da) => (mo + (da - 1) / 31) * 30 - 90, rad = a => a * Math.PI / 180
  const step = Math.min(narrow ? 13 : 24, (C - 40 - (narrow ? 66 : 118)) / Math.max(1, subs.length)), ring = i => C - (narrow ? 34 : 48) - i * step
  const wait = x => Math.min(...dues(x).map(mo => { const y = +today().slice(0, 4) + (mo < m || mo === m && x.day < d ? 1 : 0), last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(); return Math.max(0, Math.round((Date.UTC(y, mo, Math.min(x.day, last)) - Date.parse(today())) / 864e5)) }))
  const next = [...subs].filter(x => !x.stop).sort((a, b) => wait(a) - wait(b))[0]
  const save = () => { const price = parseFloat(form.price); if (!form.name.trim() || !(price > 0)) return; const id = subs.add({ name: form.name.trim(), price, every: form.every, month: form.month, day: Math.max(1, Math.min(31, parseInt(form.day) || 1)) }); setForm(null); setAt(id) }
  const wheel = (
    <Stack w={size} h={size} align="center" justify="center">
      <Draw x={0} y={0} w={size} h={size} label="Renewals through the year">
        {MONTHS.map((t, i) => { const a = rad(i * 30 - 90), b = rad(i * 30 - 75); return <Fragment key={t}><Line x1={C + Math.cos(a) * (narrow ? 64 : 116)} y1={C + Math.sin(a) * (narrow ? 64 : 116)} x2={C + Math.cos(a) * (C - 2)} y2={C + Math.sin(a) * (C - 2)} stroke="line" strokeW={1} /><Label x={C + Math.cos(b) * (C - 14)} y={C + Math.sin(b) * (C - 14)} anchor="center" base="middle" size={narrow ? 11 : 13} weight={i === m ? 700 : 400} color={i === m ? 'text' : 'muted'}>{t}</Label></Fragment> })}
        {subs.map((x, i) => <Circle key={x.id} cx={C} cy={C} r={ring(i)} stroke={hue(i)} strokeW={at === x.id ? 2 : 1} opacity={x.stop ? 0.12 : at && at !== x.id ? 0.14 : 0.4} />)}
        {subs.flatMap((x, i) => dues(x).map(mo => { const a = rad(angle(mo, x.day)), big = Math.min(step * 0.46, 3 + Math.sqrt(x.price) * 0.8); return <Circle key={x.id + mo} cx={C + Math.cos(a) * ring(i)} cy={C + Math.sin(a) * ring(i)} r={big} fill={x.stop ? 'bg' : hue(i)} stroke={hue(i)} strokeW={1.5} opacity={at && at !== x.id ? 0.25 : 1} onPress={() => setAt(at === x.id ? null : x.id)} /> }))}
        <Line x1={C + Math.cos(rad(angle(m, d))) * (narrow ? 64 : 116)} y1={C + Math.sin(rad(angle(m, d))) * (narrow ? 64 : 116)} x2={C + Math.cos(rad(angle(m, d))) * (C - 26)} y2={C + Math.sin(rad(angle(m, d))) * (C - 26)} stroke="text" strokeW={2} />
      </Draw>
      <Col w="hug" align="center" gap={0}><Text size={narrow ? 27 : 48} weight={600} leading={1.1} track={-1}>{eur(Math.round(s ? yearly(s) : total))}</Text><Text size="sm" color="muted">{s ? 'a year' : 'every year'}</Text></Col>
    </Stack>
  )
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={narrow ? [16, 20] : [48, 32]}>
      <Grid cols={narrow ? 1 : [size, 'fill']} gap={narrow ? 18 : 64} align="center" maxW={1160}>
        {wheel}
        <Col gap={narrow ? 14 : 22}>
          <Text size={narrow ? 20 : 30} weight={500} leading={1.25}>{next ? `${next.name} is next, ${wait(next) > 1 ? `in ${wait(next)} days` : wait(next) ? 'tomorrow' : 'today'}: ${eur(next.price)}.` : 'Nothing renews.'}{saved > 0 ? <Text color="accent"> Stopping the crossed out saves {eur(Math.round(saved))} a year.</Text> : null}</Text>
          <Col gap={0}>
            {subs.map((x, i) => (
              <Row key={x.id} w="fill" minH={46} gap={12} border="line" borders="b" onPress={() => setAt(at === x.id ? null : x.id)} label={x.name}>
                <Col w={10} h={10} radius={5} bg={x.stop ? undefined : hue(i)} border={hue(i)} borderW={1.5} />
                <Text grow lines={1} strike={!!x.stop} color={x.stop ? 'muted' : 'text'} weight={at === x.id ? 700 : 400}>{x.name}</Text>
                <Text color="muted" size="sm" lines={1}>{eur(x.price)} {x.every === 1 ? 'monthly' : x.every === 3 ? 'quarterly' : `in ${MONTHS[x.month]}`}</Text>
                <Button size="sm" kind={x.stop ? 'primary' : 'quiet'} onPress={() => subs.put(x.id, { stop: !x.stop })}>{x.stop ? 'Keep' : 'Stop'}</Button>
              </Row>
            ))}
            {!subs.length && <Text color="muted">No subscriptions. Add the first one.</Text>}
          </Col>
          <Row gap={8}><Button icon="plus" onPress={() => setForm({ name: '', price: '', every: 1, month: m, day: String(d) })}>Add</Button>{s && <Button kind="quiet" icon="trash" onPress={() => { subs.remove(at); setAt(null) }}>Remove {s.name}</Button>}</Row>
        </Col>
      </Grid>
      {form && (
        <Dialog title="New subscription" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Add it</Button>}>
          <Field label="Name" focus value={form.name} onChange={v => setForm({ ...form, name: v })} />
          <Row w="fill" gap={12}><Field label="Price" type="number" value={form.price} onChange={v => setForm({ ...form, price: v })} /><Field label="Day" type="number" value={form.day} onChange={v => setForm({ ...form, day: v })} /></Row>
          <Row w="fill" gap={12}><Choice value={form.every} onChange={v => setForm({ ...form, every: v })} options={[{ value: 1, label: 'Month' }, { value: 3, label: 'Quarter' }, { value: 12, label: 'Year' }]} />{form.every > 1 && <Select value={form.month} onChange={v => setForm({ ...form, month: v })} options={MONTHS.map((label, value) => ({ value, label }))} />}</Row>
        </Dialog>
      )}
    </Col>
  )
}
