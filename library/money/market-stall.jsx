export const page = { title: 'Market Stall', icon: 'basket', about: 'Tally what sells on market day, in chalk', style: {
  dark: true, colors: { bg: '#25282b', surface: '#2d3135', raised: '#383d42', line: '#5a6066', text: '#f4f2ea', muted: '#a9adab', accent: '#ffe27a', onAccent: '#25282b', blue: '#9fd8ef', pink: '#ffb3b8' },
  fonts: { body: 'hand', title: 'hand' }, sizes: { xs: 15, sm: 18, md: 21, lg: 25, xl: 30 }, radius: { control: 4, card: 0 }, control: { h: 40, touch: 48, pad: 14 } } }
export const samples = { './wares': [
  { name: 'Raspberry jam', price: 5.5, cost: 1.9, stock: 36, sold: 17 }, { name: 'Lime marmalade', price: 5.5, cost: 1.7, stock: 24, sold: 9 }, { name: 'Pear chutney', price: 6, cost: 2.1, stock: 18, sold: 13 },
  { name: 'Honey, 500 g', price: 9, cost: 4.4, stock: 20, sold: 11 }, { name: 'Gift box of three', price: 16, cost: 6.8, stock: 12, sold: 4 }, { name: 'Beeswax candle', price: 7, cost: 2.6, stock: 15, sold: 6 },
] }
const fmt = n => n.toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }), jit = i => { const x = Math.sin(i * 78.2) * 9341.7; return (x - Math.floor(x) - 0.5) * 4 }

// Strokes in fives, the fifth across the other four, never quite straight.
function Tally({ n, seed }) {
  return (
    <Draw w="fill" h={screen.narrow ? 40 : 46} label={`${n} sold`}>
      {({ w }) => { const g = Math.min(60, w / Math.max(4, Math.ceil(n / 5))); return Array.from({ length: n }, (_, i) => { const at = Math.floor(i / 5) * g + 5, k = i % 5, s = Math.min(9, g / 6), j = jit(i + seed); return k < 4 ? <Line key={i} x1={at + k * s + j * 0.6} y1={6 + j} x2={at + k * s - j * 0.4} y2={34 + j} stroke="text" strokeW={2.4} opacity={0.9} /> : <Line key={i} x1={at - 5} y1={29 + j} x2={at + 4 * s} y2={11 - j} stroke="text" strokeW={2.4} opacity={0.9} /> }) }}
    </Draw>
  )
}

export default function MarketStall() {
  const wares = useRecords('./wares')
  const [pitch, setPitch] = useSaved('pitch', 35)
  const [where, setWhere] = useSaved('where', 'Saturday market, Hexham')
  const [last, setLast] = useState([])
  const [edit, setEdit] = useState(null)
  const narrow = screen.narrow, took = wares.reduce((a, w) => a + w.sold * w.price, 0), made = wares.reduce((a, w) => a + w.sold * (w.price - w.cost), 0) - pitch
  const sell = w => { if (w.sold < w.stock) { wares.put(w.id, { sold: w.sold + 1 }); setLast([...last, w.id].slice(-30)) } }
  const undo = () => { const w = wares.get(last.at(-1)); if (w) wares.put(w.id, { sold: Math.max(0, w.sold - 1) }); setLast(last.slice(0, -1)) }
  const save = () => { const n = k => Math.max(0, parseFloat(edit[k]) || 0); if (!edit.name.trim()) return; const f = { name: edit.name.trim(), price: n('price'), cost: n('cost'), stock: Math.round(n('stock')) }; if (edit.id) wares.put(edit.id, f); else wares.add({ ...f, sold: 0 }); setEdit(null) }
  const Ware = ({ w, i }) => {
    const left = w.stock - w.sold
    return (
      <Col w="fill" gap={narrow ? 0 : 4} pad={[0, 10, 0, 6]} border="line" borders="t" borderW={2} onPress={() => sell(w)} label={`Sell ${w.name}`} hover={{ bg: 'surface' }} opacity={left ? 1 : 0.5}>
        <Row w="fill" gap={10}><Text size={narrow ? 25 : 31} weight={600} grow lines={1} leading={1.1}>{w.name}</Text><Text size={narrow ? 25 : 31} weight={600} color="accent">£{fmt(w.price)} </Text><Icon name="edit" size={16} color="muted" label={`Change ${w.name}`} onPress={() => setEdit({ ...w, price: String(w.price), cost: String(w.cost), stock: String(w.stock) })} /></Row>
        <Row w="fill" gap={12} align="end"><Tally n={w.sold} seed={i * 40} /><Text color={left < 4 ? 'pink' : 'muted'} lines={1}>{left ? `${left} left` : 'sold out'}</Text></Row>
      </Col>
    )
  }
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [18, 18] : [60, 36]} gap={narrow ? 14 : 30} justify="between">
      <Row w="fill" gap={20} align="end">
        <Entry grow label="Where and when" size={narrow ? 30 : 52} weight={700} value={where} onChange={setWhere} />
        <Button kind="outline" icon="undo" label="Take back the last sale" off={!last.length} onPress={undo}>{narrow ? null : 'Take back'}</Button>
        <Button kind="outline" icon="plus" label="Add a ware" onPress={() => setEdit({ name: '', price: '', cost: '', stock: '10' })} />
      </Row>
      <Grid cols={narrow ? 1 : 2} gap={narrow ? [0, 10] : [70, 36]}>{wares.map((w, i) => <Ware key={w.id} w={w} i={i} />)}</Grid>
      {!wares.length && <Text size={30} color="muted">The board is empty. Add what you brought.</Text>}
      <Row w="fill" gap={narrow ? 14 : 60} align="end" pad={[0, 14, 0, 0]} border="text" borders="t" borderW={3}>
        <Col gap={0}><Text color="muted">taken</Text><Text size={narrow ? 46 : 84} weight={700} leading={0.95} color="accent">£{fmt(took)} </Text></Col>
        <Col gap={0}><Text color="muted">pitch £</Text><Entry w={narrow ? 60 : 90} type="number" label="Pitch" size={narrow ? 32 : 46} value={String(pitch)} onChange={v => setPitch(Math.max(0, parseFloat(v) || 0))} /></Col>
        <Space />
        <Col gap={0} align="end"><Text color="muted">{made >= 0 ? 'in your pocket' : 'still behind'}</Text><Text size={narrow ? 38 : 64} weight={700} leading={1} color={made >= 0 ? 'blue' : 'pink'}>£{fmt(Math.abs(Math.round(made * 100) / 100))} </Text></Col>
      </Row>
      {edit && (
        <Dialog title={edit.id ? 'Change this ware' : 'A new ware'} onClose={() => setEdit(null)} actions={<>{edit.id && <Button kind="danger" onPress={() => { wares.remove(edit.id); setEdit(null) }}>Delete</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
          <Field label="Name" value={edit.name} onChange={v => setEdit({ ...edit, name: v })} />
          <Row w="fill" gap={12}>{[['price', 'Price'], ['cost', 'Costs you'], ['stock', 'Brought']].map(([k, t]) => <Field key={k} label={t} type="number" value={edit[k]} onChange={v => setEdit({ ...edit, [k]: v })} />)}</Row>
        </Dialog>
      )}
    </Col>
  )
}
