export const page = { title: 'Rent by Room', icon: 'house', about: 'A fair rent from the plan of the flat', style: {
  dark: true, colors: { bg: '#0b3d91', surface: '#12479f', raised: '#1b54b0', line: '#4d7fd0', text: '#ffffff', muted: '#b4ccf2', accent: '#ffffff', onAccent: '#0b3d91', pick: '#ffe14d' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { md: 13, sm: 12, lg: 15 }, radius: { control: 0, card: 0 } } }
export const samples = { './rooms': [
  { id: 'r1', who: 'Ines', w: 4.2, d: 3.6, extras: ['Balcony'] }, { id: 'r2', who: 'Tobias', w: 3.4, d: 3.6, extras: [] }, { id: 'r3', who: 'Rafa', w: 3, d: 3, extras: ['Street noise'] }, { id: 'r4', who: 'Lena', w: 4.6, d: 3, extras: ['Own bath'] },
] }
const EXTRAS = { 'Own bath': 15, 'Balcony': 8, 'Street noise': -7, 'No window': -20 }

export default function RentRooms() {
  const rooms = useRecords('./rooms')
  const [rent, setRent] = useSaved('rent', 1840)
  const [shared, setShared] = useSaved('shared', 38)
  const [at, setAt] = useState('r1')
  const narrow = screen.narrow, r = rooms.get(at)
  const mark = x => x.w * x.d * (1 + x.extras.reduce((a, e) => a + EXTRAS[e], 0) / 100), marks = rooms.reduce((a, x) => a + mark(x), 0) || 1
  // The shared rooms are paid in equal parts, the bedrooms by what each is worth.
  const owes = x => rent * shared / 100 / rooms.length + rent * (1 - shared / 100) * mark(x) / marks
  const cent = rooms.map(x => Math.round(owes(x))), slip = Math.round(rent) - cent.reduce((a, b) => a + b, 0), pay = x => cent[rooms.findIndex(y => y.id === x.id)] + (x.id === rooms[0]?.id ? slip : 0)
  const half = Math.ceil(rooms.length / 2), top = rooms.slice(0, half), low = rooms.slice(half)
  const wide = l => l.reduce((a, x) => a + x.w, 0), W = Math.max(wide(top), wide(low), 6), dt = Math.max(...top.map(x => x.d), 2), dl = Math.max(...low.map(x => x.d), 2), hall = 1.7
  const set = (k, v) => rooms.put(at, { [k]: Math.max(1.5, Math.min(9, Math.round(v * 10) / 10)) })
  const plan = (
    <Draw w="fill" h={narrow ? 330 : screen.height - 130} label="Plan of the flat">
      {({ w, h }) => {
        const s = Math.min((w - 34) / W, (h - 40) / (dt + dl + hall)), X = Math.max(30, (w - W * s) / 2), Y = 8
        const box = (x, i, l, up) => {
          const a = X + wide(l.slice(0, i)) * s, b = up ? Y + (dt - x.d) * s : Y + (dt + hall) * s, on = x.id === at, door = 0.8 * s, dx = a + 0.4 * s, dy = up ? Y + dt * s : b
          return (
            <Fragment key={x.id}>
              <Rect x={a} y={b} w={x.w * s} h={x.d * s} fill={on ? 'pick' : 'surface'} stroke="text" strokeW={3} onPress={() => setAt(x.id)} />
              <Line x1={dx} x2={dx + door} y1={dy} y2={dy} stroke={on ? 'pick' : 'surface'} strokeW={4} cap="butt" />
              <Path d={`M${dx} ${dy}V${dy + (up ? -door : door)}A${door} ${door} 0 0 ${up ? 1 : 0} ${dx + door} ${dy}`} stroke={on ? 'onAccent' : 'text'} strokeW={1} />
              <Label x={a + x.w * s / 2} y={b + x.d * s / 2 - 8} anchor="center" size={narrow ? 12 : 15} color={on ? 'onAccent' : 'text'}>{x.who}</Label>
              <Label x={a + x.w * s / 2} y={b + x.d * s / 2 + (narrow ? 12 : 22)} anchor="center" size={narrow ? 17 : 28} weight={700} color={on ? 'onAccent' : 'text'}>{pay(x)}</Label>
              <Label x={a + x.w * s - 7} y={up ? b + 16 : b + x.d * s - 8} anchor="end" size={11} color={on ? 'onAccent' : 'muted'}>{(x.w * x.d).toFixed(1)}</Label>
            </Fragment>
          )
        }
        return <>
          {Array.from({ length: Math.floor(w / 24) }, (_, i) => <Line key={i} x1={i * 24} x2={i * 24} y1={0} y2={h} stroke="line" strokeW={0.5} opacity={0.4} />)}{Array.from({ length: Math.floor(h / 24) }, (_, i) => <Line key={'h' + i} y1={i * 24} y2={i * 24} x1={0} x2={w} stroke="line" strokeW={0.5} opacity={0.4} />)}
          <Rect x={X} y={Y + dt * s} w={W * s} h={hall * s} stroke="text" strokeW={3} fill="bg" /><Label x={X + W * s / 2} y={Y + (dt + hall / 2) * s} anchor="center" base="middle" size={12} color="muted">Kitchen, bath and hall: {Math.round(rent * shared / 100 / (rooms.length || 1))} each</Label>
          {top.map((x, i) => box(x, i, top, true))}{low.map((x, i) => box(x, i, low, false))}
          <Line x1={X - 16} x2={X - 16} y1={Y} y2={Y + (dt + dl + hall) * s} stroke="muted" strokeW={1} /><Path d={`M${X - 21} ${Y}h10M${X - 21} ${Y + (dt + dl + hall) * s}h10`} stroke="muted" strokeW={1} />
          <Line x1={X} x2={X + s} y1={h - 12} y2={h - 12} stroke="text" strokeW={3} cap="butt" /><Label x={X + s + 8} y={h - 8} size={11} color="muted">1 m</Label>
        </>
      }}
    </Draw>
  )
  const Size = ({ k, t }) => <Row w="fill" h={40}><Text color="muted" grow>{t}</Text><Button size="sm" icon="minus" label={`Less ${t}`} onPress={() => set(k, r[k] - 0.1)} /><Text w={70} align="center" weight={700}>{r[k].toFixed(1)} m</Text><Button size="sm" icon="plus" label={`More ${t}`} onPress={() => set(k, r[k] + 0.1)} /></Row>
  const panel = (
    <Col w={narrow ? 'fill' : 330} gap={narrow ? 16 : 22}>
      <Col gap={0}><Text color="muted">Rent of the flat</Text><Entry w="fill" type="number" label="Rent" size={narrow ? 44 : 64} weight={700} value={String(rent)} onChange={v => setRent(Math.max(0, parseFloat(v) || 0))} /></Col>
      <Col gap={6}><Row w="fill"><Text color="muted" grow>Shared equally</Text><Text>{shared}%</Text></Row><Slider label="Shared part" value={shared} max={100} onChange={setShared} /></Col>
      {r ? <Col gap={6} border="pick" borders="t" borderW={4} pad={[0, 12, 0, 0]}>
        <Entry w="fill" label="Who lives here" size={20} weight={700} value={r.who} onChange={v => rooms.put(at, { who: v })} />
        <Size k="w" t="Width" /><Size k="d" t="Depth" />
        <Row gap={6} wrap>{Object.keys(EXTRAS).map(e => { const on = r.extras.includes(e); return <Row key={e} h={32} pad={[10, 0]} bg={on ? 'pick' : undefined} border={on ? 'pick' : 'line'} onPress={() => rooms.put(at, { extras: on ? r.extras.filter(x => x !== e) : [...r.extras, e] })} label={e}><Text size="sm" color={on ? 'onAccent' : 'text'}>{e} {EXTRAS[e] > 0 ? '+' : ''}{EXTRAS[e]}%</Text></Row> })}</Row>
      </Col> : <Text color="muted">Tap a room to change it.</Text>}
      <Row gap={8}><Button icon="plus" off={rooms.length >= 8} onPress={() => setAt(rooms.add({ who: 'New room', w: 3.2, d: 3, extras: [] }))}>Add a room</Button>{r && <Button kind="quiet" icon="trash" onPress={() => { rooms.remove(at); setAt(rooms.find(x => x.id !== at)?.id) }}>Remove</Button>}</Row>
    </Col>
  )
  return narrow ? <Col w="fill" minH={screen.height} pad={[16, 20]} gap={20}>{plan}{panel}</Col>
    : <Row w="fill" minH={screen.height} pad={[56, 48]} gap={64} align="center">{panel}<Col grow>{plan}</Col></Row>
}
