export const page = { title: 'Counter Till', icon: 'receipt', about: 'Ring up by department on big keys and close the day', style: {
  dark: false, colors: { bg: '#b9b2a2', surface: '#e4decf', raised: '#f4efe3', line: '#9a917d', text: '#26231c', muted: '#5d5646', accent: '#c23a28', onAccent: '#fff6ea', glass: '#1b1f1a', glow: '#b9f26d', case: '#d3ccbb', edge: '#8d8470' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 20 }, radius: { control: 6, card: 10 } } }
export const samples = { './sales': [
  { day: today(), at: '08:12', sum: 1840, n: 4, by: 'Cash', depts: { Grocery: 1190, Bakery: 650 } }, { day: today(), at: '08:31', sum: 420, n: 1, by: 'Card', depts: { Bakery: 420 } },
  { day: today(), at: '08:55', sum: 3275, n: 7, by: 'Card', depts: { Grocery: 1480, Drinks: 995, Household: 800 } }, { day: today(), at: '09:20', sum: 960, n: 3, by: 'Cash', depts: { Drinks: 540, Bakery: 420 } }] }
const DEPTS = [['Grocery', '#c23a28'], ['Bakery', '#a8690f'], ['Drinks', '#2c5a83'], ['Household', '#456f43']]
const eur = c => (c / 100).toFixed(2)
const clock = () => { const d = new Date(now()); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }

function Key({ children, bg = 'raised', ink = 'text', h, size = 30, onPress, label, w = 'fill', grow }) {
  return (
    <Stack w={w} grow={grow} h={h} radius={7} bg={bg} align="center" justify="center" onPress={onPress} label={label ?? String(children)} hover={{ opacity: 0.9 }} press={{ opacity: 0.75 }}
      shadow={{ y: 5, blur: 0, color: '#6f6754' }}>
      <Text size={size} weight={600} color={ink} lines={1} leading={1.3}>{children}</Text>
    </Stack>
  )
}
function Torn() {
  return <Draw w="fill" h={10}>{({ w }) => { const n = Math.round(w / 10), s = w / n; return <Path fill="#fffdf6" d={`M0 0H${w}V3` + Array.from({ length: n }, (_, i) => `L${(w - s * (i + 0.5)).toFixed(1)} 10L${(w - s * (i + 1)).toFixed(1)} 3`).join('') + 'Z'} /> }}</Draw>
}
const Line2 = ({ a, b, bold, size = 15 }) => <Row w="fill" gap={8}><Text font="type" size={size} weight={bold ? 700 : 400} color="#26231c" grow lines={1}>{a}</Text><Text font="type" size={size} weight={bold ? 700 : 400} color="#26231c">{b}</Text></Row>

export default function CounterTill() {
  const sales = useRecords('./sales'), day = sales.where({ day: today() })
  const [lines, setLines] = useSaved('ticket', [])
  const [typed, setTyped] = useState('')
  const [times, setTimes] = useState(1)
  const [done, setDone] = useState(null)
  const [read, setRead] = useState(false)
  const narrow = screen.narrow, sum = lines.reduce((a, l) => a + l.n * l.each, 0), took = day.reduce((a, s) => a + s.sum, 0), kh = narrow ? 54 : 74
  const digit = d => { setDone(null); setTyped(t => (t + d).replace(/^0+/, '').slice(0, 6)) }
  const ring = dept => { const each = parseInt(typed) || 0; if (!each) return; setLines([...lines, { dept, each, n: times }]); setTyped(''); setTimes(1); setDone(null) }
  const multiply = () => { const n = parseInt(typed) || 0; if (n > 0 && n < 100) { setTimes(n); setTyped('') } }
  const pay = by => {
    const given = by === 'Cash' && typed ? parseInt(typed) : sum
    if (!sum || given < sum) return
    const depts = {}; for (const l of lines) depts[l.dept] = (depts[l.dept] ?? 0) + l.n * l.each
    sales.add({ day: today(), at: clock(), sum, n: lines.reduce((a, l) => a + l.n, 0), by, depts })
    setDone({ lines, sum, given, by }); setLines([]); setTyped(''); setTimes(1)
  }
  const clear = () => { setTyped(''); setTimes(1); setDone(null) }
  useKey('*', k => { if (/^\d$/.test(k)) digit(k); else if (k === 'enter') pay('Cash'); else if (k === 'escape') clear() })
  const say = done ? (done.by === 'Card' ? 'Card taken' : 'Change') : typed ? (times > 1 ? `${times} times` : 'Entry') : times > 1 ? `${times} times, now the price` : lines.length ? 'To pay' : 'Ready'
  const show = done ? done.given - done.sum : typed ? parseInt(typed) : sum
  const paper = done?.lines ?? lines, total = done?.sum ?? sum
  const glass = (
    <Col w="fill" gap={0} pad={narrow ? [16, 8] : [24, 14]} bg="glass" radius={8} border="edge" borderW={3}>
      <Row w="fill"><Text font="terminal" size={narrow ? 22 : 26} color="glow" grow lines={1}>{say}</Text><Text font="terminal" size={narrow ? 20 : 24} color="glow/60">{clock()}</Text></Row>
      <Row w="fill" justify="end"><Text font="terminal" size={narrow ? 72 : 118} leading={0.9} color="glow" lines={1}>{eur(show)}</Text></Row>
    </Col>
  )
  const receipt = (
    <Col w={narrow ? 'fill' : 300} gap={0}>
      <Col w="fill" gap={7} pad={[20, narrow ? 12 : 22]} bg="#fffdf6" minH={narrow ? 96 : 330}>
        {!narrow && <Col w="fill" align="center" gap={2} pad={[0, 0, 14, 0]}><Text font="type" size={18} weight={700} color="#26231c">CORNER STORE</Text><Text font="type" size={13} color="#5d5646">Thank you for coming in</Text></Col>}
        {(narrow ? paper.slice(-2) : paper.slice(-9)).map((l, i) => <Line2 key={i} a={(l.n > 1 ? l.n + ' x ' + eur(l.each) + ' ' : '') + l.dept} b={eur(l.n * l.each)} />)}
        {!paper.length && <Text font="type" size={14} color="#5d5646">Type a price, then press its department.</Text>}
        {paper.length > 0 && <Col w="fill" gap={5} pad={[8, 0, 0, 0]} border="#26231c" borders="t"><Line2 a="TOTAL" b={eur(total)} bold size={19} />{done && !narrow && <><Line2 a={done.by} b={eur(done.given)} /><Line2 a="Change" b={eur(done.given - done.sum)} /></>}</Col>}
      </Col>
      <Torn />
    </Col>
  )
  const keys = (
    <Row w="fill" gap={narrow ? 8 : 18} align="start">
      <Col grow={narrow ? 1.5 : 1.3} gap={narrow ? 11 : 14}>
        {[['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], ['0', '00', '×']].map(r => <Row key={r[0]} w="fill" gap={narrow ? 7 : 12}>{r.map(k => <Key key={k} grow h={kh} size={narrow ? 28 : 36} bg={k === '×' ? 'surface' : 'raised'} label={k === '×' ? 'Times' : k} onPress={() => k === '×' ? multiply() : digit(k)}>{k}</Key>)}</Row>)}
      </Col>
      <Col grow={1} gap={narrow ? 11 : 14}>{DEPTS.map(([d, c]) => <Key key={d} h={kh} bg={c} ink="#fffaf0" size={narrow ? 19 : 24} onPress={() => ring(d)}>{d}</Key>)}</Col>
      {!narrow && <Col w={130} gap={14}><Key h={kh} size={21} onPress={clear}>Clear</Key><Key h={kh} size={21} onPress={() => { setDone(null); setLines(lines.slice(0, -1)) }}>Void last</Key><Key h={kh} size={24} onPress={() => pay('Card')}>Card</Key><Key h={kh} size={24} bg="text" ink="#fffaf0" onPress={() => pay('Cash')}>Cash</Key></Col>}
    </Row>
  )
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={narrow ? 12 : 36} gap={16}>
      <Row w="fill" maxW={1080} gap={32} align="start">
        {!narrow && <Col w={300} gap={20}>{receipt}
          <Col w="fill" gap={8} onPress={() => setRead(true)} label="Read the day"><Text size={17} weight={600}>Today, {day.length} sales</Text><Text size={52} weight={700} leading={0.95}>{eur(took)}</Text>
            <Draw w="fill" h={12}>{({ w }) => { let x = 0; return DEPTS.map(([d, c]) => { const v = day.reduce((a, s) => a + (s.depts?.[d] ?? 0), 0) / (took || 1) * w, at = x; x += v; return <Rect key={d} x={at} y={0} w={Math.max(0, v - 2)} h={12} fill={c} /> }) }}</Draw></Col></Col>}
        <Col grow gap={narrow ? 14 : 24} pad={narrow ? 12 : 26} bg="case" radius={16} shadow={{ y: 10, blur: 0, color: '#8d8470' }}>
          {glass}
          {narrow && receipt}
          {keys}
          {narrow && <Row w="fill" gap={7}><Key grow h={52} size={18} onPress={clear}>Clear</Key><Key grow h={52} size={18} onPress={() => { setDone(null); setLines(lines.slice(0, -1)) }}>Void</Key><Key grow h={52} size={18} onPress={() => pay('Card')}>Card</Key><Key grow={1.3} h={52} size={20} bg="text" ink="#fffaf0" onPress={() => pay('Cash')}>Cash</Key></Row>}
        </Col>
      </Row>
      {narrow && <Row w="fill" pad={[8, 10]} onPress={() => setRead(true)} label="Read the day"><Text weight={600} grow>Today, {day.length} sales</Text><Text size={24} weight={700}>{eur(took)}</Text></Row>}
      {read && (
        <Sheet title="Day so far" onClose={() => setRead(false)}>
          {DEPTS.map(([d, c]) => <Row key={d} w="fill" gap={10}><Col w={12} h={12} bg={c} /><Text grow>{d}</Text><Text weight={600}>{eur(day.reduce((a, s) => a + (s.depts?.[d] ?? 0), 0))}</Text></Row>)}
          <Row w="fill"><Text grow color="muted">In the drawer, cash</Text><Text weight={600}>{eur(day.filter(s => s.by === 'Cash').reduce((a, s) => a + s.sum, 0))}</Text></Row>
          <Divider />
          {day.toReversed().map(s => <Row key={s.id} w="fill" gap={10}><Text w={48} color="muted">{s.at}</Text><Text grow>{s.n} items, {s.by.toLowerCase()}</Text><Text weight={600}>{eur(s.sum)}</Text><Button size="sm" kind="quiet" icon="undo" label={`Refund ${s.at}`} onPress={() => sales.remove(s.id)} /></Row>)}
          {!day.length && <Text color="muted">No sales yet today.</Text>}
        </Sheet>
      )}
    </Col>
  )
}
