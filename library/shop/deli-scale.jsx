export const page = { title: 'Deli Scale', icon: 'receipt', about: 'Weigh, take off the tub, print the slip', style: {
  dark: false, colors: { bg: '#f4f6f2', surface: '#ffffff', raised: '#e3e9e1', line: '#c3cec2', text: '#13241c', muted: '#566a5f', bad: '#a3201a', accent: '#0b6b46', onAccent: '#ffffff', tile: '#dfe9e2', needle: '#d7261e' },
  fonts: { body: 'sans', title: 'slab' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 8, card: 10 }, control: { h: 44, touch: 50, pad: 18 } } }
export const samples = { './goods': [
  { name: 'Green olives', price: 16.9, unit: 25 }, { name: 'Feta in oil', price: 21.5, unit: 60 }, { name: 'Potato salad', price: 9.8, unit: 50 }, { name: 'Smoked ham', price: 28, unit: 18 }, { name: 'Aged gouda', price: 24.5, unit: 30 }, { name: 'Hummus', price: 13.2, unit: 40 }, { name: 'Roast peppers', price: 18.4, unit: 35 }, { name: 'Salami', price: 32, unit: 12 }] }
const TUBS = [['Paper', 4], ['Small tub', 12], ['Large tub', 22]], MAX = 1000, rad = d => d * Math.PI / 180

function Dial({ g, tare, size, onSet }) {
  const c = size / 2, R = c - 6, at = v => -90 + v / MAX * 360, p = (r, v) => [c + Math.cos(rad(at(v))) * r, c + Math.sin(rad(at(v))) * r]
  const pull = e => { let v = ((Math.atan2(e.y - c, e.x - c) * 180 / Math.PI + 90 + 360) % 360) / 360 * MAX; if (g > 850 && v < 150) v = MAX; if (g < 150 && v > 850) v = 0; onSet(Math.round(v / 2) * 2) }
  const [nx, ny] = p(R * 0.8, g), [bx, by] = p(-R * 0.18, g)
  return (
    <Draw w={size} h={size} label="Scale, turn the needle" cursor="grab" onDrag={pull} onPress={pull}>
      <Circle cx={c} cy={c} r={R} fill="surface" stroke="accent" strokeW={size * 0.022} />
      {tare > 0 && <Arc cx={c} cy={c} r={R * 0.88} from={-90} to={at(tare)} stroke="needle" strokeW={R * 0.07} />}
      {Array.from({ length: 100 }, (_, i) => { const big = i % 10 === 0, half = i % 5 === 0, [x1, y1] = p(R * 0.93, i * 10), [x2, y2] = p(R * (big ? 0.82 : half ? 0.86 : 0.89), i * 10); return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="text" strokeW={big ? 3 : 1} /> })}
      {Array.from({ length: 10 }, (_, i) => { const [x, y] = p(R * 0.69, i * 100); return <Label key={i} x={x} y={y} base="middle" anchor="center" size={R * 0.115} weight={700} font="slab" color="text">{i ? i * 100 : '1 kg'}</Label> })}
      <Line x1={bx} y1={by} x2={nx} y2={ny} stroke="needle" strokeW={R * 0.028} cap="round" /><Circle cx={c} cy={c} r={R * 0.075} fill="needle" /><Circle cx={c} cy={c} r={R * 0.03} fill="surface" />
    </Draw>
  )
}

export default function DeliScale() {
  const goods = useRecords('./goods')
  const [at, setAt] = useSaved('goods', null)
  const [g, setG] = useSaved('g', 262)
  const [tub, setTub] = useSaved('tub', 1)
  const [slip, setSlip] = useSaved('slip', [{ name: 'Smoked ham', g: 146, sum: 4.09 }, { name: 'Aged gouda', g: 310, sum: 7.6 }])
  const [ask, setAsk] = useSaved('ask', 200)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, a = goods.get(at) ?? goods[0], tare = TUBS[tub][1], net = Math.max(0, g - tare), sum = a ? Math.round(net * a.price / 10) / 100 : 0, diff = net - ask, total = slip.reduce((x, s) => x + s.sum, 0)
  const add = () => { const price = parseFloat(form.price); if (!form.name.trim() || !(price > 0)) return; const f = { name: form.name.trim(), price }; if (form.id) goods.put(form.id, f); else setAt(goods.add({ ...f, unit: 25 })); setForm(null) }
  const size = narrow ? 300 : Math.min(500, screen.height - 270)
  const scale = (
    <Col w={narrow ? 'fill' : 520} gap={0} align="center">
      <Draw w={narrow ? 340 : 500} h={narrow ? 44 : 60}>{({ w, h }) => <><Path d={`M10 4H${w - 10}L${w - 44} ${h * 0.5}H44Z`} fill="muted" /><Rect x={0} y={0} w={w} h={7} r={3} fill="text" /><Rect x={w / 2 - 26} y={h * 0.5} w={52} h={h * 0.5} fill="muted" /></>}</Draw>
      <Dial g={g} tare={tare} size={size} onSet={setG} />
      <Row w="fill" justify="center" gap={8} pad={[18, 0, 0, 0]}>{TUBS.map(([n, w], i) => <Button key={n} size="sm" kind={i === tub ? 'primary' : undefined} onPress={() => { setG(Math.min(MAX, Math.max(0, g - tare + w))); setTub(i) }}>{n}</Button>)}</Row>
    </Col>
  )
  const reading = a && (
    <Col w="fill" gap={narrow ? 12 : 16}>
      <Row w="fill" align="end" gap={16}><Col grow gap={0}><Row gap={6}><Text size="lg" weight={600}>{a.name}</Text><Icon name="edit" size={16} color="muted" label="Change name and price" onPress={() => setForm({ id: a.id, name: a.name, price: String(a.price) })} /></Row><Text color="muted">€{a.price.toFixed(2)} a kilo</Text></Col><Text font="title" size={narrow ? 46 : 64} weight={700} leading={1.05}>€{sum.toFixed(2)}</Text></Row>
      <Row w="fill" bg="tile" radius={10} pad={[18, 14]} gap={14}><Col grow gap={0}><Text weight={700} size={20}>{net} g</Text><Text size="sm" color="muted">{Math.abs(diff) <= 5 ? 'Just what they asked for' : `${Math.abs(diff)} g ${diff > 0 ? 'over' : 'short'}, about ${Math.max(1, Math.round(Math.abs(diff) / a.unit))} ${Math.round(Math.abs(diff) / a.unit) > 1 ? 'pieces or spoons' : 'piece or spoon'}`}</Text></Col><Col gap={2} align="end"><Text size="sm" color="muted">They asked for</Text><Stepper value={ask} min={50} max={950} step={50} onChange={setAsk} /></Col></Row>
      <Button kind="primary" size="lg" wide off={!net} onPress={() => { setSlip([...slip, { name: a.name, g: net, sum }]); setG(tare) }}>Put it on the slip</Button>
    </Col>
  )
  const board = <Grid cols={2} gap={8} w="fill">{goods.map(x => <Row key={x.id} bg={x.id === a?.id ? 'accent' : 'raised'} radius={8} h={50} pad={[14, 0]} gap={8} onPress={() => setAt(x.id)} label={x.name}><Text grow lines={1} weight={600} color={x.id === a?.id ? 'onAccent' : 'text'}>{x.name}</Text>{!narrow && <Text size="sm" color={x.id === a?.id ? 'onAccent' : 'muted'}>{x.price.toFixed(2)}</Text>}</Row>)}<Row border="line" radius={8} h={50} pad={[14, 0]} gap={8} onPress={() => setForm({ name: '', price: '' })} label="Add goods"><Icon name="plus" size={16} color="muted" /><Text color="muted">Add goods</Text></Row></Grid>
  const paper = (
    <Col w="fill" gap={6} border="line" borders="t" pad={[0, 14]}>
      {slip.map((s, i) => <Row key={i} w="fill" gap={10}><Text grow lines={1}>{s.name}</Text><Text color="muted" w={56} align="right">{s.g} g</Text><Text w={64} align="right">€{s.sum.toFixed(2)}</Text><Icon name="close" size={15} color="muted" label={`Take ${s.name} off`} onPress={() => setSlip(slip.filter((_, k) => k !== i))} /></Row>)}
      <Row w="fill" gap={10}><Text grow font="title" size={24} weight={700}>€{total.toFixed(2)}</Text>{slip.length ? <Button onPress={() => setSlip([])}>Paid, next please</Button> : <Text color="muted">The slip is empty</Text>}</Row>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 18] : [44, 32]} justify="center">
      {narrow ? <Col w="fill" gap={20}>{scale}{reading}{board}{paper}</Col> : <Row w="fill" gap={52} align="center">{scale}<Col grow gap={22}>{reading}{board}{paper}</Col></Row>}
      {form && <Dialog title={form.id ? 'Change goods' : 'New goods'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { goods.remove(form.id); setAt(null); setForm(null) }}>Remove</Button>}<Button kind="primary" onPress={add}>Save</Button></>}><Field label="Name" value={form.name} onChange={v => setForm({ ...form, name: v })} /><Field label="Price a kilo" type="number" value={form.price} onChange={v => setForm({ ...form, price: v })} /></Dialog>}
    </Col>
  )
}
