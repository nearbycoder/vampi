export const page = { title: 'Republican clock', icon: 'clock', about: 'Ten hours to the day, ten days to the week, as France kept them in 1794', style: {
  dark: false, colors: { bg: '#f1e8d3', surface: '#f8f2e2', raised: '#e4d8bc', line: '#8d7f62', text: '#201c18', muted: '#665a47', accent: '#b3282d', onAccent: '#f8f2e2' },
  fonts: { body: 'didone', title: 'didone' }, sizes: { xs: 13, sm: 14, md: 16, lg: 20, xl: 30 }, radius: { control: 0, card: 0 } } }
const FIRST = 654415, EPOCH = 719163, MONTHS = 'Vendémiaire Brumaire Frimaire Nivôse Pluviôse Ventôse Germinal Floréal Prairial Messidor Thermidor Fructidor'.split(' '), SENSE = 'the vintage,mist,frost,snow,rain,wind,the seed,the flower,the meadow,the harvest,heat,fruit'.split(','), DAYS = 'Primidi Duodi Tridi Quartidi Quintidi Sextidi Septidi Octidi Nonidi Décadi'.split(' '), LAST = ['Virtue', 'Talent', 'Labour', 'Conviction', 'Honours', 'the Revolution']
const start = y => FIRST + 365 * (y - 1) + Math.floor((y - 1) / 4) - Math.floor((y - 1) / 100) + Math.floor((y - 1) / 400), rd = d => Date.parse(d) / 864e5 + EPOCH
// Leap years by Romme's rule, so the year begins on or beside 22 September.
const turn = d => { const r = rd(d); let y = +d.slice(0, 4) - 1791; while (start(y) > r) y--; const k = r - start(y); return { y, m: Math.floor(k / 30), d: k % 30 + 1, k } }
export const samples = { './agenda': [{ id: today(), what: 'Bread, then the notary' }, { id: today(2), what: 'Supper with the Marchands' }, { id: today(-1), what: 'Paid the baker' }] }
const roman = v => [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce(([s, r], [k, c]) => { while (r >= k) { s += c; r -= k } return [s, r] }, ['', v])[0], two = v => String(v).padStart(2, '0')

export default function RepublicanClock() {
  const n = screen.narrow, agenda = useRecords('./agenda'), t = useNow(864), day = today(), D = new Date(t), part = (D.getHours() * 3600 + D.getMinutes() * 60 + D.getSeconds() + t % 1000 / 1000) / 86400, s = Math.floor(part * 1e5), h = Math.floor(s / 1e4), m = Math.floor(s / 100) % 100
  const [pick, setPick] = useState(day)
  const [old, setOld] = useState('')
  const here = turn(day), S = n ? Math.min(350, screen.width - 24) : Math.min(620, screen.height - 90), c = S / 2, R = c - 6
  const at = (f, r) => [c + r * Math.sin(f * 2 * Math.PI), c - r * Math.cos(f * 2 * Math.PI)], ray = (f, a, b) => { const p = at(f, a), q = at(f, b); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}` }, ring = (k, a, b) => Array.from({ length: k }, (_, i) => ray(i / k, a, b)).join('')
  const hand = (f, len, w) => { const p = at(f, len), a = at(f + 0.25, w), b = at(f - 0.25, w), q = at(f, len * 0.72), l = [q[0] + (a[0] - c) * 1.9, q[1] + (a[1] - c) * 1.9], r = [q[0] + (b[0] - c) * 1.9, q[1] + (b[1] - c) * 1.9]; return `M${a}L${q[0] + (a[0] - c) * 0.6} ${q[1] + (a[1] - c) * 0.6}L${l}L${p}L${r}L${q[0] + (b[0] - c) * 0.6} ${q[1] + (b[1] - c) * 0.6}L${b}Z` }
  const face = <Draw w={S} h={S} label={`Decimal time ${h} hours ${m} minutes`}>
    <Circle cx={c} cy={c} r={R} fill="#fbf6e8" stroke="text" strokeW={2.5} /><Path d={ring(180, R * 0.955, R * 0.985)} stroke="text" strokeW={0.8} opacity={0.6} />
    <Circle cx={c} cy={c} r={R * 0.95} stroke="#274a86" strokeW={5} /><Circle cx={c} cy={c} r={R * 0.93} stroke="#fbf6e8" strokeW={4} /><Circle cx={c} cy={c} r={R * 0.912} stroke="accent" strokeW={5} />
    <Path d={ring(100, R * 0.84, R * 0.88)} stroke="text" strokeW={1.2} /><Path d={ring(10, R * 0.8, R * 0.88)} stroke="text" strokeW={3} /><Circle cx={c} cy={c} r={R * 0.88} stroke="text" strokeW={1} />
    {Array.from({ length: 10 }, (_, i) => { const p = at((i + 1) / 10, R * 0.69); return <Label key={i} x={p[0]} y={p[1]} anchor="center" base="middle" size={n ? 25 : 44} font="didone">{roman(i + 1)}</Label> })}
    <Circle cx={c} cy={c} r={R * 0.54} stroke="line" strokeW={1} /><Path d={ring(24, R * 0.5, R * 0.54)} stroke="muted" strokeW={1.2} />{Array.from({ length: n ? 8 : 12 }, (_, i) => { const k = n ? 3 : 2, p = at((i + 1) * k / 24, R * 0.44); return <Label key={i} x={p[0]} y={p[1]} anchor="center" base="middle" size={n ? 12 : 15} color="muted">{(i + 1) * k}</Label> })}
    <Path d={Array.from({ length: 32 }, (_, i) => ray(i / 32, R * 0.06, R * (i % 2 ? 0.2 : 0.27))).join('')} stroke="#274a86" strokeW={1.3} />
    <Path d={hand(part, R * 0.58, n ? 3 : 5)} fill="text" /><Path d={hand(m / 100 + s % 100 / 1e4, R * 0.83, n ? 2.4 : 4)} fill="text" /><Path d={ray(s % 100 / 100, -R * 0.16, R * 0.86)} stroke="accent" strokeW={1.6} /><Circle cx={c} cy={c} r={n ? 5 : 8} fill="accent" />
  </Draw>
  const q = old.match(/^\s*(\d{1,2})[:.](\d{2})\s*$/), dec = q && +q[1] < 24 && +q[2] < 60 ? Math.round((+q[1] * 60 + +q[2]) / 1440 * 1000) % 1000 : null
  const from = rd(day) - (here.k < 360 ? (here.d - 1) % 10 : here.k - 360), count = here.k < 360 ? 10 : start(here.y + 1) - start(here.y) - 360, days = Array.from({ length: count }, (_, i) => new Date((from + i - EPOCH) * 864e5).toISOString().slice(0, 10))
  return (
    <Row w="fill" minH={screen.height} wrap={n} pad={n ? [12, 20] : [50, 30]} gap={n ? 16 : 56} align="center" justify={n ? 'center' : 'start'}>
      {face}
      <Col grow minW={n ? 350 : undefined} gap={n ? 14 : 20}>
        <Col gap={2} w="fill"><Text size={n ? 34 : 50} leading={1.1}>{here.k < 360 ? `${here.d} ${MONTHS[here.m]}` : `Day of ${LAST[here.k - 360]}`}</Text><Text size="lg" italic color="muted">Year {roman(here.y)}{here.k < 360 ? `, the month of ${SENSE[here.m]}` : ''}</Text></Col>
        <Row gap={14} align="baseline"><Text size={30}>{h} h {two(m)}</Text><Text color="muted">which is {two(D.getHours())}:{two(D.getMinutes())}</Text></Row>
        <Col w="fill" gap={0} border="text" borders="tb" borderW={2}>{days.map((d, i) => { const on = d === pick, what = agenda.get(d)?.what ?? ''; return (
          <Row key={d} w="fill" h={n ? 40 : 37} gap={10} border="line" borders={i ? 't' : ''} bg={on ? 'surface' : undefined} pad={[6, 0]} onPress={on ? undefined : () => setPick(d)} label={on ? undefined : `${DAYS[i]}, ${what || 'nothing yet'}`}>
            <Text w={n ? 78 : 92} color={d === day ? 'accent' : 'text'} weight={d === day ? 700 : 400}>{here.k < 360 ? DAYS[i] : LAST[i].replace('the ', '')}</Text><Text w={52} size="sm" color="muted">{+d.slice(8)}.{+d.slice(5, 7)}.</Text>
            {on ? <Entry grow size={16} label={`For ${DAYS[i]}`} placeholder={i === 9 ? 'A day of rest' : 'To be done'} value={what} onChange={v => v ? agenda.put(d, { what: v }) : agenda.remove(d)} /> : <Text grow italic lines={1}>{what}</Text>}
          </Row>) })}</Col>
        <Row w="fill" gap={12}><Input w={150} label="Old time" placeholder="14:30" value={old} onChange={setOld} /><Text grow color={dec === null ? 'muted' : 'accent'}>{dec === null ? 'Write a time of the old style' : `is ${Math.floor(dec / 100)} h ${two(dec % 100)} by the new`}</Text></Row>
      </Col>
    </Row>
  )
}
