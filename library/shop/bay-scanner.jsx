export const page = { title: 'Bay Scanner', icon: 'package', about: 'Pick an order bay by bay, one line at a time', style: {
  dark: true, colors: { bg: '#0a0a0a', surface: '#161616', raised: '#242424', line: '#3a3a3a', text: '#fafafa', muted: '#a3a3a0', accent: '#ffd400', onAccent: '#0a0a0a', good: '#42d77d', bad: '#ff6b57' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 16, md: 18, lg: 22 }, weights: { title: 700, label: 600 }, radius: { control: 4, card: 4 }, control: { h: 46, touch: 54, pad: 18 } } }
export const samples = { './picks': [
  { order: '40718', aisle: 'A', bay: 3, level: 1, name: 'Enamel mug, white', sku: '118 204', need: 6, got: 6, done: true }, { order: '40718', aisle: 'A', bay: 9, level: 2, name: 'Linen towel, set of 2', sku: '118 377', need: 2, got: 2, done: true },
  { order: '40718', aisle: 'B', bay: 7, level: 3, name: 'Oak spoon, long', sku: '204 015', need: 12, got: 0 }, { order: '40718', aisle: 'B', bay: 2, level: 1, name: 'Cast pan, 24 cm', sku: '204 662', need: 1, got: 0 },
  { order: '40718', aisle: 'D', bay: 5, level: 2, name: 'Beeswax wraps', sku: '331 908', need: 4, got: 0 }, { order: '40718', aisle: 'E', bay: 8, level: 1, name: 'Storage jar, 1 litre', sku: '402 117', need: 8, got: 0 },
  { order: '40722', aisle: 'A', bay: 6, level: 4, name: 'Napkin ring', sku: '119 030', need: 10, got: 0 }, { order: '40722', aisle: 'C', bay: 1, level: 2, name: 'Glass carafe', sku: '260 541', need: 2, got: 0 }, { order: '40722', aisle: 'D', bay: 10, level: 1, name: 'Doormat, coir', sku: '335 280', need: 3, got: 0 }] }
const AISLES = ['A', 'B', 'C', 'D', 'E'], BAYS = 10
// Up one aisle and down the next, so nobody walks an aisle twice.
const way = p => { const a = AISLES.indexOf(p.aisle); return a * 100 + (a % 2 ? BAYS + 1 - p.bay : p.bay) }

function Floor({ list, now: at }) {
  return (
    <Draw w="fill" h={screen.narrow ? 150 : 430} label="Way through the aisles">
      {({ w, h }) => {
        const gap = w / AISLES.length, x = i => gap * (i + 0.5), top = 26, foot = h - 12, y = b => foot - (b - 0.5) / BAYS * (foot - top), r = screen.narrow ? 5 : 9
        const stops = list.map(p => [x(AISLES.indexOf(p.aisle)), y(p.bay)])
        const path = stops.map(([a, b], i) => { if (!i) return `M${a} ${foot}V${b}`; const [c] = stops[i - 1]; if (c === a) return `V${b}`; const up = AISLES.indexOf(list[i - 1].aisle) % 2 ? foot + 4 : top - 4; return `V${up}H${a}V${b}` }).join('')
        return (
          <>
            {AISLES.map((a, i) => <Fragment key={a}>{Array.from({ length: BAYS }, (_, b) => [-1, 1].map(s => <Rect key={b + '' + s} x={x(i) + (s < 0 ? -gap * 0.38 : gap * 0.17)} y={y(b + 1) - (foot - top) / BAYS * 0.42} w={gap * 0.21} h={(foot - top) / BAYS * 0.84} fill="raised" />))}<Label x={x(i)} y={14} anchor="center" size={screen.narrow ? 14 : 18} weight={700} color={at?.aisle === a ? 'accent' : 'muted'}>{a}</Label></Fragment>)}
            <Path d={path} stroke="accent" strokeW={2} opacity={0.5} dash={[4, 6]} />
            {list.map((p, i) => <Circle key={p.id} cx={stops[i][0]} cy={stops[i][1]} r={p.id === at?.id ? r * 1.5 : r} fill={p.id === at?.id ? 'accent' : p.done ? (p.got < p.need ? 'bad' : 'good') : 'text'} motion="spring" />)}
          </>
        )
      }}
    </Draw>
  )
}

export default function BayScanner() {
  const all = useRecords('./picks')
  const orders = [...new Set(all.map(p => p.order))]
  const [chosen, setChosen] = useSaved('order', '40718')
  const order = orders.includes(chosen) ? chosen : orders[0]
  const list = all.where({ order }).toSorted((a, b) => way(a) - way(b)), cur = list.find(p => !p.done), left = list.filter(p => !p.done).length, narrow = screen.narrow
  const scan = n => { if (!cur) return; const got = Math.max(0, Math.min(cur.need, cur.got + n)); all.put(cur.id, { got, done: got === cur.need }) }
  const short = () => all.put(cur.id, { done: true })
  const back = () => { const p = list.filter(q => q.done).at(-1); if (p) all.put(p.id, { done: false, got: 0 }) }
  useKey('space', () => scan(1)); useKey('enter', () => scan(99))
  const missing = list.filter(p => p.done && p.got < p.need), pieces = list.reduce((a, p) => a + p.got, 0)
  const tabs = <Row gap={8}>{orders.map(o => { const l = all.where({ order: o }), rest = l.filter(p => !p.done).length; return <Row key={o} h={46} pad={[14, 0]} gap={8} bg={o === order ? 'text' : 'surface'} onPress={() => setChosen(o)} label={`Order ${o}`}><Text weight={700} size={20} color={o === order ? 'bg' : 'text'}>{o}</Text><Text size={16} color={o === order ? 'bg' : 'muted'}>{rest ? `${rest} to go` : 'picked'}</Text></Row> })}</Row>
  const place = cur ? (
    <Col w="fill" bg="accent" pad={narrow ? [18, 12] : [30, 20]} gap={0}>
      <Row w="fill" align="end" gap={0}>
        {[['Aisle', cur.aisle], ['Bay', cur.bay], ['Level', cur.level]].map(([t, v], i) => <Col key={t} grow={i === 1 ? 1.4 : 1} gap={0}><Text size={18} weight={600} color="onAccent">{t}</Text><Text size={narrow ? 118 : 210} weight={800} leading={0.92} color="onAccent">{v}</Text></Col>)}
      </Row>
    </Col>
  ) : (
    <Col w="fill" bg="good" pad={narrow ? [18, 26] : [30, 44]} gap={6}><Text size={narrow ? 60 : 96} weight={800} leading={0.95} color="onAccent">To the packing bench</Text><Text size={22} weight={600} color="onAccent">{pieces} pieces{missing.length ? `, ${missing.length} ${missing.length === 1 ? 'line' : 'lines'} short` : ', nothing missing'}</Text></Col>
  )
  const what = cur ? (
    <Col w="fill" gap={narrow ? 14 : 22}>
      <Row w="fill" gap={16} align="end">
        <Col grow gap={2}><Text size={narrow ? 28 : 38} weight={700} leading={1.1}>{cur.name}</Text><Text mono size={17} color="muted">{cur.sku}</Text></Col>
        <Row gap={4} align="end"><Text size={narrow ? 60 : 84} weight={800} leading={0.95} color={cur.got ? 'accent' : 'text'}>{cur.got}</Text><Text size={narrow ? 26 : 34} color="muted" weight={600}>of {cur.need}</Text></Row>
      </Row>
      <Row w="fill" gap={4}>{Array.from({ length: cur.need }, (_, i) => <Col key={i} grow h={14} bg={i < cur.got ? 'accent' : 'raised'} motion="smooth" />)}</Row>
      <Row w="fill" gap={10}>
        <Stack grow={2} h={narrow ? 78 : 88} bg="text" radius={4} align="center" justify="center" onPress={() => scan(1)} label="Scan one" press={{ bg: 'accent' }}><Text size={30} weight={800} color="bg">Scan one</Text></Stack>
        <Stack grow={1.2} h={narrow ? 78 : 88} bg="raised" radius={4} align="center" justify="center" onPress={() => scan(99)} label="All of them"><Text size={24} weight={700}>All {cur.need - cur.got}</Text></Stack>
      </Row>
      <Row w="fill" gap={8}><Button kind="outline" icon="alert" onPress={short}>Bay is short</Button><Button kind="quiet" icon="undo" off={left === list.length} onPress={back}>Last line again</Button></Row>
    </Col>
  ) : <Row gap={10}><Button kind="primary" onPress={() => { for (const p of list) all.put(p.id, { done: false, got: 0 }) }}>Pick it again</Button>{orders.find(o => o !== order) && <Button onPress={() => setChosen(orders.find(o => o !== order))}>Next order</Button>}</Row>
  const lines = <Col w="fill" gap={0}>{list.map(p => <Row key={p.id} w="fill" h={42} gap={14} border="line" borders="b" opacity={p.done ? 0.65 : 1}><Text w={62} weight={700} color={p === cur ? 'accent' : 'text'}>{p.aisle} {p.bay} {p.level}</Text><Text grow lines={1}>{p.name}</Text><Text color={p.done && p.got < p.need ? 'bad' : 'muted'} weight={600}>{p.done ? `${p.got} of ${p.need}` : p.need}</Text></Row>)}</Col>
  if (narrow) return <Col w="fill" minH={screen.height} pad={14} gap={16}>{tabs}{place}{what}<Floor list={list} now={cur} />{lines}</Col>
  return (
    <Row w="fill" minH={screen.height} gap={48} pad={40} align="start">
      <Col grow={1.5} gap={26}>{place}{what}</Col>
      <Col grow={1} gap={20}>{tabs}<Floor list={list} now={cur} />{lines}</Col>
    </Row>
  )
}
