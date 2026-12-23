export const page = { title: 'Table Receipt', icon: 'receipt', about: 'Tap each dish to whoever ate it', style: {
  dark: false, colors: { bg: '#c8372d', surface: '#fffdf8', raised: '#f1ece2', line: '#cfc7b8', text: '#1c1a17', muted: '#6f685d', accent: '#1c1a17', onAccent: '#fffdf8', cloth: '#b32c23' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 3, card: 0 }, chart: ['#1d6fd1', '#e08a00', '#17875a', '#a33a9b', '#d2452f', '#4d5b6b'] } }
export const samples = {
  './people': [{ id: 'p1', name: 'Nadia' }, { id: 'p2', name: 'Owen' }, { id: 'p3', name: 'Mei' }, { id: 'p4', name: 'Luca' }],
  './dishes': [
    { id: 'd1', name: 'Burrata, peas', price: 14, by: ['p1', 'p3'] }, { id: 'd2', name: 'Rigatoni', price: 18.5, by: ['p2'] }, { id: 'd3', name: 'Sea bream', price: 26, by: ['p1'] },
    { id: 'd4', name: 'Aubergine', price: 17, by: ['p3'] }, { id: 'd5', name: 'Veal chop', price: 31, by: ['p4'] }, { id: 'd6', name: 'Nero d\u2019Avola', price: 38, by: ['p1', 'p2', 'p4'] }, { id: 'd7', name: 'Tiramisu', price: 9, by: [] },
  ] }
const fmt = n => n.toFixed(2)

function Tear({ up }) {
  return <Draw w="fill" h={9}>{({ w }) => { const n = Math.round(w / 12), s = w / n; return <Poly closed fill="surface" points={[[0, up ? 9 : 0], ...Array.from({ length: n * 2 + 1 }, (_, i) => [i * s / 2, i % 2 ? (up ? 1 : 8) : (up ? 9 : 0)]), [w, up ? 9 : 0]]} /> }}</Draw>
}

export default function TableReceipt() {
  const people = useRecords('./people'), dishes = useRecords('./dishes')
  const [tip, setTip] = useSaved('tip', 12)
  const [who, setWho] = useState('p1')
  const [name, setName] = useState('')
  const [dish, setDish] = useState('')
  const [price, setPrice] = useState('')
  const { chart } = useStyle(), narrow = screen.narrow, Frame = narrow ? Col : Row
  const ink = id => chart[Math.max(0, people.findIndex(p => p.id === id)) % chart.length]
  const sum = dishes.reduce((a, d) => a + d.price, 0), here = d => d.by.filter(b => people.get(b))
  const owes = id => dishes.reduce((a, d) => a + (d.by.includes(id) ? d.price / here(d).length : 0), 0) * (1 + tip / 100)
  const open = dishes.filter(d => !here(d).length)
  const toggle = d => { if (people.get(who)) dishes.put(d.id, { by: d.by.includes(who) ? d.by.filter(b => b !== who) : [...here(d), who] }) }
  const addDish = () => { const n = parseFloat(price); if (dish.trim() && n > 0) { dishes.add({ name: dish.trim(), price: n, by: [] }); setDish(''); setPrice('') } }
  const addWho = () => { if (name.trim()) { setWho(people.add({ name: name.trim() })); setName('') } }
  const Dots = () => <Row w="fill" h={1} border="muted" borders="t" borderW={1} opacity={0.5} />
  const paper = (
    <Col w={narrow ? 'fill' : 400} gap={0}>
      <Tear up />
      <Col w="fill" bg="surface" pad={[26, 20]} gap={9}>
        <Text size={24} weight={700} align="center" w="fill">Trattoria Rosa</Text>
        <Text color="muted" align="center" w="fill">Table 7, {today()}</Text>
        <Dots />
        {dishes.map(d => (
          <Row key={d.id} w="fill" minH={narrow ? 40 : 32} gap={8} onPress={() => toggle(d)} label={`${d.name}, ${fmt(d.price)}`} hover={{ bg: 'raised' }}>
            <Row w={62} gap={3}>{here(d).map(b => <Col key={b} w={12} h={12} radius={6} bg={ink(b)} />)}{!here(d).length && <Text size={12} color="#b32c23">whose?</Text>}</Row>
            <Text grow lines={1} size={16}>{d.name}</Text>
            <Text size={16} lines={1}>{fmt(d.price)}</Text>
            <Icon name="close" size={13} color="muted" label={`Remove ${d.name}`} onPress={() => dishes.remove(d.id)} />
          </Row>
        ))}
        <Row w="fill" gap={8}><Entry grow label="Dish" placeholder="Add a dish" value={dish} onChange={setDish} onEnter={addDish} /><Entry w={70} align="right" type="number" label="Price" placeholder="0.00" value={price} onChange={setPrice} onEnter={addDish} /><Icon name="plus" size={18} label="Add dish" onPress={addDish} /></Row>
        <Dots />
        <Row w="fill"><Text grow>Food and drink</Text><Text>{fmt(sum)}</Text></Row>
        <Row w="fill" gap={8}><Text grow>Tip {tip}%</Text><Stepper value={tip} step={1} max={30} onChange={setTip} /><Text w={64} align="right">{fmt(sum * tip / 100)}</Text></Row>
        <Row w="fill" align="baseline"><Text size={20} weight={700} grow>TOTAL</Text><Text size={30} weight={700}>{fmt(sum * (1 + tip / 100))}</Text></Row>
      </Col>
      <Tear />
    </Col>
  )
  const folk = (
    <Col w={narrow ? 'fill' : undefined} grow={!narrow} maxW={440} gap={narrow ? 8 : 12}>
      {!narrow && <Text size={44} weight={700} color="surface" leading={1.05}>Who had what</Text>}
      <Text color="surface">{open.length ? `Pick a person, then tap their dishes. ${open.length} still open.` : 'Every dish has an owner.'}</Text>
      <Grid cols={narrow ? 2 : 1} gap={8}>
        {people.map(p => (
          <Row key={p.id} w="fill" h={narrow ? 54 : 62} pad={[14, 0]} gap={10} bg={who === p.id ? 'surface' : 'cloth'} color={who === p.id ? 'text' : 'surface'} onPress={() => setWho(p.id)} label={p.name} motion="smooth">
            <Col w={14} h={14} radius={7} bg={ink(p.id)} border="surface" borderW={1.5} />
            <Text grow lines={1} size={narrow ? 15 : 20}>{p.name}</Text>
            <Text size={narrow ? 16 : 24} weight={700} lines={1}>{fmt(owes(p.id))}</Text>
            {!narrow && who === p.id && <Icon name="close" size={14} color="muted" label={`Remove ${p.name}`} onPress={() => { people.remove(p.id); setWho(people.find(x => x.id !== p.id)?.id) }} />}
          </Row>
        ))}
      </Grid>
      <Row w="fill" h={44} gap={8} pad={[14, 0]} bg="raised"><Entry grow label="Name" placeholder="Someone joined" value={name} onChange={setName} onEnter={addWho} /><Icon name="plus" label="Add person" onPress={addWho} /></Row>
    </Col>
  )
  return (
    <Stack w="fill" minH={screen.height}>
      <Draw w="fill" h="fill">{({ w, h }) => Array.from({ length: Math.ceil(w / 80) }, (_, i) => <Rect key={i} x={i * 80} y={0} w={40} h={h} fill="cloth" opacity={0.55} />)}</Draw>
      <Frame w="fill" minH={screen.height} justify={narrow ? 'start' : 'center'} align="center" gap={narrow ? 18 : 90} pad={narrow ? [16, 18] : [48, 36]}>{narrow ? <>{folk}{paper}</> : <>{paper}{folk}</>}</Frame>
    </Stack>
  )
}
