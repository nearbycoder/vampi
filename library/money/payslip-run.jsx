export const page = { title: 'Payslip Run', icon: 'printer', about: 'Hours in, payslips out, on continuous paper', style: {
  dark: false, colors: { bg: '#5d7285', surface: '#fdfdf8', raised: '#dff0de', line: '#b9cdb8', text: '#1f2a33', muted: '#5b6a70', accent: '#1f2a33', onAccent: '#fdfdf8', bar: '#e3f2e1', hole: '#5d7285' },
  fonts: { body: 'type', title: 'type' }, sizes: { sm: 13, md: 15, lg: 17 }, radius: { control: 3, card: 0 } } }
export const samples = { './staff': [
  { id: 'p1', name: 'Agnes Holloway', job: 'Baker', rate: 16.8, hours: 162, extra: 6, tax: 14, pension: 5 }, { id: 'p2', name: 'Samir Aziz', job: 'Shop', rate: 13.2, hours: 120, extra: 0, tax: 9, pension: 5 }, { id: 'p3', name: 'Bridie Shaw', job: 'Shop, weekends', rate: 13.2, hours: 58, extra: 4, tax: 2, pension: 0 },
] }
const fmt = n => n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), M = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER']
const r2 = n => Math.round(n * 100) / 100, slip = p => { const base = r2(p.rate * p.hours), over = r2(p.rate * 1.5 * p.extra), gross = r2(base + over), pension = r2(gross * p.pension / 100), tax = r2((gross - pension) * p.tax / 100); return { base, over, gross, pension, tax, net: r2(gross - pension - tax) } }

// The strips with holes that the printer pulls the paper by.
function Holes() { const e = screen.narrow ? 18 : 34; return <Draw x={0} y={0} w="fill" h="fill">{({ w, h }) => <>{Array.from({ length: Math.round(h / 28) }, (_, i) => [e / 2, w - e / 2].map(x => <Circle key={i + ':' + x} cx={x} cy={(i + 0.5) * h / Math.round(h / 28)} r={screen.narrow ? 4 : 6.5} fill="hole" />))}{[e, w - e].map(x => <Line key={x} x1={x} x2={x} y1={0} y2={h} stroke="line" strokeW={1} dash={[3, 4]} />)}</>}</Draw> }

export default function PayslipRun() {
  const staff = useRecords('./staff')
  const [at, setAt] = useState('p1')
  const [own, setOwn] = useSaved('own', 13.8)
  const [done, setDone] = useSaved('done', {})
  const narrow = screen.narrow, month = today().slice(0, 7), name = `${M[+month.slice(5) - 1]} ${month.slice(0, 4)}`, all = staff.map(slip), sum = k => all.reduce((a, s) => a + s[k], 0), paid = done[month] ?? []
  const set = (id, k) => v => staff.put(id, { [k]: ['name', 'job'].includes(k) ? v : Math.max(0, parseFloat(v) || 0) })
  const hire = () => setAt(staff.add({ name: 'New person', job: 'Shop', rate: 13.2, hours: 0, extra: 0, tax: 0, pension: 5 }))
  const L = ({ t, how, v, i, strong, minus }) => (
    <Row w="fill" h={28} pad={[narrow ? 10 : 20, 0]} gap={10} bg={i % 2 ? undefined : 'bar'}>
      <Text grow lines={1} weight={strong ? 700 : 400}>{t}</Text>{how}<Text w={narrow ? 84 : 120} align="right" weight={strong ? 700 : 400} lines={1}>{minus && v ? '-' : ''}{fmt(v)}</Text>
    </Row>
  )
  const Slip = ({ p }) => {
    const s = slip(p), on = at === p.id, isPaid = paid.includes(p.id)
    const N = ({ k, w = 46, after }) => on ? <Row gap={3}><Entry w={w} h={22} align="right" type="number" label={k} bg="surface" border="muted" value={String(p[k])} onChange={set(p.id, k)} /><Text color="muted">{after}</Text></Row> : <Text color="muted">{p[k]}{after}</Text>
    return (
      <Stack w="fill" bg="surface">
        <Holes />
        <Col w="fill" gap={0} pad={[narrow ? 18 : 34, narrow ? 14 : 18]} border="line" borders="b">
          <Row w="fill" pad={[0, narrow ? 10 : 20, 0, narrow ? 10 : 20]} gap={10} minH={46} onPress={on ? undefined : () => setAt(p.id)} label={p.name}>
            {on ? <Col grow gap={0}><Entry w="fill" label="Name" size={narrow ? 17 : 20} weight={700} value={p.name} onChange={set(p.id, 'name')} /><Entry w="fill" label="Job" color="muted" value={p.job} onChange={set(p.id, 'job')} /></Col> : <Col grow gap={0}><Text size={narrow ? 17 : 20} weight={700} lines={1}>{p.name}</Text><Text color="muted" lines={1}>{p.job}</Text></Col>}
            <Col align="end" gap={0}><Text size={narrow ? 20 : 26} weight={700} lines={1}>{fmt(s.net)}</Text><Text size="sm" color={isPaid ? '#1b7a3d' : 'muted'}>{isPaid ? 'PAID' : 'TO PAY'}</Text></Col>
          </Row>
          {on && <Col gap={0} pad={[8, 0, 0, 0]}>
            <L i={0} t="Hours" how={<Row gap={8}><N k="hours" /><Text color="muted">x</Text><N k="rate" w={62} /></Row>} v={s.base} />
            <L i={1} t="Overtime, x 1.5" how={<N k="extra" />} v={s.over} /><L i={2} strong t="Gross" v={s.gross} /><L i={3} t="Pension" how={<N k="pension" after="%" />} v={s.pension} minus /><L i={4} t="Tax" how={<N k="tax" after="%" />} v={s.tax} minus /><L i={5} strong t="NET PAY" v={s.net} />
            <Row w="fill" gap={8} pad={[12, narrow ? 10 : 20, 0, narrow ? 10 : 20]}><Button kind="primary" onPress={() => { setDone({ ...done, [month]: isPaid ? paid.filter(x => x !== p.id) : [...paid, p.id] }); if (!isPaid) setAt(staff.find(x => x.id !== p.id && !paid.includes(x.id))?.id ?? null) }}>{isPaid ? 'Not paid after all' : 'Mark as paid'}</Button><Space /><Button kind="quiet" icon="trash" onPress={() => { staff.remove(p.id); setAt(null) }}>Let go</Button></Row>
          </Col>}
        </Col>
      </Stack>
    )
  }
  const board = (
    <Col w={narrow ? 'fill' : 330} gap={narrow ? 8 : 20} color="surface">
      <Text size={narrow ? 15 : 18}>PAYROLL {name}</Text>
      <Text size={narrow ? 46 : 58} weight={700} leading={1} track={-2} lines={1}>{fmt(sum('net'))}</Text>
      <Text>{staff.length - paid.filter(x => staff.get(x)).length} of {staff.length} still to be paid.</Text>
      <Col gap={0}>{[['Gross pay', sum('gross')], ['Tax to send on', sum('tax')], ['Pension to send on', sum('pension')], [`Your own share`, sum('gross') * own / 100]].map(([t, v]) => <Row key={t} w="fill" minH={narrow ? 26 : 34}><Text grow>{t}</Text><Text>{fmt(v)}</Text></Row>)}
        <Row w="fill" minH={42} border="surface" borders="t"><Text weight={700} grow>Costs you</Text><Text weight={700}>{fmt(sum('gross') * (1 + own / 100))}</Text></Row></Col>
      {!narrow && <Col gap={6}><Text>Your share on top of gross, {own}%</Text><Slider label="Employer share" value={own} max={35} step={0.1} color="#fdfdf8" onChange={setOwn} /></Col>}
      <Button icon="plus" onPress={hire}>Add a person</Button>
    </Col>
  )
  const paper = <Col w={narrow ? 'fill' : undefined} grow={!narrow} gap={0} shadow={{ y: 12, blur: 30, color: '#1f2a3366' }}>{staff.map(p => <Slip key={p.id} p={p} />)}{!staff.length && <Col w="fill" bg="surface" pad={40}><Text>No one is on the payroll.</Text></Col>}<Stack w="fill" bg="surface" h={narrow ? 60 : 140}><Holes /></Stack></Col>
  return narrow ? <Col w="fill" minH={screen.height} pad={[12, 18]} gap={20}>{board}{paper}</Col> : <Row w="fill" minH={screen.height} pad={[48, 60, 0, 60]} gap={80} align="start">{<Col pad={[34, 0, 0, 0]}>{board}</Col>}{paper}</Row>
}
