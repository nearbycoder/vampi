export const page = { title: 'Sales wall', icon: 'coins', about: 'Every sale is a brick, every hour a row. Sample till', style: {
  dark: false, colors: { bg: '#ff6b4a', surface: '#ff8264', raised: '#e8553a', line: '#1a1210', text: '#1a1210', muted: '#5a1f12', accent: '#1a1210', onAccent: '#ffe9d6', good: '#0d5c3a', warn: '#1a1210', bad: '#1a1210' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 110 }, radius: { control: 0, card: 0 }, line: 2 } }
const GOODS = { Books: '#ffe9d6', Prints: '#ffcf33', Paper: '#ffb3c7', Pens: '#1a1210', Classes: '#2f5dff' }, KINDS = Object.keys(GOODS), rnd = n => { const x = Math.sin(n * 37.9 + 11) * 43758.5453; return x - Math.floor(x) }
const WEEK = [180, 260, 340, 520, 470, 390, 410, 560, 610, 380] // the same hours a week ago, ten o'clock to seven
const kindOf = v => v < 0.38 ? 'Books' : v < 0.58 ? 'Prints' : v < 0.78 ? 'Paper' : v < 0.94 ? 'Pens' : 'Classes', price = (kind, v) => Math.round({ Books: 12 + v * 30, Prints: 20 + v * 65, Paper: 4 + v * 18, Pens: 6 + v * 40, Classes: 70 + v * 50 }[kind])
const seed = Array.from({ length: 9 }, (_, h) => { const out = []; let sum = 0, k = 0; const goal = [210, 240, 420, 610, 380, 450, 520, 480, 230][h]; while (sum < goal) { const kind = kindOf(rnd(h * 50 + k)), of = price(kind, rnd(h * 70 + k + 0.5)); out.push({ h, kind, sum: of }); sum += of; k++ } return out }).flat()
export const samples = { './sales': seed }

export default function SalesWall() {
  const n = screen.narrow, sales = useRecords('./sales')
  const [live, setLive] = useState(true)
  const [only, setOnly] = useState(null)
  const [kind, setKind] = useState('Books')
  const [much, setMuch] = useState('')
  const [k, setK] = useState(1)
  const at = Math.max(8, ...sales.map(s => s.h)), row = h => sales.filter(s => s.h === h), sumOf = l => l.reduce((a, s) => a + s.sum, 0), total = sumOf(sales), week = WEEK.slice(0, at + 1).reduce((a, b) => a + b, 0), last = sales.at(-1)
  useInterval(() => { const what = kindOf(rnd(k * 3.1)), h = sumOf(row(at)) > 560 && at < 9 ? at + 1 : at; if (h === 9 && sumOf(row(9)) > 560) { setLive(false); return } sales.add({ h, kind: what, sum: price(what, rnd(k * 7.7)) }); setK(k + 1) }, live ? 3000 : null)
  const add = () => { const v = Number(much); if (!(v > 0 && v < 1000)) { app.notify('Write an amount between 1 and 999'); return } sales.add({ h: at, kind, sum: Math.round(v) }); setMuch('') }
  const high = n ? 46 : 50, top = Math.max(650, ...Array.from({ length: 10 }, (_, h) => sumOf(row(h))))
  const wall = ({ w }) => { const L = n ? 30 : 46, X = v => v / top * (w - L - 6); return Array.from({ length: 10 }, (_, h) => { let x = L; const y = h * high; return (
    <Fragment key={h}><Label x={0} y={y + high / 2} base="middle" size={n ? 14 : 18} weight={600} color={h > at ? 'muted' : 'text'}>{h + 10}</Label>
      {row(h).map(s => { const a = x, W = X(s.sum), on = !only || only === s.kind, newest = s.id === last?.id; x += W; return <Fragment key={s.id}><Rect x={a} y={y + 3} w={Math.max(1, W - 2)} h={high - 6} fill={GOODS[s.kind]} opacity={on ? 1 : 0.18} motion="smooth" />{W > (n ? 26 : 30) && on && <Label x={a + 6} y={y + 21} size={13} weight={600} color={s.kind === 'Pens' || s.kind === 'Classes' ? '#ffffff' : '#1a1210'}>{s.sum}</Label>}{newest && <Rect x={a - 1} y={y + 1} w={Math.max(4, W)} h={high - 2} stroke="text" strokeW={3} />}</Fragment> })}
      <Line x1={L + X(WEEK[h])} x2={L + X(WEEK[h])} y1={y} y2={y + high} stroke="text" strokeW={3} cap="butt" /></Fragment>) }) }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch" gap={n ? 18 : 44} pad={n ? 14 : [40, 34]}>
      <Col w={n ? '100%' : 330} justify="between" gap={n ? 16 : 24}>
        <Col gap={0}><Text font="black" size={n ? 76 : 104} leading={0.92} track={-5}>{total.toLocaleString('en-US')}</Text><Text size="xl" weight={600}>{total >= week ? `${total - week} more` : `${week - total} less`} than a week ago</Text></Col>
        <Col w="fill" gap={0}>{KINDS.map(q => { const l = sales.filter(s => s.kind === q); return <Row key={q} w="fill" h={n ? 44 : 42} gap={12} border="text" borders="t" borderW={2} opacity={only && only !== q ? 0.5 : 1} onPress={() => setOnly(only === q ? null : q)} label={`Show only ${q}`}><Col w={18} h={18} bg={GOODS[q]} /><Text grow size="lg" weight={600}>{q}</Text><Text color="muted">{l.length}</Text><Text size="lg" weight={600} w={64} align="end">{sumOf(l).toLocaleString('en-US')}</Text></Row> })}</Col>
        <Col w="fill" gap={8}>
          <Row w="fill" gap={4}>{KINDS.map(q => <Row key={q} grow h={44} justify="center" bg={GOODS[q]} border="text" borderW={kind === q ? 5 : 2} onPress={() => setKind(q)} label={`Sell ${q}`}>{kind === q && <Icon name="check" size={18} color={q === 'Pens' || q === 'Classes' ? '#ffffff' : '#1a1210'} stroke={3} />}</Row>)}</Row>
          <Row w="fill" gap={8}><Input grow type="number" placeholder={`${kind}, how much?`} value={much} onChange={setMuch} onEnter={add} /><Button kind="primary" h={n ? 44 : 36} onPress={add}>Sell</Button></Row>
          <Row w="fill" gap={8}><Button wide kind="outline" icon={live ? 'pause' : 'play'} onPress={() => setLive(!live)}>{live ? 'Hold the till' : 'Open the till'}</Button><Button wide kind="outline" icon="undo" off={!sales.length} onPress={() => sales.remove(last.id)}>Take one back</Button></Row>
        </Col>
      </Col>
      <Col grow={!n} w={n ? '100%' : undefined} gap={8} justify="center"><Draw w="fill" h={high * 10} label="The day, hour by hour">{wall}</Draw><Text size="sm">The black line is the same hour a week ago. A brick is as wide as its price.</Text></Col>
    </Row>
  )
}
