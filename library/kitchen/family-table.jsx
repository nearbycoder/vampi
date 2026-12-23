export const page = { title: 'Who is eating', icon: 'users', about: 'Dishes this table will actually eat', style: {
  dark: false, colors: { bg: '#ffd9a8', surface: '#fff4e2', raised: '#ffe5c2', line: '#e5b273', text: '#38200a', muted: '#7a5531', accent: '#0d7c74', onAccent: '#ffffff', bad: '#c8321f' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 14, card: 24 }, weights: { title: 800, label: 700 }, sizes: { md: 16, sm: 14 } } }
export const samples = {
  './people': [{ id: 'p1', name: 'Nora', ink: '#0d7c74', here: true }, { id: 'p2', name: 'Sam', ink: '#e0562b', here: true }, { id: 'p3', name: 'Iris', ink: '#7b56b3', here: true }, { id: 'p4', name: 'Theo', ink: '#2f6fc4', here: true }, { id: 'p5', name: 'Grandad', ink: '#a8791a', here: false }],
  './dishes': [{ name: 'Tomato pasta', v: { p1: 1, p2: 2, p3: 2, p4: 2, p5: 1 } }, { name: 'Fish pie', v: { p1: 2, p2: 1, p3: 0, p4: 1, p5: 2 } }, { name: 'Black bean tacos', v: { p1: 2, p2: 2, p3: 1, p4: 2, p5: 0 } }, { name: 'Chicken and rice', v: { p1: 1, p2: 2, p3: 2, p4: 1, p5: 2 } }, { name: 'Mushroom risotto', v: { p1: 2, p2: 0, p3: 0, p4: 1, p5: 1 } }, { name: 'Omelettes', v: { p1: 1, p2: 1, p3: 2, p4: 0, p5: 2 } }, { name: 'Dumplings', v: { p1: 2, p2: 2, p3: 2, p4: 1, p5: 1 } }] }
const INKS = ['#0d7c74', '#e0562b', '#7b56b3', '#2f6fc4', '#a8791a', '#b8386a', '#4c7a2b'], WORDS = ['will not', 'will eat', 'loves'], like = (d, p) => d.v?.[p.id] ?? 1

function Seats({ size, people, dish, onPress, onAdd }) {
  const c = size / 2, R = size * 0.3, n = people.length + 1, seat = size * 0.19
  return (
    <Stack w={size} h={size}>
      <Draw x={0} y={0} w={size} h={size}><Circle cx={c} cy={c + 6} r={R} fill="#a8672244" /><Circle cx={c} cy={c} r={R} fill={{ from: '#fffaf0', to: '#fbe6c6', angle: 150 }} />
        {people.map((p, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2, x = c + Math.cos(a) * R * 0.7, y = c + Math.sin(a) * R * 0.7; return p.here && <Fragment key={p.id}><Circle cx={x} cy={y} r={size * 0.056} fill="#ffffff" stroke={p.ink} strokeW={2} /><Circle cx={x} cy={y} r={size * 0.034} fill={p.ink} opacity={dish ? [0.08, 0.4, 1][like(dish, p)] : 0.25} motion="smooth" /></Fragment> })}</Draw>
      {people.map((p, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2, x = c + Math.cos(a) * size * 0.405 - seat / 2, y = c + Math.sin(a) * size * 0.405 - seat / 2
        return <Stack key={p.id} x={x} y={y} w={seat} h={seat} radius={seat / 2} bg={p.here ? p.ink : 'raised'} border={p.here ? p.ink : 'line'} borderW={2} align="center" justify="center" onPress={() => onPress(p)} label={`${p.name}, ${p.here ? 'eating' : 'away'}`} motion="smooth"><Text size={Math.max(11, size * (p.name.length > 6 ? 0.027 : 0.034))} weight={800} lines={1} color={p.here ? '#ffffff' : 'muted'}>{p.name}</Text></Stack> })}
      {(() => { const a = people.length / n * Math.PI * 2 - Math.PI / 2; return <Stack x={c + Math.cos(a) * size * 0.405 - 22} y={c + Math.sin(a) * size * 0.405 - 22} w={44} h={44} radius={22} border="line" borderW={2} align="center" justify="center" onPress={onAdd} label="Another chair"><Icon name="plus" size={18} color="muted" /></Stack> })()}
      <Col x={c - R * 0.52} y={c - 34} w={R * 1.04} align="center" gap={0}><Text size={size * 0.042} weight={800} align="center" leading={1.15} lines={2}>{dish ? dish.name : 'Nothing suits'}</Text></Col>
    </Stack>
  )
}
export default function Table() {
  const people = useRecords('./people'), dishes = useRecords('./dishes'), small = screen.narrow
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const [chair, setChair] = useState(null)
  const here = people.filter(p => p.here), no = d => here.filter(p => like(d, p) === 0), sum = d => here.reduce((a, p) => a + like(d, p), 0)
  const list = [...dishes].sort((a, b) => no(a).length - no(b).length || sum(b) - sum(a)), dish = dishes.get(at) ?? (list[0] && !no(list[0]).length ? list[0] : null), Flow = small ? Col : Row
  const names = l => l.length < 2 ? l.map(p => p.name).join('') : `${l.slice(0, -1).map(p => p.name).join(', ')} and ${l.at(-1).name}`
  const add = () => { if (name.trim() && !dishes.some(d => d.name === name.trim())) setAt(dishes.add({ name: name.trim(), v: {} })); setName('') }
  const sit = () => { if (chair?.trim()) people.add({ name: chair.trim(), ink: INKS[people.length % INKS.length], here: true }); setChair(null) }
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={small ? 14 : 60} pad={small ? [14, 14] : [48, 30]}>
      {chair !== null && <Dialog title="Another chair" onClose={() => setChair(null)} actions={<Button kind="primary" onPress={sit}>Sit down</Button>}><Input focus placeholder="Name" value={chair} onChange={setChair} onEnter={sit} />{people.length > 0 && <Row w="fill" gap={6} wrap>{people.map(p => <Button key={p.id} size="sm" icon="close" onPress={() => people.remove(p.id)}>{p.name}</Button>)}</Row>}</Dialog>}
      <Seats size={small ? 356 : Math.min(640, screen.height - 70)} people={people.slice(0, 9)} dish={dish} onPress={p => people.put(p.id, { here: !p.here })} onAdd={() => setChair('')} />
      <Col w={small ? 'fill' : 430} gap={small ? 14 : 18}>
        <Text size={small ? 24 : 32} weight={800} leading={1.15}>{!here.length ? 'Nobody is home' : dish ? (no(dish).length ? `${names(no(dish))} will not eat this` : sum(dish) === here.length * 2 ? 'Everyone loves it' : `Fine with all ${here.length}`) : 'Somebody always says no'}</Text>
        <Col gap={6}>
          {list.map(d => { const on = dish?.id === d.id, bad = no(d).length; return (
            <Col key={d.id} radius="control" bg={on ? 'surface' : undefined} border={on ? 'accent' : 'line/0'} borderW={2} pad={[14, on ? 12 : 7]} gap={10} onPress={() => setAt(at === d.id ? null : d.id)} label={d.name} motion="smooth">
              <Row w="fill" gap={8}><Text grow weight={800} size={17} color={bad ? 'muted' : 'text'} strike={bad > 0} lines={1}>{d.name}</Text>{here.map(p => <Col key={p.id} w={14} h={14} radius={7} bg={like(d, p) ? `${p.ink}` : undefined} border={p.ink} borderW={2} opacity={like(d, p) === 1 ? 0.4 : 1}><Text> </Text></Col>)}</Row>
              {at === d.id && <Row w="fill" gap={6} wrap enter="fade">{people.map(p => <Row key={p.id} h={36} gap={6} pad={[11, 0]} radius={18} bg={like(d, p) ? p.ink : 'raised'} opacity={like(d, p) === 1 ? 0.72 : 1} onPress={() => dishes.put(d.id, { v: { ...d.v, [p.id]: (like(d, p) + 1) % 3 } })} label={`${p.name} ${WORDS[like(d, p)]}`}><Text size="sm" weight={700} color={like(d, p) ? '#ffffff' : 'text'}>{p.name} {WORDS[like(d, p)]}</Text></Row>)}<Button size="sm" kind="quiet" icon="trash" label={`Remove ${d.name}`} onPress={() => { dishes.remove(d.id); setAt(null) }} /></Row>}
            </Col>) })}
        </Col>
        <Input placeholder="Another dish" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={18} label="Add the dish" onPress={add} />} />
      </Col>
    </Flow>
  )
}
