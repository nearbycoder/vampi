export const page = { title: 'House snags', icon: 'hammer', about: 'Tap the house where something is broken', style: {
  dark: false, colors: { bg: '#f5dcd2', surface: '#fdf3ee', raised: '#efcabc', line: '#dfae9c', text: '#2a1a2e', muted: '#75505c', accent: '#c1361f', onAccent: '#fff6f0', bad: '#a8321f', good: '#3b6b4c' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 99, card: 0 } } }
export const samples = { './snags': [
  { what: 'Slipped tile, damp patch below', x: 31, y: 17, how: 3, cost: 240, who: 'Roofer', done: false }, { what: 'Bathroom fan rattles', x: 77, y: 43, how: 1, cost: 35, who: '', done: false }, { what: 'Kitchen tap drips', x: 27, y: 70, how: 2, cost: 12, who: '', done: false },
  { what: 'Living room door sticks', x: 62, y: 72, how: 1, cost: 0, who: '', done: false }, { what: 'Stair light flickers', x: 51, y: 50, how: 2, cost: 60, who: 'Electrician', done: false }, { what: 'Bleed the bedroom radiator', x: 22, y: 50, how: 1, cost: 0, who: '', done: true }] }
const HOW = ['', 'When there is time', 'This month', 'Before it gets worse'], INK = ['', '#75505c', '#d08a1d', '#c1361f']
const ROOMS = [['Loft', 26, 14, 48, 18], ['Bedroom', 14, 34, 30, 22], ['Landing', 44, 34, 14, 22], ['Bathroom', 58, 34, 28, 22], ['Kitchen', 14, 58, 30, 24], ['Hall', 44, 58, 10, 24], ['Living room', 54, 58, 32, 24], ['Cellar', 14, 84, 40, 14]]
const roomOf = (x, y) => y < 34 && y < 12 + Math.abs(x - 50) * 0.7 ? 'Roof' : ROOMS.find(([, a, b, w, h]) => x >= a && x <= a + w && y >= b && y <= b + h)?.[0] ?? (y > 82 ? 'Under the house' : 'Outside')
const money = n => '€' + Math.round(n).toLocaleString('en')

// The house in section, on a field of 100 by 100.
const House = () => (
  <>
    <Path d="M0 84H100V100H0Z" fill="#dfae9c" /><Path d="M6 35L50 5L94 35Z" fill="#c9553c" /><Path d="M68 8H76V22L68 17Z" fill="#8f3524" />
    <Path d="M20 33L50 12L80 33Z" fill="#fdf3ee" /><Path d="M13 33H87V84H13Z" fill="#2a1a2e" />
    <Rect x={14} y={34.2} w={29.5} h={22.5} fill="#cfdcd6" /><Rect x={44.3} y={34.2} w={13.4} h={22.5} fill="#f4e3b5" /><Rect x={58.5} y={34.2} w={27.5} h={22.5} fill="#bcd3e2" />
    <Rect x={14} y={57.7} w={29.5} h={25} fill="#f2cf9b" /><Rect x={44.3} y={57.7} w={9.4} h={25} fill="#f4e3b5" /><Rect x={54.5} y={57.7} w={31.5} h={25} fill="#dfc7d4" />
    <Path d="M13 84H55V98H13Z" fill="#2a1a2e" /><Rect x={14} y={85} w={40} h={12} fill="#a99aa8" />
    <Path d="M16 56.7V46H18V50H36V56.7H34V54H18V56.7Z" fill="#4e6d63" /><Rect x={19} y={47.5} w={6} h={3} r={1} fill="#fdf3ee" /><Rect x={27} y={38} w={9} h={7} fill="#f7f3e6" stroke="#4e6d63" strokeW={0.5} />
    <Path d="M61 51H76Q76 56 71 56H66Q61 56 61 51Z" fill="#fdf3ee" /><Path d="M62 51V44Q62 42 64 42" stroke="#5a7f97" strokeW={0.7} /><Path d="M80 56.7V50H84V46H85.5V56.7Z" fill="#fdf3ee" />
    <Path d="M16 82.7V72H36V82.7Z" fill="#b5652f" /><Rect x={16} y={71} w={20} h={1.3} fill="#2a1a2e" /><Path d="M25 71V67Q25 65 27.5 65T29 67.5" stroke="#2a1a2e" strokeW={0.8} /><Rect x={37} y={64} w={6} h={18.7} fill="#fdf3ee" /><Rect x={16} y={60} w={11} h={5} fill="#b5652f" />
    <Path d="M45 82.7V79H47.5V75.5H50V72H52V82.7Z" fill="#8f6a4a" /><Path d="M46 56.7V53H49V49.5H52V46H55V56.7Z" fill="#8f6a4a" />
    <Path d="M60 82.7V74Q60 72 62 72H76Q78 72 78 74V82.7H76V80H62V82.7Z" fill="#7a3d5c" /><Rect x={62} y={62} w={9} h={6} fill="#f7f3e6" /><Path d="M82.5 82.7V66M80 66L81.5 61H84L85 66Z" stroke="#2a1a2e" strokeW={0.7} fill="#f2cf9b" />
    <Rect x={17} y={89} w={8} h={8} fill="#5f5263" /><Path d="M30 97V91H46V97M30 94H46" stroke="#2a1a2e" strokeW={0.7} />
  </>
)

const Flow = screen.narrow ? Col : Row
export default function HouseSnags() {
  const snags = useRecords('./snags')
  const [id, setId] = useState(null)
  const [old, setOld] = useState(false)
  const todo = snags.filter(s => !s.done).sort((a, b) => b.how - a.how), done = snags.filter(s => s.done), one = snags.get(id), list = old ? done : todo
  const size = screen.narrow ? screen.width : Math.min(700, screen.width - 460), high = size * (screen.narrow ? 0.92 : 1)
  const tap = e => { const x = e.x / e.w * 100, y = e.y / e.h * 100, hit = todo.find(s => Math.hypot(s.x - x, s.y - y) < (screen.narrow ? 6 : 4)); setId(hit ? hit.id : snags.add({ what: '', x, y, how: 2, cost: 0, who: '', done: false })) }
  const set = v => snags.put(id, v), close = () => { if (one && !one.what.trim()) snags.remove(id); setId(null) }
  return (
    <Flow w="fill" minH={screen.height} align={screen.narrow ? 'start' : 'end'} gap={0}>
      <Draw w={size} h={high} view={[100, 100]} onPress={tap} label="The house, cut open" cursor="pointer">
        <House />
        {todo.map((s, i) => <Fragment key={s.id}><Circle cx={s.x} cy={s.y} r={s.id === id ? 4 : 3.1} fill={INK[s.how]} stroke="#fdf3ee" strokeW={0.7} motion="spring" /><Label x={s.x} y={s.y} anchor="center" base="middle" size={3.6} weight={700} color="#fff6f0">{i + 1}</Label></Fragment>)}
      </Draw>
      <Col grow={!screen.narrow} h={screen.narrow ? undefined : screen.height} gap={screen.narrow ? 18 : 24} pad={screen.narrow ? [18, 22] : [44, 56]}>
        <Col gap={6}><Text size={screen.narrow ? 34 : 50} weight={700} leading={1} track={-1.5}>{todo.length ? `${todo.length} ${todo.length === 1 ? 'thing' : 'things'} to mend` : 'Nothing is broken'}</Text>
          <Text color="muted" size="lg">{todo.length ? `About ${money(todo.reduce((a, s) => a + s.cost, 0))} in all. Tap the house to add one.` : 'Tap the house when something is.'}</Text></Col>
        <Col w="fill" gap={0}>
          {list.map((s, i) => (
            <Row key={s.id} w="fill" minH={56} gap={14} border="line" borders="b" onPress={() => setId(s.id)} label={`Open ${s.what || 'new snag'}`}>
              <Stack w={28} h={28} radius={14} bg={s.done ? 'good' : INK[s.how]} align="center" justify="center">{s.done ? <Icon name="check" size={15} color="onAccent" /> : <Text size="sm" weight={700} color="onAccent">{i + 1}</Text>}</Stack>
              <Col grow gap={0}><Text weight={600} lines={1}>{s.what || 'What is wrong?'}</Text><Text size="sm" color="muted" lines={1}>{roomOf(s.x, s.y)}{s.who ? `, ${s.who.toLowerCase()}` : ''}</Text></Col><Text>{s.cost ? money(s.cost) : 'free'}</Text>
            </Row>
          ))}
        </Col>
        {done.length > 0 && <Text color="muted" underline onPress={() => setOld(!old)}>{old ? 'Back to what is broken' : `${done.length} mended`}</Text>}
      </Col>
      {one && (
        <Dialog title={roomOf(one.x, one.y)} onClose={close} actions={<><Button kind="danger" onPress={() => { snags.remove(id); setId(null) }}>Remove</Button><Space /><Button kind="primary" icon="check" off={!one.what.trim()} onPress={() => { set({ done: !one.done }); setId(null) }}>{one.done ? 'Broken again' : 'Mended'}</Button></>}>
          <Input focus={!one.what} value={one.what} onChange={what => set({ what })} placeholder="What is wrong?" />
          <Select w="fill" value={one.how} options={[3, 2, 1].map(value => ({ value, label: HOW[value] }))} onChange={how => set({ how })} />
          <Row w="fill" gap={10} align="end"><Field grow label="Who can do it" value={one.who} onChange={who => set({ who })} placeholder="Me" /><Field w={110} label="Cost, €" type="number" value={String(one.cost || '')} onChange={v => set({ cost: Math.max(0, +v || 0) })} /></Row>
        </Dialog>
      )}
    </Flow>
  )
}
