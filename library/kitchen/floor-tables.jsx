export const page = { title: 'Floor', icon: 'store', about: 'Who sits where, and for how long' }
const ago = m => now() - m * 60000
export const samples = { './tables': [
  { id: '1', x: 8, y: 12, seats: 2, round: true, guests: 2, since: ago(82), stage: 'bill' }, { id: '2', x: 8, y: 40, seats: 2, round: true }, { id: '3', x: 8, y: 68, seats: 2, round: true, guests: 2, since: ago(14), stage: 'order' },
  { id: '4', x: 29, y: 14, seats: 4, guests: 4, since: ago(47), stage: 'main' }, { id: '5', x: 29, y: 54, seats: 4, guests: 3, since: ago(31), stage: 'start' }, { id: '6', x: 51, y: 14, seats: 4 }, { id: '7', x: 51, y: 54, seats: 6, wide: true, guests: 6, since: ago(68), stage: 'main' },
  { id: '8', x: 71, y: 16, seats: 8, wide: true, guests: 7, since: ago(9), stage: 'order' }, { id: '9', x: 84, y: 62, seats: 2, round: true }] }

const STAGE = { order: ['Ordering', '#6f9df5'], start: ['Starters', '#5fb8c4'], main: ['Mains', '#d6a65a'], sweet: ['Dessert', '#b48ce0'], bill: ['Bill', '#ee7f76'] }, NEXT = Object.keys(STAGE)
const mins = (t, time) => Math.floor((time - t.since) / 60000)

function Table({ t, W, H, k, time, on, onPress, onMove }) {
  const wide = (t.wide ? 1.75 : 1) * 92 * k, high = 92 * k, c = t.stage ? STAGE[t.stage][1] : null, pad = 20 * k, sides = Math.ceil(t.seats / 2)
  const ref = useRef(null), at = { x: t.x / 100 * W, y: t.y / 100 * H }
  const chairs = t.round ? [[-13 * k, high / 2 - 11 * k, 8 * k, 22 * k], [wide + 5 * k, high / 2 - 11 * k, 8 * k, 22 * k]] : Array.from({ length: t.seats }, (_, i) => [(i % sides + 0.5) * wide / sides - 12 * k, i < sides ? -13 * k : high + 5 * k, 24 * k, 8 * k])
  const drag = e => {
    if (e.phase === 'start') ref.current = { ...at }
    else if (ref.current && Math.hypot(e.dx, e.dy) > 6) onMove({ x: Math.round(Math.max(3, Math.min(100 - wide / W * 100 - 3, (ref.current.x + e.dx) / W * 100))), y: Math.round(Math.max(5, Math.min(100 - high / H * 100 - 5, (ref.current.y + e.dy) / H * 100))) })
  }
  return (
    <Stack x={at.x - pad} y={at.y - pad} w={wide + pad * 2} h={high + pad * 2} align="center" justify="center" onPress={onPress} onDrag={drag} label={`Table ${t.id}, ${t.guests ? `${t.guests} guests` : 'free'}`} motion="spring">
      <Draw x={0} y={0} w={wide + pad * 2} h={high + pad * 2}>
        {chairs.map(([x, y, w, h], i) => <Rect key={i} x={x + pad} y={y + pad} w={w} h={h} r={4 * k} fill={t.guests > i ? c : 'line'} />)}
        <Rect x={pad} y={pad} w={wide} h={high} r={t.round ? high / 2 : 12 * k} fill={c ? c + '30' : 'surface'} stroke={on ? 'text' : c ?? 'line'} strokeW={on ? 2.5 : 1.5} />
      </Draw>
      <Col w="hug" align="center" gap={0}><Text size={Math.round(26 * k)} weight={600} leading={1.1}>{t.id}</Text><Text size={Math.max(11, 13 * k)} color={t.guests ? 'text' : 'muted'}>{t.guests ? `${mins(t, time)} min` : `${t.seats} seats`}</Text></Col>
    </Stack>
  )
}
export default function Floor() {
  const tables = useRecords('./tables'), time = useNow(15000), small = screen.narrow
  const [at, setAt] = useState('4')
  const [party, setParty] = useState(2)
  const W = small ? screen.width - 24 : screen.width - 392, H = small ? 470 : screen.height - 142, k = small ? 0.62 : 1
  const t = tables.get(at), full = tables.filter(x => x.guests), guests = full.reduce((a, x) => a + x.guests, 0), seats = tables.reduce((a, x) => a + x.seats, 0)
  const seat = () => tables.put(at, { guests: Math.min(party, t.seats), since: now(), stage: 'order' })
  const free = tables.filter(x => !x.guests && x.seats >= party).sort((a, b) => a.seats - b.seats)[0]
  const soon = [...full].sort((a, b) => NEXT.indexOf(b.stage) - NEXT.indexOf(a.stage) || a.since - b.since)
  const more = () => { const id = String(Math.max(0, ...tables.map(x => +x.id || 0)) + 1); tables.put(id, { x: 42, y: 40, seats: 4 }); setAt(id) }
  const Flow = small ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="stretch" gap={0}>
      <Col grow={!small} pad={small ? 12 : 28} gap={14}>
        <Row w="fill" gap={12} align="end"><Text size={small ? 28 : 34} weight={600} leading={1.1}>{guests}</Text><Text color="muted" grow>of {seats} seats, {tables.length - full.length} {tables.length - full.length === 1 ? 'table' : 'tables'} free</Text><Button kind="quiet" icon="plus" onPress={more}>Table</Button></Row>
        <Stack w={W} h={H} radius={16} border="line" clip bg="surface/50">
          <Draw x={0} y={0} w={W} h={H}><Rect x={W * 0.3} y={H - 9} w={W * 0.14} h={9} fill="muted" /><Label x={W * 0.37} y={H - 18} anchor="center" size={12} color="muted">Door</Label>{!small && <><Rect x={W * 0.6} y={H - 12} w={W * 0.36} h={12} fill="line" /><Label x={W * 0.78} y={H - 20} anchor="center" size={12} color="muted">Kitchen pass</Label></>}</Draw>
          {tables.map(x => <Table key={x.id} t={x} W={W} H={H} k={k} time={time} on={x.id === at} onPress={() => setAt(x.id)} onMove={p => tables.put(x.id, p)} />)}
        </Stack>
      </Col>
      <Col w={small ? 'fill' : 336} pad={small ? [16, 8, 24, 16] : 28} gap={20} border="line" borders={small ? 't' : 'l'}>
        {!t ? <Text color="muted">Choose a table.</Text> : (
          <Col gap={14}>
            <Row w="fill"><Text size={30} weight={600} grow>Table {t.id}</Text><Button kind="quiet" icon="trash" label="Remove the table" onPress={() => tables.remove(at)} /></Row>
            {t.guests ? <>
              <Text color="muted">{t.guests} {t.guests === 1 ? 'guest' : 'guests'}, {mins(t, time)} minutes in</Text>
              <Col gap={2}>{NEXT.map(s => <Row key={s} w="fill" h={small ? 44 : 38} gap={12} pad={[10, 0]} radius="control" bg={t.stage === s ? 'raised' : undefined} onPress={() => tables.put(at, { stage: s })}><Col w={10} h={10} radius={5} bg={STAGE[s][1]}><Text> </Text></Col><Text grow weight={t.stage === s ? 600 : 400} color={NEXT.indexOf(s) < NEXT.indexOf(t.stage) ? 'muted' : 'text'}>{STAGE[s][0]}</Text>{t.stage === s && <Icon name="check" size={15} />}</Row>)}</Col>
              <Button wide onPress={() => tables.put(at, { guests: 0, since: null, stage: null })}>They have left</Button>
            </> : <>
              <Row w="fill"><Text grow color="muted">Seats</Text><Stepper value={t.seats} min={1} max={12} onChange={s => tables.put(at, { seats: s, wide: s > 4, round: s < 3 })} /></Row>
              <Row w="fill"><Text grow color="muted">Party of</Text><Stepper value={party} min={1} max={12} onChange={setParty} /></Row>
              <Button kind="primary" wide off={party > t.seats} onPress={seat}>{party > t.seats ? 'Too small for them' : 'Seat them here'}</Button>
              {free && free.id !== at && <Button kind="quiet" onPress={() => setAt(free.id)}>{`Table ${free.id} fits better`}</Button>}
            </>}
          </Col>)}
        <Divider />
        <Col gap={0}><Text size="sm" color="muted">Free soonest</Text>{soon.slice(0, 5).map(x => <Row key={x.id} w="fill" h={36} gap={10} onPress={() => setAt(x.id)}><Text w={26} weight={600}>{x.id}</Text><Text grow color="muted">{STAGE[x.stage][0]}</Text><Text>{mins(x, time)} min</Text></Row>)}{!soon.length && <Text>The room is empty.</Text>}</Col>
      </Col>
    </Flow>
  )
}
