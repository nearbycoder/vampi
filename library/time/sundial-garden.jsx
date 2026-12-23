export const page = { title: 'Garden sundial', icon: 'sun', about: 'A dial cut for your latitude, and the shadow on it now', style: {
  dark: false, colors: { bg: '#a9b98c', surface: '#e9e2cf', raised: '#dbd2b9', line: '#8a9a6d', text: '#26301d', muted: '#4d5a3c', accent: '#7a3b1d', onAccent: '#fff8ea' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 26 }, radius: { control: 3, card: 3 } } }
export const samples = { './gardens': [{ name: 'York', lat: 53.96, lon: -1.08, zone: 0 }, { name: 'Siena', lat: 43.32, lon: 11.33, zone: 1 }, { name: 'Quito', lat: -0.18, lon: -78.47, zone: -5 }, { name: 'Hobart', lat: -42.88, lon: 147.33, zone: 10 }] }

const RAD = Math.PI / 180, ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'], MONTHS = 'January February March April May June July August September October November December'.split(' ')
const sin = a => Math.sin(a * RAD), cos = a => Math.cos(a * RAD), clock = v => { const m = ((Math.round(v) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
// Where the Sun stands on a day: how far north, and how many minutes it runs ahead of an even clock.
function sunOf(day) { const T = Date.parse(day) / 864e5 - 10956.5, g = 357.529 + 0.98560028 * T, L = 280.459 + 0.98564736 * T, l = L + 1.915 * sin(g) + 0.02 * sin(2 * g), ra = Math.atan2(cos(23.439) * sin(l), cos(l)) / RAD; return { dec: Math.asin(sin(23.439) * sin(l)) / RAD, eq: ((((L - ra + 180) % 360) + 360) % 360 - 180) * 4 } }

export default function GardenSundial() {
  const n = screen.narrow, gardens = useRecords('./gardens'), d = new Date(useNow(20000)), here = d.getHours() * 60 + d.getMinutes(), y = +today().slice(0, 4)
  const [at, setAt] = useSaved('garden', 's1')
  const [motto, setMotto] = useSaved('motto', 'I count only the bright hours')
  const [time, setTime] = useState(null)
  const [nth, setNth] = useState(null)
  const [draft, setDraft] = useState(null)
  const g = gardens.get(at) ?? gardens[0] ?? { name: 'Greenwich', lat: 51.48, lon: 0, zone: 0 }, first = Date.UTC(y, 0, 1), day = nth === null ? today() : new Date(first + nth * 864e5).toISOString().slice(0, 10), n0 = Math.round((Date.parse(day) - first) / 864e5)
  const { dec, eq } = sunOf(day), m = time ?? here, shift = eq + 4 * g.lon - g.zone * 60, sunTime = m + shift, H = (sunTime - 720) / 4, south = g.lat < 0, lat = Math.max(4, Math.abs(g.lat))
  const high = Math.asin(sin(g.lat) * sin(dec) + cos(g.lat) * cos(dec) * cos(H)) / RAD, c = -Math.tan(g.lat * RAD) * Math.tan(dec * RAD) + sin(-0.833) / cos(g.lat) / cos(dec), half = c >= 1 ? 0 : c <= -1 ? 12 : Math.acos(c) / RAD / 15
  // An hour line on a flat dial: tan(line) = sin(latitude) × tan(hour angle). In the south the numbers run the other way.
  const line = h => { const a = Math.atan2(sin(lat) * sin(h), cos(h)) / RAD; return south ? -a : a }
  const size = n ? screen.width - 24 : Math.min(screen.height - 48, 740), C = size / 2, R = C - 14, spot = (a, r) => [C + Math.sin(a * RAD) * r, C - Math.cos(a * RAD) * r + R * 0.12]
  const inner = R * 0.6, ring = R * 0.72, hours = Array.from({ length: 24 }, (_, i) => i - 12).filter(h => Math.abs(h) <= Math.min(8.4, Math.max(6, 24 / 2))), up = high > 0, sa = line(H), tipL = Math.min(ring * 0.98, up ? inner * 0.62 * Math.max(0.55, 1 / Math.tan(Math.max(3, high) * RAD) * 0.6) : 0)
  const [tx, ty] = spot(sa, tipL), [ox, oy] = spot(0, 0), [nx, ny] = spot(0, inner * 0.72), arc = (r, w, ink) => <Circle cx={C} cy={C} r={r} stroke={ink} strokeW={w} />
  const num = (k, label) => <Field w="30%" label={label}><Input label={label} type="number" value={String(draft[k])} onChange={v => setDraft({ ...draft, [k]: v })} /></Field>, ok = draft && draft.name.trim() && Math.abs(+draft.lat) <= 66 && Math.abs(+draft.lon) <= 180 && Math.abs(+draft.zone) <= 14
  const keep = () => { if (!ok) return; setAt(gardens.add({ name: draft.name.trim(), lat: +draft.lat, lon: +draft.lon, zone: +draft.zone })); setDraft(null) }
  const Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="center" justify={n ? 'start' : 'center'} gap={n ? 18 : 56} pad={n ? 12 : [36, 24]}>
      <Stack w={size} h={size}>
        <Draw x={0} y={0} w={size} h={size} label={`Sundial for ${g.name}`}>
          <Circle cx={C + 7} cy={C + 10} r={R} fill="#5f7044" opacity={0.55} /><Circle cx={C} cy={C} r={R} fill="#cfc6ae" /><Circle cx={C} cy={C} r={R - 3} fill="#e6dfcb" />
          {arc(R * 0.94, 1.5, '#a59a7c')}{arc(R * 0.79, 1, '#a59a7c')}{arc(R * 0.775, 1, '#a59a7c')}
          {hours.flatMap(h => [0, 0.25, 0.5, 0.75].map(q => { const t = (h + q) * 15; if (Math.abs(t) > 122) return null; const a = line(t), p = spot(a, q ? ring * 0.95 : R * 0.16), e = spot(a, ring * (q === 0.5 ? 1.0 : 0.985)); return Math.hypot(e[0] - C, e[1] - C) < R * 0.775 && <Line key={`${h} ${q}`} x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]} stroke="#4c452f" strokeW={q ? 0.9 : 1.5} opacity={Math.abs(h + q) <= half + 0.02 ? 1 : 0.35} /> }))}
          {hours.filter(h => Math.abs(h) <= 8).map(h => { const a = line(h * 15) * RAD, r = R * 0.865, k = R * 0.12, dx = Math.sin(a), dy = -Math.cos(a), b = dy * k, t = -b + Math.sqrt(Math.max(0, b * b - k * k + r * r)); return <Label key={h} x={C + dx * t} y={C + k + dy * t} anchor="center" base="middle" size={size * (h ? 0.034 : 0.05)} font="didone" weight={700} color="#4c452f" opacity={Math.abs(h) <= half + 0.3 ? 1 : 0.45}>{ROMAN[(h + 12) % 12]}</Label> })}
          {up && Math.abs(H) < 122 && <Poly points={[[ox - 2, oy], [tx, ty], [ox + 2, oy], [nx, ny]]} closed fill="#3a3a2c" opacity={0.42} />}
          {up && Math.abs(H) < 122 && <Line x1={ox} y1={oy} x2={spot(sa, ring)[0]} y2={spot(sa, ring)[1]} stroke="#3a3a2c" strokeW={size * 0.009} opacity={0.5} cap="butt" />}
          <Poly points={[[ox - 3.5, oy], [nx - 1, ny], [nx + 1, ny], [ox + 3.5, oy]]} closed fill="#8f6b2f" stroke="#5c4215" strokeW={1} /><Circle cx={ox} cy={oy} r={size * 0.012} fill="#8f6b2f" stroke="#5c4215" strokeW={1} />
        </Draw>
        <Col x={size * 0.24} y={size * 0.72} w={size * 0.52}><Entry w="fill" align="center" size={n ? 13 : 17} font="serif" color="#4c452f" label="Motto" placeholder="A motto" value={motto} onChange={setMotto} /></Col>
      </Stack>
      <Col w={n ? '100%' : 350} gap={n ? 16 : 22}>
        <Col gap={2}><Text size={n ? 34 : 44} font="didone" leading={1.1}>{up ? `${clock(sunTime)} by the sun` : 'No shadow'}</Text><Text size="lg" color="muted">{up ? `${clock(m)} by the clock. The sun is ${Math.abs(Math.round(shift))} minute${Math.abs(Math.round(shift)) === 1 ? '' : 's'} ${shift < 0 ? 'behind' : 'ahead'}.` : `At ${clock(m)} the sun is below the horizon.`}</Text></Col>
        <Col w="fill" gap={4}><Text>{+day.slice(8)} {MONTHS[+day.slice(5, 7) - 1]}, {half <= 0 ? 'no sun all day' : half >= 12 ? 'sun all night' : `sun from ${clock(720 - half * 60 - shift)} to ${clock(720 + half * 60 - shift)}`}</Text>
          <Row w="fill" gap={12}><Text size="sm" color="muted" w={40}>Hour</Text><Col grow><Slider label="Time of day" min={0} max={1435} step={5} value={Math.min(1435, m)} onChange={setTime} /></Col></Row><Row w="fill" gap={12}><Text size="sm" color="muted" w={40}>Day</Text><Col grow><Slider label="Day of the year" min={0} max={364} value={Math.min(364, n0)} onChange={setNth} /></Col></Row>{(time !== null || nth !== null) && <Button kind="outline" size="sm" onPress={() => { setTime(null); setNth(null) }}>Back to now</Button>}</Col>
        <Row w="fill" gap={8} wrap>{gardens.map(q => <Button key={q.id} kind={q.id === g.id ? 'primary' : 'outline'} size="sm" onPress={() => setAt(q.id)}>{q.name}</Button>)}<Button kind="quiet" size="sm" color="text" icon="plus" onPress={() => setDraft({ name: '', lat: 50, lon: 0, zone: 0 })}>Place</Button></Row>
        {draft && <Col w="fill" gap={10}><Input placeholder="Name of the place" value={draft.name} onChange={name => setDraft({ ...draft, name })} /><Row w="fill" gap={8} justify="between">{num('lat', 'Latitude')}{num('lon', 'Longitude')}{num('zone', 'From UTC')}</Row><Row gap={8}><Button kind="primary" off={!ok} onPress={keep}>Cut a dial</Button><Button kind="quiet" onPress={() => setDraft(null)}>Never mind</Button></Row></Col>}
        {gardens.length > 1 && !draft && <Text size="sm" color="muted" onPress={() => { gardens.remove(g.id); setAt('') }}>{Math.abs(g.lat).toFixed(1)}° {south ? 'south' : 'north'}. Remove {g.name}</Text>}
      </Col>
    </Side>
  )
}
