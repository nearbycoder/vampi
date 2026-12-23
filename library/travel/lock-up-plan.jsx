export const page = { title: 'Lock-up plan', icon: 'key', about: 'Walk the house once before you travel', style: {
  dark: true, colors: { bg: '#0f4c8a', surface: '#0c4079', raised: '#1a5b9c', line: '#6fa3d3', text: '#ffffff', muted: '#bcd6ee', accent: '#ffffff', onAccent: '#0f4c8a', good: '#c9f2b4', bad: '#ffc4b5' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 20 }, radius: { control: 0, card: 0 } } }
// Rooms on a plan of 100 by 62: x, y, width, height.
const ROOMS = { Kitchen: [0, 0, 34, 28], Living: [34, 0, 40, 36], Bedroom: [74, 0, 26, 30], Hall: [0, 28, 34, 14],
  Bath: [0, 42, 22, 20], Study: [22, 42, 30, 20], Porch: [52, 36, 22, 26], Garage: [74, 30, 26, 32] }
const DOORS = [[34, 14, 'v'], [34, 32, 'v'], [74, 12, 'v'], [12, 28, 'h'],
  [8, 42, 'h'], [28, 42, 'h'], [60, 36, 'h'], [74, 48, 'v'], [58, 62, 'h']],
  WINDOWS = [[8, 0, 18, 'h'], [44, 0, 20, 'h'], [82, 0, 12, 'h'], [0, 8, 12, 'v'], [0, 48, 7, 'v'], [30, 62, 14, 'h'], [100, 8, 14, 'v']]
const T = (room, what) => ({ room, what, done: '' })
export const samples = { './jobs': [T('Kitchen', 'Fridge: eat or freeze what spoils'), T('Kitchen', 'Rubbish out'), T('Kitchen', 'Window shut'), T('Kitchen', 'Hob off at the wall'), T('Living', 'Blinds half down'), T('Living', 'Router and TV unplugged'), T('Living', 'Plants to the shaded side'), T('Bedroom', 'Window shut'), T('Bedroom', 'Chargers packed'), T('Hall', 'Heating to 8 degrees'), T('Hall', 'Spare key to Mirel'), T('Bath', 'Water off under the sink'), T('Bath', 'Skylight shut'), T('Study', 'Backup drive in the drawer'), T('Porch', 'Post held back'), T('Porch', 'Outside light on timer'), T('Garage', 'Door bolted'), T('Garage', 'Bikes locked together')].map((j, i) => ({ ...j, done: i > 0 && i < 4 || i === 7 || i === 13 ? 'yes' : '' })) }

export default function LockUp() {
  const jobs = useRecords('./jobs'), small = screen.narrow
  const [room, setRoom] = useState('Kitchen')
  const [what, setWhat] = useState('')
  const [left, setLeft] = useSaved('left', '')
  // On a phone the plan is turned to stand upright.
  const k = small ? (screen.width - 48) / 62 : Math.min((screen.width - 480) / 100, (screen.height - 200) / 62),
    box = ([x, y, w, h]) => small ? [(62 - y - h) * k, x * k, h * k, w * k] : [x * k, y * k, w * k, h * k]
  const W = (small ? 62 : 100) * k, H = (small ? 100 : 62) * k,
    todo = r => jobs.filter(j => j.room === r && !j.done),
    all = Object.keys(ROOMS), open = jobs.filter(j => !j.done), here = jobs.where({ room })
  const tick = j => { const now = j.done ? '' : 'yes'; jobs.put(j.id, { done: now }); if (!now) setLeft(''); if (now && todo(room).length === 1) { const next = all.find(r => r !== room && todo(r).length); if (next) setRoom(next) } }
  const arc = ([x, y, way]) => { const s = 7, p = (a, b) => small ? [(62 - b) * k, a * k] : [a * k, b * k], [ax, ay] = p(x, y), [bx, by] = way === 'v' ? p(x, y + s) : p(x + s, y), [cx, cy] = way === 'v' ? p(x + s, y) : p(x, y + s); return { gap: `M${ax} ${ay}L${bx} ${by}`, leaf: `M${ax} ${ay}L${cx} ${cy}`, swing: `M${bx} ${by}Q${bx + cx - ax} ${by + cy - ay} ${cx} ${cy}` } }
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 24 : 56} pad={small ? 24 : 36}>
      <Col w={W} gap={small ? 14 : 20}>
        <Row w="fill" align="end" gap={16}><Text size={small ? 38 : 54} weight={600} leading={1} grow>{left ? `Locked ${left}` : open.length ? `${open.length} thing${open.length === 1 ? '' : 's'} before you go` : 'You can lock the door'}</Text></Row>
        <Stack w={W} h={H}>
          <Draw x={0} y={0} w={W} h={H} clip={false}>
            {Array.from({ length: 11 }, (_, i) => <Line key={'v' + i} x1={W * i / 10} x2={W * i / 10} y1={0} y2={H} stroke="#ffffff" opacity={0.09} strokeW={1} />)}{Array.from({ length: 9 }, (_, i) => <Line key={'h' + i} x1={0} x2={W} y1={H * i / 8} y2={H * i / 8} stroke="#ffffff" opacity={0.09} strokeW={1} />)}
            {all.map(r => { const [x, y, w, h] = box(ROOMS[r]), n = todo(r).length; return <Fragment key={r}><Rect x={x} y={y} w={w} h={h} fill={r === room ? '#ffffff' : n ? '#ffffff' : '#c9f2b4'} opacity={r === room ? 0.2 : n ? 0.03 : 0.24} motion="smooth" />
              <Rect x={x} y={y} w={w} h={h} stroke="text" strokeW={3} /></Fragment> })}
            <Rect x={0} y={0} w={W} h={H} stroke="text" strokeW={7} />
            {WINDOWS.map(([x, y, n, way], i) => { const [a, b, w, h] = box(way === 'h' ? [x, y, n, 0] : [x, y, 0, n]); return <Fragment key={i}><Path d={`M${a} ${b}L${a + w} ${b + h}`} stroke="bg" strokeW={9} cap="butt" />
              <Path d={`M${a} ${b}L${a + w} ${b + h}`} stroke="text" strokeW={9} cap="butt" opacity={0.35} />
                <Path d={`M${a} ${b}L${a + w} ${b + h}`} stroke="text" strokeW={1.5} /></Fragment> })}
            {DOORS.map((d, i) => { const a = arc(d); return <Fragment key={i}><Path d={a.gap} stroke="bg" strokeW={8} cap="butt" />
              <Path d={a.leaf} stroke="text" strokeW={2} />
                <Path d={a.swing} stroke="text" strokeW={1} dash={[3, 4]} /></Fragment> })}
          </Draw>
          {all.map(r => { const [x, y, w, h] = box(ROOMS[r]), n = todo(r).length; return <Col key={r} x={x} y={y} w={w} h={h} align="center" justify="center" gap={2} onPress={() => setRoom(r)} label={`${r}, ${n} to do`}><Text weight={600} size={small ? 17 : 22} leading={1.1}>{r}</Text>
            {n ? <Text color="muted" size={small ? 14 : 17}>{n} to do</Text> : <Icon name="check" size={20} color="good" />}</Col> })}
        </Stack>
      </Col>
      <Col w={small ? 'fill' : 330} gap={18}>
        <Text size={38} weight={600} leading={1}>{room}</Text>
        <Col gap={0} border="line" borders="t">
          {here.map(j => <Row key={j.id} w="fill" minH={50} gap={12} border="line" borders="b" onPress={() => tick(j)} label={`${j.what}, ${j.done ? 'done' : 'to do'}`}><Stack w={22} h={22} border="text" borderW={2} bg={j.done ? 'text' : undefined} align="center" justify="center">{j.done && <Icon name="check" size={15} color="bg" />}</Stack>
            <Text grow size={18} leading={1.25} color={j.done ? 'muted' : 'text'} strike={!!j.done}>{j.what}</Text>
              <Icon name="close" size={15} color="muted" label={`Remove ${j.what}`} onPress={() => jobs.remove(j.id)} /></Row>)}
          {!here.length && <Text color="muted">Nothing to do in here.</Text>}
        </Col>
        <Input icon="plus" placeholder={`Something else in the ${room.toLowerCase()}`} value={what} onChange={setWhat} onEnter={() => { if (what.trim()) jobs.add(T(room, what.trim())); setWhat('') }} />
        <Row gap={8}><Button kind="primary" size="lg" icon="lock" off={open.length > 0 || !!left} onPress={() => { const d = new Date(now()); setLeft(`at ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`) }}>Lock up</Button>
          <Button kind="quiet" size="lg" icon="repeat" label="Clear all ticks for the next trip" onPress={() => { jobs.forEach(j => jobs.put(j.id, { done: '' })); setLeft('') }}>Next trip</Button></Row>
      </Col>
    </Row>
  )
}
