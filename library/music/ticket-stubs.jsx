export const page = { title: 'Ticket stubs', icon: 'star', about: 'Every concert you have been to, torn at the line', style: {
  dark: true, colors: { bg: '#2b1838', surface: '#3a2249', raised: '#4a2e5c', line: '#65467a', text: '#f8eedd', muted: '#c0a6cc', accent: '#f6b73c', onAccent: '#2b1838' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { md: 16, sm: 14 }, radius: { control: 4, card: 0 } } }
export const samples = { './stubs': [
  ['Dora Quist', 'Harbour Hall', '2026-11-28', 'Balcony', 'C 14', 34, 5, 'Second encore alone at the piano.'], ['The Lanterns', 'Hafenkeller', '2026-10-09', 'Floor', '', 16, 4, 'Ears rang until Sunday.'], ['City Philharmonic, Mahler 5', 'Concert House', '2026-06-13', 'Stalls', 'K 7', 58, 5, ''],
  ['Marlow', 'Open air, east meadow', '2026-07-25', 'Field', '', 45, 3, 'Rain from the third song on.'], ['Okapi', 'The Boiler House', '2025-12-05', 'Floor', '', 12, 4, ''], ['Low Tide Club', 'Saal Nord', '2025-04-19', 'Floor', '', 19, 4, 'Went with Sam.'], ['Ines Falk', 'Cafe Orchid', '2025-02-08', 'Table', '6', 10, 5, 'Forty people, no microphone.'] ].map(([act, room, day, part, seat, paid, stars, note]) => ({ act, room, day, part, seat, paid, stars, note })) }
const TINTS = ['#f6b73c', '#f3a78f', '#a9d3c3', '#f3e3c0', '#b9c6f0'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function Stub({ s, n, onPress, on, no }) {
  const [y, m, d] = s.day.split('-'), h = n ? 116 : 138, cut = n ? 74 : 118, ink = '#2b1838'
  return (
    <Stack w="fill" h={h} onPress={onPress} label={s.act} motion="smooth">
      <Draw x={0} y={0} w="fill" h={h}>{({ w }) => { const r = 9, teeth = Math.floor(h / 11), edge = Array.from({ length: teeth }, (_, i) => `L${w - (i % 2 ? 0 : 5)} ${(i + 1) * h / teeth}`).join(''); return <>
        <Path d={`M0 0H${cut - r}A${r} ${r} 0 0 0 ${cut + r} 0H${w - 5}${edge}L${w - 5} ${h}H${cut + r}A${r} ${r} 0 0 0 ${cut - r} ${h}H0Z`} fill={TINTS[no % 5]} strokeW={0} /><Line x1={cut} x2={cut} y1={r + 6} y2={h - r - 4} stroke={ink} strokeW={1.6} dash={[2, 6]} />
        {on && <Rect x={0} y={0} w={5} h={h} fill={ink} />}</> }}</Draw>
      <Row w="fill" h="fill" gap={0}>
        <Col w={cut} align="center" gap={0}><Text size={n ? 30 : 48} weight={700} color={ink} leading={1}>{Number(d)}</Text><Text size={n ? 14 : 17} color={ink}>{MONTHS[Number(m) - 1]}</Text></Col>
        <Col grow gap={n ? 2 : 4} pad={n ? [0, 14, 0, 16] : [0, 22, 0, 26]}>
          <Text size={n ? 20 : 30} weight={700} color={ink} lines={1} leading={1.15}>{s.act}</Text>
          <Text size={n ? 14 : 16} color={ink} lines={1}>{s.room}</Text>
          <Row w="fill" gap={n ? 10 : 18}><Text size={14} color={ink}>{s.part}{s.seat ? ` ${s.seat}` : ''}</Text>{!n && <Text size={14} color={ink}>${s.paid}</Text>}<Space /><Draw w={82} h={14}>{[1, 2, 3, 4, 5].map(i => <Circle key={i} cx={i * 16 - 6} cy={7} r={5} fill={i <= s.stars ? ink : undefined} stroke={ink} strokeW={1.4} />)}</Draw></Row>
        </Col>
      </Row>
    </Stack>
  )
}
export default function TicketStubs() {
  const all = useRecords('./stubs', { sort: '-day' }), n = screen.narrow, Box = n ? Col : Row
  const [open, setOpen] = useState(null)
  const [year, setYear] = useState(null)
  const years = [...new Set(all.map(s => s.day.slice(0, 4)))].sort().reverse(), list = year ? all.filter(s => s.day.startsWith(year)) : all, one = all.get(open), paid = list.reduce((a, s) => a + s.paid, 0), best = [...list].sort((a, b) => b.stars - a.stars)[0]
  const put = f => all.put(one.id, f), good = d => /^\d{4}-(0[1-9]|1[0-2])-\d\d$/.test(d)
  const [day, setDay] = useState('')
  const show = id => { setOpen(id === open ? null : id); setDay(all.get(id)?.day ?? today()) }
  return (
    <Box w="fill" minH={screen.height} gap={n ? 18 : 56} pad={n ? [14, 20] : [56, 44]} align="start">
      <Col w={n ? 'fill' : 300} gap={n ? 14 : 24}>
        <Row w="fill" align="end" gap={12}><Text size={n ? 72 : 150} weight={700} leading={0.86}>{list.length}</Text>{n && <Text grow color="muted">{list.length === 1 ? 'night' : 'nights'}, ${paid} on tickets</Text>}</Row>
        {!n && <Text size="lg" color="muted">{list.length === 1 ? 'night' : 'nights'} out{year ? ` in ${year}` : ''}, ${paid} spent at the box office{best ? `. The best so far: ${best.act}.` : '.'}</Text>}
        <Row w="fill" gap={6} wrap>{[null, ...years].map(y => <Button key={y ?? 'all'} size="sm" kind={year === y ? 'primary' : 'plain'} onPress={() => setYear(y)}>{y ?? 'All'}</Button>)}</Row>
        {one ? <Col w="fill" gap={8} pad={16} bg="surface" enter="fade">
          <Input label="Act" placeholder="Who played" value={one.act} onChange={act => put({ act })} /><Input label="Room" placeholder="Where" value={one.room} onChange={room => put({ room })} />
          <Row w="fill" gap={8}><Input grow label="Day" placeholder="2026-12-23" value={day} onChange={v => { setDay(v); if (good(v)) put({ day: v }) }} /><Input w={76} label="Paid" type="number" value={String(one.paid)} onChange={v => put({ paid: Math.max(0, Number(v) || 0) })} /></Row>
          <Row w="fill" gap={8}><Input grow label="Part of the house" value={one.part} onChange={part => put({ part })} /><Input w={76} label="Seat" placeholder="Seat" value={one.seat} onChange={seat => put({ seat })} /></Row>
          <Input lines={2} label="What you remember" placeholder="What you remember" value={one.note} onChange={note => put({ note })} />
          <Row w="fill"><Stars value={one.stars} onChange={stars => put({ stars })} size={22} /><Space /><Button size="sm" icon="trash" label="Remove stub" onPress={() => { all.remove(one.id); setOpen(null) }} /><Button size="sm" kind="primary" onPress={() => setOpen(null)}>Done</Button></Row>
        </Col> : <Button kind="primary" size="lg" icon="plus" onPress={() => { setYear(null); setDay(today()); setOpen(all.add({ act: 'New night', room: '', day: today(), part: 'Floor', seat: '', paid: 0, stars: 3, note: '' })) }}>Keep a stub</Button>}
      </Col>
      <Col grow={!n} w={n ? 'fill' : undefined} gap={n ? 10 : 14}>
        {!list.length && <Empty icon="star" title="No stubs yet">The next concert goes here.</Empty>}
        {list.length > 120 && <Text color="muted">The first 120 of {list.length}</Text>}{list.slice(0, 120).map((s, i) => { const y = s.day.slice(0, 4), first = !i || list[i - 1].day.slice(0, 4) !== y; return <Fragment key={s.id}>{first && !year && <Row w="fill" gap={14} pad={[0, i ? 8 : 0]}><Text size="lg" weight={700} color="accent">{y}</Text><Col grow h={1} bg="line" /></Row>}<Stub s={s} n={n} no={[...s.act].reduce((a, c) => a + c.charCodeAt(0), 0)} on={s.id === open} onPress={() => show(s.id)} />{!!s.note && <Text italic color="muted" size={n ? 'sm' : 'md'}>{s.note}</Text>}</Fragment> })}
      </Col>
    </Box>
  )
}
