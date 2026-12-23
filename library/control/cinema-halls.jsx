export const page = { title: 'Cinema tonight', icon: 'film', about: 'Four halls, how full they are, and seats to sell. Sample evening', style: {
  dark: true, colors: { bg: '#3a0d18', surface: '#4a1521', raised: '#5f2230', line: '#7b3a47', text: '#fbeadb', muted: '#d9aeab', accent: '#f6b87a', onAccent: '#3a0d18', good: '#b9d6a0', warn: '#f6b87a', bad: '#ff9a86' },
  fonts: { body: 'geo', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 60 }, radius: { control: 20, card: 4 } } }
const s = (hall, film, start, min, sold, price) => ({ hall, film, start, min, sold, price, extra: [] })
// Minutes after 17:00.
export const samples = { './shows': [s(1, 'The Long Ferry', 15, 128, 142, 12), s(1, 'Salt Road', 170, 141, 203, 14), s(2, 'Paper Moons', 0, 96, 31, 10), s(2, 'The Long Ferry', 120, 128, 96, 12), s(2, 'Nightjar', 275, 88, 40, 12), s(3, 'Nine Rooms', 45, 104, 58, 12), s(3, 'Nightjar', 185, 88, 60, 12), s(4, 'A Quiet Season', 30, 117, 12, 10), s(4, 'Paper Moons', 180, 96, 19, 10)] }
const HALLS = { 1: ['Grand', 12, 20], 2: ['Balcony', 8, 14], 3: ['Studio', 6, 10], 4: ['Attic', 4, 8] }, END = 380, size = h => HALLS[h][1] * HALLS[h][2]
const time = m => { const t = 17 * 60 + m; return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` }
// Seats fill from the middle of the rows two thirds back, with some people sitting where they like.
const order = hall => { const [, rows, cols] = HALLS[hall]; return Array.from({ length: rows * cols }, (_, i) => { const r = Math.floor(i / cols), c = i % cols, x = Math.sin(i * 78.2 + hall) * 43758; return [Math.hypot((r - rows * 0.66) * 1.5, c - (cols - 1) / 2) + (x - Math.floor(x)) * cols * 0.5, i] }).sort((a, b) => a[0] - b[0]).map(e => e[1]) }
const taken = q => { const o = order(q.hall), own = q.extra.filter(i => i < size(q.hall)); return new Set([...own, ...o.filter(i => !own.includes(i)).slice(0, Math.max(0, q.sold - own.length))]) }

export default function Cinema() {
  const n = screen.narrow, shows = useRecords('./shows')
  const [pick, setPick] = useState('s4')
  const [hold, setHold] = useState([])
  const [k, setK] = useState(0)
  useInterval(() => { const l = shows.filter(q => q.sold < size(q.hall)); setK(k + 1); if (!l.length) return; const q = l[(k * 5 + 1) % l.length]; shows.put(q.id, { sold: q.sold + 1 }) }, 2500)
  const q = shows.get(pick) ?? shows[0], full = q && size(q.hall), gone = q ? taken(q) : new Set(), mine = hold.filter(i => !gone.has(i)), money = shows.reduce((a, x) => a + x.sold * x.price, 0), people = shows.reduce((a, x) => a + x.sold, 0)
  const choose = id => { setPick(id); setHold([]) }
  const sell = () => { shows.put(q.id, { sold: q.sold + mine.length, extra: [...q.extra, ...mine] }); app.notify(`${mine.length} seats for ${q.film} at ${time(q.start)}, ${mine.length * q.price} in all`); setHold([]) }
  const move = hall => {
    if (q.sold > size(hall)) { app.notify(`${HALLS[hall][0]} has only ${size(hall)} seats`); return }
    const hit = shows.find(o => o.id !== q.id && o.hall === hall && o.start < q.start + q.min + 15 && q.start < o.start + o.min + 15)
    if (hit && hit.sold > size(q.hall)) { app.notify(`${hit.film} does not fit into ${HALLS[q.hall][0]}`); return }
    if (hit && shows.some(o => o.id !== q.id && o.id !== hit.id && o.hall === q.hall && o.start < hit.start + hit.min + 15 && hit.start < o.start + o.min + 15)) { app.notify('The hall is not free at that time'); return }
    if (hit) shows.put(hit.id, { hall: q.hall, extra: [] }); shows.put(q.id, { hall, extra: [] }); setHold([]) }
  const evening = ({ w, h }) => {
    const T = 26, r = (h - T) / 4, X = m => m / END * w
    return (<>
      {[0, 60, 120, 180, 240, 300].map(m => (!n || m % 120 === 0) && <Fragment key={m}><Line x1={X(m)} x2={X(m)} y1={T} y2={h} stroke="line" strokeW={1} /><Label x={X(m) + 5} y={14} size={13} color="muted">{time(m)}</Label></Fragment>)}
      {[1, 2, 3, 4].map(i => <Label key={i} x={0} y={T + (i - 1) * r + 16} size={13} color="muted">{HALLS[i][0]}, {size(i)}</Label>)}
      {shows.map(x => { const y = T + (x.hall - 1) * r + 23, W = X(x.min), a = X(x.start), part = x.sold / size(x.hall), on = x.id === q?.id, H = r - 33; return (
        <Fragment key={x.id}><Rect x={a} y={y} w={W} h={H} r={4} fill="raised" onPress={() => choose(x.id)} /><Rect x={a} y={y} w={W * part} h={H} r={4} fill="accent" opacity={0.4 + part * 0.6} motion="smooth" onPress={() => choose(x.id)} />
          {on && <Rect x={a - 3} y={y - 3} w={W + 6} h={H + 6} r={6} stroke="text" strokeW={2.5} />}
          <Rect x={a + 6} y={y + H / 2 - (n ? 12 : 22)} w={Math.min(W - 12, x.film.length * (n ? 6.4 : 10) + 14)} h={n ? 24 : 44} r={3} fill="bg" />
          <Label x={a + 12} y={y + H / 2 + (n ? 4 : -4)} size={n ? 12 : 17} font={n ? 'geo' : 'didone'} color="text">{n ? x.film.slice(0, Math.floor((W - 20) / 6.4)) : x.film}</Label>{!n && <Label x={a + 12} y={y + H / 2 + 14} size={13} color="muted">{x.sold >= size(x.hall) ? 'Sold out' : `${x.sold} sold`}</Label>}</Fragment>) })}
    </>)
  }
  const seats = ({ w, h }) => {
    const [, rows, cols] = HALLS[q.hall], g = Math.min((w - 10) / (cols + 1), (h - 50) / rows), z = g * 0.74, left = (w - g * cols) / 2
    return (<>
      <Path d={`M${w * 0.14} 22Q${w / 2} 4 ${w * 0.86} 22`} stroke="text" strokeW={3} />
      {Array.from({ length: rows * cols }, (_, i) => { const c = i % cols, row = Math.floor(i / cols), bend = ((c - (cols - 1) / 2) / cols) ** 2 * -26, on = mine.includes(i), away = gone.has(i); return <Rect key={i} x={left + c * g + (g - z) / 2} y={46 + row * g + bend} w={z} h={z} r={z * 0.3} fill={on ? 'text' : away ? 'line' : 'accent'} opacity={away ? 0.65 : 1} onPress={away ? undefined : () => setHold(on ? mine.filter(x => x !== i) : [...mine, i])} motion="smooth" /> })}
    </>)
  }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [44, 34]} gap={n ? 20 : 26} justify="center">
      <Row w="fill" gap={14} align="end" wrap={n}><Text grow minW={260} font="didone" size={n ? 34 : 48} leading={1.05}>{people} people tonight</Text><Text size={18} color="muted">{money.toLocaleString('en-US')} taken</Text></Row>
      <Row w="fill" gap={n ? 24 : 48} wrap={n} align="center">
        <Col grow minW={n ? 340 : 0}><Draw w="fill" h={n ? 330 : 520} label="The evening, hall by hall">{evening}</Draw></Col>
        {q && <Col w={n ? '100%' : 390} gap={16}>
          <Col gap={2} align="center" w="fill"><Text font="didone" size={30} leading={1.1} align="center">{q.film}</Text><Text color="muted">{HALLS[q.hall][0]}, {time(q.start)} to {time(q.start + q.min)}</Text></Col>
          <Draw w="fill" h={n ? 250 : 290} label="Seats. Press the free ones">{seats}</Draw>
          <Button kind="primary" size="lg" wide off={!mine.length} onPress={sell}>{mine.length ? `Sell ${mine.length} for ${mine.length * q.price}` : full - q.sold > 0 ? `${full - q.sold} seats free. Press some` : 'Sold out'}</Button>
          <Row w="fill" gap={6}>{[1, 2, 3, 4].map(i => <Button key={i} wide size="sm" kind={q.hall === i ? 'plain' : 'outline'} off={q.hall === i} onPress={() => move(i)}>{HALLS[i][0]}</Button>)}</Row>
          <Text size="sm" color="muted" align="center">Move the show to another hall. Two that meet change places.</Text>
        </Col>}
      </Row>
    </Col>
  )
}
