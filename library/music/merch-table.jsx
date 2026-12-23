export const page = { title: 'Merch table', icon: 'shirt', about: 'Sell with one press, count the till at the end', style: {
  dark: false, colors: { bg: '#1b3ee0', surface: '#fff6e4', raised: '#f3e4c4', line: '#1b3ee0', text: '#1b3ee0', muted: '#5167c4', accent: '#ff5436', onAccent: '#fff6e4', bad: '#d5290d' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { md: 15 }, radius: { control: 0, card: 0 }, line: 2 } }
export const samples = {
  './goods': [{ name: 'Lantern shirt', price: 25, art: 0, stock: { S: 6, M: 11, L: 9, XL: 3 } }, { name: 'Tour shirt', price: 25, art: 1, stock: { S: 2, M: 7, L: 5, XL: 0 } }, { name: 'LP, Old Weather', price: 22, art: 2, stock: { One: 18 } }, { name: 'Tote bag', price: 12, art: 3, stock: { One: 14 } }, { name: 'Tape', price: 9, art: 4, stock: { One: 21 } }, { name: 'Poster, signed', price: 15, art: 5, stock: { One: 8 } }],
  './sales': [['s1', 'M', 25, 'Card'], ['s3', 'One', 22, 'Card'], ['s1', 'L', 25, 'Cash'], ['s5', 'One', 9, 'Cash']].map(([good, size, price, how], i) => ({ good, size, price, how, at: i })) }

// Six little prints: one shape, two inks.
function Print({ art, h }) {
  const a = '#1b3ee0', b = '#ff5436'
  return (
    <Draw w="fill" h={h}>{({ w }) => { const c = w / 2, m = h / 2, k = h / 150, at = (x, y) => `${c + x * k} ${m + y * k}`
      if (art < 2) return <><Path d={`M${at(-26, -60)}L${at(-66, -40)}L${at(-54, -8)}L${at(-40, -14)}L${at(-40, 62)}L${at(40, 62)}L${at(40, -14)}L${at(54, -8)}L${at(66, -40)}L${at(26, -60)}Q${at(0, -42)} ${at(-26, -60)}Z`} fill={art ? b : a} strokeW={0} />{art ? [0, 1, 2, 3].map(i => <Rect key={i} x={c - 22 * k} y={m + (-18 + i * 11) * k} w={(44 - i * 9) * k} h={6 * k} fill="surface" />) : <><Circle cx={c} cy={m} r={17 * k} fill={b} /><Rect x={c - 3 * k} y={m - 30 * k} w={6 * k} h={12 * k} fill={b} /></>}</>
      if (art === 2) return <><Circle cx={c + 24 * k} cy={m} r={54 * k} fill={a} /><Circle cx={c + 24 * k} cy={m} r={18 * k} fill={b} /><Rect x={c - 78 * k} y={m - 58 * k} w={104 * k} h={116 * k} fill={b} /><Circle cx={c - 26 * k} cy={m} r={30 * k} fill="surface" /></>
      if (art === 3) return <><Path d={`M${at(-22, -30)}V${m - 44 * k}Q${at(0, -78)} ${at(22, -44)}V${m - 30 * k}`} stroke={a} strokeW={6 * k} /><Rect x={c - 44 * k} y={m - 32 * k} w={88 * k} h={92 * k} fill={a} /><Path d={`M${at(-26, 30)}L${at(0, -12)}L${at(26, 30)}Z`} fill={b} strokeW={0} /></>
      if (art === 4) return <><Rect x={c - 62 * k} y={m - 40 * k} w={124 * k} h={80 * k} r={6 * k} fill={b} /><Rect x={c - 38 * k} y={m - 18 * k} w={76 * k} h={30 * k} r={15 * k} fill="surface" /><Circle cx={c - 22 * k} cy={m - 3 * k} r={9 * k} fill={a} /><Circle cx={c + 22 * k} cy={m - 3 * k} r={9 * k} fill={a} /></>
      return <><Rect x={c - 44 * k} y={m - 60 * k} w={88 * k} h={120 * k} fill={a} />{[0, 1, 2].map(i => <Arc key={i} cx={c} cy={m + 34 * k} r={(14 + i * 15) * k} from={180} to={360} stroke={b} strokeW={8 * k} cap="butt" />)}</> }}</Draw>)
}
export default function MerchTable() {
  const goods = useRecords('./goods'), sales = useRecords('./sales'), n = screen.narrow
  const [how, setHow] = useSaved('how', 'Card')
  const [edit, setEdit] = useState(null)
  const total = sales.reduce((a, s) => a + s.price, 0), cash = sales.filter(s => s.how === 'Cash').reduce((a, s) => a + s.price, 0), last = sales.at(-1), nameOf = s => goods.get(s.good)?.name ?? 'Something'
  const sell = (g, size) => { if (g.stock[size] > 0) { goods.put(g.id, { stock: { ...g.stock, [size]: g.stock[size] - 1 } }); sales.add({ good: g.id, size, price: g.price, how, at: now() }) } }
  const undo = () => { const g = goods.get(last.good); if (g) goods.put(g.id, { stock: { ...g.stock, [last.size]: (g.stock[last.size] ?? 0) + 1 } }); sales.remove(last.id) }
  const one = goods.get(edit)
  return (
    <Col w="fill" minH={screen.height} gap={n ? 12 : 16} pad={n ? 12 : 24}>
      <Row w="fill" gap={n ? 10 : 24} pad={n ? 0 : [4, 0]}>
        <Col grow gap={0}><Text font="title" size={n ? 40 : 60} color="#fff6e4" leading={1}>${total}</Text><Text color="#cdd6ff" size={n ? 'sm' : 'md'}>{sales.length} sold, ${cash} of it cash</Text></Col>
        {last && !n && <Button kind="outline" color="#fff6e4" border="#8ea0f5" hover={{ bg: '#3654e6' }} icon="undo" onPress={undo}>Take back {nameOf(last).toLowerCase()}</Button>}
        <Row gap={0} border="#fff6e4" borderW={2}>{['Card', 'Cash'].map(k => <Row key={k} h={n ? 44 : 48} pad={[n ? 14 : 22, 0]} bg={how === k ? '#fff6e4' : undefined} onPress={() => setHow(k)} label={`Pay by ${k}`}><Text weight={700} size="lg" color={how === k ? '#1b3ee0' : '#fff6e4'}>{k}</Text></Row>)}</Row>
      </Row>
      <Grid cols={n ? 2 : 3} gap={n ? 8 : 14}>
        {goods.map(g => { const sizes = Object.entries(g.stock), left = sizes.reduce((a, [, v]) => a + v, 0); return (
          <Col key={g.id} bg="surface" pad={n ? 10 : 16} gap={n ? 8 : 10} opacity={left ? 1 : 0.7}>
            <Row w="fill" gap={6} align="start"><Col grow gap={0} onPress={() => setEdit(g.id)} label={`Change ${g.name}`}><Text font="title" size={n ? 14 : 19} lines={1}>{g.name}</Text><Text size="sm" color={left && left < 6 ? 'bad' : 'muted'}>{left ? `${left} left` : 'Sold out'}</Text></Col><Text font="title" size={n ? 16 : 24} color="accent">${g.price}</Text></Row>
            <Print art={g.art} h={n ? 96 : 150} />
            <Row w="fill" gap={n ? 4 : 6}>{sizes.map(([size, v]) => <Col key={size} grow h={n ? 46 : 50} align="center" justify="center" gap={0} bg={v ? 'text' : 'raised'} onPress={v ? () => sell(g, size) : undefined} press={{ bg: 'accent' }} label={`Sell ${g.name} ${size}`}><Text weight={700} size={n ? 14 : 17} color={v ? 'surface' : 'muted'} leading={1.1}>{size === 'One' ? 'Sell' : size}</Text>{size !== 'One' && <Text size={11} color={v ? '#cdd6ff' : 'muted'} leading={1.1}>{v}</Text>}</Col>)}</Row>
          </Col>) })}
      </Grid>
      <Row w="fill" gap={8} wrap>{n && last && <Button icon="undo" onPress={undo}>Take back</Button>}{!n && <Space />}<Button icon="plus" onPress={() => setEdit(goods.add({ name: 'New item', price: 10, art: goods.length % 6, stock: { One: 10 } }))}>Add an item</Button>{!!sales.length && <Button onPress={() => { app.copy(goods.map(g => `${g.name}: ${sales.filter(s => s.good === g.id).length} sold`).join('\n') + `\nTotal ${total}, cash ${cash}`); sales.forEach(s => sales.remove(s.id)); app.notify('Night closed, totals copied') }}>Close the night</Button>}</Row>
      {one && <Dialog title="What is on the table" onClose={() => setEdit(null)} actions={<><Button kind="danger" icon="trash" onPress={() => { goods.remove(one.id); setEdit(null) }}>Remove</Button><Button kind="primary" onPress={() => setEdit(null)}>Done</Button></>}>
        <Row w="fill" gap={8}><Input grow label="Name" value={one.name} onChange={name => goods.put(one.id, { name })} /><Input w={80} type="number" label="Price" value={String(one.price)} onChange={v => goods.put(one.id, { price: Math.max(0, Number(v) || 0) })} /></Row>
        <Choice value={one.stock.One === undefined ? 'Sizes' : 'One'} options={[{ value: 'One', label: 'One size' }, { value: 'Sizes', label: 'S to XL' }]} onChange={v => goods.put(one.id, { stock: v === 'One' ? { One: 10 } : { S: 5, M: 5, L: 5, XL: 5 } })} />
        {Object.entries(one.stock).map(([k, v]) => <Row key={k} w="fill"><Text grow weight={600}>{k === 'One' ? 'In stock' : k}</Text><Stepper value={v} onChange={x => goods.put(one.id, { stock: { ...one.stock, [k]: x } })} /></Row>)}</Dialog>}
    </Col>
  )
}
