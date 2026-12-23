export const page = { title: 'Daylight bands', icon: 'sun', about: 'Night, dusk and day for a whole year', style: {
  dark: true, colors: { bg: '#141033', surface: '#1f1a47', raised: '#2c2560', line: '#463d80', text: '#fff4e0', muted: '#b9aed8', accent: '#ffb545', onAccent: '#2a1600' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 76 }, radius: { control: 999, card: 0 } } }
export const samples = { './places': [{ name: 'Quito', lat: -0.2 }, { name: 'Lisbon', lat: 38.7 }, { name: 'Edinburgh', lat: 55.9 }, { name: 'Tromsø', lat: 69.6 }, { name: 'Cape Town', lat: -33.9 }] }

const RAD = Math.PI / 180, MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), STARTS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
// How far north the Sun stands on a day of the year, from its place along the ecliptic.
function north(day) { const g = (357.53 + 0.98560028 * (day + 1.5)) * RAD, L = (280.46 + 0.98564736 * (day + 1.5)) * RAD + (1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD; return Math.asin(Math.sin(23.439 * RAD) * Math.sin(L)) / RAD }
// Half the hours the Sun spends above a height: 12 when it never sinks that low, 0 when it never climbs that high.
const half = (lat, dec, alt) => { const c = (Math.sin(alt * RAD) - Math.sin(lat * RAD) * Math.sin(dec * RAD)) / (Math.cos(lat * RAD) * Math.cos(dec * RAD)); return c <= -1 ? 12 : c >= 1 ? 0 : Math.acos(c) / RAD / 15 }
const BANDS = [[-18, '#231c5c'], [-12, '#46307f'], [-6, '#8f3f86'], [-0.833, '#f07b52'], [6, '#ffb545'], [20, '#ffdc8c'], [40, '#fff1cf']]
const clock = h => `${String(Math.floor(((h + 24) % 24) + 1e-6)).padStart(2, '0')}:${String(Math.floor(((h % 1 + 1) % 1) * 60)).padStart(2, '0')}`
const long = h => `${Math.floor(h + 1 / 120)} h ${String(Math.round(h * 60) % 60).padStart(2, '0')} min`

export default function DaylightBands() {
  const n = screen.narrow, places = useRecords('./places'), high = n ? 420 : screen.height - 216
  const [, M0, D0] = today().split('-').map(Number), start = STARTS[M0 - 1] + Math.min(D0, M0 === 2 ? 28 : 31) - 1
  const [lat, setLat] = useSaved('latitude', 55.9)
  const [day, setDay] = useState(Math.min(364, start))
  const [name, setName] = useState('')
  const dec = north(day), up = half(lat, dec, -0.833), then = half(lat, north((day + 364) % 365), -0.833), m = STARTS.filter(s => s <= day).length - 1, noon = 90 - Math.abs(lat - dec), change = (up - then) * 2 * 60, blue = half(lat, dec, -6)
  const move = e => setDay(Math.max(0, Math.min(364, Math.round(e.x / e.w * 364))))
  const year = useMemo(() => Array.from({ length: 74 }, (_, i) => north(Math.min(364, i * 5))), [])
  const sky = ({ w, h }) => {
    const X = d => d / 364 * w, Y = t => t / 24 * h
    // Each band is two edges, morning and evening. Where a band closes, both meet at noon.
    const band = alt => { const l = year.map((d, i) => [X(Math.min(364, i * 5)), half(lat, d, alt)]); return l.map(([x, q], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${Y(12 - q).toFixed(1)}`).join('') + [...l].reverse().map(([x, q]) => `L${x.toFixed(1)} ${Y(12 + q).toFixed(1)}`).join('') + 'Z' }
    const x = X(day), right = x > w * 0.8, tag = (t, s) => { const y = Math.max(16, Math.min(h - 16, Y(t))); return <><Rect x={right ? x - 78 : x + 12} y={y - 14} w={66} h={28} r={14} fill="bg" /><Label x={right ? x - 45 : x + 45} y={y} anchor="center" base="middle" size={15} weight={600}>{s}</Label></> }
    return (
      <>
        <Rect x={0} y={0} w={w} h={h} fill="bg" />
        {BANDS.map(([alt, ink]) => <Path key={alt} d={band(alt)} fill={ink} />)}
        {[6, 12, 18].map(t => <Fragment key={t}><Line x1={0} x2={w} y1={Y(t)} y2={Y(t)} stroke="#141033" strokeW={1} dash={[2, 7]} opacity={0.5} /></Fragment>)}
        {STARTS.map((s, i) => i > 0 && <Line key={s} x1={X(s)} x2={X(s)} y1={h - 8} y2={h} stroke="text" strokeW={1} opacity={0.7} />)}
        {MONTHS.map((k, i) => (!n || i % 2 === 0) && <Label key={k} x={X(STARTS[i]) + 6} y={h - 10} size={13} color="text" opacity={0.9}>{k}</Label>)}
        <Line x1={x} x2={x} y1={0} y2={h} stroke="#141033" strokeW={2.5} /><Line x1={x} x2={x} y1={Y(12 - up)} y2={Y(12 + up)} stroke="#ffffff" strokeW={2.5} />
        {up > 0 && up < 12 && <>{tag(12 - up, clock(12 - up))}{tag(12 + up, clock(12 + up))}<Circle cx={x} cy={Y(12 - up)} r={6} fill="#ffffff" stroke="#141033" strokeW={2} /><Circle cx={x} cy={Y(12 + up)} r={6} fill="#ffffff" stroke="#141033" strokeW={2} /></>}
      </>
    )
  }
  const keep = () => { if (name.trim()) places.add({ name: name.trim(), lat }); setName('') }, here = places.find(p => Math.abs(p.lat - lat) < 0.06)
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Draw w="fill" h={high} label="Year: drag to a day" cursor="ew-resize" onPress={move} onDrag={move}>{sky}</Draw>
      <Row w="fill" pad={n ? 18 : [44, 26]} gap={n ? 20 : 52} align="start" wrap={n}>
        <Col w={n ? '100%' : 370} gap={4}><Text color="muted">{day - STARTS[m] + 1} {MONTHS[m]}{here ? ` in ${here.name}` : ''}</Text><Text size={n ? 50 : 60} weight={600} leading={1} track={-1.5}>{up >= 12 ? 'No night' : up <= 0 ? 'No sunrise' : long(up * 2)}</Text>
          <Text size="lg">{up >= 12 ? 'The Sun stays up all round the clock.' : up <= 0 ? 'The Sun stays below the horizon.' : Math.abs(change) < 0.05 ? 'As long as yesterday.' : `${Math.abs(change) < 1 ? `${Math.round(Math.abs(change) * 60)} seconds` : `${Math.abs(change).toFixed(1)} minutes`} ${change > 0 ? 'more' : 'less'} than yesterday.`}</Text></Col>
        <Col w={n ? '100%' : 230} gap={0}>{[['Sun at noon', `${noon.toFixed(1)}° high`], ['First light', blue >= 12 ? 'all night' : blue <= 0 ? 'none' : clock(12 - blue)], ['Last light', blue >= 12 ? 'all night' : blue <= 0 ? 'none' : clock(12 + blue)]].map(([a, b]) => <Row key={a} w="fill" minH={32} border="line" borders="b"><Text grow color="muted">{a}</Text><Text>{b}</Text></Row>)}</Col>
        <Col grow minW={300} gap={12}>
          <Row w="fill" gap={14}><Col grow><Slider label="Latitude" min={-80} max={80} step={0.1} value={lat} onChange={setLat} /></Col><Text w={74} align="end">{Math.abs(lat).toFixed(1)}° {lat < 0 ? 'S' : 'N'}</Text></Row>
          <Row w="fill" gap={6} wrap>{places.map(p => <Button key={p.id} size="sm" kind={p === here ? 'primary' : 'outline'} onPress={() => setLat(p.lat)}>{p.name}</Button>)}{here && <Button size="sm" kind="quiet" icon="trash" label="Remove place" onPress={() => places.remove(here.id)} />}</Row>
          {!here && <Input w={260} placeholder="Name this latitude" value={name} onChange={setName} onEnter={keep} end={<Icon name="plus" size={16} label="Keep" onPress={keep} />} />}
          <Text size="sm" color="muted">Hours follow the Sun, with noon at its highest. Your clock may be an hour or two ahead.</Text>
        </Col>
      </Row>
    </Col>
  )
}
