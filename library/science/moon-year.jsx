export const page = { title: 'Moon year', icon: 'moon', about: 'Every night of the year by its moon', style: {
  dark: true, colors: { bg: '#15172b', surface: '#1e2140', raised: '#2a2e55', line: '#3b406e', text: '#f4efdd', muted: '#a5a8cd', accent: '#f2d98b', onAccent: '#1d1a08' },
  fonts: { body: 'geo', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 60 }, radius: { control: 999, card: 0 } } }
export const samples = { './nights': [{ id: '2026-12-24', words: 'Walk home from the late service' }, { id: '2026-08-12', words: 'Shooting stars, no moon' }] }

const RAD = Math.PI / 180, MONTHS = 'January February March April May June July August September October November December'.split(' ')
// How far the Moon has run ahead of the Sun, 0 to 360 degrees, with the largest terms of its uneven pace (Meeus).
function ahead(ms) {
  const T = (ms / 864e5 - 10957.5) / 36525, D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, m = 134.9633964 + 477198.8675055 * T, s = a => Math.sin(a * RAD), F = 93.272095 + 483202.0175233 * T
  return (((D + 6.289 * s(m) - 2.1 * s(M) + 1.274 * s(2 * D - m) + 0.658 * s(2 * D) + 0.214 * s(2 * m) - 0.02 * s(2 * M) - 0.114 * s(2 * F) + 0.059 * s(2 * D - 2 * m) + 0.057 * s(2 * D - M - m) + 0.053 * s(2 * D + m) + 0.046 * s(2 * D - M) - 0.041 * s(M - m) - 0.035 * s(D) - 0.03 * s(M + m)) % 360) + 360) % 360
}
const lit = a => (1 - Math.cos(a * RAD)) / 2
const nameOf = a => a < 7 || a > 353 ? 'New moon' : a < 84 ? 'Waxing crescent' : a < 97 ? 'First quarter' : a < 173 ? 'Waxing, past half' : a < 188 ? 'Full moon' : a < 264 ? 'Waning, past half' : a < 277 ? 'Last quarter' : 'Waning crescent'
// The next time the Moon is `goal` degrees ahead: guess from its mean pace, then correct the guess.
function next(ms, goal) {
  let t = ms + ((goal - ahead(ms) + 360) % 360) / 12.19 * 864e5
  for (let i = 0; i < 6; i++) t += (((goal - ahead(t) + 540) % 360) - 180) / 12.19 * 864e5
  return t
}
const key = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
// The bright part: half the rim, and back along an ellipse. North is up, so it grows from the right.
const face = (x, y, r, a) => { const c = Math.cos(a * RAD), grow = a < 180, f = v => v.toFixed(1), near = grow ? 1 : 0, bulge = grow ? (c > 0 ? 0 : 1) : (c > 0 ? 1 : 0); return `M${f(x)} ${f(y - r)}A${f(r)} ${f(r)} 0 0 ${near} ${f(x)} ${f(y + r)}A${f(Math.max(0.1, Math.abs(c) * r))} ${f(r)} 0 0 ${bulge} ${f(x)} ${f(y - r)}Z` }

export default function MoonYear() {
  const n = screen.narrow, nights = useRecords('./nights'), now0 = today()
  const [year, setYear] = useState(+now0.slice(0, 4))
  const [pick, setPick] = useState(now0)
  const [words, setWords] = useState('')
  const [Y, M, D] = pick.split('-').map(Number), ms = new Date(Y, M - 1, D, 21).getTime(), a = ahead(ms), note = nights.get(pick)
  const moons = useMemo(() => MONTHS.map((_, m) => Array.from({ length: daysIn(year, m) }, (_, d) => ahead(new Date(year, m, d + 1, 21).getTime()))), [year])
  const put = (y, m, d) => { setPick(key(y, m, Math.min(d, daysIn(y, m)))); setWords('') }, go = y => { setYear(y); put(y, M - 1, D) }
  const across = n ? 12 : 31, down = n ? 31 : 12, high = n ? 31 * 27 + 26 : Math.min(660, screen.height - 286)
  const press = e => { const left = n ? 26 : 54, top = n ? 26 : 22, i = Math.floor((e.x - left) / (e.w - left) * across), j = Math.floor((e.y - top) / (e.h - top) * down), [m, d] = n ? [i, j + 1] : [j, i + 1]; if (m >= 0 && m < 12 && d >= 1 && d <= daysIn(year, m)) put(year, m, d) }
  const sheet = ({ w, h }) => {
    const left = n ? 26 : 54, top = n ? 26 : 22, u = (w - left) / across, v = (h - top) / down, r = Math.min(u * 0.42, v * 0.4), at = (m, d) => n ? [left + (m + 0.5) * u, top + (d - 0.5) * v] : [left + (d - 0.5) * u, top + (m + 0.5) * v]
    const all = moons.flatMap((l, m) => l.map((g, i) => [...at(m, i + 1), g, key(year, m, i + 1)])), disc = l => l.map(([x, y]) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`).join('') || 'M0 0', full = g => g > 173.5 && g < 186.5, mine = all.filter(q => q[3] === pick)[0], past = all.filter(q => q[3] === now0)[0]
    return (
      <>
        <Path d={disc(all)} fill="surface" />
        <Path d={all.filter(q => !full(q[2])).map(([x, y, g]) => face(x, y, r, g)).join('')} fill="text" /><Path d={disc(all.filter(q => full(q[2])))} fill="accent" />
        {past && <Path d={`M${past[0] - 4} ${past[1] + r + 4}h8`} stroke="accent" strokeW={2} />}{mine && <Circle cx={mine[0]} cy={mine[1]} r={r + 3.5} stroke="accent" strokeW={2} />}
        {all.filter(q => nights.get(q[3])).map(q => <Circle key={q[3]} cx={q[0] + r} cy={q[1] - r} r={3.4} fill="#ff8f6b" stroke="bg" strokeW={1.5} />)}
        {MONTHS.map((m, i) => { const [x, y] = at(i, 1); return <Label key={m} x={n ? x : 0} y={n ? 14 : y} anchor={n ? 'center' : 'start'} base="middle" size={13} color={i === M - 1 ? 'accent' : 'muted'}>{n ? m[0] : m.slice(0, 3)}</Label> })}
        {Array.from({ length: 31 }, (_, i) => i + 1).map(d => <Label key={d} x={n ? 0 : at(0, d)[0]} y={n ? at(0, d)[1] : 8} anchor={n ? 'start' : 'center'} base="middle" size={11} color={d === D ? 'accent' : 'muted'}>{d}</Label>)}
      </>
    )
  }
  const when = t => { const q = new Date(t); return `${q.getDate()} ${MONTHS[q.getMonth()].slice(0, 3)}, ${String(q.getHours()).padStart(2, '0')}:${String(q.getMinutes()).padStart(2, '0')}` }
  const keep = () => { if (words.trim()) nights.put(pick, { words: words.trim() }); setWords('') }
  const panel = (
    <Row w="fill" gap={n ? 16 : 40} align={n ? 'start' : 'center'} wrap={n}>
      <Draw w={n ? 84 : 116} h={n ? 84 : 116} label={nameOf(a)}>{({ w }) => <><Circle cx={w / 2} cy={w / 2} r={w / 2 - 2} fill="surface" /><Path d={face(w / 2, w / 2, w / 2 - 2, a)} fill={a > 173 && a < 188 ? 'accent' : 'text'} /></>}</Draw>
      <Col w={n ? 240 : 290} gap={2}><Text size={n ? 26 : 34} font="didone" leading={1.1}>{nameOf(a)}</Text><Text color="muted">{D} {MONTHS[M - 1]} at 21:00, {Math.round(lit(a) * 100)} % lit</Text></Col>
      <Row gap={28}>{[['Full', 180], ['New', 0]].map(([k, g]) => { const t = next(ms, g); return <Col key={k} gap={0} onPress={() => { const q = new Date(t); setYear(q.getFullYear()); put(q.getFullYear(), q.getMonth(), q.getDate()) }}><Text size="sm" color="muted">{k} moon next</Text><Text size="lg">{when(t)}</Text></Col> })}</Row>
      <Col grow={!n} w={n ? '100%' : undefined} gap={6}>{note ? <Row w="fill" gap={10}><Col w={8} h={8} radius={4} bg="#ff8f6b" /><Text grow size="lg">{note.words}</Text><Icon name="trash" size={16} color="muted" label="Remove" onPress={() => nights.remove(pick)} /></Row> : <Input placeholder="Something to remember for this night" value={words} onChange={setWords} onEnter={keep} end={<Icon name="plus" size={16} label="Keep" onPress={keep} />} />}</Col>
    </Row>)
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [48, 28]} gap={n ? 20 : 24} justify="between">
      <Row w="fill" gap={8}><Text grow size={n ? 38 : 46} font="didone" leading={1}>{year}</Text><Button kind="outline" icon="chevron-left" label="Year before" onPress={() => go(year - 1)} /><Button kind="outline" onPress={() => { setYear(+now0.slice(0, 4)); setPick(now0) }}>Tonight</Button><Button kind="outline" icon="chevron-right" label="Next year" onPress={() => go(year + 1)} /></Row>
      {n && panel}
      <Draw w="fill" h={high} label="Moons: press a night" cursor="pointer" onPress={press}>{sheet}</Draw>
      {!n && panel}
    </Col>
  )
}
