export const page = { title: 'One dial world', icon: 'globe', about: 'Every city on one twenty-four hour dial', style: {
  dark: true, colors: { bg: '#0d3b45', surface: '#124a55', raised: '#1a5a66', line: '#3b7682', text: '#f6efdf', muted: '#a5c6c7', accent: '#f2a541', onAccent: '#1f1503' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 28 }, radius: { control: 999, card: 14 } } }
export const samples = { './cities': [{ id: 'London' }, { id: 'São Paulo' }, { id: 'New York' }, { id: 'San Francisco' }, { id: 'Lagos' }, { id: 'Delhi' }, { id: 'Tokyo' }, { id: 'Sydney' }] }
// Minutes from UTC in winter, and whose rule of summer time a city follows.
const ZONES = { Honolulu: [-600], Anchorage: [-540, 'us'], 'San Francisco': [-480, 'us'], Vancouver: [-480, 'us'], Denver: [-420, 'us'], Chicago: [-360, 'us'], 'Mexico City': [-360], 'New York': [-300, 'us'], Toronto: [-300, 'us'], Lima: [-300], 'Bogotá': [-300], Halifax: [-240, 'us'], 'São Paulo': [-180], 'Buenos Aires': [-180], 'Reykjavík': [0], London: [0, 'eu'], Lisbon: [0, 'eu'], Lagos: [60], Paris: [60, 'eu'], Berlin: [60, 'eu'], Madrid: [60, 'eu'], Stockholm: [60, 'eu'], Athens: [120, 'eu'], Helsinki: [120, 'eu'], Kyiv: [120, 'eu'], 'Cape Town': [120], Istanbul: [180], Nairobi: [180], Riyadh: [180], Tehran: [210], Dubai: [240], Karachi: [300], Delhi: [330], Kathmandu: [345], Dhaka: [360], Bangkok: [420], Jakarta: [420], Singapore: [480], 'Hong Kong': [480], Perth: [480], Seoul: [540], Tokyo: [540], Brisbane: [600], Sydney: [600, 'au'], Auckland: [720, 'nz'] }
const H = 36e5, sunday = (y, m, nth) => { const f = new Date(Date.UTC(y, m, 1)).getUTCDay(), long = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), l = (7 - f) % 7 + 1, d = nth > 0 ? l + (nth - 1) * 7 : l + Math.floor((long - l) / 7) * 7; return Date.UTC(y, m, d) }
function offset(city, t) {
  const [base, rule] = ZONES[city] ?? [0], y = new Date(t).getUTCFullYear(); let on = false
  if (rule === 'eu') on = t >= sunday(y, 2, -1) + H && t < sunday(y, 9, -1) + H
  if (rule === 'us') on = t >= sunday(y, 2, 2) + 2 * H - base * 6e4 && t < sunday(y, 10, 1) + H - base * 6e4
  if (rule === 'au' || rule === 'nz') on = t >= sunday(y, rule === 'au' ? 9 : 8, rule === 'au' ? 1 : -1) + 2 * H - base * 6e4 || t < sunday(y, 3, 1) + 2 * H - base * 6e4
  return base + (on ? 60 : 0)
}
const two = v => String(v).padStart(2, '0'), clock = m => `${two(Math.floor(m / 60))}:${two(m % 60)}`

export default function OneDialWorld() {
  const n = screen.narrow, picked = useRecords('./cities'), real = useNow(5000)
  const [away, setAway] = useState(0)
  const from = useRef(0), last = useRef(0), t = Math.floor(real / 6e4) * 6e4 + away * 6e4, mine = -new Date(t).getTimezoneOffset(), home = Math.floor((t + mine * 6e4) / 864e5)
  const cities = [{ id: 'Here', off: mine }, ...picked.map(c => ({ id: c.id, off: offset(c.id, t) }))].map(c => { const l = t / 6e4 + c.off, m = ((l % 1440) + 1440) % 1440; return { ...c, m, day: Math.floor(l / 1440) - home } }).sort((a, b) => a.m - b.m)
  const S = n ? screen.width - 20 : Math.min(screen.height - 50, 720), W = n ? S : Math.min(screen.width - 40, S + 420), C = S / 2, cx = W / 2, R = n ? C - 8 : C - 34, say = c => c.day ? (c.day > 0 ? ' tomorrow' : ' yesterday') : ''
  // Midnight is at the foot of the dial and noon at the top, as the sun goes.
  const at = (m, r) => { const a = (m / 1440 * 360 + 90) * Math.PI / 180; return [cx + Math.cos(a) * r, C + Math.sin(a) * r] }
  const drag = e => { const a = Math.atan2(e.y - e.h / 2, e.x - e.w / 2) * 720 / Math.PI; if (e.phase === 'start') { last.current = a; from.current = away; return } if (e.phase === 'end') return; let by = a - last.current; if (by > 720) by -= 1440; if (by < -720) by += 1440; last.current = a; from.current += by; setAway(Math.round(from.current / 15) * 15) }
  // Names stand left and right of the dial, moved apart where they would touch.
  const sides = [true, false].map(right => { const l = cities.filter(c => (at(c.m, R)[0] >= cx) === right).map(c => ({ ...c, y: at(c.m, R)[1] })).sort((a, b) => a.y - b.y); for (let k = 0; k < 40; k++) for (let i = 1; i < l.length; i++) { const gap = 46 - (l[i].y - l[i - 1].y); if (gap > 0) { l[i].y += gap / 2; l[i - 1].y -= gap / 2 } } const low = Math.max(0, ...l.map(c => c.y - S + 26)), up = Math.max(0, ...l.map(c => 24 - c.y)); return l.map(c => ({ ...c, y: c.y - low + up, right })) }).flat()
  const inkOf = m => (m >= 540 && m < 1080 ? '#f2a541' : m >= 420 && m < 1320 ? '#f6efdf' : '#7fa9ad'), awake = cities.filter(c => c.m >= 420 && c.m < 1320).length, free = Object.keys(ZONES).filter(z => !picked.get(z)), here = cities.find(c => c.id === 'Here')
  const dial = (
    <Draw w={W} h={S} label="Dial: turn it to look at another time" cursor="grab" onDrag={drag}>
      <Circle cx={cx} cy={C} r={R} fill="#08262d" />
      <Arc cx={cx} cy={C} r={R - 24} from={390 / 4 + 90} to={1350 / 4 + 90} stroke="#1f6674" strokeW={48} cap="butt" /><Arc cx={cx} cy={C} r={R - 24} from={510 / 4 + 90} to={1110 / 4 + 90} stroke="#f6efdf" strokeW={48} cap="butt" />
      {Array.from({ length: 24 }, (_, h) => { const [x, y] = at(h * 60, R - 24); return <Label key={h} x={x} y={y} anchor="center" base="middle" size={h % 6 ? (n ? 13 : 16) : n ? 17 : 22} weight={h % 6 ? 400 : 700} color={h >= 9 && h <= 18 ? '#0d3b45' : 'text'}>{h}</Label> })}
      {cities.map(c => { const p = at(c.m, R - 56), q = at(c.m, R * (n ? 0.4 : 0.36)), me = c.id === 'Here'; return <Fragment key={c.id}><Line x1={q[0]} y1={q[1]} x2={p[0]} y2={p[1]} stroke={me ? 'accent' : inkOf(c.m)} strokeW={me ? 5 : 2} opacity={me ? 1 : 0.75} /><Circle cx={p[0]} cy={p[1]} r={me ? 8 : 5.5} fill={me ? 'accent' : inkOf(c.m)} /></Fragment> })}
      {!n && sides.map(c => { const p = at(c.m, R + 4), x = c.right ? cx + R + 40 : cx - R - 40; return <Fragment key={c.id}><Path d={`M${p[0]} ${p[1]}L${c.right ? x - 14 : x + 14} ${c.y - 6}H${c.right ? x - 5 : x + 5}`} stroke="line" strokeW={1.2} /><Label x={x} y={c.y - 3} anchor={c.right ? 'start' : 'end'} size={19} weight={600} color={c.id === 'Here' ? 'accent' : 'text'}>{c.id}</Label><Label x={x} y={c.y + 15} anchor={c.right ? 'start' : 'end'} size={14} color="muted">{clock(c.m) + say(c)}</Label></Fragment> })}
      <Label x={cx} y={C + (n ? -2 : 0)} anchor="center" size={n ? 34 : 50} weight={600}>{clock(here.m)}</Label><Label x={cx} y={C + (n ? 18 : 26)} anchor="center" size={n ? 12 : 15} color="muted">{away ? `${away > 0 ? 'in' : ''} ${Math.floor(Math.abs(away) / 60)} h ${Math.abs(away) % 60 ? `${Math.abs(away) % 60} min` : ''}${away < 0 ? ' ago' : ''}` : 'here, now'}</Label>
    </Draw>)
  return (
    <Col w="fill" minH={screen.height} align="center" pad={n ? [12, 10, 24, 10] : 14} gap={n ? 14 : 0} justify={n ? 'start' : 'center'}>
      {dial}
      <Row w="fill" gap={n ? 8 : 12} pad={n ? 0 : [26, 0]} wrap={n}>
        <Text grow minW={150} color="muted">{awake} of {cities.length} awake. Turn the dial to plan.</Text>
        {away !== 0 && <Button kind="primary" onPress={() => { setAway(0); from.current = 0 }}>Now</Button>}
        {!n && picked.length > 0 && <Select label="Take a city off" placeholder="Take off" value="" options={picked.map(c => c.id)} onChange={id => picked.remove(id)} />}<Select label="Add a city" placeholder="Add a city" value="" options={free} onChange={id => { if (picked.length < 14) picked.put(id, {}) }} />
      </Row>
      {n && <Col w="fill" gap={0}>{cities.map(c => <Row key={c.id} w="fill" h={48} gap={12} border="line" borders="t"><Dot size={9} tone={c.id === 'Here' ? 'accent' : inkOf(c.m)} /><Text grow size="lg" weight={500} color={c.id === 'Here' ? 'accent' : 'text'}>{c.id}</Text><Text color="muted">{say(c).trim()}</Text><Text size="lg" weight={600}>{clock(c.m)}</Text>{c.id !== 'Here' && <Icon name="close" size={15} color="muted" label={`Take ${c.id} off`} onPress={() => picked.remove(c.id)} />}</Row>)}</Col>}
    </Col>
  )
}
