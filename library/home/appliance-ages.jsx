export const page = { title: 'Appliance ages', icon: 'plug', about: 'What will break next, and what to put aside for it' }
// Years each kind lasts, as repair shops count it.
const LIFE = { Boiler: 16, 'Washing machine': 11, Dishwasher: 11, Fridge: 13, Oven: 15, Hob: 14, Dryer: 12, 'Vacuum cleaner': 8, Television: 9, 'Coffee machine': 7, 'Roof gutters': 25, 'Smoke alarms': 10 }
export const samples = { './things': [
  { kind: 'Boiler', make: 'In the cellar, gas', from: '2012-10', cover: 5, price: 3400 }, { kind: 'Washing machine', make: 'Front loader, 8 kg', from: '2019-03', cover: 2, price: 1100 }, { kind: 'Fridge', make: 'Freezer below', from: '2016-06', cover: 2, price: 950 }, { kind: 'Dishwasher', make: 'Under the worktop', from: '2015-11', cover: 2, price: 620 },
  { kind: 'Oven', make: 'Built in', from: '2021-02', cover: 3, price: 800 }, { kind: 'Television', make: '48 inch', from: '2022-12', cover: 5, price: 1200 }, { kind: 'Smoke alarms', make: 'Four of them', from: '2017-09', cover: 10, price: 90 }, { kind: 'Coffee machine', make: 'Steel, with a steam wand', from: '2024-05', cover: 2, price: 640 }] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), at = s => +s.slice(0, 4) + (+s.slice(5, 7) - 1) / 12, NOW = at(today()) + +today().slice(8) / 365
const money = n => '€' + Math.round(n).toLocaleString('en'), endOf = t => at(t.from) + LIFE[t.kind], when = y => `${MON[Math.min(11, Math.floor(y % 1 * 12 + 0.01))]} ${Math.floor(y)}`

export default function ApplianceAges() {
  const things = useRecords('./things')
  const [fund, setFund] = useSaved('fund', 1450)
  const [form, setForm] = useState(null)
  const list = [...things].sort((a, b) => endOf(a) - endOf(b)), next = list[0], low = Math.floor(Math.min(NOW - 8, ...things.map(t => at(t.from)))), high = Math.ceil(Math.max(NOW + 6, ...things.map(endOf))) + 1
  // What must go aside each month, so that every one can be replaced when its time comes.
  const need = list.reduce((m, t, i) => { const sum = list.slice(0, i + 1).reduce((a, o) => a + o.price, 0) - fund; return Math.max(m, sum / Math.max(6, (endOf(t) - NOW) * 12)) }, 0)
  const RH = screen.narrow ? 66 : 58, year = +today().slice(0, 4), set = v => setForm({ ...form, ...v })
  const save = () => { const { id, y, m, ...t } = form, clean = { ...t, from: `${y}-${String(m).padStart(2, '0')}`, price: Math.max(0, +t.price || 0) }; if (id) things.put(id, clean); else things.add(clean); setForm(null) }
  const edit = t => setForm({ ...t, y: +t.from.slice(0, 4), m: +t.from.slice(5, 7), price: String(t.price) })
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [16, 22] : [52, 48]} gap={screen.narrow ? 24 : 40}>
      <Row w="fill" gap={24} align="start">
        <Col grow gap={8}>
          <Text size={screen.narrow ? 30 : 48} weight={600} leading={1.08} track={-1.2} maxW={720}>{!next ? 'Nothing plugged in yet' : endOf(next) < NOW ? `The ${next.kind.toLowerCase()} is living on borrowed time` : `The ${next.kind.toLowerCase()} goes next, around ${when(endOf(next))}`}</Text>
          <Text size="lg" color="muted">Put {money(need)} a month aside and every one of them is paid for in time.</Text>
        </Col>
        {!screen.narrow && <Button icon="plus" onPress={() => setForm({ kind: 'Dryer', make: '', y: year, m: 1, cover: 2, price: '600' })}>Appliance</Button>}
      </Row>
      <Draw w="fill" h={list.length * RH + 34} label="Ages of the appliances" cursor="pointer" onPress={e => { const t = list[Math.floor((e.y - 30) / RH)]; if (t && e.y > 30) edit(t) }}>
        {({ w, h }) => {
          const l = screen.narrow ? 0 : 210, x = y => l + (y - low) / (high - low) * (w - l), step = screen.narrow ? 5 : 2
          return (
            <>
              {Array.from({ length: high - low + 1 }, (_, i) => low + i).filter(y => y % step === 0).map(y => <Fragment key={y}><Line x1={x(y)} x2={x(y)} y1={24} y2={h} stroke="line" strokeW={1} /><Label x={x(y) + (x(y) > w - 30 ? -4 : 0)} y={13} anchor={x(y) > w - 30 ? 'end' : x(y) < 16 ? 'start' : 'center'} size={12} color="muted">{y}</Label></Fragment>)}
              {list.map((t, i) => {
                const y = 30 + i * RH, by = y + (screen.narrow ? 36 : 22), a = at(t.from), b = endOf(t), late = b < NOW, soon = b - NOW < 2
                return (
                  <Fragment key={t.id}>
                    <Label x={0} y={y + (screen.narrow ? 20 : 25)} size={15} weight={600}>{t.kind}</Label><Label x={screen.narrow ? w : 0} anchor={screen.narrow ? 'end' : 'start'} y={y + (screen.narrow ? 20 : 43)} size={13} color="muted">{t.make}</Label>
                    <Rect x={x(a)} y={by} w={x(b) - x(a)} h={12} r={6} fill="raised" />
                    <Rect x={x(a)} y={by} w={Math.max(8, x(Math.min(NOW, b)) - x(a))} h={12} r={6} fill={soon ? 'accent' : 'muted'} opacity={soon ? 1 : 0.55} motion="smooth" />
                    {late && <Line x1={x(b)} x2={x(NOW)} y1={by + 6} y2={by + 6} stroke="accent" strokeW={3} dash={[1, 6]} />}
                    <Line x1={x(a) + 5} x2={x(Math.min(b, a + t.cover)) - 3} y1={by + 18} y2={by + 18} stroke={a + t.cover > NOW ? 'good' : 'line'} strokeW={2} />
                  </Fragment>
                )
              })}
              <Line x1={x(NOW)} x2={x(NOW)} y1={20} y2={h} stroke="text" strokeW={1.5} /><Circle cx={x(NOW)} cy={20} r={3.5} fill="text" />
            </>
          )
        }}
      </Draw>
      <Row w="fill" gap={screen.narrow ? 16 : 28} wrap align="center">
        <Row gap={8}><Col w={18} h={3} bg="good" /><Text size="sm" color="muted">Under guarantee</Text></Row><Row gap={8}><Col w={18} h={8} radius={4} bg="accent" /><Text size="sm" color="muted">Less than two years to go</Text></Row>
        {!screen.narrow && <Space />}<Row gap={10}><Text>Put aside so far, €</Text><Stepper value={fund} min={0} step={50} onChange={setFund} /></Row>
        {screen.narrow && <Button icon="plus" onPress={() => setForm({ kind: 'Dryer', make: '', y: year, m: 1, cover: 2, price: '600' })}>Appliance</Button>}
      </Row>
      {form && (
        <Dialog title={form.id ? form.kind : 'A new appliance'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { things.remove(form.id); setForm(null) }}>Remove</Button>}<Space />{form.id && <Button onPress={() => { things.put(form.id, { from: today().slice(0, 7), make: form.make }); setForm(null) }}>Replaced today</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
          <Row w="fill" gap={10}><Select value={form.kind} options={Object.keys(LIFE)} onChange={kind => set({ kind })} /><Input grow value={form.make} onChange={make => set({ make })} placeholder="Make and model" /></Row>
          <Row w="fill" gap={10}><Text grow>Bought in</Text><Select value={form.m} options={MON.map((label, i) => ({ value: i + 1, label }))} onChange={m => set({ m })} /><Stepper value={form.y} min={1980} max={year} onChange={y => set({ y })} /></Row>
          <Row w="fill"><Text grow>Years of guarantee</Text><Stepper value={form.cover} min={0} max={12} onChange={cover => set({ cover })} /></Row>
          <Field label="A new one costs, €" type="number" value={form.price} onChange={price => set({ price })} help={`A ${form.kind.toLowerCase()} lasts about ${LIFE[form.kind]} years.`} />
        </Dialog>
      )}
    </Col>
  )
}
