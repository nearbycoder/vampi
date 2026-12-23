export const page = { title: 'Box Office', icon: 'film', about: 'Pick seats in the house and tear off the tickets', style: {
  dark: true, colors: { bg: '#2a0a10', surface: '#3a1119', raised: '#4d1922', line: '#6b2a35', text: '#fbe9d7', muted: '#cda195', accent: '#e9b44c', onAccent: '#2a0a10', seat: '#a62a3a', balcony: '#c8703f', taken: '#54222b', paper: '#f6e7c8' },
  fonts: { body: 'serif', title: 'display' }, sizes: { sm: 14, md: 16 }, radius: { control: 3, card: 3 }, control: { h: 40, touch: 48, pad: 18 } } }
export const samples = { './sold': ['A7', 'A8', 'A9', 'B4', 'B5', 'B12', 'B13', 'C8', 'C9', 'C10', 'C11', 'D2', 'D3', 'E10', 'E11', 'F6', 'F7', 'F14', 'G9', 'G10', 'H3', 'H4', 'H5', 'I12', 'I13', 'J8', 'J9'].map(s => ({ id: 'thu-' + s, show: 'thu', seat: s, name: 'Telephone' })).concat(['A5', 'A6', 'B8', 'B9', 'E4', 'E5', 'H9', 'H10', 'I5'].map(s => ({ id: 'fri-' + s, show: 'fri', seat: s, name: 'Counter' }))) }
const SHOWS = [{ value: 'thu', label: 'Thu 19.30', day: 'Thursday, 19.30' }, { value: 'fri', label: 'Fri 19.30', day: 'Friday, 19.30' }, { value: 'sat', label: 'Sat 14.00', day: 'Saturday, 14.00' }], PRICE = [42, 34, 26]
// Seven rows of stalls, then three of the circle behind a gap. Rows bend round the stage.
const ROWS = 'ABCDEFGHIJ'.split('').map((r, i) => ({ r, i, up: i > 6, n: i > 6 ? 18 + (i - 7) : 13 + i % 3 + Math.floor(i / 2), radius: 540 + i * 41 + (i > 6 ? 34 : 0) }))
const SEATS = ROWS.flatMap(({ r, i, up, n, radius }) => Array.from({ length: n }, (_, k) => { const step = 37 / radius, a = Math.PI / 2 + (k - (n - 1) / 2) * step; return { id: r + (k + 1), row: r, k, tier: up ? 2 : i < 3 ? 0 : 1, x: 400 - Math.cos(a) * radius, y: Math.sin(a) * radius - 422 } }))

export default function BoxOffice() {
  const sold = useRecords('./sold')
  const [show, setShow] = useSaved('show', 'thu')
  const [held, setHeld] = useState([])
  const [name, setName] = useState('')
  const [half, setHalf] = useState(0)
  const [look, setLook] = useState(null)
  const narrow = screen.narrow, gone = new Set(sold.where({ show }).map(s => s.seat)), mine = held.filter(s => !gone.has(s)), seat = id => SEATS.find(s => s.id === id), cheap = Math.min(half, mine.length)
  const prices = mine.map(s => PRICE[seat(s).tier]).sort((a, b) => a - b), sum = prices.reduce((a, p, i) => a + (i < cheap ? p / 2 : p), 0), when = SHOWS.find(s => s.value === show)
  const tap = s => { if (gone.has(s.id)) { setLook(sold.find(q => q.show === show && q.seat === s.id)); return } setHeld(mine.includes(s.id) ? mine.filter(x => x !== s.id) : [...mine, s.id]) }
  // The nearest seats to the middle that lie side by side.
  const best = n => { let top = null; for (const { r, n: len } of ROWS) for (let k = 1; k + n - 1 <= len; k++) { const l = Array.from({ length: n }, (_, i) => r + (k + i)); if (l.some(x => gone.has(x))) continue; const s = l.map(seat), far = s.reduce((a, q) => a + Math.abs(q.x - 400), 0) / n + Math.abs(s[0].y - 290) * 0.9; if (!top || far < top.far) top = { far, l } } if (top) setHeld(top.l) }
  const sell = () => { for (const s of mine) sold.add({ id: `${show}-${s}`, show, seat: s, name: name.trim() || 'Counter' }); setHeld([]); setName(''); setHalf(0) }
  const mapW = narrow ? 366 : 740
  const house = (
    <Draw w={mapW} h={mapW * 0.735} view={[800, 588]} label="Seats">
      <Path d="M150 40Q400 100 650 40L620 6H180Z" fill="accent" opacity={0.18} /><Path d="M150 40Q400 100 650 40" stroke="accent" strokeW={3} /><Label x={400} y={42} anchor="center" size={narrow ? 26 : 19} color="accent" font="serif" italic>Stage</Label>
      {SEATS.map(s => { const off = gone.has(s.id), on = mine.includes(s.id); return <Circle key={s.id} cx={s.x} cy={s.y} r={on ? 16 : 13.5} fill={off ? 'taken' : on ? 'accent' : s.tier === 2 ? 'balcony' : 'seat'} opacity={s.tier === 1 && !on && !off ? 0.82 : 1} onPress={() => tap(s)} motion="spring" /> })}
      {ROWS.map(({ r, n, radius }) => { const a = Math.PI / 2 - ((n - 1) / 2 + 1.1) * 37 / radius; return <Label key={r} x={400 - Math.cos(a) * radius} y={Math.sin(a) * radius - 422} anchor="center" base="middle" size={narrow ? 20 : 14} color="muted" font="serif">{r}</Label> })}
    </Draw>
  )
  const ticket = (
    <Col w={narrow ? 'fill' : 340} gap={0}>
      <Col w="fill" bg="paper" pad={22} gap={12}>
        <Text font="title" size={38} color="#2a0a10" leading={1.05}>The Paper Moon</Text><Text color="#6d3a32" italic size={18}>{when.day}</Text>
        <Row w="fill" gap={6} wrap minH={44}>{mine.map(s => <Row key={s} h={38} pad={[10, 0]} gap={6} border="#2a0a10" borderW={1.5} onPress={() => setHeld(mine.filter(x => x !== s))} label={`Let go of ${s}`}><Text weight={700} color="#2a0a10">{s}</Text><Text size="sm" color="#6d3a32">€{PRICE[seat(s).tier]}</Text></Row>)}{!mine.length && <Text color="#6d3a32">No seats held. Press some, or take the best that are left.</Text>}</Row>
      </Col>
      <Draw w="fill" h={16}>{({ w }) => <><Rect x={0} y={0} w={w} h={16} fill="paper" /><Circle cx={0} cy={8} r={8} fill="bg" /><Circle cx={w} cy={8} r={8} fill="bg" /><Line x1={14} x2={w - 12} y1={8} y2={8} stroke="#b08d6c" strokeW={2} dash={[1, 7]} /></>}</Draw>
      <Col w="fill" bg="paper" pad={22} gap={14}>
        <Row w="fill" gap={8}><Text grow color="#2a0a10">At half price</Text><Icon name="minus" size={20} color="#2a0a10" label="One half price less" onPress={() => setHalf(Math.max(0, cheap - 1))} /><Text w={30} align="center" weight={700} color="#2a0a10">{cheap}</Text><Icon name="plus" size={20} color="#2a0a10" label="One half price more" onPress={() => setHalf(Math.min(mine.length, cheap + 1))} /></Row>
        <Entry w="fill" color="#2a0a10" border="#2a0a10" borderW={1.5} pad={[12, 10]} placeholder="In the name of" label="In the name of" value={name} onChange={setName} />
        <Row w="fill" align="end"><Text grow color="#6d3a32">{mine.length} {mine.length === 1 ? 'seat' : 'seats'}</Text><Text font="title" size={46} color="#2a0a10" leading={1.05}>€{sum.toFixed(sum % 1 ? 2 : 0)}</Text></Row>
        <Button bg="#2a0a10" color="paper" size="lg" wide off={!mine.length} onPress={sell}>Sell and tear off</Button>
      </Col>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [12, 18] : [44, 30]} gap={narrow ? 16 : 22}>
      <Row w="fill" gap={14} wrap={narrow}>
        <Choice value={show} options={SHOWS} onChange={v => { setShow(v); setHeld([]) }} /><Space />
        <Text color="muted">Best left for</Text>{[1, 2, 4].map(n => <Button key={n} kind="outline" size="sm" label={`Best seats for ${n}`} onPress={() => best(n)}>{n}</Button>)}
      </Row>
      <Row w="fill" gap={36} align="center" wrap={narrow} justify="between">
        <Col gap={14} align="center" w={mapW}>{house}<Row gap={18} wrap justify="center">{[['seat', 'Stalls front', 0], ['seat', 'Stalls', 1], ['balcony', 'Circle', 2]].map(([c, t, i]) => <Row key={t} gap={8}><Dot size={12} tone={c} /><Text size="sm">{t} €{PRICE[i]}</Text></Row>)}<Text size="sm" color="muted">{SEATS.length - gone.size} of {SEATS.length} free</Text></Row></Col>
        {ticket}
      </Row>
      {look && <Dialog title={`Seat ${look.seat}`} onClose={() => setLook(null)} actions={<><Button onPress={() => setLook(null)}>Leave it</Button><Button kind="danger" onPress={() => { sold.remove(look.id); setLook(null) }}>Take it back</Button></>}><Text>Sold for {when.day}, in the name of {look.name}.</Text></Dialog>}
    </Col>
  )
}
