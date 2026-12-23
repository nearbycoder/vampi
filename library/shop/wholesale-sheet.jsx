export const page = { title: 'Wholesale Sheet', icon: 'clipboard', about: 'Order by the case and see each price step', style: {
  dark: false, colors: { bg: '#dfe5e1', surface: '#fbfdfb', raised: '#d8ecdf', line: '#a9cbb6', text: '#1d2b24', muted: '#52685c', accent: '#0f7a47', onAccent: '#ffffff', bar: '#e4f3e9' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 14, lg: 16 }, radius: { control: 0, card: 0 } } }
export const samples = { './goods': [
  { sku: '1004', name: 'Soap bar, cedar', unit: 24, price: [3.1, 2.8, 2.55], shop: 6.5, kg: 2.9, group: 'Bath' }, { sku: '1007', name: 'Soap bar, orange', unit: 24, price: [3.1, 2.8, 2.55], shop: 6.5, kg: 2.9, group: 'Bath' }, { sku: '1031', name: 'Bath salt, 500 g', unit: 12, price: [5.4, 4.95, 4.5], shop: 12, kg: 6.8, group: 'Bath' }, { sku: '1040', name: 'Body brush, beech', unit: 10, price: [7.2, 6.6, 6.1], shop: 16, kg: 2.1, group: 'Bath' },
  { sku: '2002', name: 'Candle, small', unit: 18, price: [4.6, 4.2, 3.8], shop: 9.5, kg: 4.4, group: 'Home' }, { sku: '2003', name: 'Candle, large', unit: 6, price: [9.8, 9.1, 8.3], shop: 21, kg: 4.1, group: 'Home' }, { sku: '2018', name: 'Matches, long', unit: 40, price: [1.15, 1.0, 0.88], shop: 2.9, kg: 1.6, group: 'Home' }, { sku: '2025', name: 'Room mist', unit: 12, price: [6.3, 5.8, 5.2], shop: 14, kg: 3.3, group: 'Home' },
  { sku: '3001', name: 'Linen spray', unit: 12, price: [5.9, 5.4, 4.9], shop: 13, kg: 3.6, group: 'Laundry' }, { sku: '3009', name: 'Wool wash, 1 litre', unit: 8, price: [8.4, 7.7, 7.1], shop: 18.5, kg: 8.6, group: 'Laundry' }, { sku: '3012', name: 'Stain bar', unit: 30, price: [2.2, 1.95, 1.7], shop: 4.8, kg: 2.4, group: 'Laundry' }],
  './sent': [{ day: today(-34), total: 612.4, cases: 9, who: 'Fern & Field' }] }
const STEPS = [1, 4, 10], LEAST = 300, FREE = 600, eur = n => n.toFixed(2), step = n => n >= 10 ? 2 : n >= 4 ? 1 : 0

function Holes({ h }) { return <Draw w={26} h={h}>{Array.from({ length: Math.floor(h / 24) }, (_, i) => <Circle key={i} cx={13} cy={i * 24 + 12} r={5} fill="bg" stroke="line" strokeW={1} />)}</Draw> }

export default function WholesaleSheet() {
  const goods = useRecords('./goods').by('sku'), sent = useRecords('./sent').by('-day')
  const [cart, setCart] = useSaved('cart', { s1: 4, s5: 3, s7: 1, s10: 2 })
  const [who, setWho] = useSaved('who', 'Fern & Field')
  const narrow = screen.narrow, n = g => cart[g.id] ?? 0, set = (g, v) => setCart({ ...cart, [g.id]: Math.max(0, Math.min(99, v)) }), each = g => g.price[step(n(g))], cost = g => n(g) * g.unit * each(g)
  const lines = goods.filter(n), sum = lines.reduce((a, g) => a + cost(g), 0), cases = lines.reduce((a, g) => a + n(g), 0), kg = lines.reduce((a, g) => a + n(g) * g.kg, 0), worth = lines.reduce((a, g) => a + n(g) * g.unit * g.shop, 0), ship = !cases || sum >= FREE ? 0 : 18 + kg * 0.35
  const send = () => { if (sum < LEAST) return; sent.add({ day: today(), total: +(sum + ship).toFixed(2), cases, who }); setCart({}); app.notify('Order written down') }
  // The line where one more case pays for itself, or nearly.
  const hint = lines.map(g => { const k = step(n(g)); if (k > 1) return null; const m = STEPS[k + 1], more = m * g.unit * g.price[k + 1] - cost(g); return { g, m, more, add: m - n(g) } }).filter(Boolean).sort((a, b) => a.more / a.add / a.g.price[0] / a.g.unit - b.more / b.add / b.g.price[0] / b.g.unit)[0]
  const rowH = narrow ? 76 : 40, cell = (g, k) => { const on = n(g) > 0 && step(n(g)) === k; return <Row key={k} w={narrow ? undefined : 74} grow={narrow} h={narrow ? 30 : 'fill'} justify="center" bg={on ? 'accent' : undefined} onPress={() => set(g, STEPS[k])} label={`${g.name}, ${STEPS[k]} cases at ${eur(g.price[k])}`} hover={on ? undefined : { bg: 'raised' }}><Text weight={on ? 700 : 400} color={on ? 'onAccent' : 'text'}>{eur(g.price[k])}</Text></Row> }
  const count = g => <Row gap={0}><Button size="sm" kind="quiet" icon="minus" label={`${g.name}, a case less`} off={!n(g)} onPress={() => set(g, n(g) - 1)} /><Entry w={38} align="center" type="number" weight={700} label={`Cases of ${g.name}`} placeholder="0" value={n(g) ? String(n(g)) : ''} onChange={v => set(g, parseInt(v) || 0)} /><Button size="sm" kind="quiet" icon="plus" label={`${g.name}, a case more`} onPress={() => set(g, n(g) + 1)} /></Row>
  const rows = goods.slice(0, 150).map((g, i) => narrow ? (
    <Col key={g.id} w="fill" gap={2} pad={[10, 7]} bg={i % 2 ? 'bar' : 'surface'}>
      <Row w="fill"><Col grow gap={0}><Text weight={700} lines={1}>{g.name}</Text><Text size="xs" color="muted">{g.sku}, case of {g.unit}</Text></Col>{count(g)}</Row>
      <Row w="fill" gap={4}>{STEPS.map((_, k) => cell(g, k))}<Text w={84} align="right" weight={700}>{n(g) ? eur(cost(g)) : ''}</Text></Row>
    </Col>
  ) : (
    <Row key={g.id} w="fill" h={rowH} gap={10} pad={[14, 0]} bg={i % 2 ? 'bar' : 'surface'}>
      <Text w={46} color="muted">{g.sku}</Text><Text grow lines={1} weight={n(g) ? 700 : 400}>{g.name}</Text><Text w={66} align="right" color="muted">{g.unit}</Text><Text w={70} align="right" color="muted">{eur(g.shop)}</Text><Row h="fill" gap={0}>{STEPS.map((_, k) => cell(g, k))}</Row>{count(g)}<Text w={86} align="right" weight={700}>{n(g) ? eur(cost(g)) : ''}</Text>
    </Row>
  ))
  const totals = (
    <Col w="fill" gap={5} pad={narrow ? [10, 14] : [14, 16]} border="text" borders="t">
      {goods.length > 150 && <Text color="muted">The first 150 of {goods.length}</Text>}
      {[[`${cases} cases, ${kg.toFixed(1)} kg`, eur(sum)], [ship ? `Carriage, free from ${FREE}` : 'Carriage', eur(ship)]].map(([a, b]) => <Row key={a} w="fill"><Text grow>{a}</Text><Text>{b}</Text></Row>)}
      <Row w="fill" align="end" pad={[0, 6]}><Text grow weight={700} size="lg">To pay, euro</Text><Text weight={800} size={narrow ? 34 : 44} leading={1.05}>{eur(sum + ship)}</Text></Row>
      <Text color="muted">{cases ? `In your shop it sells for ${eur(worth)}, so ${Math.round((1 - (sum + ship) / worth) * 100)}% stays with you.` : 'Press a price to order that many cases.'}</Text>
      {hint && <Row w="fill" bg="raised" pad={[12, 8]} gap={10} onPress={() => set(hint.g, hint.m)} label="Take the better price"><Icon name="arrow-up" size={16} color="accent" /><Text grow size="sm">{hint.add} more of {hint.g.name.toLowerCase()} makes them {eur(hint.g.price[step(hint.m)])} each, {hint.more < 0 ? `and ${eur(-hint.more)} less in all` : `for ${eur(hint.more)} more`}</Text></Row>}
      <Row w="fill" gap={10} pad={[0, 8]}><Button kind="primary" size="lg" off={sum < LEAST} onPress={send}>{sum < LEAST ? `${eur(LEAST - sum)} short of the least order` : 'Send the order'}</Button>{cases > 0 && <Button kind="quiet" onPress={() => setCart({})}>Clear</Button>}</Row>
    </Col>
  )
  const head = <Row w="fill" pad={narrow ? [10, 14] : [14, 20]} align="end" gap={12}><Col grow gap={0}><Text size="xs" color="muted">Order for</Text><Entry w="fill" size={narrow ? 20 : 26} weight={800} label="Order for" value={who} onChange={setWho} /></Col><Col gap={0} align="end"><Text>{today()}</Text><Text size="xs" color="muted">{sent.length ? `Last ${sent[0].day}, ${eur(sent[0].total)}` : 'First order'}</Text></Col></Row>
  const cols = <Row w="fill" h={30} gap={10} pad={[14, 0]} border="text" borders="tb"><Text w={46} size="sm">No.</Text><Text grow size="sm">Article</Text><Text w={66} align="right" size="sm">In case</Text><Text w={70} align="right" size="sm">Shop</Text><Row gap={0}>{['1 case', '4 cases', '10 cases'].map(t => <Text key={t} w={74} align="center" size="sm">{t}</Text>)}</Row><Text w={98} align="center" size="sm">Cases</Text><Text w={86} align="right" size="sm">Sum</Text></Row>
  const paper = Math.min(150, goods.length) * rowH + 400
  if (narrow) return <Col w="fill" bg="surface" gap={0}>{head}<Row w="fill" h={26} pad={[10, 0]} border="text" borders="tb"><Text size="xs">Price each from 1, 4 and 10 cases</Text></Row>{rows}{totals}</Col>
  return <Col w="fill" minH={screen.height} align="center" pad={[24, 24]}><Row w="fill" maxW={1120} bg="surface" gap={0} align="start"><Holes h={paper} /><Col grow gap={0} border="line" borders="lr">{head}{cols}{rows}{totals}</Col><Holes h={paper} /></Row></Col>
}
