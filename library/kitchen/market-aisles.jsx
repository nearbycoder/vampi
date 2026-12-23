export const page = { title: 'Market', icon: 'basket', about: 'The shopping, stall by stall', style: {
  dark: false, colors: { bg: '#fff6dc', surface: '#ffffff', raised: '#ffe9ad', line: '#1f1a14', text: '#1f1a14', muted: '#6b5e4a', accent: '#e5322d', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 999, card: 6 }, line: 2, sizes: { md: 16, sm: 14 } } }
export const samples = { './list': [
  { name: 'Tomatoes', much: '1 kg', stall: 'greens' }, { name: 'Flat parsley', much: '1 bunch', stall: 'greens' }, { name: 'Leeks', much: '4', stall: 'greens' }, { name: 'Lemons', much: '3', stall: 'fruit' }, { name: 'Plums', much: '700 g', stall: 'fruit' },
  { name: 'Mussels', much: '1.5 kg', stall: 'fish' }, { name: 'Sourdough', much: '1', stall: 'bread' }, { name: 'Feta', much: '200 g', stall: 'dairy', got: true }, { name: 'Butter', much: '250 g', stall: 'dairy' }, { name: 'Puy lentils', much: '500 g', stall: 'dry' }, { name: 'Olive oil', much: '1 l', stall: 'dry' }] }

const STALLS = [
  { id: 'greens', name: 'Greens', bg: '#1f8a4c', ink: '#ffffff', has: 'tomato leek parsley onion carrot potato salad lettuce spinach kale garlic herb basil mint pepper courgette aubergine cucumber mushroom cabbage beet ginger chilli celery broccoli' },
  { id: 'fruit', name: 'Fruit', bg: '#ffb21a', ink: '#1f1a14', has: 'lemon lime plum apple pear orange banana berry grape melon peach cherry fig mango' },
  { id: 'fish', name: 'Fish & meat', bg: '#f2705d', ink: '#1f1a14', has: 'mussel fish salmon cod hake prawn chicken beef pork lamb sausage bacon ham mince duck' },
  { id: 'bread', name: 'Bread', bg: '#c98a4b', ink: '#1f1a14', has: 'bread sourdough bun roll bagel croissant loaf baguette pitta' },
  { id: 'dairy', name: 'Dairy & eggs', bg: '#8ecbe8', ink: '#1f1a14', has: 'milk butter cheese feta egg yoghurt cream parmesan mozzarella' },
  { id: 'dry', name: 'Dry goods', bg: '#2f3f8f', ink: '#ffffff', has: '' }]
const guess = n => STALLS.find(s => s.has && s.has.split(' ').some(w => n.toLowerCase().includes(w)))?.id ?? 'dry'

function Awning({ w, h, n }) {
  const each = w / n
  return (
    <Draw w="fill" h={h + each / 2 + 6}>
      {Array.from({ length: n }, (_, i) => <Path key={i} d={`M${i * each} 0H${(i + 1) * each}V${h}a${each / 2} ${each / 2} 0 0 1 ${-each} 0Z`} fill={i % 2 ? 'surface' : 'accent'} />)}
      <Rect x={0} y={0} w={w} h={h} fill={{ from: '#00000030', to: '#00000000' }} />
    </Draw>
  )
}
export default function Market() {
  const list = useRecords('./list'), small = screen.narrow
  const [text, setText] = useState('')
  const [move, setMove] = useState(null)
  const left = list.filter(i => !i.got), got = list.length - left.length
  const add = () => {
    for (const part of text.split(',').map(t => t.trim()).filter(Boolean)) {
      const m = part.match(/^([\d.]+\s*(?:kg|g|l|ml)?)\s+(.+)$/i), name = m ? m[2] : part
      list.add({ name: name[0].toUpperCase() + name.slice(1), much: m ? m[1] : '', stall: guess(name) })
    }
    setText('')
  }
  const Head = small ? Col : Row, stalls = STALLS.map(s => ({ ...s, items: list.filter(i => i.stall === s.id) })).filter(s => s.items.length)
  const cols = small ? [stalls] : [0, 1, 2].map(c => stalls.filter((_, i) => i % 3 === c))
  return (
    <Col w="fill" minH={screen.height} gap={0} align="center">
      <Awning w={screen.width} h={small ? 34 : 54} n={small ? 9 : 21} />
      <Col w="fill" maxW={1140} pad={small ? [14, 10] : [32, 14]} gap={small ? 18 : 26}>
        <Head w="fill" gap={small ? 12 : 18}>
          <Text size={small ? 40 : 60} font="title" leading={0.95} track={-1} grow={!small}>{left.length ? `${left.length} to buy` : list.length ? 'All bought' : 'Empty basket'}</Text>
          <Row w={small ? 'fill' : 420} h={52} pad={[6, 0, 6, 20]} radius="pill" bg="surface" border="line" borderW={2}><Entry grow placeholder="2 lemons, butter, 1 kg potatoes" label="Add to the list" value={text} onChange={setText} onEnter={add} /><Row w={40} h={40} radius={20} justify="center" bg="accent" onPress={add} label="Add"><Icon name="plus" color="onAccent" /></Row></Row>
        </Head>
        <Grid cols={small ? 1 : 3} gap={18}>
          {cols.map((c, k) => <Col key={k} gap={18}>{c.map(s => {
            const open = s.items.filter(i => !i.got).length
            return (
              <Col key={s.id} bg={s.bg} color={s.ink} radius="card" pad={[18, 16]} gap={4} opacity={open ? 1 : 0.55} motion="smooth" border="line" borderW={2}>
                <Row w="fill" pad={[0, 0, 0, 8]}><Text size={24} font="title" color={s.ink} grow leading={1.1}>{s.name}</Text><Text size={24} font="title" color={s.ink}>{open || ''}</Text></Row>
                {s.items.sort((a, b) => (a.got ? 1 : 0) - (b.got ? 1 : 0)).map(i => (
                  <Row key={i.id} w="fill" minH={44} gap={12} onPress={() => list.put(i.id, { got: !i.got })} label={i.name} motion="smooth">
                    <Stack w={24} h={24} radius={12} border={s.ink} borderW={2} bg={i.got ? s.ink : undefined} align="center" justify="center">{i.got && <Icon name="check" size={15} color={s.bg} />}</Stack>
                    <Text grow size={19} weight={600} color={s.ink} strike={i.got} lines={1}>{i.name}</Text>
                    <Text color={s.ink}>{i.much}</Text>
                    <Icon name="more" size={18} color={s.ink} label={`Move ${i.name}`} onPress={() => setMove(i.id)} />
                  </Row>))}
              </Col>)
          })}</Col>)}
        </Grid>
        {!list.length && <Empty icon="basket" title="Write what you need above">Commas between things. Each goes to its own stall.</Empty>}
        {got > 0 && <Row w="fill" justify="center"><Button kind="outline" onPress={() => list.filter(i => i.got).forEach(i => list.remove(i.id))}>{`Clear ${got} bought`}</Button></Row>}
      </Col>
      {move && list.get(move) && (
        <Dialog title={list.get(move).name} onClose={() => setMove(null)} actions={<Button kind="danger" icon="trash" onPress={() => { list.remove(move); setMove(null) }}>Take off the list</Button>}>
          <Input placeholder="How much" value={list.get(move).much} onChange={much => list.put(move, { much })} />
          <Grid cols={2} gap={8}>{STALLS.map(s => <Row key={s.id} h={44} justify="center" radius={6} bg={s.bg} border="line" borderW={list.get(move).stall === s.id ? 3 : 1} onPress={() => { list.put(move, { stall: s.id }); setMove(null) }}><Text weight={600} color={s.ink}>{s.name}</Text></Row>)}</Grid>
        </Dialog>)}
    </Col>
  )
}
