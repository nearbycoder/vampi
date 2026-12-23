// Uses what few pages do, so that the comparison of the two engines and the checks have it: wheel and pinch, going to a
// place, turns, blends with stops, holes, groups that are cut off, inner shadows, key up, and the finer points of a field.
export const page = { title: 'Language', icon: 'code', about: 'What few pages use of the language' }
const Days = 'Mon Tue Wed Thu Fri Sat Sun'.split(' ')
const star = (n, a, b) => Array.from({ length: n }, (_, i) => { const r = i * 2 * Math.PI * 2 / n; return [a + Math.sin(r) * b, a - Math.cos(r) * b] })

export default function App() {
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 })
  const [to, setTo] = useState(0)
  const [day, setDay] = useState('Thu')
  const [held, setHeld] = useState(false)
  const [price, setPrice] = useState(12.5)
  const [name, setName] = useState('A quiet morning')
  useKey('space', () => setHeld(true), () => setHeld(false))
  useKey(['left', 'right'], k => setTo(t => Math.max(0, Math.min(199, t + (k === 'left' ? -10 : 10)))))
  const move = e => setView(v => ({ x: v.x - e.dx, y: v.y - e.dy, zoom: Math.max(0.5, Math.min(4, v.zoom * e.zoom)) }))
  return <Col w="fill" h="fill" bg="bg">
    <Scroll grow><Col gap={16} pad={16}>
      <Row gap={12} wrap>
        <Col w={150} h={90} radius={16} bg={{ stops: ['#ff5f6d', ['#ffc371', 0.4], ['#2c7744', 0.7], '#1c92d2'], angle: 90 }} shadow={{ x: 0, y: 6, blur: 14, spread: -4, color: '#00000080' }} />
        <Col w={150} h={90} radius={16} bg={{ from: '#fff6d5', to: '#e07a1f', round: true }} border="line" />
        <Col w={150} h={90} radius={16} bg={{ stops: ['#ffffff', '#7aa2ff', '#1b2350'], round: 0.9, at: [0.3, 0.2] }} />
        <Col w={150} h={90} radius={16} bg="raised" border="line" shadow={{ inner: true, x: 0, y: 3, blur: 8, spread: 1, color: '#00000090' }} align="center" justify="center"><Text size={13}>{held ? 'Held' : 'Press space'}</Text></Col>
        <Stack w={70} h={150}><Text turn={-90} x={-30} y={60} w={130} size={13} align="center" color="muted">Along the side</Text></Stack>
      </Row>
      <Draw w={320} h={200} view={[320, 200]} bg="raised" radius={12} label="A map to move" onWheel={move} onDrag={e => e.phase === 'move' && move({ dx: -e.dx, dy: -e.dy, zoom: 1 })}>
        <Group x={160 - view.x} y={100 - view.y} turn={12} clip="M -90 -60 H 90 V 60 H -90 Z">
          <Rect x={-120} y={-80} w={240} h={160} fill={{ stops: [['#13315c', 0], ['#8da9c4', 0.5], ['#eef4ed', 1]], angle: 135 }} />
          <Group turn={view.zoom * 20}><Rect x={-20} y={-20} w={40} h={40} fill="#ffffff40" /><Circle cx={0} cy={0} r={24 * view.zoom} stroke="#ffffff" strokeW={3} onPress={() => setView({ x: 0, y: 0, zoom: 1 })} /></Group>
        </Group>
        <Path d="M 20 20 h 60 v 60 h -60 Z M 35 35 h 30 v 30 h -30 Z" evenodd fill="accent" />
        <Poly points={star(5, 270, 36)} evenodd turn={10} fill="accent" />
        <Rect x={250} y={30} w={40} h={14} r={4} turn={[30, 250, 30]} fill={{ stops: ['#ffffff', '#ff8800', '#aa0044'], angle: 90 }} />
        <Label x={300} y={120} turn={90} size={12} anchor="start" color="text">North side</Label>
      </Draw>
      <Scroll dir="x" to={[day, 1]} w={300}><Row gap={8}>{Days.map(d => <Col key={d} w={90} h={44} radius={10} align="center" justify="center" bg={d === day ? 'accent' : 'raised'} onPress={() => setDay(d)} label={d}><Text size={13} color={d === day ? 'onAccent' : 'text'}>{d}</Text></Col>)}</Row></Scroll>
      <List h={160} items={200} itemH={32} to={to} item={i => <Row h={32} align="center"><Text size={13}>{`Row ${i + 1}`}</Text></Row>} />
      <Row gap={12} wrap>
        <Entry w={140} type="number" label="Price" value={price} onChange={v => setPrice(+v || 0)} mono track={0.5} />
        <Entry w={200} label="Name" value={name} onChange={setName} italic borders="b" radius={0} />
        <Entry w={300} lines={3} leading={1.8} label="Notes" placeholder="Notes" value={name} onChange={setName} />
        <Text pad={[6, 10]} minH={44} bg="raised" size={13}>Room around the words</Text>
      </Row>
    </Col></Scroll>
  </Col>
}
