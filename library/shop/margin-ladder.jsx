export const page = { title: 'Margin Ladder', icon: 'trending-up', about: 'From what you paid to what stays, one rung at a time' }
export const samples = { './goods': [{ name: 'Ceramic vase', buy: 14.2, freight: 1.8, price: 49, vat: 21, off: 0, fee: 2, n: 30 }, { name: 'Wool blanket', buy: 38, freight: 3.5, price: 95, vat: 21, off: 15, fee: 2, n: 18 }, { name: 'Cookbook', buy: 21, freight: 0.9, price: 34, vat: 9, off: 0, fee: 2, n: 40 }], './shop': [{ id: 'all', costs: 2600 }] }
// The price on the tag includes VAT. Discount comes off first, then VAT, card fee, freight and the buying price.
const sums = g => { const paid = g.price * (1 - g.off / 100), net = paid / (1 + g.vat / 100), fee = paid * g.fee / 100, keep = net - fee - g.freight - g.buy; return { paid, net, vat: paid - net, fee, keep, share: net ? keep / net * 100 : 0 } }
const nice = p => p < 10 ? Math.ceil(p * 2) / 2 - 0.05 : p < 100 ? Math.ceil(p) - 0.05 : Math.ceil(p / 5) * 5 - 1, eur = v => `${v < 0 ? '−' : ''}€${Math.abs(v).toFixed(2)}`
const priceFor = (g, share) => { const k = 1 - g.off / 100, left = k / (1 + g.vat / 100) * (1 - share / 100) - k * g.fee / 100; return left > 0 ? nice((g.freight + g.buy) / left) : null }

function Ladder({ g, h, onPrice }) {
  const s = sums(g), top = Math.max(g.price, 1) * 1.05, start = useRef(g.price)
  const rungs = [['On the tag', g.price, 0, 'text'], g.off > 0 && ['Discount', g.price - s.paid, s.paid, 'line'], ['VAT', s.vat, s.net, 'line'], ['Card fee', s.fee, s.net - s.fee, 'line'], ['Freight', g.freight, s.net - s.fee - g.freight, 'line'], ['Bought for', g.buy, s.keep, 'line'], [s.keep >= 0 ? 'Stays' : 'Short', s.keep, 0, 'accent']].filter(Boolean)
  return (
    <Draw w="fill" h={h} label="Drag up or down to change the price" cursor="row-resize" onDrag={e => { if (e.phase === 'start') start.current = g.price; onPrice(Math.max(1, Math.round((start.current - e.dy / h * Math.max(20, start.current)) * 2) / 2)) }}>
      {({ w }) => { const c = w / rungs.length, small = w < 500, foot = h - 34 - (s.keep < 0 ? 40 : 0), low = Math.min(0, s.keep), y = v => foot - Math.max(v, low * 1) / top * (foot - 30); return <>
        {rungs.map(([t, v, from, col], i) => { const a = Math.max(from, from + v), b = Math.min(from, from + v), ya = y(a), hh = Math.max(3, y(b) - ya), last = i === rungs.length - 1; return <Fragment key={t}>
          <Rect x={i * c + 2} y={ya} w={c - 4} h={hh} r={3} fill={col} motion="smooth" />{!last && <Line x1={i * c + 2} x2={(i + 2) * c - 2} y1={i ? y(b) : ya} y2={i ? y(b) : ya} stroke="muted" strokeW={1} dash={[2, 4]} />}
          <Label x={(i + 0.5) * c} y={ya - 9} anchor="center" size={small ? 12 : 17} weight={i === 0 || last ? 700 : 500} color={last ? 'accent' : 'text'}>{small ? Math.abs(v).toFixed(v >= 10 ? 0 : 1) : `${i && !last ? '−' : ''}${eur(v)}`}</Label>
          <Label x={(i + 0.5) * c} y={h - 6} anchor="center" size={small ? 11 : 14} color={last ? 'text' : 'muted'}>{small ? t.replace('On the tag', 'Tag').replace('Card fee', 'Card').replace('Bought for', 'Bought').replace('Discount', 'Off') : t}</Label></Fragment> })}
      </> }}
    </Draw>
  )
}

export default function MarginLadder() {
  const goods = useRecords('./goods'), shop = useRecords('./shop')
  const [at, setAt] = useSaved('at', null)
  const [aim, setAim] = useSaved('aim', 50)
  const narrow = screen.narrow, g = goods.get(at) ?? goods[0], costs = shop.get('all')?.costs ?? 0, month = goods.reduce((a, x) => a + sums(x).keep * x.n, 0), fresh = () => setAt(goods.add({ name: 'New article', buy: 10, freight: 1, price: 29.95, vat: 21, off: 0, fee: 2, n: 10 }))
  if (!g) return <Empty icon="tag" title="Nothing to price">What did you buy, and what should it fetch?<Button kind="primary" onPress={fresh}>Price something</Button></Empty>
  const s = sums(g), put = o => goods.put(g.id, o), better = priceFor(g, aim), rest = costs - (month - s.keep * g.n), even = s.keep > 0 ? Math.max(0, Math.ceil(rest / s.keep)) : null
  const num = (k, t, step, max) => <Col key={k} grow minW={narrow ? 150 : 108} gap={6}><Text size="sm" color="muted">{t}</Text><Stepper value={g[k]} min={0} max={max} step={step} onChange={v => put({ [k]: Math.round(v * 100) / 100 })} /></Col>
  const list = (
    <Col w={narrow ? 'fill' : 300} gap={0}>
      {goods.map(x => { const q = sums(x); return <Row key={x.id} w="fill" gap={12} pad={[0, 12]} border="line" borders="b" onPress={() => setAt(x.id)} label={x.name}><Col grow gap={0}><Text weight={x.id === g.id ? 700 : 500} lines={1}>{x.name}</Text><Text size="sm" color="muted">{eur(x.price)}, {x.n} a month</Text></Col><Text size={22} font="title" weight={600} color={q.share < aim ? 'accent' : 'text'}>{Math.round(q.share)}%</Text></Row> })}
      <Row pad={[0, 12]}><Button icon="plus" onPress={fresh}>Another article</Button></Row>
      <Col w="fill" gap={8} pad={[0, 14]}><Text weight={600}>{month >= costs ? `The month is paid, €${Math.round(month - costs)} over` : `€${Math.round(costs - month)} short of the month’s costs`}</Text><Col w="fill" h={8} radius={4} bg="raised"><Col w={`${Math.max(1, Math.min(100, month / Math.max(1, costs) * 100))}%`} h={8} radius={4} bg="accent" motion="smooth" /></Col><Row w="fill" gap={8}><Text grow size="sm" color="muted">Rent, wages and the rest</Text><Stepper value={costs} min={0} max={99999} step={100} onChange={v => shop.put('all', { costs: v })} /></Row></Col>
    </Col>
  )
  const main = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={narrow ? 18 : 26}>
      <Row w="fill" align="end" gap={16}><Col grow gap={0}><Entry w="fill" label="Article" size={narrow ? 20 : 24} h={narrow ? 32 : 38} value={g.name} onChange={v => put({ name: v })} /><Text font="title" size={narrow ? 54 : 88} weight={600} leading={1}>{Math.round(s.share)}%</Text><Text color="muted">of the price before VAT stays with you</Text></Col><Button kind="quiet" icon="trash" label="Remove this article" onPress={() => { goods.remove(g.id); setAt(null) }} /></Row>
      <Ladder g={g} h={narrow ? 250 : 340} onPrice={v => put({ price: v })} />
      <Row w="fill" gap={14} wrap>{num('price', 'Price on the tag', g.price < 100 ? 0.5 : 5, 9999)}{num('buy', 'Bought for', 0.5, 9999)}{num('freight', 'Freight', 0.1, 999)}{num('off', 'Discount, %', 5, 90)}{num('vat', 'VAT, %', 1, 30)}{num('n', 'Sold a month', 1, 9999)}</Row>
      <Row w="fill" gap={12} wrap align="center"><Text>To keep</Text><Stepper value={aim} min={5} max={85} step={5} onChange={setAim} /><Text>percent</Text>{better ? <Button kind="primary" off={Math.abs(better - g.price) < 0.01} onPress={() => put({ price: better })}>Ask {eur(better)}</Button> : <Text color="accent">No price can do that.</Text>}<Text grow minW={240} color="muted">{even === null ? 'Each one sold loses money.' : even === 0 ? 'The others pay for the month already.' : `${even} a month would cover all costs.`}</Text></Row>
    </Col>
  )
  return <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [48, 40]}>{narrow ? <Col w="fill" gap={26}>{main}{list}</Col> : <Row w="fill" gap={60} align="start">{main}{list}</Row>}</Col>
}
