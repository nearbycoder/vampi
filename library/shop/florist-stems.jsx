export const page = { title: 'Florist Orders', icon: 'flower', about: 'Bouquets by delivery hour, stem by stem', style: {
  dark: true, colors: { bg: '#14170f', surface: '#1d2117', raised: '#292e20', line: '#3b4230', text: '#f1ead9', muted: '#a8a78f', accent: '#e8a48c', onAccent: '#221109', leaf: '#5d7347', stem: '#3f5231' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 2, card: 2 }, control: { h: 38, touch: 46, pad: 16 } } }
export const samples = { './orders': [
  { to: 'Eleanor Voss', where: '14 Orchard Row', at: 600, card: 'Thirty years, and still the best hour of my day.', stems: { ranunculus: 7, rose: 5, tulip: 0, anemone: 3, fern: 6 } }, { to: 'Dr Samir Patel', where: 'Ward 6, St Anne’s', at: 660, card: 'From all of us on nights.', stems: { ranunculus: 0, rose: 3, tulip: 9, anemone: 0, fern: 4 } },
  { to: 'The Lamplighter', where: '2 Quay Side, back door', at: 690, card: '', stems: { ranunculus: 4, rose: 0, tulip: 5, anemone: 7, fern: 8 } }, { to: 'Mina Kovac', where: '88 Station Road', at: 840, card: 'Good luck on Monday.', stems: { ranunculus: 3, rose: 2, tulip: 4, anemone: 2, fern: 3 } }],
  './bucket': [{ id: 'ranunculus', n: 22 }, { id: 'rose', n: 14 }, { id: 'tulip', n: 16 }, { id: 'anemone', n: 15 }, { id: 'fern', n: 40 }] }
const KINDS = { ranunculus: ['Ranunculus', '#e8a48c', 2.4], rose: ['Garden rose', '#b8324a', 3.8], tulip: ['Parrot tulip', '#e9c46a', 1.9], anemone: ['Anemone', '#8f8fd6', 2.6], fern: ['Fern', '#6f8a55', 0.7] }, WRAP = 9
const hm = m => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')}`, worth = o => WRAP + Object.entries(o.stems).reduce((a, [k, n]) => a + n * KINDS[k][2], 0)

function Head({ kind, x, y, r }) {
  const c = KINDS[kind][1], at = (a, d) => [x + Math.cos(a) * d, y + Math.sin(a) * d]
  if (kind === 'fern') return <Path d={Array.from({ length: 7 }, (_, i) => { const k = r * (1 - i / 9), h = y + r - i * r * 0.42; return `M${x} ${h}Q${x - k * 0.7} ${h - 2} ${x - k} ${h - r * 0.35}M${x} ${h}Q${x + k * 0.7} ${h - 2} ${x + k} ${h - r * 0.35}` }).join('') + `M${x} ${y + r}V${y - r * 2}`} stroke={c} strokeW={2.2} />
  if (kind === 'tulip') return <><Path d={`M${x - r * 0.8} ${y - r}Q${x - r * 1.1} ${y + r} ${x} ${y + r}Q${x + r * 1.1} ${y + r} ${x + r * 0.8} ${y - r}L${x + r * 0.35} ${y - r * 0.3}L${x} ${y - r * 1.25}L${x - r * 0.35} ${y - r * 0.3}Z`} fill={c} /><Path d={`M${x} ${y - r}V${y + r * 0.7}`} stroke="#b9743a" strokeW={1.2} /></>
  if (kind === 'anemone') return <>{Array.from({ length: 7 }, (_, i) => { const [a, b] = at(i * 0.8976, r * 0.62); return <Circle key={i} cx={a} cy={b} r={r * 0.5} fill={c} stroke="#5f5fae" strokeW={0.7} /> })}<Circle cx={x} cy={y} r={r * 0.3} fill="#14170f" /><Circle cx={x} cy={y} r={r * 0.44} stroke="#14170f" strokeW={1} dash={[1, 3]} /></>
  return <><Circle cx={x} cy={y} r={r} fill={c} />{[0.8, 0.6, 0.4, 0.2].map((k, i) => <Arc key={k} cx={x + (i % 2 ? 1 : -1) * r * 0.05} cy={y} r={r * k} from={i * 70} to={i * 70 + 250} stroke={kind === 'rose' ? '#7c1a30' : '#c2705a'} strokeW={1.4} />)}</>
}
// Stems meet at the string. The more there are, the wider the bunch.
function Bunch({ stems, w, h }) {
  const all = []; const left = { ...stems }; let go = true
  while (go) { go = false; for (const k of ['fern', 'rose', 'ranunculus', 'anemone', 'tulip']) if (left[k] > 0) { left[k]--; all.push(k); go = true } }
  const n = all.length, u = h / 460, tie = [w / 2, h * 0.76], big = Math.min(1, 0.6 + n / 60)
  const spots = all.map((k, i) => { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / Math.max(1, n)) * 138 * u * big; return { k, x: w / 2 + Math.cos(a) * d * 1.12, y: h * 0.35 + Math.sin(a) * d * 0.86 - (k === 'fern' ? 26 * u : 0) } }).sort((a, b) => (a.k !== 'fern') - (b.k !== 'fern') || a.y - b.y)
  return (
    <Draw w={w} h={h} label={`${n} stems`}>
      {spots.map((s, i) => <Path key={i} d={`M${s.x} ${s.y}Q${w / 2 + (s.x - w / 2) * 0.3} ${h * 0.6} ${tie[0]} ${tie[1]}L${w / 2 - (s.x - w / 2) * 0.42} ${h - 6}`} stroke="stem" strokeW={2.6 * u} />)}
      {spots.map((s, i) => <Head key={i} kind={s.k} x={s.x} y={s.y} r={(s.k === 'rose' ? 27 : s.k === 'fern' ? 26 : 22) * u} />)}
      {n > 0 && <><Path d={`M${tie[0] - 22 * u} ${tie[1] - 6}H${tie[0] + 22 * u}M${tie[0] - 21 * u} ${tie[1]}H${tie[0] + 21 * u}M${tie[0] - 22 * u} ${tie[1] + 6}H${tie[0] + 22 * u}`} stroke="text" strokeW={3 * u} /></>}
    </Draw>
  )
}

export default function FloristOrders() {
  const orders = useRecords('./orders').by('at'), bucket = useRecords('./bucket')
  const [at, setAt] = useSaved('at', null)
  const narrow = screen.narrow, wait = orders.filter(o => !o.out), o = orders.get(at) ?? wait[0] ?? orders[0]
  const need = k => wait.reduce((a, q) => a + (q.stems[k] ?? 0), 0), have = k => bucket.get(k)?.n ?? 0
  const fresh = () => setAt(orders.add({ to: 'New order', where: '', at: 720, card: '', stems: { ranunculus: 3, rose: 3, tulip: 0, anemone: 3, fern: 4 } }))
  const send = () => { for (const k of Object.keys(KINDS)) bucket.put(k, { n: Math.max(0, have(k) - (o.stems[k] ?? 0)) }); orders.put(o.id, { out: true }); setAt(null) }
  const put = f => orders.put(o.id, f)
  const book = (
    <Col w={narrow ? 'fill' : 270} gap={0}>
      {orders.map(q => <Row key={q.id} w="fill" gap={14} pad={[0, 14]} align="start" border="line" borders="b" opacity={q.out ? 0.55 : 1} onPress={() => setAt(q.id)} label={q.to}>
        <Text font="title" size={22} w={62} leading={1.15} color={q.id === o?.id ? 'accent' : 'text'}>{hm(q.at)}</Text>
        <Col grow gap={1}><Text weight={600} lines={1} color={q.id === o?.id ? 'accent' : 'text'}>{q.to}</Text><Text size="sm" color="muted" lines={1}>{q.out ? 'Out for delivery' : q.where || 'No address yet'}</Text></Col></Row>)}
      <Row pad={[0, 14]}><Button kind="outline" icon="plus" onPress={fresh}>Take an order</Button></Row>
    </Col>
  )
  if (!o) return <Col w="fill" minH={screen.height} align="center" justify="center">{book}</Col>
  const recipe = (
    <Col w={narrow ? 'fill' : 300} gap={18}>
      <Col w="fill" gap={0}>
        {Object.entries(KINDS).map(([k, [name, c]]) => { const n = o.stems[k] ?? 0, short = need(k) - have(k); return (
          <Row key={k} w="fill" h={52} gap={10} border="line" borders="b">
            <Col w={10} h={10} radius={5} bg={c} /><Col grow gap={0}><Text>{name}</Text><Text size="sm" color={short > 0 ? 'accent' : 'muted'}>{short > 0 ? `${short} too few today` : `${have(k) - need(k)} to spare`}</Text></Col>
            <Button size="sm" kind="quiet" icon="minus" label={`One ${name} less`} off={!n || o.out} onPress={() => put({ stems: { ...o.stems, [k]: n - 1 } })} /><Text size={20} w={24} align="center" weight={600}>{n}</Text><Button size="sm" kind="quiet" icon="plus" label={`One ${name} more`} off={n > 14 || o.out} onPress={() => put({ stems: { ...o.stems, [k]: n + 1 } })} />
          </Row>) })}
      </Col>
      <Row w="fill" align="end"><Text color="muted" grow>With wrapping</Text><Text font="title" size={34} leading={1.1}>€{worth(o).toFixed(2)}</Text></Row>
      <Col w="fill" bg="#f6efdf" pad={[18, 16]} gap={4}><Text size="sm" color="#6b624c">Card</Text><Entry w="fill" lines={3} font="hand" size={24} color="#2a2416" placeholder="No words" label="Words on the card" value={o.card} onChange={v => put({ card: v })} /></Col>
      <Row w="fill" gap={8}><Button grow kind="primary" icon={o.out ? 'undo' : 'truck'} onPress={() => o.out ? put({ out: false }) : send()}>{o.out ? 'Bring it back' : 'Tie it and send it'}</Button><Button kind="outline" icon="trash" label="Remove this order" onPress={() => orders.remove(o.id)} /></Row>
    </Col>
  )
  const bw = narrow ? 350 : 440
  const middle = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} align="center" gap={narrow ? 10 : 16}>
      <Entry w="fill" align="center" font="title" size={narrow ? 34 : 46} h={narrow ? 48 : 64} label="For whom" value={o.to} onChange={v => put({ to: v })} />
      <Row w="fill" justify="center" gap={10}><Button size="sm" kind="quiet" icon="minus" label="Earlier" onPress={() => put({ at: Math.max(480, o.at - 15) })} /><Text size={18}>{hm(o.at)}</Text><Button size="sm" kind="quiet" icon="plus" label="Later" onPress={() => put({ at: Math.min(1140, o.at + 15) })} /><Entry w={narrow ? 180 : 210} color="muted" placeholder="Address" label="Address" value={o.where} onChange={v => put({ where: v })} /></Row>
      <Bunch stems={o.stems} w={bw} h={narrow ? 400 : 520} />
    </Col>
  )
  return narrow ? <Col w="fill" pad={[20, 22]} gap={20}>{middle}{recipe}{book}</Col> : <Row w="fill" minH={screen.height} pad={[44, 36]} gap={40} align="center">{book}{middle}{recipe}</Row>
}
