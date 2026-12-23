export const page = { title: 'Currency Rule', icon: 'ruler', about: 'A slide rule that reads every currency at once', style: {
  dark: true, colors: { bg: '#3a1418', surface: '#4a1c21', raised: '#59252b', line: '#74363d', text: '#f8efdc', muted: '#d0a99f', accent: '#f8efdc', onAccent: '#3a1418', ivory: '#f6eeda', groove: '#d9cba8', ink: '#1f1a14', hair: '#e0201b', brass: '#c9a24a' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { md: 16, sm: 14, lg: 18 }, radius: { control: 3, card: 6 } } }
export const samples = { './rates': [
  { id: 'EUR', name: 'Euro', rate: 1 }, { id: 'USD', name: 'US dollar', rate: 1.17 }, { id: 'GBP', name: 'Pound', rate: 0.87 }, { id: 'CHF', name: 'Swiss franc', rate: 0.93 }, { id: 'JPY', name: 'Yen', rate: 182 }, { id: 'SEK', name: 'Krona', rate: 10.9 },
] }
const show = n => n >= 1000 ? Math.round(n).toLocaleString('en-US') : n >= 100 ? n.toFixed(1) : n.toFixed(2)
const short = n => n >= 1e6 ? n / 1e6 + 'M' : n >= 1000 ? n / 1000 + 'k' : String(+n.toFixed(2))

// One scale of the rule: logarithmic, and shifted by its rate, so that equal worth stands on one line.
function Scale({ r, w, y, h, from, span, last }) {
  const X = v => (Math.log10(v / r.rate) - from) / span * w, marks = [], low = Math.floor(from + Math.log10(r.rate))
  for (let d = low; d <= low + span + 1; d++) for (let i = 10; i < 100; i += screen.narrow ? 5 : 2) {
    const x = X(i / 10 * 10 ** d), whole = i % 10 === 0
    if (x > 2 && x < w - 2) marks.push(<Line key={d + ':' + i} x1={x} x2={x} y1={y + h} y2={y + h - (i === 10 ? 20 : whole ? 14 : 8)} stroke="ink" strokeW={i === 10 ? 1.6 : 1} cap="butt" />)
    if ([10, 20, 50].includes(i) && x > 12 && x < w - 14) marks.push(<Label key={'l' + d + ':' + i} x={x} y={y + h - 24} anchor="center" size={i === 10 ? 17 : 14} weight={i === 10 ? 600 : 400} color="ink">{short(i / 10 * 10 ** d)}</Label>)
  }
  return <>{marks}<Label x={3} y={y + 16} size={12} weight={600} color="hair">{r.id}</Label>{!last && <Line x1={0} x2={w} y1={y + h} y2={y + h} stroke="groove" strokeW={2} />}</>
}

export default function CurrencyRule() {
  const rates = useRecords('./rates')
  const [euro, setEuro] = useSaved('amount', 48)
  const [base, setBase] = useSaved('base', 'EUR')
  const [size, setSize] = useSaved('size', 0)
  const [edit, setEdit] = useState(false)
  const [code, setCode] = useState('')
  const narrow = screen.narrow, span = narrow ? 2 : 3, from = size, high = narrow ? 66 : 62, b = rates.get(base) ?? rates[0]
  const at = Math.max(0, Math.min(1, (Math.log10(Math.max(euro, 1e-6)) - from) / span))
  const slide = e => setEuro(+(10 ** (from + Math.max(0, Math.min(1, e.x / e.w)) * span)).toPrecision(3))
  const type = v => { const n = parseFloat(v); if (n > 0 && b) { const eu = n / b.rate; setEuro(eu); setSize(Math.max(-1, Math.min(5, Math.floor(Math.log10(eu)) - (narrow ? 0 : 1)))) } }
  const add = () => { const c = code.trim().toUpperCase().slice(0, 4); if (c && !rates.get(c)) rates.put(c, { name: c, rate: 1 }); setCode('') }
  const rule = (
    <Draw w="fill" h={rates.length * high + 36} label="Slide rule" onPress={slide} onDrag={slide} cursor="pointer" clip={false}>
      {({ w, h }) => (
        <>
          <Rect x={-10} y={10} w={w + 20} h={h - 26} r={4} fill="#00000055" />
          <Rect x={-10} y={4} w={w + 20} h={h - 26} r={4} fill="ivory" />
          {rates.map((r, i) => <Scale key={r.id} r={r} w={w} y={6 + i * high} h={high} from={from} span={span} last={i === rates.length - 1} />)}
          <Rect x={at * w - 17} y={-6} w={34} h={h - 6} r={3} fill="#ffffff" opacity={0.28} />
          <Rect x={at * w - 21} y={-10} w={42} h={13} r={3} fill="brass" /><Rect x={at * w - 21} y={h - 23} w={42} h={13} r={3} fill="brass" />
          <Line x1={at * w} x2={at * w} y1={3} y2={h - 23} stroke="hair" strokeW={1.6} />
        </>
      )}
    </Draw>
  )
  return (
    <Col w="fill" minH={screen.height} justify={narrow ? 'start' : 'center'} pad={narrow ? [26, 24] : [70, 40]} gap={narrow ? 22 : 30}>
      <Row w="fill" align="end" gap={16}>
        <Col grow gap={0}>
          <Text color="muted" size="lg">{b?.name ?? 'Amount'}</Text>
          <Entry w="fill" type="number" label="Amount" size={narrow ? 60 : 96} weight={500} value={b ? (euro * b.rate >= 1000 ? String(Math.round(euro * b.rate)) : String(+(euro * b.rate).toFixed(2))) : ''} onChange={type} />
        </Col>
        <Button icon="edit" size="lg" onPress={() => setEdit(true)}>Rates</Button>
      </Row>
      {rule}
      <Grid cols={narrow ? 2 : Math.max(1, rates.length)} gap={narrow ? [20, 14] : 24}>
        {rates.map(r => (
          <Col key={r.id} gap={0} pad={[0, 8, 0, 0]} border={r.id === b?.id ? 'text' : 'line'} borders="t" borderW={2} onPress={() => setBase(r.id)} label={`Type in ${r.name}`}>
            <Text color="muted">{r.id}</Text><Text size={narrow ? 26 : 32} weight={500} lines={1}>{show(euro * r.rate)}</Text>
          </Col>
        ))}
      </Grid>
      {!narrow && <Row gap={12} w="fill"><Text color="muted" grow>Drag the red hairline. Everything under it is worth the same.</Text><Choice value={size} onChange={setSize} options={[[0, '1 to 1k'], [2, '100 to 100k'], [4, '10k to 10M']].map(([value, label]) => ({ value, label }))} /></Row>}
      {edit && (
        <Sheet title="Rates" onClose={() => setEdit(false)}>
          <Text color="muted">How much of each you get for one euro. Copy them from your bank.</Text>
          {rates.map(r => <Row key={r.id} w="fill" gap={10}><Text w={46} weight={600}>{r.id}</Text><Input grow type="number" label={`Rate of ${r.id}`} value={String(r.rate)} onChange={v => { const n = parseFloat(v); if (n > 0) rates.put(r.id, { rate: n }) }} /><Button kind="quiet" icon="trash" label={`Remove ${r.id}`} off={r.id === 'EUR'} onPress={() => rates.remove(r.id)} /></Row>)}
          <Row w="fill" gap={8}><Input grow placeholder="Code, such as NOK" value={code} onChange={setCode} onEnter={add} /><Button kind="primary" icon="plus" label="Add currency" onPress={add} /></Row>
        </Sheet>
      )}
    </Col>
  )
}
