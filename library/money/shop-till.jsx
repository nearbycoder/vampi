export const page = { title: 'Shop Till', icon: 'store', about: 'Ring up a sale and give the right change', style: {
  dark: false, colors: { bg: '#8fc9b9', surface: '#fdf6e3', raised: '#f3e7c6', line: '#e0d0a4', text: '#20302b', muted: '#5f6d62', accent: '#d8482b', onAccent: '#fff8ea', body: '#6fae9d', glass: '#10241f', glow: '#7dffb2' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 10, card: 18 } } }
export const samples = {
  './goods': [{ name: 'Sourdough', price: 5.2 }, { name: 'Baguette', price: 2.4 }, { name: 'Croissant', price: 2.1 }, { name: 'Cinnamon bun', price: 2.8 }, { name: 'Rye loaf', price: 4.6 }, { name: 'Cheese roll', price: 3.9 }, { name: 'Lemon tart', price: 4.2 }, { name: 'Coffee', price: 2.9 }, { name: 'Orange juice', price: 3.5 }],
  './sales': [{ day: today(), sum: 12.4, items: 4 }, { day: today(), sum: 5.2, items: 1 }, { day: today(), sum: 8.7, items: 3 }, { day: today(), sum: 21.3, items: 6 }] }
const MONEY = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10], fmt = n => n.toFixed(2), cents = n => Math.round(n * 100)
const name = c => c >= 100 ? '€' + c / 100 : c + 'c'
const change = c => MONEY.flatMap(m => { const n = Math.floor(c / m); c -= n * m; return Array.from({ length: n }, () => m) })

function Cash({ c }) {
  return c >= 500
    ? <Stack w={62} h={34} radius={3} bg={{ 5000: '#e9a25b', 2000: '#7ea7d8', 1000: '#e2837b', 500: '#a3aaa5' }[c]} align="center" justify="center" enter="rise"><Text size="sm" weight={800} color="#20302b">{name(c)}</Text></Stack>
    : <Stack w={36} h={36} radius={18} bg={c >= 100 ? '#e5c35c' : '#d99a5b'} border="#8a6a2a" borderW={1.5} align="center" justify="center" enter="rise"><Text size={11} weight={800} color="#20302b">{name(c)}</Text></Stack>
}

export default function ShopTill() {
  const goods = useRecords('./goods'), sales = useRecords('./sales')
  const [bag, setBag] = useState([])
  const [paid, setPaid] = useState(null)
  const [edit, setEdit] = useState(false)
  const [word, setWord] = useState('')
  const [price, setPrice] = useState('')
  const narrow = screen.narrow, sum = bag.reduce((a, b) => a + b.n * b.price, 0), n = bag.reduce((a, b) => a + b.n, 0)
  const day = sales.where({ day: today() }), done = paid !== null
  const put = g => { const l = done ? [] : bag; setPaid(null); setBag(l.some(b => b.id === g.id) ? l.map(b => b.id === g.id ? { ...b, n: b.n + 1 } : b) : [...l, { id: g.id, name: g.name, price: g.price, n: 1 }]) }
  const less = id => { if (!done) setBag(bag.map(b => b.id === id ? { ...b, n: b.n - 1 } : b).filter(b => b.n > 0)) }
  const pay = c => { if (sum > 0 && !done && c >= cents(sum)) { setPaid(c); sales.add({ day: today(), sum: cents(sum) / 100, items: n }) } }
  const add = () => { const p = parseFloat(price); if (word.trim() && p > 0) { goods.add({ name: word.trim(), price: p }); setWord(''); setPrice('') } }
  const back = done ? paid - cents(sum) : 0
  const window = (
    <Row w="fill" h={narrow ? 86 : 118} pad={[22, 0]} bg="glass" radius={12} border="#3d6b5e" borderW={4}>
      <Text font="terminal" size={narrow ? 22 : 28} color="glow" grow>{done ? 'CHANGE' : n ? `${n} ITEM${n > 1 ? 'S' : ''}` : 'READY'}</Text>
      <Text font="terminal" size={narrow ? 64 : 92} color="glow" leading={1} lines={1}>{fmt(done ? back / 100 : sum)}</Text>
    </Row>
  )
  const keys = (
    <Grid cols={3} gap={narrow ? 8 : 12} w="fill">
      {goods.map(g => (
        <Col key={g.id} h={narrow ? 66 : 110} pad={narrow ? 10 : 14} gap={0} justify="between" bg="surface" radius={10} shadow={{ y: 4, blur: 0, color: '#3f7a69' }} hover={{ bg: 'raised' }} onPress={() => edit ? goods.remove(g.id) : put(g)} label={edit ? `Remove ${g.name}` : g.name}>
          <Text weight={800} size={narrow ? 13 : 16} lines={1}>{g.name}</Text>
          <Row w="fill"><Text color="muted" weight={600} grow>{fmt(g.price)}</Text>{edit && <Icon name="trash" size={16} color="accent" />}</Row>
        </Col>
      ))}
    </Grid>
  )
  const tape = (
    <Col w="fill" grow={!narrow} minH={narrow ? 150 : 300} bg="surface" radius={[6, 6, 0, 0]} pad={[20, 18]} gap={6}>
      {bag.map(b => <Row key={b.id} w="fill" minH={30} gap={8} onPress={() => less(b.id)} label={`One ${b.name} less`}><Text w={26} weight={800}>{b.n}</Text><Text grow lines={1}>{b.name}</Text><Text lines={1}>{fmt(b.n * b.price)}</Text></Row>)}
      {!bag.length && <Text color="muted">Tap what the customer takes. Tap a line here to take one off.</Text>}
      {done && <Col w="fill" gap={8} pad={[0, 12, 0, 0]} border="line" borders="t" borderW={2}><Text weight={800}>{back ? `Give back ${fmt(back / 100)}` : 'Paid exactly'}</Text><Row gap={6} wrap>{change(back).map((c, i) => <Cash key={i} c={c} />)}</Row></Col>}
    </Col>
  )
  const quick = [...new Set([cents(sum), Math.ceil(sum / 5) * 500, 1000, 2000, 5000])].filter(c => c >= cents(sum) && c > 0).sort((a, b) => a - b).slice(0, 4)
  const pays = done
    ? <Button kind="primary" size="lg" wide h={56} onPress={() => { setBag([]); setPaid(null) }}>Next customer</Button>
    : <Grid cols={4} gap={8} w="fill">{quick.map((c, i) => <Button key={c} kind={i ? 'plain' : 'primary'} size="lg" wide h={56} onPress={() => pay(c)}>{c === cents(sum) ? 'Exact' : '€' + c / 100}</Button>)}</Grid>
  const foot = (
    <Row w="fill" gap={10}>
      <Text weight={700} grow lines={1}>Today €{fmt(day.reduce((a, s) => a + s.sum, 0))}, {day.length} {day.length === 1 ? 'sale' : 'sales'}</Text>
      <Button size="sm" kind={edit ? 'primary' : 'outline'} icon="edit" onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Goods'}</Button>
    </Row>
  )
  const more = edit && <Row w="fill" gap={8}><Input grow placeholder="New item" value={word} onChange={setWord} onEnter={add} /><Input w={90} type="number" placeholder="Price" value={price} onChange={setPrice} onEnter={add} /><Button kind="primary" icon="plus" label="Add item" onPress={add} /></Row>
  return narrow
    ? <Col w="fill" minH={screen.height} pad={14} gap={12}>{window}{keys}{more}{pays}{tape}{foot}</Col>
    : <Row w="fill" minH={screen.height} pad={[44, 36]} gap={0} justify="center" align="center">
      <Col w={680} bg="body" radius={[24, 0, 0, 24]} pad={26} gap={20} h={660}>{window}{keys}{more}<Space />{foot}</Col>
      <Col w={360} bg="#5b9a89" radius={[0, 24, 24, 0]} pad={26} gap={14} h={660}>{tape}{sum > 0 && pays}</Col>
    </Row>
}
