export const page = { title: 'Floor Booking', icon: 'door', about: 'See on the plan which room is free, and take it', style: {
  dark: false, colors: { bg: '#f6efe6', surface: '#fffaf3', raised: '#eadfce', line: '#3b2f24', text: '#2a2119', muted: '#7a6a59', accent: '#c65a2e', onAccent: '#fffaf3', good: '#5f8f6b' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 4, card: 4 }, line: 1.5 } }
// The plan is 100 by 64: x, y, w, h, seats, and where the door is.
const ROOMS = [{ id: 'long', name: 'Long room', x: 0, y: 0, w: 38, h: 24, seats: 14 }, { id: 'stove', name: 'Stove room', x: 38, y: 0, w: 22, h: 24, seats: 6 }, { id: 'corner', name: 'Corner', x: 76, y: 0, w: 24, h: 30, seats: 8 }, { id: 'booth', name: 'Booth', x: 0, y: 40, w: 14, h: 24, seats: 2 }, { id: 'yard', name: 'Yard room', x: 14, y: 40, w: 34, h: 24, seats: 10 }, { id: 'press', name: 'Press', x: 70, y: 42, w: 30, h: 22, seats: 5 }]
export const samples = { './bookings': [['long', 540, 660, 'Board'], ['long', 780, 840, 'Interviews'], ['stove', 600, 690, 'Leila and Oskar'], ['corner', 570, 600, 'Call with Porto'], ['corner', 660, 780, 'Lunch talk'], ['yard', 840, 960, 'Workshop'], ['booth', 555, 585, 'Mina'], ['press', 540, 720, 'Photo day']].map(([room, from, to, who]) => ({ room, from, to, who, day: today() })) }
const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, A = 480, Z = 1140

export default function FloorBooking() {
  const all = useRecords('./bookings'), small = screen.narrow
  const [ahead, setAhead] = useState(0), [t, setT] = useState(585), [sel, setSel] = useState('stove'), [mins, setMins] = useSaved('mins', 60), [who, setWho] = useSaved('who', '')
  const list = all.where({ day: today(ahead) }), of = r => list.where({ room: r }).by('from'), busy = r => of(r).find(b => b.from <= t && t < b.to), room = ROOMS.find(r => r.id === sel), free = ROOMS.filter(r => !busy(r.id))
  const until = r => of(r).find(b => b.from > t)?.from ?? Z, taken = busy(sel), end = Math.min(t + mins, until(sel), Z)
  const book = () => { if (!taken && end > t) all.add({ room: sel, from: t, to: end, who: who.trim() || 'Somebody', day: today(ahead) }) }
  const W = small ? screen.width - 32 : Math.min(screen.width - 430, 900), s = W / 100, H = 64 * s
  const Plan = (
    <Stack w={W} h={H}>
      <Draw x={0} y={0} w={W} h={H}>
        <Rect x={0} y={0} w={W} h={H} fill="surface" stroke="line" strokeW={small ? 3 : 5} />
        {[0, 1, 2, 3].map(i => <Line key={i} x1={(62.5 + i * 3) * s} x2={(62.5 + i * 3) * s} y1={0} y2={14 * s} stroke="line" strokeW={1} />)}<Rect x={60 * s} y={0} w={14 * s} h={14 * s} stroke="line" strokeW={1.5} />
        <Circle cx={57 * s} cy={52 * s} r={3 * s} stroke="line" strokeW={1.2} /><Circle cx={63 * s} cy={56 * s} r={3 * s} stroke="line" strokeW={1.2} />
      </Draw>
      {ROOMS.map(r => {
        const b = busy(r.id), on = r.id === sel, next = until(r.id)
        return (
          <Col key={r.id} x={r.x * s} y={r.y * s} w={r.w * s + 2} h={r.h * s} pad={small ? 6 : 14} gap={1} bg={b ? 'raised' : on ? 'accent' : 'good'} border="line" borderW={small ? 2 : 3.5} motion="smooth" onPress={() => setSel(r.id)} label={`${r.name}, ${b ? 'taken' : 'free'}`}>
            <Text size={small ? 12 : 19} weight={600} leading={1.1} color={b ? (on ? 'accent' : 'text') : '#fff'}>{r.name}</Text>
            {(!small || r.w > 20) && <Text size={small ? 11 : 14} leading={1.2} color={b ? 'muted' : '#fff'}>{b ? `to ${hm(b.to)}` : next < Z ? `free to ${hm(next)}` : 'free'}</Text>}
            {!small && <><Space /><Text size={13} color={b ? 'muted' : '#fff'}>{r.seats} seats</Text></>}
          </Col>
        )
      })}
    </Stack>
  )
  const Hours = (
    <Draw w={W} h={small ? 62 : 74} onDrag={e => setT(Math.max(A, Math.min(Z - 15, Math.round((A + e.x / e.w * (Z - A)) / 15) * 15)))} onPress={e => setT(Math.max(A, Math.min(Z - 15, Math.round((A + e.x / e.w * (Z - A)) / 15) * 15)))} label="Time of day" cursor="pointer">
      {of(sel).map(b => <Rect key={b.id} x={(b.from - A) / (Z - A) * W} y={18} w={(b.to - b.from) / (Z - A) * W - 1} h={22} fill="line" />)}
      <Rect x={0} y={18} w={W} h={22} stroke="line" strokeW={1.5} />
      {!taken && end > t && <Rect x={(t - A) / (Z - A) * W} y={18} w={(end - t) / (Z - A) * W} h={22} fill="accent" motion="smooth" />}
      {Array.from({ length: 12 }, (_, i) => (!small || i % 2 === 0) && <Label key={i} x={Math.min(W - 9, Math.max(9, i / 11 * W))} y={small ? 57 : 62} anchor="center" size={13} color="muted">{i + 8}</Label>)}
      <Line x1={(t - A) / (Z - A) * W} x2={(t - A) / (Z - A) * W} y1={4} y2={46} stroke="accent" strokeW={3} /><Circle cx={(t - A) / (Z - A) * W} cy={8} r={7} fill="accent" />
    </Draw>
  )
  return (
    <Col w="fill" minH={screen.height} align={small ? 'start' : 'center'} justify={small ? 'start' : 'center'} pad={small ? [16, 20] : [40, 28]}>
      <Grid w={small ? 'fill' : 'hug'} cols={small ? 1 : [W, 300]} gap={small ? 20 : 48} align="start">
        <Col gap={small ? 14 : 20}>
          <Row w="fill" align="end" gap={10}><Text grow size={small ? 28 : 44} weight={500} leading={1} track={-0.8}>{hm(t)}, {free.length} free</Text><Choice value={ahead} options={[{ value: 0, label: 'Today' }, { value: 1, label: 'Tomorrow' }]} onChange={setAhead} /></Row>
          {Plan}{Hours}
        </Col>
        <Col gap={14} pad={small ? 0 : [0, 64, 0, 0]}>
          <Text size={28} weight={500} leading={1.05}>{room.name}</Text>
          {taken ? <Text size={16} color="muted">{taken.who} until {hm(taken.to)}. Move the time to find it free.</Text> : <>
            <Row w="fill" gap={8}><Text grow size={16} color="muted">{hm(t)} to {hm(end)}</Text></Row>
            <Choice wide value={mins} options={[30, 60, 90, 120].map(value => ({ value, label: value < 60 ? '½ h' : `${value / 60} h` }))} onChange={setMins} />
            <Input placeholder="For whom" value={who} onChange={setWho} onEnter={book} />
            <Button kind="primary" size="lg" wide onPress={book}>Take the room</Button>
          </>}
          <Col w="fill" gap={0} pad={[0, 10, 0, 0]}>
            {of(sel).map(b => <Row key={b.id} w="fill" minH={44} gap={12} border="line" borders="t" borderW={1}><Text size={15} weight={600} w={96}>{hm(b.from)} {hm(b.to)}</Text><Text grow lines={1} size={15}>{b.who}</Text><Icon name="close" size={16} color="muted" label={`Remove ${b.who}`} onPress={() => all.remove(b.id)} /></Row>)}
            {!of(sel).length && <Text color="muted">Nobody has booked it yet.</Text>}
          </Col>
        </Col>
      </Grid>
    </Col>
  )
}
