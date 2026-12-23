export const page = { title: 'Quiet figures', icon: 'feather', about: 'The few figures of a small press, said as sentences with their usual range. Sample figures', style: {
  dark: false, colors: { bg: '#f7f5f0', surface: '#f7f5f0', raised: '#ece8df', line: '#ddd7ca', text: '#33312c', muted: '#78736a', accent: '#8a4b2a', onAccent: '#ffffff', good: '#33312c', warn: '#8a4b2a', bad: '#8a4b2a' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 17, lg: 20, xl: 26, title: 32, hero: 40 }, radius: { control: 3, card: 3 } } }
const f = (before, value, unit, after, low, high, up, past) => ({ before, value, unit, after, low, high, up, past })
export const samples = { './figures': [
  f('We sold', 1284, '', 'books this month', 1050, 1400, true, [1110, 1190, 1240, 1080, 1320, 1370, 1210, 1160, 1290, 1330, 1255]),
  f('and', 61, '', 'came back', 30, 55, false, [38, 41, 35, 52, 47, 44, 39, 50, 46, 53, 57]),
  f('A parcel left after', 1.4, 'days', '', 1, 2, false, [1.9, 1.8, 1.8, 1.6, 1.7, 1.5, 1.6, 1.5, 1.3, 1.4, 1.4]),
  f('Shops owe us', 8.6, 'thousand', '', 4, 9, false, [5.2, 4.8, 6.1, 6.4, 5.9, 6.6, 7.2, 6.9, 7.8, 8.1, 8.3]),
  f('and we can pay for', 7, 'months', 'as things are', 6, 12, true, [9, 9, 10, 9, 8, 8, 9, 8, 8, 7, 7]),
  f('The next novel stands at', 212, 'pages', 'set', 180, 300, true, [0, 0, 0, 0, 24, 51, 80, 118, 140, 171, 196])] }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const say = v => v >= 1000 ? Math.round(v).toLocaleString('en-US') : String(Math.round(v * 10) / 10)

export default function QuietFigures() {
  const n = screen.narrow, all = useRecords('./figures'), month = Number(today().slice(5, 7)) - 1
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState('')
  const outside = q => q.value < q.low || q.value > q.high, worse = q => q.up ? q.value < q.low : q.value > q.high, odd = all.filter(worse)
  const show = q => { if (open === q.id) setOpen(null); else { setOpen(q.id); setDraft(String(q.value)) } }
  const keep = q => { const v = Number(draft); if (draft !== '' && Number.isFinite(v)) all.put(q.id, { value: v }); else setDraft(String(q.value)) }
  const close = q => { all.put(q.id, { past: [...q.past, q.value].slice(-11) }); app.notify('This month is kept as a past month') }
  // The bar is the usual range, the small ticks are the past months, the dot is now.
  const range = q => ({ w, h }) => {
    const vals = [...q.past, q.value, q.low, q.high], a = Math.min(...vals), b = Math.max(...vals), pad = (b - a) * 0.06 || 1, X = v => 6 + (v - a + pad) / (b - a + pad * 2) * (w - 12), c = h / 2
    return (<><Line x1={0} x2={w} y1={c} y2={c} stroke="line" strokeW={1} /><Rect x={X(q.low)} y={c - 4} w={X(q.high) - X(q.low)} h={8} r={4} fill="line" motion="smooth" />{q.past.map((v, i) => <Line key={i} x1={X(v)} x2={X(v)} y1={c - 4} y2={c + 4} stroke="muted" strokeW={1} opacity={0.25 + i * 0.06} cap="butt" />)}<Circle cx={X(q.value)} cy={c} r={5} fill={worse(q) ? 'accent' : 'text'} motion="smooth" /></>)
  }
  const history = q => ({ w, h }) => {
    const v = [...q.past, q.value], a = Math.min(...v, q.low), b = Math.max(...v, q.high), X = i => 5 + i * (w - 10) / 11, Y = x => 10 + (1 - (x - a) / (b - a || 1)) * (h - 40), off = 12 - v.length
    return (<><Rect x={0} y={Y(q.high)} w={w} h={Math.max(1, Y(q.low) - Y(q.high))} fill="raised" /><Label x={4} y={Y(q.high) + 15} size={12} color="muted">{`usual, to ${say(q.high)}`}</Label><Poly points={v.map((x, i) => [X(i + off), Y(x)])} stroke="muted" strokeW={1.3} />{v.map((x, i) => <Circle key={i} cx={X(i + off)} cy={Y(x)} r={i === v.length - 1 ? 4.5 : 2.5} fill={i === v.length - 1 ? 'accent' : 'text'} />)}{v.map((x, i) => (i + off) % (n ? 3 : 2) === 1 && <Label key={`m${i}`} x={X(i + off)} y={h - 4} anchor={i === v.length - 1 ? 'end' : 'center'} size={12} color="muted">{MONTHS[(month + 1 + i + off) % 12].slice(0, 3)}</Label>)}</>)
  }
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={n ? [20, 30] : [40, 60]}>
      <Col w="fill" maxW={880} gap={n ? 26 : 38}>
        <Text italic size={n ? 19 : 22} color="muted" leading={1.4}>{MONTHS[month]}. {odd.length === 0 ? 'All as usual.' : odd.length === 1 ? 'One figure asks for a look.' : `${odd.length} figures ask for a look.`}</Text>
        <Col w="fill" gap={n ? 22 : 14}>{all.map(q => (
          <Col key={q.id} w="fill" gap={14}>
            <Row w="fill" wrap={n} gap={n ? 8 : 30} onPress={() => show(q)} label={`${q.before} ${say(q.value)} ${q.unit} ${q.after}`}>
              <Text grow minW={n ? 340 : 0} size={n ? 23 : 30} leading={1.35}>{q.before} <Text color={worse(q) ? 'accent' : 'text'} weight={600}>{say(q.value)}{q.unit && ` ${q.unit}`}</Text>{q.after && ` ${q.after}`}.</Text>
              <Draw w={n ? '100%' : 210} h={n ? 16 : 30} label={`Usually ${say(q.low)} to ${say(q.high)}`}>{range(q)}</Draw>
            </Row>
            {open === q.id && <Col w="fill" gap={14} pad={[4, 0, 14, 0]} enter="fade">
              <Draw w="fill" h={130} label="Twelve months">{history(q)}</Draw>
              <Row w="fill" gap={12} wrap><Text color="muted">Now</Text><Input w={110} type="number" label="The figure now" value={draft} onChange={setDraft} onEnter={() => keep(q)} /><Button h={n ? 44 : 36} onPress={() => keep(q)}>Write it down</Button><Button h={n ? 44 : 36} kind="quiet" onPress={() => close(q)}>Close the month</Button><Text italic size="sm" color="muted">{outside(q) ? `Usual is ${say(q.low)} to ${say(q.high)}.` : 'Inside its usual range.'}</Text></Row></Col>}
          </Col>))}</Col>
        <Text size="sm" color="muted" leading={1.5}>The bar beside a sentence is the usual range, the ticks are the last months and the dot is now. Press a sentence to open it.</Text>
      </Col>
    </Col>
  )
}
