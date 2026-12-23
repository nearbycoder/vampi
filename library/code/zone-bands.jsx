export const page = { title: 'Zone bands', icon: 'globe', about: 'One moment in every city, summer time included', style: {
  dark: true, colors: { bg: '#161a33', surface: '#1f2444', raised: '#2b3159', line: '#3c4371', text: '#f4f1ea', muted: '#a9aecf', accent: '#ffb347', onAccent: '#241500', good: '#ffe08a' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 80 }, radius: { control: 18, card: 6 } } }
// Hours from UTC in winter, and the rule by which the clocks change.
const ZONES = { Honolulu: [-10], 'San Francisco': [-8, 'us'], Denver: [-7, 'us'], 'Mexico City': [-6], Chicago: [-6, 'us'], Bogotá: [-5], 'New York': [-5, 'us'], Halifax: [-4, 'us'], 'São Paulo': [-3], UTC: [0], Accra: [0], Lisbon: [0, 'eu'], London: [0, 'eu'], Lagos: [1], Berlin: [1, 'eu'], Madrid: [1, 'eu'], Athens: [2, 'eu'], Johannesburg: [2], Istanbul: [3], Nairobi: [3], Dubai: [4], Karachi: [5], Mumbai: [5.5], Kathmandu: [5.75], Dhaka: [6], Bangkok: [7], Shanghai: [8], Singapore: [8], Seoul: [9], Tokyo: [9], Adelaide: [9.5, 'au'], Brisbane: [10], Sydney: [10, 'au'], Auckland: [12, 'nz'] }
export const samples = { './cities': [{ city: 'San Francisco', who: 'Priya', from: 9, to: 17 }, { city: 'New York', who: 'Dan, Ruth', from: 9, to: 18 }, { city: 'London', who: 'Imani', from: 9, to: 17.5 }, { city: 'Berlin', who: 'You', from: 8, to: 17 }, { city: 'Mumbai', who: 'Arjun, Meera', from: 10, to: 19 }] }
const HOUR = 36e5, sunday = (y, m, nth) => { if (nth < 0) { const d = new Date(Date.UTC(y, m + 1, 0)); return d.getTime() - d.getUTCDay() * 864e5 } const d = new Date(Date.UTC(y, m, 1)); return d.getTime() + ((7 - d.getUTCDay()) % 7 + 7 * (nth - 1)) * 864e5 }
// Whether summer time is in force at a moment. South of the equator it runs over the new year.
function summer(rule, base, t) {
  const y = new Date(t + base * HOUR).getUTCFullYear(); if (rule === 'eu') return t >= sunday(y, 2, -1) + HOUR && t < sunday(y, 9, -1) + HOUR
  if (rule === 'us') return t >= sunday(y, 2, 2) + (2 - base) * HOUR && t < sunday(y, 10, 1) + (1 - base) * HOUR
  if (rule === 'au') return t < sunday(y, 3, 1) + (2 - base) * HOUR || t >= sunday(y, 9, 1) + (2 - base) * HOUR
  return rule === 'nz' && (t < sunday(y, 3, 1) + (2 - base) * HOUR || t >= sunday(y, 8, -1) + (2 - base) * HOUR)
}
const off = (city, t) => { const [b, r] = ZONES[city] ?? [0]; return b + (r && summer(r, b, t) ? 1 : 0) }, two = v => String(v).padStart(2, '0'), clock = h => `${two(Math.floor(h + 1e-6))}:${two(Math.round((h % 1) * 60) % 60)}`
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], date = t => { const d = new Date(t); return `${DAY[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}` }
const SKY = ['#23284d', '#23284d', '#252a50', '#2a2f58', '#3a3c6b', '#6a5583', '#c07a7e', '#f0a868', '#f7cd86', '#f9dfa0', '#fbe9b4', '#fdf0c4', '#fdf0c4', '#fdf0c4', '#fbe9b4', '#f9dfa0', '#f7cd86', '#f0a868', '#c9787a', '#7d5a88', '#4a4577', '#30355f', '#282d54', '#23284d']

export default function ZoneBands() {
  const n = screen.narrow, cities = useRecords('./cities'), live = useNow(30000)
  const [home, setHome] = useSaved('home', 'Berlin')
  const [plus, setPlus] = useSaved('days', 0)
  const [at, setAt] = useSaved('hour', 16)
  const [long, setLong] = useSaved('long', 1)
  const H0 = ZONES[home] ? home : 'UTC', base = Math.floor((live + off(H0, live) * HOUR) / 864e5) * 864e5 + plus * 864e5, zero = base - off(H0, base - ZONES[H0][0] * HOUR) * HOUR, moment = zero + at * HOUR, rows = cities.map(c => { const o = off(c.city, moment), t = moment + o * HOUR, h = (t % 864e5 + 864e5) % 864e5 / HOUR; return { ...c, o, t, h, shift: (zero + o * HOUR - base) / HOUR, in: h >= c.from && h + long <= c.to } })
  const fits = s => cities.filter(c => { const m = zero + s * HOUR, h = ((m + off(c.city, m) * HOUR) % 864e5 + 864e5) % 864e5 / HOUR; return h >= c.from && h + long <= c.to }).length, all = Array.from({ length: 48 }, (_, i) => i / 2), top = Math.max(0, ...all.map(fits)), best = all.filter(s => fits(s) === top), good = rows.filter(r => r.in).length, rowH = n ? 62 : 74
  const pull = e => setAt(Math.max(0, Math.min(23.75, Math.round(e.x / e.w * 96) / 4))), text = () => rows.map(r => `${r.city}: ${date(r.t)}, ${clock(r.h)}`).join('\n')
  return (
    <Col w="fill" minH={screen.height} pad={n ? [0, 16] : [0, 30]} gap={n ? 16 : 24}>
      <Row w="fill" pad={[n ? 16 : 44, 0]} gap={n ? 8 : 36} align="end" wrap={n}><Text size={n ? 70 : 118} weight={600} leading={0.85} track={-3} color="accent">{clock(at)}</Text><Col grow gap={3} minW={n ? 340 : 0}><Text size={n ? 'lg' : 'xl'} weight={600}>{date(moment + off(H0, moment) * HOUR)} in {home}</Text><Text color="muted">{!rows.length ? 'Add a city to begin.' : good === rows.length ? 'Everyone is at work.' : `${good} of ${rows.length} are at work. ${top > good ? `Best would be ${clock(best[0])}, with ${top}.` : 'No hour does better.'}`}</Text></Col>
        <Row gap={8} wrap>{top > good && <Button kind="primary" onPress={() => setAt(best[Math.floor(best.length / 2)])}>Go to the best hour</Button>}<Button icon="copy" kind="outline" onPress={() => app.copy(text())}>Copy</Button></Row></Row>
      <Draw w="fill" h={rows.length * rowH + 2} label="Bands: drag to change the hour" cursor="move" onDrag={pull} onPress={pull}>{({ w }) => { const X = h => h / 24 * w; return (<>
        {rows.map((r, i) => { const y = i * rowH, s = r.shift; return <Fragment key={r.id}>{Array.from({ length: 25 }, (_, k) => { const local = k + Math.floor(s), a = Math.max(0, X(local - s)), b = Math.min(w, X(local + 1 - s)), hr = (local % 24 + 24) % 24, work = hr >= Math.floor(r.from) && hr < r.to; return b > a && <Fragment key={k}><Rect x={a} y={y + 3} w={b - a + 0.6} h={rowH - 6} fill={SKY[hr]} opacity={work ? 1 : 0.62} />{!n && <Label x={(a + b) / 2} y={y + rowH - 15} anchor="center" size={12} weight={work ? 700 : 400} color={hr > 6 && (hr < 18 || hr === 18 && work) ? '#3a2a18' : '#e4e2f0'}>{hr}</Label>}</Fragment> })}
          {[0, 24].map(d => { const a = X(r.from - s + (d ? 24 : 0) - (s > 12 ? 0 : 0)), b = X(r.to - s + d), l = Math.max(0, a), m = Math.min(w, b); return m > l && <Rect key={d} x={l} y={y + rowH - 9} w={m - l} h={5} fill="accent" /> })}
          <Label x={n ? 12 : 44} y={y + (n ? 24 : 29)} size={n ? 16 : 20} weight={700} color={(s % 24 + 24) % 24 + (n ? 1 : 2) > 7 && (s % 24 + 24) % 24 < 16 ? '#2a1c10' : '#ffffff'}>{r.city}</Label></Fragment> })}
        <Rect x={X(at)} y={0} w={Math.max(3, X(long))} h={rows.length * rowH} fill="#ffffff" opacity={0.4} /><Line x1={X(at)} x2={X(at)} y1={0} y2={rows.length * rowH} stroke="#10142b" strokeW={3} /></>) }}</Draw>
      <Row w="fill" pad={[n ? 16 : 44, 0]} gap={n ? 10 : 20} wrap><Row gap={8}><Text color="muted">For</Text><Choice value={long} options={[{ value: 0.5, label: '30 min' }, { value: 1, label: '1 h' }, { value: 2, label: '2 h' }]} onChange={setLong} /></Row><Row gap={8}><Button size="sm" icon="chevron-left" label="Day before" onPress={() => setPlus(plus - 1)} /><Text minW={84} align="center">{plus === 0 ? 'today' : `${plus > 0 ? '+' : ''}${plus} days`}</Text><Button size="sm" icon="chevron-right" label="Next day" onPress={() => setPlus(plus + 1)} /></Row>
        <Select label="Add a city" placeholder="Add a city" options={Object.keys(ZONES).filter(z => !cities.some(c => c.city === z))} onChange={z => cities.add({ city: z, who: '', from: 9, to: 17 })} /></Row>
      <Grid cols={n ? 1 : 3} pad={[n ? 16 : 44, 0]} gap={[36, 0]}>{rows.map(r => <Row key={r.id} w="fill" minH={58} gap={10} border="line" borders="b"><Col grow gap={0}><Row w="fill" gap={8}><Text weight={600} lines={1} color={r.city === home ? 'accent' : 'text'} label={`Count from ${r.city}`} onPress={() => { setHome(r.city) }}>{r.city}</Text><Text size="sm" color="muted">{r.o < 0 ? '-' : '+'}{clock(Math.abs(r.o))}</Text></Row><Entry w="fill" size="sm" color="muted" label={`People in ${r.city}`} placeholder="who is there?" value={r.who} onChange={v => cities.put(r.id, { who: v })} pad={0} /></Col><Text size="lg" weight={600} color={r.in ? 'good' : 'muted'}>{clock(r.h)}</Text><Icon name="close" size={14} color="muted" label={`Remove ${r.city}`} onPress={() => cities.remove(r.id)} /></Row>)}</Grid>
    </Col>
  )
}
