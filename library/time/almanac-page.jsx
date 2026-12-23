export const page = { title: 'Almanac page', icon: 'newspaper', about: 'Sun, moon and weather lore of your own for each day', style: {
  dark: false, colors: { bg: '#f1ece0', surface: '#f8f4ea', raised: '#e4ddcc', line: '#1d1a16', text: '#1d1a16', muted: '#6b6355', accent: '#b3261e', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24 }, radius: { control: 0, card: 0 } } }
const Y = +today().slice(0, 4)
export const samples = { './remarks': [{ day: today(), sky: 'Frost', words: 'Pond bearing. Fieldfares in the hedge.' }, { day: `${Y - 1}${today().slice(4)}`, sky: 'Snow', words: 'An hour of snow, gone by noon.' }, { day: `${Y - 3}${today().slice(4)}`, sky: 'Rain', words: 'River over the lower path.' }, { day: today(-1), sky: 'Clear', words: 'Owl by the reservoir at dusk.' }] }

const RAD = Math.PI / 180, MONTHS = 'January February March April May June July August September October November December'.split(' '), DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), SKIES = ['Clear', 'Cloud', 'Rain', 'Wind', 'Frost', 'Snow', 'Fog', 'Thunder']
const plus = (d, k) => new Date(Date.parse(d) + k * 864e5).toISOString().slice(0, 10), sin = a => Math.sin(a * RAD), cos = a => Math.cos(a * RAD)
// Sunrise and sunset in minutes of the clock, good to a minute or two.
function sun(day, lat, lon, zone) {
  const T = Date.parse(day) / 864e5 - 10957 - lon / 360, g = 357.529 + 0.98560028 * T, L = 280.459 + 0.98564736 * T, l = L + 1.915 * sin(g) + 0.02 * sin(2 * g), dec = Math.asin(sin(23.439) * sin(l)), ra = Math.atan2(cos(23.439) * sin(l), cos(l)) / RAD
  const eq = (((L - ra + 180) % 360) + 360) % 360 - 180, noon = 720 - 4 * lon - 4 * eq + zone * 60, c = (sin(-0.833) - sin(lat) * Math.sin(dec)) / (cos(lat) * Math.cos(dec)), half = c >= 1 ? 0 : c <= -1 ? 720 : Math.acos(c) / RAD * 4
  return { up: noon - half, down: noon + half, long: half * 2 }
}
function moon(day) { const T = (Date.parse(day) / 864e5 + 0.875 - 10957.5) / 36525, D = 297.85 + 445267.1114 * T, M = 357.53 + 35999.0503 * T, m = 134.96 + 477198.8676 * T; return (((D + 6.289 * sin(m) - 2.1 * sin(M) + 1.274 * sin(2 * D - m) + 0.658 * sin(2 * D) + 0.214 * sin(2 * m)) % 360) + 360) % 360 }
const phase = a => a < 7 || a > 353 ? 'New' : a < 83 ? 'Waxing crescent' : a < 97 ? 'First quarter' : a < 173 ? 'Waxing gibbous' : a <= 187 ? 'Full' : a < 263 ? 'Waning gibbous' : a < 277 ? 'Last quarter' : 'Waning crescent'
const clock = v => `${Math.floor(Math.round(v) / 60) % 24}.${String(Math.round(v) % 60).padStart(2, '0')}`
const face = (r, a) => { const c = Math.cos(a * RAD), grow = a < 180; return `M${r} 0A${r} ${r} 0 0 ${grow ? 1 : 0} ${r} ${2 * r}A${Math.max(0.1, Math.abs(c) * r)} ${r} 0 0 ${grow ? (c > 0 ? 0 : 1) : c > 0 ? 1 : 0} ${r} 0Z` }

export default function AlmanacPage() {
  const n = screen.narrow, notes = useRecords('./remarks'), day0 = today()
  const [place, setPlace] = useSaved('place', { name: 'York', lat: 53.96, lon: -1.08, zone: 0 })
  const [day, setDay] = useState(day0)
  const [edit, setEdit] = useState(false)
  const [sky, setSky] = useState('Clear')
  const [words, setWords] = useState('')
  const [y, m, d] = day.split('-').map(Number), nth = (Date.parse(day) - Date.UTC(y, 0, 1)) / 864e5 + 1, rest = (Date.UTC(y, 11, 31) - Date.parse(day)) / 864e5, s = sun(day, place.lat, place.lon, place.zone), was = sun(plus(day, -1), place.lat, place.lon, place.zone), a = moon(day), diff = Math.round((s.long - was.long) * 60)
  const past = notes.filter(r => r.day.slice(5) === day.slice(5)).sort((p, q) => p.day < q.day ? 1 : -1), add = () => { if (!words.trim()) return; notes.add({ day, sky, words: words.trim() }); setWords('') }
  useKey('left', () => setDay(plus(day, -1))); useKey('right', () => setDay(plus(day, 1)))
  const double = <Col w="fill" h={5} border="line" borders="tb" />, Side = n ? Col : Row, num = (k, lo, hi) => <Field w={n ? '30%' : 92} label={{ lat: 'Latitude', lon: 'Longitude', zone: 'Hours from UTC' }[k]}><Input type="number" label={k} value={String(place[k])} onChange={v => { const x = parseFloat(v); setPlace({ ...place, [k]: isNaN(x) ? 0 : Math.max(lo, Math.min(hi, x)) }) }} /></Field>
  const table = (
    <Col w="fill" gap={0}>
      <Row w="fill" h={30} border="line" borders="b">{['', 'Rises', 'Sets', 'Day', 'Moon'].map((t, i) => <Text key={t} grow={i === 0 ? 1.5 : 1} size="sm" italic color="muted" align={i ? 'end' : 'start'}>{t}</Text>)}</Row>
      {Array.from({ length: 7 }, (_, i) => { const k = plus(day, i), q = sun(k, place.lat, place.lon, place.zone), g = moon(k); return (
        <Row key={k} w="fill" h={n ? 40 : 36} border="line/30" borders="b" onPress={() => setDay(k)} label={`Turn to ${+k.slice(8)}`} hover={{ bg: 'raised' }}><Text grow={1.5} weight={i ? 400 : 700}>{DAYS[new Date(Date.parse(k)).getUTCDay()].slice(0, 3)} {+k.slice(8)}</Text>
          <Text grow align="end">{q.long > 0 && q.long < 1440 ? clock(q.up) : '–'}</Text><Text grow align="end">{q.long > 0 && q.long < 1440 ? clock(q.down) : '–'}</Text><Text grow align="end">{clock(q.long)}</Text>
          <Row grow justify="end"><Draw w={18} h={18} label={phase(g)}><Circle cx={9} cy={9} r={8.4} fill="text" /><Path d={face(9, g)} fill="surface" /></Draw></Row></Row>) })}
    </Col>)
  return (
    <Col w="fill" minH={screen.height} pad={n ? [18, 16] : [64, 28]} gap={n ? 14 : 22}>
      <Row w="fill" gap={8}><Text grow size={n ? 14 : 16} italic onPress={() => setEdit(!edit)}>Reckoned for {place.name || 'a place'}, {Math.abs(place.lat).toFixed(1)}° {place.lat < 0 ? 'south' : 'north'}</Text>{day !== day0 && <Button kind="quiet" size="sm" onPress={() => setDay(day0)}>Today</Button>}<Button kind="quiet" icon="arrow-left" label="Day before" onPress={() => setDay(plus(day, -1))} /><Button kind="quiet" icon="arrow-right" label="Next day" onPress={() => setDay(plus(day, 1))} /></Row>
      {edit && <Row w="fill" gap={12} wrap align="end"><Field w={n ? '100%' : 200} label="Place" value={place.name} onChange={name => setPlace({ ...place, name })} />{num('lat', -89, 89)}{num('lon', -180, 180)}{num('zone', -12, 14)}<Button kind="primary" onPress={() => setEdit(false)}>Done</Button></Row>}
      {double}
      <Side w="fill" gap={n ? 18 : 48} align={n ? 'stretch' : 'start'}>
        <Col w={n ? '100%' : 390} align="center" gap={0}>
          <Text size={n ? 22 : 28} font="didone">{MONTHS[m - 1]} {y}</Text>
          <Text size={n ? 200 : 290} weight={700} leading={0.98} track={-10} color={new Date(Date.parse(day)).getUTCDay() ? 'text' : 'accent'}>{d}</Text>
          <Text size={n ? 32 : 42} font="didone" leading={1.2}>{DAYS[new Date(Date.parse(day)).getUTCDay()]}</Text>
          <Text italic color="muted">The {nth}{['th', 'st', 'nd', 'rd'][nth % 100 > 10 && nth % 100 < 14 ? 0 : nth % 10] ?? 'th'} day, and {rest} to come</Text>
        </Col>
        <Col grow={!n} w={n ? '100%' : undefined} gap={18}>
          <Text size={n ? 19 : 24} leading={1.4}>{s.long <= 0 ? 'The sun does not rise.' : s.long >= 1440 ? 'The sun does not set.' : <>The sun is up at <Text weight={700}>{clock(s.up)}</Text> and down at <Text weight={700}>{clock(s.down)}</Text>, {Math.abs(diff) < 1 ? 'as yesterday' : `${Math.abs(diff) < 100 ? `${Math.abs(diff)} ${Math.abs(diff) === 1 ? 'second' : 'seconds'}` : `${Math.round(Math.abs(diff) / 60)} minutes`} ${diff > 0 ? 'more' : 'less'} of it than yesterday`}.</>} The moon is <Text italic color="accent">{phase(a).toLowerCase()}</Text>, {Math.round((1 - cos(a)) * 50)} parts in a hundred lit.</Text>
          {table}
        </Col>
      </Side>
      {double}
      <Side w="fill" gap={n ? 14 : 48} align="start">
        <Col w={n ? '100%' : 390} gap={8}><Row w="fill" gap={8}><Select label="Sky" w={122} value={sky} options={SKIES} onChange={setSky} /><Input grow placeholder="What the day was like" value={words} onChange={setWords} onEnter={add} end={<Icon name="plus" size={16} label="Write it down" onPress={add} />} /></Row></Col>
        <Col grow={!n} w={n ? '100%' : undefined} gap={2}>{past.map(r => <Row key={r.id} w="fill" minH={30} gap={14}><Text w={44} font="didone" weight={700}>{r.day.slice(0, 4)}</Text><Text w={62} italic color="accent">{r.sky}</Text><Text grow>{r.words}</Text><Icon name="close" size={14} color="muted" label={`Remove remark of ${r.day}`} onPress={() => notes.remove(r.id)} /></Row>)}{!past.length && <Text italic color="muted">No remark yet for this day in any year.</Text>}</Col>
      </Side>
    </Col>
  )
}
