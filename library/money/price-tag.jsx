export const page = { title: 'Price Tag', icon: 'tag', about: 'Build a price from what it costs you', style: {
  dark: false, colors: { bg: '#dcd3f2', surface: '#ffffff', raised: '#ccc0ea', line: '#b3a4da', text: '#1e1338', muted: '#5e5080', accent: '#1e1338', onAccent: '#ffffff', keep: '#ff5a36', string: '#5e5080' },
  fonts: { body: 'geo', title: 'slab' }, radius: { control: 8, card: 10 }, chart: ['#1e1338', '#4b3a86', '#7a66bd', '#a391db', '#c9bcf0'] } }
export const samples = {
  './goods': [{ id: 'g1', name: 'Walnut serving board', margin: 45, fee: 6.5, vat: 20 }, { id: 'g2', name: 'Oak spoon', margin: 55, fee: 6.5, vat: 20 }],
  './costs': [{ good: 'g1', what: 'Walnut, 0.4 m', sum: 9.2 }, { good: 'g1', what: 'Oil and sandpaper', sum: 1.6 }, { good: 'g1', what: 'Work, 50 minutes', sum: 18.5 }, { good: 'g1', what: 'Box and label', sum: 2.1 }, { good: 'g2', what: 'Oak offcut', sum: 1.1 }, { good: 'g2', what: 'Work, 20 minutes', sum: 7.4 }] }
const fmt = n => n.toFixed(2), nice = p => { const w = Math.ceil(p); return p <= w - 0.5 && p < 20 ? w - 0.5 : p > 40 ? w : w - 0.05 }

export default function PriceTag() {
  const goods = useRecords('./goods'), costs = useRecords('./costs')
  const [at, setAt] = useSaved('at', 'g1')
  const [round, setRound] = useSaved('round', true)
  const [what, setWhat] = useState('')
  const [sum, setSum] = useState('')
  const { chart } = useStyle(), narrow = screen.narrow, g = goods.get(at) ?? goods[0], mine = g ? costs.where({ good: g.id }) : []
  const cost = mine.reduce((a, c) => a + c.sum, 0), part = g ? Math.min(0.94, (g.margin + g.fee) / 100) : 0, exact = cost / (1 - part) * (1 + (g?.vat ?? 0) / 100), price = round && exact > 0 ? nice(exact) : exact
  const net = price / (1 + (g?.vat ?? 0) / 100), tax = price - net, fee = net * (g?.fee ?? 0) / 100, keep = net - fee - cost
  const add = () => { const n = parseFloat(sum); if (g && what.trim() && n > 0) { costs.add({ good: g.id, what: what.trim(), sum: n }); setWhat(''); setSum('') } }
  const make = () => setAt(goods.add({ name: 'New product', margin: 50, fee: 0, vat: 20 }))
  const drop = () => { mine.forEach(c => costs.remove(c.id)); goods.remove(g.id) }
  const bits = [...mine.map((c, i) => ({ name: c.what, v: c.sum, ink: chart[i % 3] })), { name: 'Shop fee', v: fee, ink: chart[3] }, { name: 'You keep', v: Math.max(0, keep), ink: 'keep' }, { name: 'VAT', v: tax, ink: chart[4] }].filter(b => b.v > 0)
  const TW = narrow ? 350 : 500, TH = narrow ? 200 : 280, notch = narrow ? 48 : 70
  const tag = (
    <Stack w={TW} h={TH + (narrow ? 30 : 70)}>
      <Draw w={TW} h={TH + (narrow ? 30 : 70)} x={0} y={0} clip={false}>
        <Path d={`M${notch} 8H${TW - 12}Q${TW - 2} 8 ${TW - 2} 18V${TH - 8}Q${TW - 2} ${TH + 2} ${TW - 12} ${TH + 2}H${notch}L4 ${TH - notch + 4}V${notch + 6}Z`} fill="#9a89c9" opacity={0.6} />
        <Path d={`M${notch} 0H${TW - 12}Q${TW - 2} 0 ${TW - 2} 10V${TH - 16}Q${TW - 2} ${TH - 6} ${TW - 12} ${TH - 6}H${notch}L4 ${TH - notch - 4}V${notch - 2}Z`} fill="surface" />
        <Circle cx={notch * 0.62} cy={TH / 2} r={narrow ? 9 : 12} fill="bg" stroke="keep" strokeW={narrow ? 4 : 5} /><Path d={narrow ? `M${notch * 0.62} ${TH / 2}C-6 70 4 20 40 -12` : `M${notch * 0.62} ${TH / 2}C-24 80 -6 10 70 -44M${notch * 0.62} ${TH / 2}C10 90 26 10 70 -44`} stroke="string" strokeW={2} />
      </Draw>
      <Col x={notch + (narrow ? 14 : 24)} y={narrow ? 20 : 34} w={TW - notch - 40} gap={narrow ? 0 : 6}>
        {g && <Entry w="fill" label="Product" size={narrow ? 17 : 22} font="title" weight={600} value={g.name} onChange={v => goods.put(g.id, { name: v })} />}
        <Text font="title" size={narrow ? 84 : 132} weight={700} leading={1.05} track={-3} lines={1}>{fmt(price)}</Text>
        <Text color="muted" size={narrow ? 13 : 16}>{cost ? round && Math.abs(price - exact) > 0.004 ? `exactly it would be ${fmt(exact)}` : 'to the cent' : 'add what it costs you'}</Text>
      </Col>
    </Stack>
  )
  const Knob = ({ t, k, max, step = 0.5 }) => <Col gap={4} w="fill"><Row w="fill"><Text grow>{t}</Text><Text weight={600}>{g[k]}%</Text></Row><Slider label={t} value={g[k]} max={max} step={step} onChange={v => goods.put(g.id, { [k]: v })} /></Col>
  const build = g && (
    <Col w={narrow ? 'fill' : undefined} grow={!narrow} gap={narrow ? 16 : 24}>
      <Text size={narrow ? 20 : 28} weight={500} leading={1.25}>{keep >= 0 ? <>Each one sold leaves you <Text color="#c8330f" weight={700}>{fmt(keep)}</Text>.</> : 'You lose money on each one.'}</Text>
      <Col gap={0}>
        {mine.map((c, i) => <Row key={c.id} w="fill" minH={38} gap={10} border="line" borders="b"><Col w={12} h={12} radius={3} bg={chart[i % 3]} /><Entry grow label="Cost" value={c.what} onChange={v => costs.put(c.id, { what: v })} /><Entry w={64} align="right" type="number" label="Amount" value={String(c.sum)} onChange={v => costs.put(c.id, { sum: Math.max(0, parseFloat(v) || 0) })} /><Icon name="minus" size={15} color="muted" label={`Remove ${c.what}`} onPress={() => costs.remove(c.id)} /></Row>)}
        <Row w="fill" h={42} gap={10}><Icon name="plus" size={14} label="Add cost" onPress={add} /><Entry grow label="Another cost" placeholder="Another cost" value={what} onChange={setWhat} onEnter={add} /><Entry w={64} align="right" type="number" label="Its amount" placeholder="0.00" value={sum} onChange={setSum} onEnter={add} /><Space w={15} /></Row>
      </Col>
      <Knob t="You keep, of the price before tax" k="margin" max={85} step={1} /><Knob t="Shop or card fee" k="fee" max={30} /><Knob t="VAT" k="vat" max={25} step={1} />
      <Row w="fill" gap={8}><Switch checked={round} onChange={setRound}>Round to a price that looks right</Switch><Space /><Button kind="quiet" icon="trash" label="Delete product" onPress={drop} /></Row>
    </Col>
  )
  const bar = <Draw w={narrow ? 'fill' : TW} h={narrow ? 60 : 84} label="Where the price goes">{({ w, h }) => { let x = 0; return bits.map((b, i) => { const a = x, s = b.v / (price || 1) * w; x += s; return <Fragment key={i}><Rect x={a} y={0} w={Math.max(1, s - 2)} h={h - 26} fill={b.ink} motion="smooth" />{s > b.name.length * 7 && <Label x={a} y={h - 6} size={13} color="text">{b.name}</Label>}</Fragment> }) }}</Draw>
  const tabs = <Scroll dir="x" w="fill" gap={8}>{goods.map(x => <Button key={x.id} kind={x.id === g?.id ? 'primary' : 'outline'} onPress={() => setAt(x.id)}>{x.name}</Button>)}<Button kind="quiet" icon="plus" onPress={make}>Product</Button></Scroll>
  return narrow ? <Col w="fill" minH={screen.height} pad={[16, 18]} gap={18}>{tabs}{tag}{bar}{build}</Col>
    : <Col w="fill" minH={screen.height} pad={[60, 32]} gap={26}>{tabs}<Row w="fill" gap={76} align="center" grow><Col w={TW} gap={6}>{tag}{bar}</Col>{build || <Text size={26}>Add a product to price it.</Text>}</Row></Col>
}
