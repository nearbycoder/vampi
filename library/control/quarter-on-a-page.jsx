export const page = { title: 'Quarter on a page', icon: 'file', about: 'One sheet with the whole quarter; change a figure and it redraws. Sample company', style: {
  dark: false, colors: { bg: '#e9e9e7', surface: '#ffffff', raised: '#f1f1ef', line: '#d0d0cc', text: '#0d0d0d', muted: '#6a6a66', accent: '#e2001a', onAccent: '#ffffff', good: '#0d0d0d', warn: '#e2001a', bad: '#e2001a' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 11, sm: 12, md: 14, lg: 17, xl: 22, title: 30, hero: 88 }, radius: { control: 0, card: 0 } } }
const q = (name, was, is) => ({ name, was, is }), c = (name, sum) => ({ name, sum })
export const samples = { './lines': [q('Chairs', 412, 498), q('Tables', 356, 341), q('Lamps', 188, 262), q('Shelves', 240, 247), q('Repairs', 64, 121)], './costs': [c('Material', 545), c('Wages', 482), c('Rent', 118), c('Freight', 96), c('Other', 61)] }
const WEEKS = [0.91, 0.88, 0.97, 1.02, 0.99, 1.05, 0.94, 1.08, 1.11, 1.02, 1.06, 0.98, 0.99], OLD = [1.06, 1.01, 0.95, 0.99, 1.04, 0.98, 0.92, 1.01, 1.03, 1.0, 0.99, 1.02, 1.0], k = v => Math.round(v).toLocaleString('en-US')

function Figure({ value, onChange, label, color }) {
  const [text, setText] = useState(null)
  const keep = () => { const v = Number(text); if (text !== null && text !== '' && v >= 0 && v < 100000) onChange(v); setText(null) }
  return text === null ? <Row w={64} h={screen.narrow ? 38 : 26} justify="end" border="line" borders="b" onPress={() => setText(String(value))} label={`Change ${label}`} hover={{ bg: 'raised' }}><Text weight={600} color={color}>{k(value)}</Text></Row>
    : <Entry focus w={64} h={screen.narrow ? 38 : 26} type="number" label={label} align="end" value={text} onChange={setText} onEnter={keep} bg="raised" weight={600} />
}

export default function Quarter() {
  const n = screen.narrow, lines = useRecords('./lines'), costs = useRecords('./costs')
  const [name, setName] = useSaved('name', 'Third quarter'), [note, setNote] = useSaved('note', 'Lamps and repairs carried the quarter. Tables fell for the second time; the new top arrives in spring.')
  const was = lines.reduce((a, l) => a + l.was, 0), is = lines.reduce((a, l) => a + l.is, 0), spent = costs.reduce((a, l) => a + l.sum, 0), left = is - spent, growth = was ? (is / was - 1) * 100 : 0, best = [...lines].sort((a, b) => b.is / b.was - a.is / a.was)[0]
  const slope = ({ w, h }) => {
    const top = Math.max(...lines.map(l => Math.max(l.was, l.is)), 1) * 1.05, Y = v => 30 + (h - 44) * (1 - v / top), L = n ? 52 : 62, R = w - (n ? 104 : 124)
    const spread = key => { const s = [...lines].sort((a, b) => b[key] - a[key]), out = {}; let last = -99; for (const l of s) { const y = Math.max(Y(l[key]), last + 17); out[l.id] = y; last = y } return out }, a = spread('was'), b = spread('is')
    return (<><Label x={L} y={13} anchor="end" size={12} color="muted">Second</Label><Label x={R} y={13} size={12} color="muted">Third</Label>
      <Line x1={L} x2={L} y1={24} y2={h} stroke="line" /><Line x1={R} x2={R} y1={24} y2={h} stroke="line" />
      {lines.map(l => { const hot = l.id === best?.id || l.is < l.was, ink = l.id === best?.id ? 'accent' : 'text'; return <Fragment key={l.id}><Line x1={L} y1={Y(l.was)} x2={R} y2={Y(l.is)} stroke={ink} strokeW={hot ? 3 : 1.2} motion="smooth" /><Circle cx={L} cy={Y(l.was)} r={3.5} fill={ink} /><Circle cx={R} cy={Y(l.is)} r={3.5} fill={ink} /><Label x={L - 9} y={a[l.id]} anchor="end" base="middle" size={13} color="muted">{k(l.was)}</Label><Label x={R + 9} y={b[l.id]} base="middle" size={13} weight={600} color={ink}>{`${k(l.is)}  ${l.name}`}</Label></Fragment> })}</>)
  }
  const fall = ({ w, h }) => {
    const steps = [{ name: 'Sales', from: 0, to: is, ink: 'text' }]; let at = is; for (const x of costs) { steps.push({ name: x.name, from: at, to: at - x.sum, ink: '#a5a5a0' }); at -= x.sum } steps.push({ name: left < 0 ? 'Loss' : 'Profit', from: 0, to: left, ink: 'accent' })
    const low = Math.min(0, left, at), top = Math.max(is, 1), each = w / steps.length, Y = v => 20 + (h - 44) * (1 - (v - low) / (top - low))
    return (<>{steps.map((s, i) => <Fragment key={s.name + i}><Rect x={i * each} y={Y(Math.max(s.from, s.to))} w={each - (n ? 4 : 8)} h={Math.max(1, Math.abs(Y(s.from) - Y(s.to)))} fill={s.ink} motion="smooth" />{i < steps.length - 1 && <Line x1={i * each} x2={(i + 2) * each - 8} y1={Y(s.to)} y2={Y(s.to)} stroke="text" strokeW={1} dash={[1, 3]} />}<Label x={i * each} y={Y(Math.max(s.from, s.to)) - 6} size={n ? 12 : 13} weight={600} color={i === steps.length - 1 ? 'accent' : 'text'}>{k(Math.abs(s.to - s.from))}</Label><Label x={i * each} y={h - 6} size={n ? 11 : 12} color="muted">{n ? s.name.slice(0, 7) : s.name}</Label></Fragment>)}<Line x1={0} x2={w} y1={Y(0)} y2={Y(0)} stroke="text" strokeW={1.5} /></>)
  }
  const weeks = ({ w, h }) => { const X = i => i * w / 13, Y = v => (v - 0.4) / 0.8 * (h - 34), base = is / 13; return (<>{WEEKS.map((v, i) => <Fragment key={i}><Rect x={X(i)} y={h - 20 - Y(v)} w={w / 13 - 5} h={Y(v)} fill={v === Math.max(...WEEKS) ? 'accent' : 'text'} /><Line x1={X(i)} x2={X(i) + w / 13 - 5} y1={h - 20 - Y(OLD[i] * was / Math.max(1, is))} y2={h - 20 - Y(OLD[i] * was / Math.max(1, is))} stroke="#a5a5a0" strokeW={3} cap="butt" /></Fragment>)}{[1, 4, 7, 10, 13].map(i => <Label key={i} x={X(i - 1)} y={h - 4} size={12} color="muted">{i}</Label>)}<Label x={X(8)} y={h - 26 - Y(WEEKS[8])} size={13} weight={600} color="accent">{k(base * WEEKS[8])}</Label></>) }
  const Head = ({ children }) => <Text weight={600} size={15}>{children}</Text>
  return (
    <Col w="fill" minH={screen.height} align="center" pad={n ? 0 : [32, 28]}>
      <Col w="fill" maxW={1060} bg="surface" pad={n ? [16, 24] : [44, 38]} gap={n ? 28 : 34}>
        <Row w="fill" wrap={n} gap={n ? 14 : 40} align="start">
          <Col w={n ? '100%' : 440} gap={2}><Entry w="fill" label="Name of the quarter" value={name} onChange={setName} size={15} weight={600} /><Text size={n ? 72 : 116} weight={700} leading={0.95} track={-6} color="accent">{growth >= 0 ? '+' : '−'}{Math.abs(growth).toFixed(0)}%</Text><Text size={n ? 18 : 22} weight={600} leading={1.25}>Sales of {k(is)} thousand, {growth >= 0 ? 'up' : 'down'} from {k(was)}.</Text></Col>
          <Col grow gap={10} border="text" borders="t" borderW={4} pad={[10, 0, 0, 0]} minW={n ? 340 : 0}><Entry w="fill" lines={n ? 4 : 3} label="What the quarter was about" value={note} onChange={setNote} size={n ? 18 : 22} /><Text color="muted">{left >= 0 ? `Of every hundred earned, ${(left / Math.max(1, is) * 100).toFixed(0)} stayed.` : 'More went out than came in.'} Figures in thousands.</Text></Col>
        </Row>
        <Row w="fill" gap={n ? 28 : 40} wrap={n} align="start">
          <Col w={n ? '100%' : 440} gap={8}><Head>Every line, second quarter to third</Head><Draw w="fill" h={300} label="Slope chart of sales by line">{slope}</Draw></Col>
          <Col grow gap={26} minW={n ? 340 : 0}><Col w="fill" gap={8}><Head>From sales to {left < 0 ? 'loss' : 'profit'}</Head><Draw w="fill" h={176} label="From sales to profit">{fall}</Draw></Col><Col w="fill" gap={8}><Head>Week by week, with last quarter in grey</Head><Draw w="fill" h={104} label="Sales by week">{weeks}</Draw></Col></Col>
        </Row>
        <Row w="fill" gap={n ? 24 : 40} wrap={n} align="start" border="text" borders="t" pad={[14, 0, 0, 0]}>
          <Col w={n ? '100%' : 440} gap={2}><Row w="fill"><Text grow size="sm" color="muted">Press a figure to change it</Text><Text w={64} align="end" size="sm" color="muted">Second</Text><Text w={64} align="end" size="sm" color="muted">Third</Text></Row>{lines.map(l => <Row key={l.id} w="fill" gap={0}><Text grow>{l.name}</Text><Figure label={`${l.name}, second quarter`} value={l.was} onChange={v => lines.put(l.id, { was: v })} /><Figure label={`${l.name}, third quarter`} value={l.is} onChange={v => lines.put(l.id, { is: v })} /></Row>)}</Col>
          <Col grow gap={2} minW={n ? 340 : 0}><Row w="fill"><Text grow size="sm" color="muted">Spent</Text></Row>{costs.map(x => <Row key={x.id} w="fill"><Text grow>{x.name}</Text><Figure label={x.name} value={x.sum} onChange={v => costs.put(x.id, { sum: v })} /></Row>)}</Col>
        </Row>
      </Col>
    </Col>
  )
}
