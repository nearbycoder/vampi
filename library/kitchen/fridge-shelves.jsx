export const page = { title: 'Fridge', icon: 'snow', about: 'What must be eaten first is at eye level', style: {
  dark: false, colors: { bg: '#e9f1f6', surface: '#ffffff', raised: '#f4f9fc', line: '#b9ccd8', text: '#18242c', muted: '#5a6d79', accent: '#0f7fb8', onAccent: '#ffffff', bad: '#d23c2a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 10, card: 24 } } }
export const samples = { './food': [
  { name: 'Roast chicken', by: today(0), much: 'Half a bird', shape: 'dish', ink: '#d99a55' }, { name: 'Cooked rice', by: today(0), much: 'One bowl', shape: 'tub', ink: '#efe8d2' }, { name: 'Yoghurt', by: today(-1), much: 'A third', shape: 'tub', ink: '#ffffff' },
  { name: 'Lentil soup', by: today(2), much: 'Two portions', shape: 'jar', ink: '#b8722e' }, { name: 'Milk', by: today(2), much: '1 litre', shape: 'bottle', ink: '#fdfdfb' }, { name: 'Spinach', by: today(1), much: 'A bag', shape: 'dish', ink: '#4f8f45' },
  { name: 'Ricotta', by: today(4), much: '250 g', shape: 'tub', ink: '#f8f5ea' }, { name: 'Pesto', by: today(5), much: 'Most of a jar', shape: 'jar', ink: '#5b8a34' }, { name: 'Stock', by: today(3), much: '700 ml', shape: 'jar', ink: '#d9a93c' }, { name: 'Pickled beetroot', by: today(41), much: 'Full', shape: 'jar', ink: '#8c1f4e' }, { name: 'White wine', by: today(9), much: 'Two glasses', shape: 'bottle', ink: '#dfe3a0' }] }
const SHAPES1 = ['tub', 'jar', 'bottle', 'dish'], WORDS = { tub: 'Tub', jar: 'Jar', bottle: 'Bottle', dish: 'Dish' }, INKS = ['#d99a55', '#efe8d2', '#4f8f45', '#b8722e', '#c8372d', '#8c1f4e', '#ffffff']
const left = f => Math.round((new Date(f.by) - new Date(today())) / 864e5)
const say = d => d < -1 ? `${-d} days over` : d === -1 ? 'a day over' : d === 0 ? 'today' : d === 1 ? 'tomorrow' : d < 14 ? `${d} days` : `${Math.round(d / 7)} weeks`

function Pack({ f }) {
  const s = f.shape, ink = f.ink, glass = '#ffffff'
  return (
    <Draw w={screen.narrow ? 84 : 98} h={screen.narrow ? 92 : 107} view={[84, 92]}>
      {s === 'tub' && <><Path d="M14 44H70L65 88Q64 91 61 91H23Q20 91 19 88Z" fill={ink} stroke="line" strokeW={1.5} /><Rect x={10} y={37} w={64} h={9} r={3} fill={glass} stroke="line" strokeW={1.5} /><Rect x={21} y={56} w={42} h={18} r={2} fill="#ffffff" opacity={0.75} /></>}
      {s === 'jar' && <><Rect x={18} y={28} w={48} h={63} r={9} fill={glass} stroke="line" strokeW={1.5} /><Rect x={21} y={42} w={42} h={46} r={7} fill={ink} /><Rect x={21} y={18} w={42} h={12} r={3} fill="muted" /><Rect x={26} y={46} w={4} h={36} r={2} fill="#ffffff" opacity={0.45} /></>}
      {s === 'bottle' && <><Path d="M35 8H49V28C49 36 60 38 60 50V86Q60 91 55 91H29Q24 91 24 86V50C24 38 35 36 35 28Z" fill={glass} stroke="line" strokeW={1.5} /><Path d="M27 54H57V84Q57 88 53 88H31Q27 88 27 84Z" fill={ink} stroke="line" strokeW={0.8} /><Rect x={33} y={3} w={18} h={9} r={2} fill="accent" /></>}
      {s === 'dish' && <><Path d="M10 66C14 42 70 42 74 66Z" fill={ink} /><Path d="M4 66H80L72 87Q70 91 66 91H18Q14 91 12 87Z" fill={glass} stroke="line" strokeW={1.5} /></>}
    </Draw>
  )
}
export default function Fridge() {
  const food = useRecords('./food', { sort: 'by' }), small = screen.narrow
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const f = food.get(at), shelves = [['Eat today', x => left(x) <= 0], ['In the next two days', x => left(x) > 0 && left(x) < 3], ['This week', x => left(x) > 2 && left(x) < 7], ['Keeps', x => left(x) > 6]]
  const add = () => { if (name.trim()) { setAt(food.add({ name: name.trim(), by: today(3), much: '', shape: 'tub', ink: INKS[food.length % INKS.length] })); setName('') } }
  const late = food.filter(x => left(x) < 0).length, tonight = food.filter(x => left(x) <= 1), Flow = small ? Col : Row, Body = Flow
  return (
    <Flow w="fill" minH={screen.height} align="stretch" gap={0} bg="bg">
      <Col grow={!small} pad={small ? 10 : [40, 28]}>
        <Col grow={!small} radius={small ? 18 : 30} bg={{ from: '#ffffff', via: '#f6fbff', to: '#dbe9f1' }} border="#ffffff" borderW={small ? 5 : 9} shadow={{ y: 8, blur: 30, color: '#18384c33' }} gap={0} clip>
          {shelves.map(([title, fits], i) => { const on = food.filter(fits); return (
            <Col key={title} gap={0} grow={!small} justify="end">
              <Body w="fill" gap={0} align="start"><Row w={small ? 'fill' : 150} pad={small ? [14, 10] : [6, 0, 14, 26]}><Text size={small ? 15 : 17} weight={600} color={i === 0 && on.length ? 'bad' : 'muted'} leading={1.25} grow>{title}</Text></Row>
              <Scroll dir="x" w="fill" gap={small ? 6 : 14} pad={[small ? 10 : 22, 0]} align="end">
                {on.map(x => (
                  <Col key={x.id} w={small ? 104 : 122} align="center" gap={2} pad={[2, 4]} radius={12} bg={at === x.id ? 'accent/15' : undefined} onPress={() => setAt(at === x.id ? null : x.id)} label={`${x.name}, ${say(left(x))}`} motion="spring">
                    <Text size={14} weight={600} lines={1} align="center">{x.name}</Text><Text size={12} color={left(x) <= 0 ? 'bad' : 'muted'}>{say(left(x))}</Text><Pack f={x} />
                  </Col>))}
                {!on.length && <Col h={small ? 60 : 90} justify="center" pad={[4, 0]}><Text color="muted" size="sm">{['Nothing is urgent', 'Clear', 'Clear', 'Clear'][i]}</Text></Col>}
              </Scroll></Body>
              <Col h={9} bg={{ from: '#c4dce9', via: '#eef8fd', to: '#a9c8d8' }}><Text> </Text></Col>
            </Col>) })}
        </Col>
      </Col>
      <Col w={small ? 'fill' : 330} pad={small ? [16, 6, 30, 16] : [40, 40, 40, 6]} gap={18}>
        {f ? (
          <Col gap={16} enter="fade">
            <Entry label="Name" value={f.name} size={30} weight={600} onChange={v => food.put(f.id, { name: v })} />
            <Input placeholder="How much is left" value={f.much} onChange={much => food.put(f.id, { much })} />
            <Row w="fill" gap={4}><Button icon="minus" label="A day sooner" onPress={() => food.put(f.id, { by: new Date(new Date(f.by).getTime() - 864e5).toISOString().slice(0, 10) })} /><Text grow align="center" weight={600} color={left(f) <= 0 ? 'bad' : 'text'}>{say(left(f))}</Text><Button icon="plus" label="A day later" onPress={() => food.put(f.id, { by: new Date(new Date(f.by).getTime() + 864e5).toISOString().slice(0, 10) })} /></Row>
            <Choice wide value={f.shape} options={SHAPES1.map(s => ({ value: s, label: WORDS[s] }))} onChange={shape => food.put(f.id, { shape })} />
            <Row gap={8}>{INKS.map(c => <Col key={c} w={30} h={30} radius={15} bg={c} border={c === f.ink ? 'accent' : 'line'} borderW={c === f.ink ? 3 : 1} label="Colour" onPress={() => food.put(f.id, { ink: c })}><Text> </Text></Col>)}</Row>
            <Row w="fill" gap={8}><Row grow><Button wide kind="primary" size="lg" onPress={() => { food.remove(f.id); setAt(null) }}>Eaten</Button></Row><Button size="lg" onPress={() => { food.put(f.id, { by: today(90), much: f.much ? `${f.much}, frozen` : 'Frozen' }); setAt(null) }}>Freeze</Button></Row>
          </Col>
        ) : (
          <Col gap={12}>
            <Text size={small ? 30 : 40} weight={600} leading={1.08} track={-1}>{tonight.length ? `Tonight: ${tonight.slice(0, 3).map(x => x.name.toLowerCase()).join(', ')}` : 'Cook what you like'}</Text>
            <Text color="muted" leading={1.5}>{food.length} {food.length === 1 ? 'thing' : 'things'} inside.{late ? ` ${late} past ${late === 1 ? 'its' : 'their'} day: smell before you trust.` : ''}</Text>
          </Col>)}
        {!small && <Space />}
        <Input placeholder="Put something in" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={18} label="Put it in" onPress={add} />} />
      </Col>
    </Flow>
  )
}
