export const page = { title: 'Rooms free now', icon: 'door', about: 'Which meeting room is free, for how long, and a press to take it. Sample bookings' }
const ROOMS = [['Birch', 4], ['Larch', 6], ['Elder', 10], ['Rowan', 2], ['Linden', 16]], FROM = 8, TO = 18
const b = (room, from, to, who) => ({ room, from, to, who }) // hours of the day
export const samples = { './bookings': [b('Birch', 9, 10, 'Hiring, Priya'), b('Birch', 13, 14.5, 'Suppliers'), b('Larch', 8.5, 9.5, 'Stand-up'), b('Larch', 11, 12, 'Design review'), b('Larch', 15, 16, 'Tom and Elena'), b('Elder', 9.5, 11.5, 'Board'), b('Elder', 14, 17, 'Workshop'), b('Rowan', 10, 10.5, 'Call with Oslo'), b('Linden', 12, 13, 'All hands'), b('Linden', 9, 9.5, 'Set-up')] }
const clock = h => `${Math.floor(h)}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`

export default function Rooms() {
  const n = screen.narrow, all = useRecords('./bookings'), s = useStyle(), time = useNow(15000), d = new Date(time), real = d.getHours() + d.getMinutes() / 60, shut = real < FROM || real >= TO, now8 = shut ? FROM : real
  const [held, setHeld] = useState(null) // { room, from, to } while a finger draws a booking
  const [open, setOpen] = useState(null)
  const [need, setNeed] = useState(1)
  const of = room => all.filter(q => q.room === room).sort((a, c) => a.from - c.from), hit = (room, from, to) => all.some(q => q.room === room && q.from < to && q.to > from)
  const say = room => { const l = of(room), here = l.find(q => q.from <= now8 && q.to > now8); if (here) { let end = here.to; for (const q of l) if (q.from <= end && q.to > end) end = q.to; return { free: false, end, here } } const next = l.find(q => q.from > now8); return { free: true, end: next ? next.from : TO } }
  const states = ROOMS.map(([room, seats]) => ({ room, seats, ...say(room) })), fits = states.filter(r => r.free && r.seats >= need).sort((a, c) => a.seats - c.seats || c.end - a.end)[0]
  const book = (room, from, to) => { if (to - from < 0.25) return; if (hit(room, from, to)) { app.notify(`${room} is taken in that time`); return } setOpen(all.add({ room, from, to, who: 'You' })) }
  const X = (w, h) => (h - FROM) / (TO - FROM) * w, H = (w, x) => Math.max(FROM, Math.min(TO, FROM + x / w * (TO - FROM)))
  const drag = room => e => { const h = Math.round(H(e.w, e.x) * 4) / 4; if (e.phase === 'start') setHeld({ room, a: h, from: h, to: h }); else if (held?.room === room) { const next = { ...held, from: Math.min(held.a, h), to: Math.max(held.a, h) }; if (e.phase === 'end') { setHeld(null); book(room, next.from, next.to) } else setHeld(next) } }
  const press = room => e => { const h = H(e.w, e.x), q = of(room).find(x => x.from <= h && x.to > h); if (q) { setOpen(q.id === open ? null : q.id) } else { const from = Math.floor(h * 2) / 2; book(room, from, from + 0.5) } }
  const chosen = all.get(open), high = n ? 46 : 60
  return (
    <Col w="fill" minH={screen.height} pad={n ? [14, 18] : [48, 36]} gap={n ? 18 : 22} justify="center">
      <Row w="fill" wrap={n} gap={n ? 12 : 28} align="end">
        <Text grow minW={n ? 320 : 0} size={n ? 30 : 46} weight={600} leading={1.05} track={-1}>{fits ? <>{shut ? 'At eight, take ' : 'Take '}<Text color="accent">{fits.room}</Text>. It is free until {clock(fits.end)}.</> : `No room for ${need} is free right now.`}</Text>
        <Row gap={10}><Text color="muted">We are</Text><Stepper value={need} min={1} max={16} onChange={setNeed} />{fits && <Button kind="primary" onPress={() => { const from = Math.floor(now8 * 4) / 4; book(fits.room, from, Math.min(fits.end, from + 0.5)) }}>{shut ? 'Half an hour at eight' : 'Half an hour now'}</Button>}</Row>
      </Row>
      <Col w="fill" gap={0}>
        <Row w="fill" gap={24}>{!n && <Col w={250} />}<Draw grow h={22} label="Hours">{({ w }) => Array.from({ length: n ? 5 : 10 }, (_, i) => FROM + i * (n ? 2 : 1)).map(h => <Label key={h} x={X(w, h)} y={14} size={12} color="muted">{h}</Label>)}</Draw></Row>
        {states.map(({ room, seats, free, end, here }) => (
          <Row key={room} w="fill" wrap={n} gap={n ? 4 : 24} pad={[0, n ? 12 : 13]} border="line" borders="t">
            <Row w={n ? '100%' : 250} gap={12} align="baseline"><Text size={n ? 24 : 32} weight={600} leading={1.1} color={free ? 'text' : 'muted'}>{room}</Text><Text size="sm" color="muted">{seats}</Text><Space /><Text size="sm" weight={600} color={free ? 'good' : 'bad'} lines={1}>{free ? end >= TO ? 'free all day' : `free to ${clock(end)}` : `taken to ${clock(end)}`}</Text></Row>
            <Draw grow={!n} w={n ? '100%' : undefined} h={high} label={`${room}: drag to book, press a booking to change it`} cursor="pointer" onPress={press(room)} onDrag={drag(room)}>{({ w }) => (<>
              <Rect x={0} y={0} w={w} h={high} r={s.radius.control} fill="good" opacity={0.3} />
              {Array.from({ length: 9 }, (_, i) => <Line key={i} x1={X(w, FROM + 1 + i)} x2={X(w, FROM + 1 + i)} y1={0} y2={high} stroke="bg" strokeW={1.5} cap="butt" />)}
              {of(room).map(q => <Fragment key={q.id}><Rect x={X(w, q.from)} y={0} w={X(w, q.to) - X(w, q.from)} h={high} fill="bg" /><Rect x={X(w, q.from) + 1} y={0} w={X(w, q.to) - X(w, q.from) - 2} h={high} r={Math.min(6, s.radius.control)} fill={q.id === open ? 'accent' : 'muted'} opacity={q.id === open ? 1 : 0.32} />{X(w, q.to) - X(w, q.from) > q.who.length * 6.6 + 14 && <Label x={X(w, q.from) + 9} y={high / 2} base="middle" size={13} weight={500} color={q.id === open ? 'onAccent' : 'text'}>{q.who}</Label>}</Fragment>)}
              {held?.room === room && <Rect x={X(w, held.from)} y={0} w={Math.max(2, X(w, held.to) - X(w, held.from))} h={high} r={6} fill="accent" opacity={0.7} />}
              {!shut && <Rect x={X(w, now8) - 1} y={0} w={2} h={high} fill="bad" />}</>)}</Draw>
          </Row>))}
        <Col w="fill" h={1} bg="line" />
      </Col>
      {chosen ? <Row w="fill" gap={10} wrap={n} enter="fade"><Text minW={n ? 300 : 0}>{chosen.room}, {clock(chosen.from)} to {clock(chosen.to)}</Text><Input grow={!n} w={n ? 220 : undefined} label="Who is it for" value={chosen.who} onChange={v => all.put(chosen.id, { who: v })} onEnter={() => setOpen(null)} /><Button onPress={() => { const to = chosen.to + 0.25; if (to > TO || all.some(q => q.id !== chosen.id && q.room === chosen.room && q.from < to && q.to > chosen.from)) app.notify('Somebody comes after you'); else all.put(chosen.id, { to }) }}>15 min more</Button><Button kind="danger" onPress={() => { all.remove(chosen.id); setOpen(null) }}>Give it back</Button></Row>
        : <Text color="muted">Drag along a room to book it. Press a booking to rename it, stretch it or give it back.</Text>}
    </Col>
  )
}
