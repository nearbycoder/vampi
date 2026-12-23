export const page = { title: 'Unequal hours', icon: 'sun', about: 'Twelve hours of light and twelve of dark, however long they are', style: {
  dark: true, colors: { bg: '#10192e', surface: '#18233d', raised: '#22304f', line: '#3b4a6b', text: '#ecd9a8', muted: '#a99f86', accent: '#d9a441', onAccent: '#10192e' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 32 }, radius: { control: 20, card: 6 } } }
export const samples = { './rites': [{ hour: 1, what: 'Window open, one page' }, { hour: 3, what: 'Bread out of the oven' }, { hour: 6, what: 'Walk round the block' }, { hour: 11, what: 'Lamps' }, { hour: 13, what: 'No more screens' }] }

const R = Math.PI / 180, HOURS = [[0, 'Prime'], [3, 'Terce'], [6, 'Sext'], [9, 'None'], [12, 'Vespers'], [15, 'Compline'], [18, 'Matins'], [21, 'Lauds']], TH = k => ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'][k], ROMAN = 'I II III IV V VI VII VIII IX X XI XII'.split(' ')
const show = h => { const m = ((Math.round(h * 60) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
// Half the length of the light, in hours, for a day of the year and a latitude.
const half = (day, lat) => { const k = (Date.parse(day) - Date.UTC(2000, 0, 1, 12)) / 864e5, g = (357.529 + 0.98560028 * k) * R, L = (280.459 + 0.98564736 * k + 1.915 * Math.sin(g)) * R, dec = Math.asin(Math.sin(23.439 * R) * Math.sin(L)); return Math.acos(Math.max(-1, Math.min(1, (Math.sin(-0.833 * R) - Math.sin(lat * R) * Math.sin(dec)) / (Math.cos(lat * R) * Math.cos(dec))))) / R / 15 }

export default function UnequalHours() {
  const n = screen.narrow, rites = useRecords('./rites', { sort: 'hour' }), t = useNow(10000), D = new Date(t), clock = D.getHours() + D.getMinutes() / 60 + D.getSeconds() / 3600
  const [lat, setLat] = useSaved('latitude', 51)
  // Noon by the sun is seldom noon by the clock; the person moves it to where it is for them.
  const [noon, setNoon] = useSaved('noon', 12)
  const [pick, setPick] = useState(null)
  const [what, setWhat] = useState('')
  const H = half(today(), lat), up = noon - H, down = noon + H, lit = clock >= up && clock < down, dl = H / 6, nl = (24 - 2 * H) / 12
  const start = k => k < 12 ? up + k * dl : down + (k - 12) * nl, here = lit ? Math.min(11, Math.floor((clock - up) / dl)) : 12 + Math.min(11, Math.floor((clock - down + 24) % 24 / nl)), sel = pick ?? here, len = k => Math.round((k < 12 ? dl : nl) * 60)
  const S = n ? Math.min(screen.width - 16, 380) : Math.min(720, screen.height - 40), c = S / 2, O = c - 8
  // Noon stands at the top. The horizon cuts the plate where the sun rises and sets.
  const ang = h => (h - noon) * 15, at = (h, r) => [c + r * Math.sin(ang(h) * R), c - r * Math.cos(ang(h) * R)], ray = (h, a, b) => { const p = at(h, a), q = at(h, b); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}` }
  const wedge = (h1, h2, a, b) => { const p = at(h1, b), q = at(h2, b), r = at(h2, a), s = at(h1, a), big = (h2 - h1) > 12 ? 1 : 0; return `M${p}A${b} ${b} 0 ${big} 1 ${q}L${r}A${a} ${a} 0 ${big} 0 ${s}Z` }
  const press = e => { const x = e.x - c, y = e.y - c, r = Math.hypot(x, y); if (r > O || r < O * 0.2) return; let h = noon + Math.atan2(x, -y) / R / 15; for (let k = 0; k < 24; k++) { const a = start(k), b = a + (k < 12 ? dl : nl); if ([h - 24, h, h + 24].some(v => v >= a && v < b)) { setPick(k === here ? null : k); setWhat(''); return } } }
  const m = at(clock, O * 0.79), plate = <Draw w={S} h={S} label="Plate of the hours: press one" cursor="pointer" onPress={press}>
    <Circle cx={c} cy={c} r={O} fill={{ from: '#e8c473', via: '#b98532', to: '#7d561d', angle: 130 }} /><Circle cx={c} cy={c} r={O * 0.985} stroke="#4a3210" strokeW={1} /><Circle cx={c} cy={c} r={O * 0.87} stroke="#4a3210" strokeW={1.4} />
    <Path d={Array.from({ length: 96 }, (_, i) => ray(i / 4, O * (i % 4 ? 0.945 : 0.915), O * 0.985)).join('')} stroke="#3a270c" strokeW={1.2} />{Array.from({ length: n ? 12 : 24 }, (_, i) => { const h = n ? i * 2 : i, p = at(h + (n ? 0 : 0), O * (n ? 0.89 : 0.893)); return <Label key={h} x={p[0]} y={p[1]} anchor="center" base="middle" size={n ? 11 : 15} weight={600} color="#2a1c08">{h}</Label> })}
    <Circle cx={c} cy={c} r={O * 0.845} fill="#0c1426" /><Path d={wedge(up, down, O * 0.2, O * 0.84)} fill="#274b78" />
    <Path d={wedge(start(sel), start(sel) + (sel < 12 ? dl : nl), O * 0.2, O * 0.84)} fill="accent" opacity={0.42} />
    <Path d={Array.from({ length: 24 }, (_, k) => ray(start(k), O * 0.2, O * 0.84)).join('')} stroke="accent" strokeW={1} opacity={0.75} /><Path d={[0.72, 0.46].map(r => `M${c - O * r} ${c}A${O * r} ${O * r} 0 0 1 ${c + O * r} ${c}A${O * r} ${O * r} 0 0 1 ${c - O * r} ${c}`).join('')} stroke="accent" strokeW={0.8} opacity={0.55} />
    <Path d={ray(up, 0, O * 0.84) + ray(down, 0, O * 0.84)} stroke="accent" strokeW={3} />
    {Array.from({ length: 24 }, (_, k) => { const p = at(start(k) + (k < 12 ? dl : nl) / 2, O * 0.645), slim = (k < 12 ? dl : nl) < 0.9; return n && slim && k % 3 !== 2 && k !== here ? null : <Label key={k} x={p[0]} y={p[1]} anchor="center" base="middle" size={n ? 13 : slim ? 15 : 21} color={k === here ? '#fff4d2' : k < 12 ? 'text' : '#b9ad8f'} weight={k === here ? 700 : 400}>{ROMAN[k % 12]}</Label> })}
    {rites.map(x => { const p = at(start(x.hour) + (x.hour < 12 ? dl : nl) / 2, O * 0.34); return <Circle key={x.id} cx={p[0]} cy={p[1]} r={n ? 2.5 : 4} fill="accent" /> })}
    <Path d={Array.from({ length: 16 }, (_, i) => { const a = i * 22.5 * R, r = i % 2 ? O * 0.11 : O * 0.17; return `${i ? 'L' : 'M'}${c + r * Math.sin(a)} ${c - r * Math.cos(a)}` }).join('') + 'Z'} fill="accent" /><Circle cx={c} cy={c} r={O * 0.05} fill="#10192e" />
    <Path d={ray(clock, O * 0.17, O * 0.72)} stroke="#fff4d2" strokeW={2} /><Circle cx={m[0]} cy={m[1]} r={n ? 9 : 16} fill={lit ? '#ffe08a' : '#dfe6f2'} stroke="#10192e" strokeW={2} /></Draw>
  const list = rites.where({ hour: sel }), add = () => { if (what.trim()) { rites.add({ hour: sel, what: what.trim() }); setWhat('') } }, office = HOURS.find(([k]) => k === sel)?.[1]
  return (
    <Row w="fill" minH={screen.height} pad={n ? [8, 14] : [44, 20]} gap={n ? 14 : 56} wrap={n} align="center" justify={n ? 'center' : 'start'}>
      {plate}
      <Col grow minW={n ? 340 : undefined} gap={n ? 14 : 24} pad={n ? [8, 0] : 0}>
        <Col gap={4}><Text size={n ? 32 : 46} leading={1.1}>{TH(sel % 12)} hour of the {sel < 12 ? 'day' : 'night'}</Text><Text size="lg" color="muted">{show(start(sel))} to {show(start(sel + 1))}, {len(sel)} minutes long</Text>{office && <Text italic color="accent">{office} was rung here</Text>}{pick !== null && <Text underline color="accent" onPress={() => setPick(null)}>Back to now</Text>}</Col>
        <Col w="fill" gap={0}>{list.map(x => <Row key={x.id} w="fill" minH={42} border="line" borders="t"><Text grow>{x.what}</Text><Icon name="close" size={15} color="muted" label={`Remove ${x.what}`} onPress={() => rites.remove(x.id)} /></Row>)}<Input w="fill" h={44} placeholder="Something for this hour" value={what} onChange={setWhat} onEnter={add} end={<Icon name="plus" size={18} label="Add" color={what.trim() ? 'accent' : 'muted'} onPress={add} />} /></Col>
        <Row w="fill" gap={24} color="muted"><Col grow gap={0}><Text size="sm" color="muted">An hour of day</Text><Text size={26}>{len(0)} min</Text></Col><Col grow gap={0}><Text size="sm" color="muted">An hour of night</Text><Text size={26}>{len(12)} min</Text></Col></Row>
        <Col w="fill" gap={8}><Row w="fill"><Text grow color="muted">Latitude, {Math.abs(lat)}° {lat < 0 ? 'south' : 'north'}</Text><Stepper value={lat} min={-65} max={65} onChange={setLat} /></Row><Row w="fill"><Text grow color="muted">The sun is highest at {show(noon)}</Text><Row gap={6}><Button size="sm" icon="minus" label="Earlier noon" off={noon <= 10} onPress={() => setNoon(noon - 1 / 12)} /><Button size="sm" icon="plus" label="Later noon" off={noon >= 15} onPress={() => setNoon(noon + 1 / 12)} /></Row></Row></Col>
      </Col>
    </Row>
  )
}
