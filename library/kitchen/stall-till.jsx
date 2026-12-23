export const page = { title: 'Stall till', icon: 'store', about: 'Ring it up, give the change, count the day', style: {
  dark: false, colors: { bg: '#12b5a6', surface: '#fffdf4', raised: '#0fa294', line: '#06302d', text: '#06302d', muted: '#0b4d47', accent: '#ff5638', onAccent: '#06302d', bad: '#a8321f' },
  fonts: { body: 'rounded', title: 'terminal' }, radius: { control: 14, card: 18 }, weights: { title: 800, label: 800 }, line: 2 } }
export const samples = {
  './goods': [{ name: 'Bao, pork', price: 5.5, ink: '#ffcf3f' }, { name: 'Bao, mushroom', price: 5, ink: '#ffcf3f' }, { name: 'Three of them', price: 14, ink: '#ffcf3f' }, { name: 'Loaded fries', price: 6.5, ink: '#ff8f5a' }, { name: 'Slaw', price: 3, ink: '#b9e769' }, { name: 'Cucumber', price: 3.5, ink: '#b9e769' }, { name: 'Lemonade', price: 3, ink: '#ffa9c6' }, { name: 'Iced tea', price: 3, ink: '#ffa9c6' }, { name: 'Water', price: 1.5, ink: '#ffa9c6' }],
  './sales': [{ day: today(), at: now() - 52e5, sum: 17.5, how: 'cash', what: { 'Three of them': 1, Cucumber: 1 } }, { day: today(), at: now() - 31e5, sum: 11.5, how: 'card', what: { 'Bao, pork': 1, Slaw: 1, Lemonade: 1 } }, { day: today(), at: now() - 9e5, sum: 8, how: 'card', what: { 'Bao, mushroom': 1, 'Iced tea': 1 } }, { day: today(-1), at: now() - 9e7, sum: 412, how: 'cash', what: {} }] }
const COINS = [50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1], INKS = ['#ffcf3f', '#ff8f5a', '#b9e769', '#ffa9c6', '#fffdf4'], eur = n => n.toFixed(2)
const back = n => { let c = Math.round(n * 10) / 10; return COINS.flatMap(v => { const k = Math.floor(+(c / v).toFixed(4)); c = +(c - k * v).toFixed(2); return k ? [[v, k]] : [] }) }

function Screen({ children }) { return <Col w="fill" bg="#06302d" radius="card" pad={screen.narrow ? [16, 10] : [22, 16]} gap={0}>{children}</Col> }
export default function Till() {
  const goods = useRecords('./goods'), sales = useRecords('./sales', { sort: '-at' }), small = screen.narrow
  const [sale, setSale] = useSaved('sale', { 'Bao, pork': 2, 'Loaded fries': 1 })
  const [given, setGiven] = useState(null)
  const [edit, setEdit] = useState(null)
  const price = n => goods.find(g => g.name === n)?.price ?? 0, lines = Object.entries(sale).filter(([n, q]) => q > 0 && goods.some(g => g.name === n)), sum = lines.reduce((a, [n, q]) => a + q * price(n), 0), count = lines.reduce((a, l) => a + l[1], 0)
  const now1 = sales.where({ day: today() }), taken = now1.reduce((a, s) => a + s.sum, 0), cash = now1.filter(s => s.how === 'cash').reduce((a, s) => a + s.sum, 0), sold = {}; now1.forEach(s => Object.entries(s.what).forEach(([n, q]) => { sold[n] = (sold[n] ?? 0) + q }))
  const ring = (n, d) => { setGiven(null); setSale({ ...sale, [n]: Math.max(0, (sale[n] ?? 0) + d) }) }, done = how => { if (sum) sales.add({ day: today(), at: now(), sum: +sum.toFixed(2), how, what: Object.fromEntries(lines) }); setSale({}); setGiven(null) }
  const notes = [...new Set([Math.ceil(sum), Math.ceil(sum / 5) * 5, Math.ceil(sum / 10) * 10, Math.ceil(sum / 20) * 20, 50])].filter(v => v >= sum && v > 0).slice(0, 5), change = given === null ? 0 : given - sum, Flow = small ? Col : Row, e = edit && (goods.get(edit) ?? null)
  const Big = ({ children, onPress, bg = 'surface', h = 62, label }) => <Row grow h={h} justify="center" radius="control" bg={bg} border="line" borderW={2} shadow={{ y: 4, blur: 0, color: '#06302d' }} onPress={onPress} label={label}>{children}</Row>
  return (
    <Flow w="fill" minH={screen.height} gap={small ? 16 : 28} pad={small ? 12 : 28} align="stretch">
      {e && <Dialog title="On the board" onClose={() => setEdit(null)} actions={<><Button kind="danger" onPress={() => { goods.remove(edit); setEdit(null) }}>Take it off</Button><Button kind="primary" onPress={() => setEdit(null)}>Done</Button></>}><Input label="Name" value={e.name} onChange={name => goods.put(edit, { name })} /><Row w="fill"><Text grow>Price €{eur(e.price)}</Text><Stepper value={e.price} min={0.5} step={0.5} onChange={p => goods.put(edit, { price: p })} /></Row><Row gap={8}>{INKS.map(c => <Col key={c} w={36} h={36} radius={10} bg={c} border="line" borderW={c === e.ink ? 4 : 1} label="Colour" onPress={() => goods.put(edit, { ink: c })}><Text> </Text></Col>)}</Row></Dialog>}
      <Col grow={!small} gap={small ? 12 : 20}>
        <Grid cols={3} gap={small ? 9 : 16}>
          {goods.map(g => { const q = sale[g.name] ?? 0; return (
            <Stack key={g.id} w="fill" h={small ? 92 : Math.max(120, (screen.height - 220) / Math.ceil((goods.length + 1) / 3) - 16)} radius="card" bg={edit === 'on' ? 'surface' : g.ink} border="line" borderW={2} shadow={{ y: 5, blur: 0, color: '#06302d' }} onPress={() => edit === 'on' ? setEdit(g.id) : ring(g.name, 1)} label={`${g.name}, ${eur(g.price)}`} press={{ opacity: 0.8 }}>
              <Col w="fill" h="fill" pad={small ? 10 : 16} justify="between"><Text size={small ? 15 : 22} weight={800} leading={1.12} lines={2}>{g.name}</Text><Text size={small ? 15 : 20} weight={700}>{eur(g.price)}</Text></Col>
              {q > 0 && <Row w="fill" h="fill" pad={small ? 8 : 12} justify="end" align="end"><Stack w={small ? 34 : 48} h={small ? 34 : 48} radius={24} bg="text" align="center" justify="center"><Text size={small ? 17 : 24} weight={800} color="surface">{q}</Text></Stack></Row>}
            </Stack>) })}
          {goods.length < 15 && <Row w="fill" h={small ? 92 : 80} justify="center" radius="card" border="line" borderW={2} gap={8} onPress={() => setEdit(goods.add({ name: `Dish ${goods.length + 1}`, price: 5, ink: INKS[goods.length % 5] }))}><Icon name="plus" /><Text weight={800}>{small ? 'New' : 'New dish'}</Text></Row>}
        </Grid>
        {!small && <Space />}
        <Row w="fill" gap={small ? 10 : 18} wrap><Text weight={800} size={18}>Today €{eur(taken)}</Text><Text weight={700} color="muted">{now1.length} {now1.length === 1 ? 'sale' : 'sales'}, €{eur(cash)} cash</Text>{!small && <Text weight={700} color="muted" grow lines={1}>{Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 1).map(([n, q]) => `${q} ${n.toLowerCase()}`)}</Text>}{sales[0] && <Button size="sm" kind="quiet" color="text" icon="undo" onPress={() => { setSale(sales[0].what); sales.remove(sales[0].id) }}>Undo last sale</Button>}<Button size="sm" kind="quiet" color="text" icon="edit" onPress={() => setEdit(edit === 'on' ? null : 'on')}>{edit === 'on' ? 'Back to selling' : 'Change prices'}</Button></Row>
      </Col>
      <Col w={small ? 'fill' : 400} gap={small ? 12 : 16}>
        <Screen><Text size={small ? 20 : 24} font="terminal" color="#7dffd0">{given === null ? `${count} ${count === 1 ? 'ITEM' : 'ITEMS'}` : `CHANGE FROM ${eur(given)}`}</Text><Text size={small ? 72 : 104} font="terminal" color="#7dffd0" leading={0.9} align="end" w={small ? screen.width - 60 : 352}>{eur(given === null ? sum : change)}</Text></Screen>
        <Col bg="surface" radius="card" border="line" borderW={2} pad={[16, 8]} gap={0} grow={!small} minH={small ? undefined : 180}>
          {given !== null && change > 0 ? back(change).map(([v, k]) => <Row key={v} w="fill" h={44} gap={12}><Stack w={v > 2 ? 58 : 36} h={v > 2 ? 32 : 36} radius={v > 2 ? 5 : 18} bg={{ 50: '#f0a050', 20: '#8fb4e8', 10: '#f29a94', 5: '#c9cfc4', 2: '#e6e0c8', 1: '#ecd9a0', 0.5: '#e8c350', 0.2: '#e8c350', 0.1: '#e8c350' }[v]} border="line" align="center" justify="center"><Text size={14} weight={800}>{v < 1 ? `${Math.round(v * 100)}c` : v}</Text></Stack><Text size={20} weight={800}>× {k}</Text></Row>)
            : lines.map(([n, q]) => <Row key={n} w="fill" h={44} gap={8}><Text w={22} size={18} weight={800}>{q}</Text><Text grow weight={700} size={17} lines={1}>{n}</Text><Text weight={700}>{eur(q * price(n))}</Text><Button size="sm" kind="quiet" color="text" icon="minus" label={`One less ${n}`} onPress={() => ring(n, -1)} /></Row>)}
          {!lines.length && <Row h={60}><Text color="muted" weight={700}>Next, please</Text></Row>}
        </Col>
        {sum > 0 && (given === null ? <><Row w="fill" gap={10}>{notes.map(v => <Big key={v} onPress={() => setGiven(v)} label={`Given ${v}`}><Text size={22} weight={800}>{v}</Text></Big>)}</Row><Row w="fill" gap={10}><Big bg="accent" h={72} onPress={() => done('card')}><Text size={22} weight={800}>Card</Text></Big><Row onPress={() => setSale({})} pad={[14, 0]} h={72}><Text weight={800}>Clear</Text></Row></Row></>
          : <Row w="fill" gap={10}><Big bg="accent" h={72} onPress={() => done('cash')}><Text size={22} weight={800}>Paid in cash</Text></Big><Row onPress={() => setGiven(null)} pad={[14, 0]} h={72}><Text weight={800}>Back</Text></Row></Row>)}
      </Col>
    </Flow>
  )
}
