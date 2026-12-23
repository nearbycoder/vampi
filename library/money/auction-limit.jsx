export const page = { title: 'Auction Limit', icon: 'hammer', about: 'The highest bid that stays inside your money', style: {
  dark: true, colors: { bg: '#1c0f3f', surface: '#291a55', raised: '#36256b', line: '#4e3c8a', text: '#fff6e5', muted: '#b9acd9', accent: '#ff7b2e', onAccent: '#1c0f3f', paddle: '#fff6e5', ink: '#1c0f3f' },
  fonts: { body: 'geo', title: 'display' }, radius: { control: 6, card: 6 } } }
export const samples = { './lots': [
  { id: 'l1', no: 214, name: 'Teak sideboard, 1962', all: 1500, low: 700 }, { id: 'l2', no: 231, name: 'Pair of brass lamps', all: 420, low: 180 }, { id: 'l3', no: 287, name: 'Kilim, 2.1 by 1.4 m', all: 650, low: 300 }, { id: 'l4', no: 190, name: 'Box of old postcards', all: 80, low: 40, won: 45 },
] }
const RUNGS = [[0, 5], [100, 10], [200, 20], [500, 50], [1000, 100], [2000, 200], [5000, 500]], step = v => RUNGS.findLast(([f]) => v >= f)[1], gbp = n => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })

export default function AuctionLimit() {
  const lots = useRecords('./lots', { sort: 'no' })
  const [prem, setPrem] = useSaved('premium', 26)
  const [vat, setVat] = useSaved('vat', 20)
  const [send, setSend] = useSaved('carriage', 45)
  const [at, setAt] = useSaved('at', 'l1')
  const [now1, setNow] = useState({})
  const narrow = screen.narrow, l = lots.get(at) ?? lots[0], more = 1 + prem / 100 * (1 + vat / 100), full = b => Math.round((b * more + send) * 100) / 100
  // Up the ladder of bids for as long as everything together fits.
  const limit = all => { let b = 0; while (full(b + step(b)) <= all && b < 1e6) b += step(b); return b }
  const top = l ? limit(l.all) : 0, bid = l ? now1[l.id] ?? l.low : 0, next = bid + step(bid), stop = next > top, won = lots.filter(x => x.won), spent = won.reduce((a, x) => a + full(x.won), 0)
  const say = b => setNow({ ...now1, [l.id]: Math.max(0, b) })
  const make = () => setAt(lots.add({ no: (lots.at(-1)?.no ?? 0) + 1, name: 'New lot', all: 200, low: 50 }))
  const P = narrow ? 300 : 440, big = String(top).length > 4 ? 0.25 : top < 1000 ? 0.36 : 0.3
  const paddle = (
    <Stack w={P} h={P * 1.32} align="center">
      <Draw x={0} y={0} w={P} h={P * 1.32} clip={false}>
        <Rect x={P * 0.42} y={P * 0.9} w={P * 0.16} h={P * 0.42} r={P * 0.05} fill="#d9a066" /><Rect x={P * 0.42} y={P * 0.98} w={P * 0.16} h={P * 0.05} fill="#1c0f3f" opacity={0.25} />
        <Circle cx={P / 2} cy={P / 2} r={P / 2 - 2} fill={l?.won ? 'raised' : 'paddle'} /><Circle cx={P / 2} cy={P / 2} r={P / 2 - 14} stroke={l?.won ? 'line' : 'accent'} strokeW={narrow ? 4 : 6} />
      </Draw>
      <Col x={0} y={0} w={P} h={P} align="center" justify="center" gap={0} color={l?.won ? 'text' : 'ink'}>
        <Text size={narrow ? 15 : 20} weight={600}>{l?.won ? 'Yours for' : 'Stop at'}</Text>
        <Text font="title" size={P * big} leading={1.05} lines={1}>{gbp(l?.won ?? top)}</Text>
        <Text size={narrow ? 14 : 18}>{l ? `${gbp(full(l.won ?? top))} with everything` : ''}</Text>
      </Col>
    </Stack>
  )
  const desk = l && (
    <Col w={narrow ? 'fill' : undefined} grow={!narrow} gap={narrow ? 16 : 24}>
      <Col gap={0}><Row gap={4}><Text color="muted">Lot</Text><Entry w={60} type="number" label="Lot number" color="muted" value={String(l.no)} onChange={v => lots.put(l.id, { no: parseInt(v) || 0 })} /></Row><Entry w="fill" label="Lot" size={narrow ? 24 : 34} weight={600} value={l.name} onChange={v => lots.put(l.id, { name: v })} /></Col>
      <Row w="fill" gap={14} align="end"><Field label="All you want to spend" type="number" value={String(l.all)} onChange={v => lots.put(l.id, { all: Math.max(0, parseFloat(v) || 0) })} /><Button icon="trash" label="Delete lot" onPress={() => lots.remove(l.id)} /></Row>
      {l.won ? <Button size="lg" onPress={() => lots.put(l.id, { won: null })}>Not mine after all</Button> : <Col gap={10} w="fill" bg="surface" pad={narrow ? 14 : 20} radius={10}>
        <Row w="fill" align="end"><Col grow gap={0}><Text color="muted">In the room</Text><Text font="title" size={narrow ? 40 : 54} leading={1.1} lines={1}>{gbp(bid)}</Text></Col><Text size={narrow ? 15 : 18} weight={600} align="right" w={narrow ? 130 : 200} color={bid > top || stop ? 'accent' : 'text'}>{bid > top ? 'Gone past you' : stop ? 'Put the paddle down' : `You may bid ${gbp(next)}`}</Text></Row>
        <Draw w="fill" h={14} label="Way to your limit">{({ w }) => { const f = Math.min(1, bid / Math.max(1, top)); return <><Rect x={0} y={4} w={w} h={6} r={3} fill="line" /><Rect x={0} y={4} w={Math.max(6, w * f)} h={6} r={3} fill={stop ? 'accent' : 'text'} motion="smooth" /></> }}</Draw>
        <Row w="fill" gap={8}><Button icon="minus" size="lg" label="Bid before" off={!bid} onPress={() => say(bid - step(bid - 1 < 0 ? 0 : bid - 1))} /><Button wide size="lg" onPress={() => say(next)}>Next bid, {gbp(next)}</Button><Button kind="primary" wide size="lg" off={!bid} onPress={() => lots.put(l.id, { won: bid })}>Hammer, mine</Button></Row>
      </Col>}
      <Row w="fill" gap={12}>{[['Premium %', prem, setPrem], ['VAT on it %', vat, setVat], ['Carriage £', send, setSend]].map(([t, v, f]) => <Col key={t} grow gap={0} border="line" borders="t" pad={[8, 0, 0, 0]}><Text size={13} color="muted" lines={1}>{t}</Text><Entry w="fill" type="number" label={t} size={20} weight={600} value={String(v)} onChange={x => f(Math.max(0, Math.min(1000, parseFloat(x) || 0)))} /></Col>)}</Row>
    </Col>
  )
  const strip = (
    <Scroll dir="x" w="fill" gap={narrow ? 10 : 14} align="stretch">
      {lots.map(x => <Col key={x.id} w={narrow ? 150 : 196} gap={0} pad={[14, 10]} radius={8} bg={x.id === l?.id ? 'raised' : 'surface'} onPress={() => setAt(x.id)} label={x.name}><Text size={13} color="muted">Lot {x.no}</Text><Text lines={1} weight={600}>{x.name}</Text><Text size={13} color={x.won ? 'accent' : 'muted'}>{x.won ? `yours, ${gbp(x.won)}` : `up to ${gbp(limit(x.all))}`}</Text></Col>)}
      <Button h={74} icon="plus" onPress={make}>Lot</Button>
    </Scroll>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [60, 36]} gap={narrow ? 20 : 30} justify="between">
      {strip}
      {narrow ? <Col w="fill" gap={8}><Row w="fill" justify="center">{paddle}</Row>{desk}</Col> : <Row w="fill" gap={90} align="center" justify="center">{paddle}{desk}</Row>}
      <Text color="muted">{won.length ? `${won.length} won so far, ${gbp(spent)} with premium, tax and carriage.` : l ? 'Nothing won yet.' : 'Add the first lot you have an eye on.'}</Text>
    </Col>
  )
}
