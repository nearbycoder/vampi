export const page = { title: 'Mileage Signs', icon: 'car', about: 'Work trips on a road sign, and what you may claim', style: {
  dark: true, colors: { bg: '#00573f', surface: '#f4faf7', raised: '#007d5b', line: '#2f9377', text: '#ffffff', muted: '#b5ddcf', accent: '#ffd400', onAccent: '#00392a', sign: '#00573f', ink: '#00392a' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 8, card: 14 } } }
export const samples = { './trips': [
  { to: 'Leeds', miles: 84, day: '2026-12-21', why: 'Fitting at Corn Exchange' }, { to: 'York', miles: 52, day: '2026-12-17', why: 'Measure two windows' }, { to: 'Harrogate', miles: 36, day: '2026-12-15', why: 'Client meeting' }, { to: 'Hull', miles: 128, day: '2026-12-10', why: 'Collect timber' }, { to: 'Skipton', miles: 61, day: '2026-12-03', why: 'Repair, Mrs Lowther' }, { to: 'Leeds', miles: 84, day: '2026-11-26', why: 'First visit' }, { to: 'Whitby', miles: 97, day: '2026-11-12', why: 'Survey' },
] }
const gbp = n => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function MileageSigns() {
  const trips = useRecords('./trips', { sort: '-day' })
  const [before, setBefore] = useSaved('before', 9340)
  const [rate, setRate] = useSaved('rate', 45)
  const [less, setLess] = useSaved('less', 25)
  const [edge, setEdge] = useSaved('edge', 10000)
  const [form, setForm] = useState({ to: '', miles: '', why: '', twice: false })
  const [at, setAt] = useState(null)
  const [set, setSet] = useState(false)
  const narrow = screen.narrow, sum = trips.reduce((a, t) => a + t.miles, 0), all = before + sum
  // The first miles of the tax year pay more than those after the edge.
  let run = before
  const worth = Object.fromEntries([...trips].reverse().map(t => { const high = Math.max(0, Math.min(t.miles, edge - run)); run += t.miles; return [t.id, (high * rate + (t.miles - high) * less) / 100] }))
  const month = today().slice(0, 7), mine = trips.filter(t => t.day.startsWith(month)), claim = mine.reduce((a, t) => a + worth[t.id], 0), known = [...new Map(trips.map(t => [t.to, t.miles]))].slice(0, narrow ? 4 : 6), sel = trips.get(at)
  const go = () => { const n = parseFloat(form.miles); if (form.to.trim() && n > 0) { trips.add({ to: form.to.trim(), miles: n * (form.twice ? 2 : 1), day: today(), why: form.why.trim() }); setForm({ to: '', miles: '', why: '', twice: form.twice }) } }
  const copy = () => { app.copy([`Mileage, ${M[+month.slice(5) - 1]} ${month.slice(0, 4)}`, ...mine.map(t => `${t.day}  ${t.to}  ${t.miles} miles  ${t.why}  ${gbp(worth[t.id])}`), `Total ${gbp(claim)}`].join('\n')); app.notify('The claim is copied') }
  const sign = (
    <Stack w={narrow ? 'fill' : 520}>
      <Col w="fill" bg="text" radius={narrow ? 18 : 24} pad={narrow ? 5 : 7} shadow={{ y: 18, blur: 34, color: '#00000055' }}>
        <Col w="fill" bg="sign" radius={narrow ? 14 : 18} pad={narrow ? [18, 16] : [32, 26]} gap={narrow ? 4 : 8}>
          <Row w="fill" pad={[0, 0, 8, 0]}><Text size={narrow ? 15 : 18} weight={600} grow>{M[+month.slice(5) - 1]}</Text><Stack h={narrow ? 28 : 34} pad={[10, 0]} radius={5} bg="accent" align="center" justify="center"><Text size={narrow ? 15 : 18} weight={700} color="onAccent">{mine.reduce((a, t) => a + t.miles, 0)} mi</Text></Stack></Row>
          {mine.slice(0, 6).map(t => <Row key={t.id} w="fill" gap={12} align="baseline" onPress={() => setAt(at === t.id ? null : t.id)} label={`${t.to}, ${t.miles} miles`}><Text size={narrow ? 29 : 43} weight={600} leading={1.16} track={-0.8} color={at === t.id ? 'accent' : 'text'} grow lines={1}>{t.to}</Text><Text size={narrow ? 29 : 43} weight={600} leading={1.16} color={at === t.id ? 'accent' : 'text'}>{t.miles}</Text></Row>)}
          {!mine.length && <Text size={narrow ? 24 : 34} weight={600}>No trips this month</Text>}
        </Col>
      </Col>
    </Stack>
  )
  const posts = <Row w={narrow ? 'fill' : 520} h={narrow ? 30 : 90} justify="center" gap={narrow ? 150 : 240}>{[0, 1].map(i => <Col key={i} w={narrow ? 8 : 12} h="fill" bg="#8fa7a0" />)}</Row>
  const side = (
    <Col w={narrow ? 'fill' : undefined} grow={!narrow} gap={narrow ? 16 : 24}>
      <Row w="fill" align="end" gap={14}><Col grow gap={0}><Text color="muted">To claim this month</Text><Text size={narrow ? 46 : 76} weight={700} leading={1} track={-2} lines={1}>{gbp(claim)}</Text></Col><Button kind="primary" size="lg" icon="copy" label="Copy the claim" off={!mine.length} onPress={copy}>{narrow ? null : 'Copy'}</Button></Row>
      {sel ? <Row w="fill" gap={10} pad={[14, 10]} bg="raised" radius={10}><Col grow gap={0}><Entry w="fill" label="Reason" weight={600} placeholder="Reason for the trip" value={sel.why} onChange={v => trips.put(at, { why: v })} /><Text size="sm" color="muted">{sel.day}, {gbp(worth[at])}</Text></Col><Button kind="quiet" icon="trash" label="Delete trip" onPress={() => { trips.remove(at); setAt(null) }} /></Row> : null}
      <Col gap={10} w="fill">
        <Row w="fill" gap={8}><Input color="ink" grow placeholder="Where to?" value={form.to} onChange={v => setForm({ ...form, to: v })} /><Input color="ink" w={narrow ? 90 : 110} type="number" placeholder="Miles" value={form.miles} onChange={v => setForm({ ...form, miles: v })} onEnter={go} /></Row>
        <Row w="fill" gap={8}><Input color="ink" grow placeholder="Why" value={form.why} onChange={v => setForm({ ...form, why: v })} onEnter={go} /><Button kind="primary" onPress={go}>Add trip</Button></Row>
        <Row gap={6} wrap><Switch checked={form.twice} onChange={v => setForm({ ...form, twice: v })}>There and back</Switch><Space w={6} />{known.map(([to, miles]) => <Button key={to} size="sm" kind="outline" onPress={() => setForm({ ...form, to, miles: String(form.twice ? miles / 2 : miles) })}>{to}</Button>)}</Row>
      </Col>
      <Col gap={6} w="fill">
        <Row w="fill"><Text grow>{all.toLocaleString('en-GB')} miles this tax year</Text><Text color="muted" onPress={() => setSet(!set)} underline>Rates</Text></Row>
        <Draw w="fill" h={44} label="Miles against the edge">{({ w }) => { const f = v => Math.min(w, v / (edge * 1.25) * w); return <><Rect x={0} y={8} w={w} h={20} r={3} fill="#22302b" />{Array.from({ length: Math.floor(w / 34) }, (_, i) => <Rect key={i} x={i * 34 + 8} y={17} w={18} h={2.5} fill="text" opacity={0.85} />)}<Rect x={0} y={8} w={f(all)} h={20} r={3} fill="accent" /><Line x1={f(edge)} x2={f(edge)} y1={2} y2={34} stroke="text" strokeW={3} /><Label x={f(edge) - 6} y={42} anchor="end" size={12} color="muted">{all < edge ? `${rate}p until here, ${less}p after` : `past the edge: ${less}p a mile`}</Label></> }}</Draw>
        {set && <Row w="fill" gap={8} align="end"><Field color="ink" label="First, pence" type="number" value={String(rate)} onChange={v => setRate(parseFloat(v) || 0)} /><Field color="ink" label="Then" type="number" value={String(less)} onChange={v => setLess(parseFloat(v) || 0)} /><Field color="ink" label="After miles" type="number" value={String(edge)} onChange={v => setEdge(Math.max(1, parseFloat(v) || 1))} /><Field color="ink" label="Earlier" type="number" value={String(before)} onChange={v => setBefore(Math.max(0, parseFloat(v) || 0))} /></Row>}
      </Col>
    </Col>
  )
  return narrow ? <Col w="fill" minH={screen.height} pad={[16, 18]} gap={0}>{sign}{posts}{side}</Col>
    : <Row w="fill" minH={screen.height} pad={[60, 40]} gap={80} align="center" justify="center"><Col w={520} gap={0}>{sign}{posts}</Col>{side}</Row>
}
