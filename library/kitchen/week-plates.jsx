export const page = { title: 'Week of plates', icon: 'utensils', about: 'Seven suppers on one cloth', style: {
  dark: false, colors: { bg: '#f7faf4', surface: '#ffffff', raised: '#e3eedd', line: '#bcd2b2', text: '#17321d', muted: '#4d6a52', accent: '#2c7a3f', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 18, card: 18 }, weights: { title: 800, label: 700 } } }
export const samples = {
  './dishes': [{ id: 'd1', name: 'Mushroom risotto', ink: '#c9a36a', green: true }, { id: 'd2', name: 'Fish tacos', ink: '#f0915a' }, { id: 'd3', name: 'Lentil dal', ink: '#e3b229', green: true }, { id: 'd4', name: 'Roast chicken', ink: '#c4743a' }, { id: 'd5', name: 'Pea and mint soup', ink: '#7fb65a', green: true }, { id: 'd6', name: 'Sausages and mash', ink: '#8f4f35' }, { id: 'd7', name: 'Tomato spaghetti', ink: '#d9412e', green: true }, { id: 'd8', name: 'Fried rice', ink: '#dcc27a', green: true }, { id: 'd9', name: 'Salmon and leeks', ink: '#f2a58e' }],
  './nights': [-2, -1, 0, 1, 3].map((d, i) => ({ id: today(d), dish: ['d3', 'd7', 'd2', 'd5', 'd4'][i] })) }

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], INKS = ['#c9a36a', '#d9412e', '#7fb65a', '#8f4f35', '#e3b229', '#f2a58e']
const weekday = d => (new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7

function Cloth({ h }) {
  const g = 40, n = Math.ceil(screen.width / g / 2), m = Math.ceil(h / g / 2)
  return <Draw x={0} y={0} w={screen.width} h={h}>{Array.from({ length: n }, (_, i) => <Rect key={'v' + i} x={i * g * 2} y={0} w={g} h={h} fill="accent" opacity={0.2} />)}{Array.from({ length: m }, (_, i) => <Rect key={'h' + i} x={0} y={i * g * 2} w={screen.width} h={g} fill="accent" opacity={0.2} />)}</Draw>
}
function Plate({ size, day, date, dish, armed, onPress }) {
  const c = size / 2, now1 = date === today()
  return (
    <Col w={size} align="center" gap={6} onPress={onPress} label={`${day}, ${dish?.name ?? 'nothing yet'}`}>
      <Stack w={size} h={size} align="center" justify="center">
        <Draw x={0} y={0} w={size} h={size}>
          <Circle cx={c} cy={c + 3} r={c - 4} fill="#17321d" opacity={0.16} />
          <Circle cx={c} cy={c} r={c - 5} fill="surface" stroke={now1 ? 'accent' : 'line'} strokeW={now1 ? 4 : 1} />
          <Circle cx={c} cy={c} r={c * 0.68} fill={dish ? dish.ink : 'bg'} stroke={armed && !dish ? 'accent' : 'line'} strokeW={armed && !dish ? 2 : 1} dash={armed && !dish ? [5, 6] : undefined} motion="smooth" />
          {dish && [[0.52, 200, 330], [0.36, 20, 170], [0.2, 190, 340]].map(([r, a, b]) => <Arc key={r} cx={c} cy={c} r={c * r} from={a} to={b} stroke="#ffffff" strokeW={c * 0.07} opacity={0.22} />)}
          {dish?.green && [[-0.22, -0.3], [0.3, -0.08], [-0.05, 0.34], [-0.36, 0.14], [0.12, 0.06]].map(([x, y], i) => <Circle key={i} cx={c + x * c} cy={c + y * c} r={c * 0.045} fill="#2f6b33" />)}
        </Draw>
        {!dish && <Icon name="plus" color="muted" />}
      </Stack>
      <Col w="fill" align="center" gap={0} pad={[8, 5]} radius={12} bg="surface" minH={52}><Text size="xs" weight={700} color={now1 ? 'accent' : 'muted'}>{day}</Text><Text size="sm" weight={800} lines={1}>{dish?.name ?? 'Free'}</Text></Col>
    </Col>
  )
}
export default function Week() {
  const dishes = useRecords('./dishes'), nights = useRecords('./nights'), small = screen.narrow
  const [week, setWeek] = useState(0)
  const [hand, setHand] = useState(null)
  const [name, setName] = useState('')
  const first = week * 7 - weekday(today()), dates = DAYS.map((_, i) => today(first + i)), at = d => dishes.get(nights.get(d)?.dish)
  const size = small ? (screen.width - 60) / 2 : Math.min(176, (screen.width - 56) / 6.2)
  const tap = d => { if (hand) { nights.put(d, { dish: hand }); setHand(null) } else if (at(d)) nights.remove(d) }
  const fill = () => { const used = dates.map(d => nights.get(d)?.dish), rest = dishes.filter(d => !used.includes(d.id)); dates.forEach(d => { if (!at(d) && rest.length) nights.put(d, { dish: rest.splice(Math.floor(Math.random() * rest.length), 1)[0].id }) }) }
  const add = () => { if (name.trim()) { setHand(dishes.add({ name: name.trim(), ink: INKS[dishes.length % INKS.length] })); setName('') } }
  const set = dates.map(at).filter(Boolean), high = small ? 900 : 560, plates = dates.map((d, i) => <Plate key={d} size={size} day={DAYS[i]} date={d} dish={at(d)} armed={!!hand} onPress={() => tap(d)} />)
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Stack w="fill" minH={high} clip>
        <Cloth h={high + 60} />
        <Col w="fill" pad={small ? [16, 18] : [40, 26]} gap={small ? 14 : 18} align="center">
          <Row w="fill" maxW={1100} gap={8} pad={[small ? 10 : 18, 8]} bg="surface" radius={24}>
            <Button kind="quiet" icon="chevron-left" label="Week before" onPress={() => setWeek(week - 1)} />
            <Col grow gap={0} align="center"><Text size={small ? 18 : 22} weight={800} leading={1.2}>{week === 0 ? 'This week' : week === 1 ? 'Next week' : `Week of ${dates[0].slice(8)}.${dates[0].slice(5, 7)}`}</Text><Text size="sm" color="muted">{set.length} of 7 set, {set.filter(d => d.green).length} without meat</Text></Col>
            <Button kind="quiet" icon="chevron-right" label="Week after" onPress={() => setWeek(week + 1)} />
          </Row>
          {small ? <Grid cols={2} gap={14}>{plates}</Grid> : <Col gap={14} align="center"><Row w="hug" gap={30}>{plates.slice(0, 4)}</Row><Row w="hug" gap={30}>{plates.slice(4)}</Row></Col>}
        </Col>
      </Stack>
      <Col w="fill" align="center" bg="surface" border="line" borders="t" pad={small ? [16, 18] : [40, 20]} grow>
        <Col w="fill" maxW={1100} gap={14}>
          <Row w="fill" gap={10} wrap={small}><Text weight={800} size="lg" grow minW={200}>{hand ? `Which night for ${dishes.get(hand)?.name.toLowerCase()}?` : 'Pick a dish, then a plate'}</Text><Input w={200} placeholder="Another dish" value={name} onChange={setName} onEnter={add} /><Button kind="primary" onPress={fill} off={set.length > 6}>Fill the gaps</Button></Row>
          <Row w="fill" gap={8} wrap>{dishes.map(d => <Row key={d.id} h={40} gap={8} pad={[6, 0, 6, 8]} radius={20} bg={hand === d.id ? 'accent' : 'raised'} onPress={() => setHand(hand === d.id ? null : d.id)} motion="smooth"><Col w={24} h={24} radius={12} bg={d.ink} border="surface" borderW={2}><Text> </Text></Col><Text weight={700} color={hand === d.id ? 'onAccent' : 'text'}>{d.name}</Text>{hand === d.id ? <Icon name="trash" size={16} color="onAccent" label={`Delete ${d.name}`} onPress={() => { dishes.remove(d.id); setHand(null) }} /> : <Col w={4}><Text> </Text></Col>}</Row>)}</Row>
        </Col>
      </Col>
    </Col>
  )
}
