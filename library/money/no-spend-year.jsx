export const page = { title: 'No-Spend Year', icon: 'grid', about: 'A year of days, marked by what you spent' }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], WHAT = ['Lunch', 'Groceries', 'Shoes', 'Drinks', 'Taxi', 'Books', 'Cinema', 'Haircut']
const iso = (y, i) => new Date(Date.UTC(y, 0, 1 + i)).toISOString().slice(0, 10), rnd = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x) }
export const samples = { './spent': Array.from({ length: Math.max(0, Math.round((Date.parse(today()) - Date.UTC(+today().slice(0, 4), 0, 1)) / 864e5) - 4) }, (_, i) => i).filter(i => rnd(i) > 0.34 + 0.0007 * i).map(i => ({ id: iso(+today().slice(0, 4), i), sum: Math.round((4 + rnd(i + 900) ** 3 * 150) * 10) / 10, what: WHAT[Math.floor(rnd(i + 70) * 8)] })) }

export default function NoSpendYear() {
  const spent = useRecords('./spent')
  const [at, setAt] = useState(today())
  const [sum, setSum] = useState('')
  const [what, setWhat] = useState('')
  const narrow = screen.narrow, now = today(), year = +now.slice(0, 4), days = Array.from({ length: year % 4 ? 365 : 366 }, (_, i) => iso(year, i))
  const by = Object.fromEntries(spent.map(s => [s.id, s])), past = days.filter(d => d <= now)
  const free = past.filter(d => !by[d]?.sum), mine = by[at], inYear = spent.filter(s => s.id.startsWith(String(year)))
  let streak = 0, best = 0, run = 0
  for (const d of past) { run = by[d]?.sum ? 0 : run + 1; best = Math.max(best, run) }
  for (const d of [...past].reverse()) { if (by[d]?.sum) break; streak++ }
  const pick = d => { setAt(d); setSum(by[d]?.sum ? String(by[d].sum) : ''); setWhat(by[d]?.what ?? '') }
  const save = () => { const n = parseFloat(sum); if (n > 0) spent.put(at, { sum: n, what: what.trim() }); else if (by[at]) spent.remove(at) }
  const step = k => { const i = days.indexOf(at) + k; if (days[i] && days[i] <= now) pick(days[i]) }
  useKey('left', () => step(narrow ? -1 : -7)); useKey('right', () => step(narrow ? 1 : 7)); useKey('up', () => step(-1)); useKey('down', () => step(1))
  const ink = d => { const v = by[d]?.sum; return !v ? 'text' : v < 15 ? 'accent/22' : v < 45 ? 'accent/48' : v < 90 ? 'accent/75' : 'accent' }
  const lead = (new Date(days[0]).getUTCDay() + 6) % 7
  // Wide: weeks go to the right. On a phone: a column for each month.
  const place = (d, i, w) => { const s = narrow ? (w - 24) / 12 : (w - 34) / 53, k = i + lead; return narrow ? { x: 24 + (+d.slice(5, 7) - 1) * s, y: 22 + (+d.slice(8) - 1) * 17, w: s - 3, h: 14 } : { x: 34 + Math.floor(k / 7) * s, y: 26 + k % 7 * s, w: s - 4, h: s - 4 } }
  const hit = e => { const i = days.findIndex((d, j) => { const p = place(d, j, e.w); return e.x >= p.x - 2 && e.x < p.x + p.w + 2 && e.y >= p.y - 2 && e.y < p.y + p.h + 2 }); if (i >= 0 && days[i] <= now) pick(days[i]) }
  const date = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [18, 22] : [56, 48]} gap={narrow ? 20 : 40} justify={narrow ? 'start' : 'center'}>
      <Row w="fill" align="end" gap={24}>
        <Col grow gap={6}>
          <Text size={narrow ? 60 : 132} weight={300} leading={0.9} track={narrow ? -2 : -6}>{free.length}</Text>
          <Text size={narrow ? 15 : 20} color="muted">days without spending in {year}</Text>
        </Col>
        {[[streak, 'in a row now'], [best, 'longest run']].map(([v, t]) => <Col key={t} gap={2} align="end"><Text size={narrow ? 26 : 44} weight={300} leading={1}>{v}</Text><Text size={narrow ? 12 : 14} color="muted">{t}</Text></Col>)}
      </Row>
      <Draw w="fill" h={narrow ? 552 : 190} label="Days of the year" onPress={hit} cursor="pointer">
        {({ w }) => <>
          {MONTHS.map((m, i) => { const p = place(iso(year, 0).slice(0, 5) + String(i + 1).padStart(2, '0') + '-01', days.indexOf(`${year}-${String(i + 1).padStart(2, '0')}-01`), w); return <Label key={m} x={p.x + (narrow ? p.w / 2 : 0)} y={12} anchor={narrow ? 'center' : 'start'} size={12} color="muted">{narrow ? m[0] : m.slice(0, 3)}</Label> })}
          {narrow ? [1, 8, 15, 22, 29].map(d => <Label key={d} x={0} y={22 + (d - 1) * 17 + 11} size={11} color="muted">{d}</Label>) : ['M', '', 'W', '', 'F', '', 'S'].map((d, i) => d ? <Label key={i} x={0} y={26 + i * (w - 34) / 53 + 13} size={12} color="muted">{d}</Label> : null)}
          {days.map((d, i) => { const p = place(d, i, w), later = d > now; return <Rect key={d} x={p.x} y={p.y} w={p.w} h={p.h} r={3} fill={later ? 'raised' : ink(d)} opacity={later ? 0.6 : 1} stroke={d === at ? 'warn' : undefined} strokeW={2.5} /> })}
        </>}
      </Draw>
      <Grid cols={narrow ? 1 : ['fill', 'fill']} gap={narrow ? 20 : 60} align="end">
        <Col gap={10}>
          <Row w="fill" gap={8}><Text size="xl" weight={600} grow>{at === now ? 'Today' : date(at)}</Text><Button kind="quiet" icon="chevron-left" label="Day before" onPress={() => step(-1)} /><Button kind="quiet" icon="chevron-right" label="Day after" onPress={() => step(1)} /></Row>
          <Row w="fill" gap={8}><Input w={110} type="number" placeholder="Nothing" label="Spent" value={sum} onChange={setSum} onEnter={save} /><Input grow placeholder="On what" value={what} onChange={setWhat} onEnter={save} /><Button kind="primary" onPress={save}>Save</Button></Row>
        </Col>
        <Row gap={14} wrap justify={narrow ? 'start' : 'end'}>
          <Text color="muted">{inYear.reduce((a, s) => a + s.sum, 0).toLocaleString('en-US', { maximumFractionDigits: 0 })} spent so far{mine?.sum ? `, ${mine.sum} of it this day` : ''}</Text>
          <Row gap={5}>{[['text', 'none'], ['accent/22', ''], ['accent/48', ''], ['accent/75', ''], ['accent', '90 and up']].map(([c, t], i) => <Row key={i} gap={5}><Col w={13} h={13} radius={3} bg={c} />{t && <Text size="sm" color="muted">{t}</Text>}</Row>)}</Row>
        </Row>
      </Grid>
    </Col>
  )
}
