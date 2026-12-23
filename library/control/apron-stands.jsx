export const page = { title: 'Apron', icon: 'plane', about: 'Give every arriving flight a stand that fits. Sample flights', style: {
  dark: true, colors: { bg: '#121314', surface: '#1b1d1f', raised: '#2a2d30', line: '#3d4145', text: '#f4f2ea', muted: '#a3a7a8', accent: '#ffc20e', onAccent: '#16140c', good: '#7ccf8a', warn: '#ffc20e', bad: '#ff6a55' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 24, title: 32, hero: 60 }, radius: { control: 2, card: 2 } } }
const f = (no, city, type, size, on, off, stand) => ({ no, city, type, size, on, off, stand })
// Minutes after 09:00.
export const samples = { './flights': [f('VK 218', 'Porto', 'A320', 2, 5, 65, 'A2'), f('NO 71', 'Reykjavik', 'B757', 3, 20, 110, 'A5'), f('HL 904', 'Lagos', 'A330', 4, 0, 130, 'B4'), f('QD 12', 'Bergen', 'ATR 72', 1, 25, 60, 'B1'), f('VK 340', 'Naples', 'A320', 2, 48, 100, ''), f('TS 55', 'Singapore', 'A350', 4, 60, 175, ''), f('RM 610', 'Cork', 'E190', 1, 55, 95, ''), f('VK 122', 'Vienna', 'A321', 2, 75, 125, ''), f('NO 18', 'Boston', 'B787', 4, 120, 230, ''), f('QD 40', 'Aarhus', 'ATR 72', 1, 105, 140, ''), f('HL 211', 'Tunis', 'B737', 2, 118, 170, ''), f('RM 77', 'Split', 'A220', 2, 140, 195, '')] }
const STANDS = [['A1', 1], ['A2', 2], ['A3', 2], ['A4', 3], ['A5', 4], ['B1', 1], ['B2', 2], ['B3', 2], ['B4', 4], ['B5', 4]]
const SIZE = ['', 'small', 'medium', 'large', 'wide'], END = 240, time = m => `${String(9 + Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`
const tail = no => ({ VK: '#ffc20e', NO: '#8ec5e8', HL: '#7ccf8a', QD: '#ff8f6b', TS: '#d5a7e6', RM: '#f4f2ea' })[no.slice(0, 2)] ?? '#f4f2ea'
// An aircraft seen from above, nose at 0,0 and pointing up or down.
const craft = (x, y, s, up) => { const d = up ? 1 : -1, p = (a, b) => `${(x + a * s).toFixed(1)} ${(y + b * s * d).toFixed(1)}`; return `M${p(0, 0)}Q${p(3.4, 4)} ${p(3.4, 12)}L${p(3.4, 19)}L${p(27, 34)}L${p(27, 38)}L${p(3.4, 32)}L${p(2.6, 50)}L${p(10, 57)}L${p(10, 60)}L${p(0, 57)}L${p(-10, 60)}L${p(-10, 57)}L${p(-2.6, 50)}L${p(-3.4, 32)}L${p(-27, 38)}L${p(-27, 34)}L${p(-3.4, 19)}L${p(-3.4, 12)}Q${p(-3.4, 4)} ${p(0, 0)}Z` }

export default function Apron() {
  const n = screen.narrow, flights = useRecords('./flights')
  const [t, setT] = useState(41)
  const [pick, setPick] = useState('s5')
  useInterval(() => setT(v => v >= END ? 0 : v + 0.5), 1000)
  const chosen = flights.get(pick), on = s => flights.find(q => q.stand === s && q.on <= t && q.off > t)
  const why = (q, [s, size]) => q.size > size ? `${s} is too small for a ${q.type}` : flights.some(o => o.id !== q.id && o.stand === s && o.on < q.off + 10 && q.on < o.off + 10) ? `${s} is taken at that time` : ''
  const give = st => { if (!chosen) { const here = on(st[0]); if (here) setPick(here.id); else app.notify('Choose a flight first'); return } const no = why(chosen, st); if (no) { app.notify(no); return } flights.put(chosen.id, { stand: st[0] }) }
  const late = q => flights.put(q.id, { on: q.on + 15, off: q.off + 15 })
  const open = flights.filter(q => !q.stand), list = [...open.sort((a, b) => a.on - b.on), ...flights.filter(q => q.stand).sort((a, b) => a.on - b.on)]
  const plan = ({ w, h }) => {
    const mid = h / 2, col = w / 5
    return (<>
      <Path d={`M0 ${mid}H${w}`} stroke="#33373a" strokeW={n ? 34 : 54} cap="butt" /><Path d={Array.from({ length: 40 }, (_, i) => `M${(i * w / 40).toFixed(1)} ${mid - (n ? 17 : 27)}v${n ? 34 : 54}`).join('')} stroke="#454a4e" strokeW={1} />
      {STANDS.map((st, i) => { const [s, size] = st, up = i < 5, x = col * (i % 5 + 0.5), q = on(s), fits = chosen && !why(chosen, st), top = up ? 0 : mid + (n ? 17 : 27), hh = mid - (n ? 17 : 27), nose = up ? hh - 12 : top + 12, k = (n ? 0.92 : 1.75) * [0, 0.7, 0.84, 0.98, 1.16][size], next = flights.filter(o => o.stand === s && o.on > t).sort((a, b) => a.on - b.on)[0]
        return (<Fragment key={s}>
          <Rect x={col * (i % 5) + 2} y={top + 2} w={col - 4} h={hh - 4} fill={fits ? 'accent/15' : 'surface'} stroke={chosen?.stand === s ? 'accent' : fits ? 'accent/70' : 'line'} strokeW={chosen?.stand === s ? 3 : 1} onPress={() => give(st)} />
          <Line x1={x} x2={x} y1={nose} y2={up ? 26 : h - 26} stroke="accent" strokeW={1.5} opacity={0.5} />
          {q && <Path d={craft(x, nose, k * [0, 0.72, 0.84, 0.98, 1.16][q.size] / [0, 0.7, 0.84, 0.98, 1.16][size] , !up)} fill={tail(q.no)} onPress={() => setPick(q.id)} />}
          <Label x={col * (i % 5) + 10} y={up ? 24 : h - 12} size={n ? 18 : 24} weight={700} color="accent">{s}</Label>
          <Label x={col * (i % 5 + 1) - 9} y={up ? 22 : h - 13} anchor="end" size={n ? 12 : 14} color="muted">{q ? time(q.off) : next ? time(next.on) : 'free'}</Label>
        </Fragment>) })}
      <Label x={14} y={mid} base="middle" size={n ? 14 : 18} weight={600} color="muted">Pier A</Label><Label x={w - 14} y={mid} anchor="end" base="middle" size={n ? 14 : 18} weight={600} color="muted">Pier B</Label>
    </>)
  }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 12 : [30, 24]} gap={18}>
      <Row w="fill" gap={16} align="end"><Text size={n ? 46 : 60} weight={600} leading={0.9} color="accent">{time(t)}</Text><Text grow size={n ? 16 : 20} lines={2}>{open.length ? `${open.length} flights have no stand yet` : 'Every flight has a stand'}</Text>{!n && <Text color="muted">Yellow stands fit the flight you chose</Text>}</Row>
      <Row w="fill" gap={24} wrap={n} align="start">
        <Col w={n ? '100%' : undefined} grow={!n} gap={18}>
          <Draw w="fill" h={n ? 260 : 430} label="Stands">{plan}</Draw>
          <Draw w="fill" h={n ? 190 : 200} label="Stands over the morning">{({ w, h }) => { const L = 34, X = m => L + m / END * (w - L), r = (h - 20) / 10; return (<>
            {[0, 60, 120, 180].map(m => <Fragment key={m}><Line x1={X(m)} x2={X(m)} y1={0} y2={h - 18} stroke="line" /><Label x={X(m) + 4} y={h - 4} size={12} color="muted">{time(m)}</Label></Fragment>)}
            {STANDS.map(([s], i) => <Label key={s} x={0} y={r * (i + 0.5)} base="middle" size={13} color="muted">{s}</Label>)}
            {flights.filter(q => q.stand).map(q => { const i = STANDS.findIndex(s => s[0] === q.stand); return <Fragment key={q.id}><Rect x={X(q.on)} y={r * i + 2} w={Math.max(4, X(Math.min(END, q.off)) - X(q.on))} h={r - 4} fill={tail(q.no)} opacity={q.id === pick ? 1 : 0.62} onPress={() => setPick(q.id)} /><Label x={X(q.on) + 6} y={r * (i + 0.5)} base="middle" size={12} weight={600} color="#121314">{q.no}</Label></Fragment> })}
            <Line x1={X(t)} x2={X(t)} y1={0} y2={h - 18} stroke="bad" strokeW={2} /></>) }}</Draw>
        </Col>
        <Col w={n ? '100%' : 400} gap={0}>
          {list.map(q => (
            <Row key={q.id} w="fill" minH={n ? 50 : 48} gap={12} pad={[10, 4]} border="line" borders="b" bg={q.id === pick ? 'accent' : undefined} onPress={() => setPick(q.id === pick ? null : q.id)} label={`${q.no} from ${q.city}`} motion="smooth">
              <Text w={46} size={18} color={q.id === pick ? 'onAccent' : 'text'}>{time(q.on)}</Text>
              <Col grow gap={0}><Text size={18} weight={600} lines={1} leading={1.15} color={q.id === pick ? 'onAccent' : 'text'}>{q.city}</Text><Text size={13} lines={1} color={q.id === pick ? 'onAccent' : 'muted'}>{q.no}, {q.type}, {SIZE[q.size]}</Text></Col>
              {q.id === pick && <Button size="sm" bg="#16140c" color="#ffc20e" border="#16140c" onPress={() => q.stand ? flights.put(q.id, { stand: '' }) : late(q)}>{q.stand ? 'Clear' : '15 min late'}</Button>}
              <Text w={34} align="end" size={22} weight={700} color={q.id === pick ? 'onAccent' : 'accent'}>{q.stand || '–'}</Text>
            </Row>))}
        </Col>
      </Row>
    </Col>
  )
}
