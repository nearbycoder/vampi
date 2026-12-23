export const page = { title: 'Long year', icon: 'rows', about: 'Drag a stretch of days across the whole year', style: {
  dark: false, colors: { bg: '#f3efe4', surface: '#fbf8f0', raised: '#e6e0cf', line: '#cfc7b0', text: '#1d2a3a', muted: '#66685f', accent: '#1f4e8c', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 24 }, radius: { control: 2, card: 2 } } }
const INKS = ['#1f4e8c', '#d9482b', '#e3a51f', '#2f7d5b', '#8a4a86']
const Y0 = +today().slice(0, 4)
export const samples = { './stretches': [
  { name: 'Lofoten', from: `${Y0}-02-14`, to: `${Y0}-02-22`, ink: 0 }, { name: 'Kitchen torn out', from: `${Y0}-04-07`, to: `${Y0}-05-08`, ink: 1 }, { name: 'School half term', from: `${Y0}-05-25`, to: `${Y0}-05-29`, ink: 2 },
  { name: 'Puglia', from: `${Y0}-07-25`, to: `${Y0}-08-09`, ink: 0 }, { name: 'Harvest help', from: `${Y0}-09-12`, to: `${Y0}-09-20`, ink: 3 }, { name: 'Show in Ghent', from: `${Y0}-10-29`, to: `${Y0}-11-04`, ink: 4 }, { name: 'Home', from: `${Y0}-12-21`, to: `${Y0 + 1}-01-03`, ink: 2 }] }

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), DAYS = 'MTWTFSS'
const key = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10), daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), leadOf = (y, m) => (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7
const nice = k => `${+k.slice(8)} ${MONTHS[+k.slice(5, 7) - 1]}`, count = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5 + 1
const workdays = (a, b) => { let c = 0; for (let t = Date.parse(a); t <= Date.parse(b); t += 864e5) { const d = new Date(t).getUTCDay(); if (d && d < 6) c++ } return c }

export default function LongYear() {
  const n = screen.narrow, rows = useRecords('./stretches'), day0 = today()
  const [year, setYear] = useState(Y0)
  const [pick, setPick] = useState('')
  const [draft, setDraft] = useState(null)
  const [name, setName] = useState('')
  const from = useRef(null), L = n ? 0 : 46, T = n ? 24 : 26, mine = rows.get(pick)
  const box = ({ w, h }) => n ? [w / 12, (h - T) / 37] : [(w - L) / 37, (h - T) / 12]
  // Which day is under a point. Months lie across a wide page and hang down a narrow one.
  const dayAt = e => {
    const [u, v] = box(e), a = Math.floor((e.x - L) / u), b = Math.floor((e.y - T) / v), m = Math.max(0, Math.min(11, n ? a : b)), d = Math.max(1, Math.min(daysIn(year, m), (n ? b : a) - leadOf(year, m) + 1))
    return key(year, m, d)
  }
  const press = e => { const k = dayAt(e), hit = [...rows].reverse().find(r => r.from <= k && k <= r.to); setPick(hit?.id ?? ''); setDraft(hit ? null : { from: k, to: k }); setName('') }
  const drag = e => {
    const k = dayAt(e); if (e.phase === 'start' || !from.current) { from.current = k; return }
    if (e.phase === 'move' && k !== from.current) { setPick(''); setDraft(k < from.current ? { from: k, to: from.current } : { from: from.current, to: k }) }
    if (e.phase === 'end') from.current = null
  }
  const save = () => { if (draft && name.trim()) setPick(rows.add({ name: name.trim(), ...draft, ink: rows.length % INKS.length })); setDraft(null); setName('') }
  const sheet = size => {
    const { w, h } = size, [u, v] = box(size), at = (m, d) => { const c = leadOf(year, m) + d - 1; return n ? [m * u, T + c * v] : [L + c * u, T + m * v] }
    const bar = (r, fill, more) => MONTHS.map((_, m) => {
      const a = key(year, m, 1), z = key(year, m, daysIn(year, m)); if (r.to < a || r.from > z) return null
      const d1 = r.from > a ? +r.from.slice(8) : 1, d2 = r.to < z ? +r.to.slice(8) : daysIn(year, m), [x, y] = at(m, d1), k = d2 - d1 + 1, p = n ? 2 : 4, starts = r.from >= a || m === 0
      return <Fragment key={r.id + m}><Rect x={x + (n ? p : 1)} y={y + (n ? 1 : p)} w={n ? u - 2 * p : k * u - 2} h={n ? k * v - 2 : v - 2 * p} fill={fill} {...more} />
        {!n && starts && r.name && k * u > r.name.length * 6.5 && <Label x={x + 8} y={y + v / 2} base="middle" size={14} weight={600} color={r.ink === 2 ? '#1d2a3a' : '#ffffff'}>{r.name}</Label>}</Fragment>
    })
    const taken = new Map(); for (const r of rows) for (let t = Math.max(Date.parse(r.from), Date.UTC(year, 0, 1)); t <= Math.min(Date.parse(r.to), Date.UTC(year, 11, 31)); t += 864e5) taken.set(new Date(t).toISOString().slice(0, 10), r)
    return (
      <>
        {[0, 1, 2, 3, 4, 5].map(i => <Rect key={i} x={n ? 0 : L + (i * 7 + 5) * u} y={n ? T + (i * 7 + 5) * v : T} w={n ? w : Math.min(2, 37 - i * 7 - 5) * u} h={n ? Math.min(2, 37 - i * 7 - 5) * v : h - T} fill="raised" opacity={0.75} />)}
        {MONTHS.map((k, m) => <Fragment key={k}><Label x={n ? (m + 0.5) * u : 0} y={n ? 12 : T + (m + 0.5) * v} base="middle" anchor={n ? 'center' : 'start'} size={n ? 12 : 19} weight={600}>{n ? k[0] : k}</Label>{!n && <Line x1={0} x2={w} y1={T + m * v} y2={T + m * v} stroke="line" strokeW={1} />}</Fragment>)}
        {!n && Array.from({ length: 37 }, (_, i) => <Label key={i} x={L + (i + 0.5) * u} y={12} base="middle" anchor="center" size={12} color="muted">{DAYS[i % 7]}</Label>)}
        {rows.map(r => bar(r, INKS[r.ink], { opacity: pick && pick !== r.id ? 0.55 : 1 }))}{draft && bar({ id: 'draft', ...draft }, 'text')}
        {MONTHS.flatMap((_, m) => Array.from({ length: daysIn(year, m) }, (_, i) => {
          const k = key(year, m, i + 1), [x, y] = at(m, i + 1), r = taken.get(k), named = !n && r && count(r.from, r.to) * u > r.name.length * 6.5; if (named) return null
          return <Label key={k} x={x + u / 2} y={y + v / 2} base="middle" anchor="center" size={n ? 11 : 13} weight={k === day0 ? 700 : 400} color={draft && k >= draft.from && k <= draft.to || r && r.ink !== 2 ? '#ffffff' : k === day0 && !r ? '#d9482b' : 'text'}>{i + 1}</Label>
        }))}
        {+day0.slice(0, 4) === year && (([x, y]) => <Rect x={x + 1} y={y + 1} w={u - 2} h={v - 2} stroke="#d9482b" strokeW={2} />)(at(+day0.slice(5, 7) - 1, +day0.slice(8)))}
      </>)
  }
  const s = draft ?? mine, off = s && workdays(s.from, s.to)
  return (
    <Col w="fill" minH={screen.height} pad={n ? [14, 14] : [36, 26]} gap={n ? 12 : 16}>
      <Row w="fill" gap={8}>
        <Text size={n ? 40 : 54} weight={700} leading={1} track={-0.5}>{year}</Text><Space />
        <Button kind="outline" icon="chevron-left" label="Year before" onPress={() => setYear(year - 1)} /><Button kind="outline" icon="chevron-right" label="Next year" onPress={() => setYear(year + 1)} />
      </Row>
      <Draw w="fill" h={n ? 640 : screen.height - 230} label="Year: drag over days to lay a stretch" cursor="crosshair" onPress={press} onDrag={drag}>{sheet}</Draw>
      <Row w="fill" minH={64} gap={n ? 12 : 24} wrap={n}>
        {s ? <Col w={n ? '100%' : 280} gap={0}><Text size="xl" weight={600}>{s.from === s.to ? nice(s.from) : `${nice(s.from)} to ${nice(s.to)}`}</Text><Text color="muted">{count(s.from, s.to)} {count(s.from, s.to) === 1 ? 'day' : 'days'}, {off} of them {off === 1 ? 'a weekday' : 'weekdays'}</Text></Col>
          : <Text grow color="muted">Drag across days to lay a stretch. Press one to change it.</Text>}
        {draft && <Row w={n ? '100%' : 380} gap={8}><Input grow focus placeholder="What is it?" value={name} onChange={setName} onEnter={save} /><Button kind="primary" off={!name.trim()} onPress={save}>Keep</Button><Button kind="quiet" icon="close" label="Never mind" onPress={() => setDraft(null)} /></Row>}
        {mine && !draft && <Row grow={!n} w={n ? '100%' : undefined} gap={8}><Input grow label="Name" value={mine.name} onChange={v => rows.put(pick, { name: v })} />{INKS.map((c, i) => <Col key={c} w={26} h={26} bg={c} border={mine.ink === i ? 'text' : c} borderW={3} label={`Colour ${i + 1}`} onPress={() => rows.put(pick, { ink: i })} />)}<Button kind="quiet" icon="trash" label="Remove stretch" onPress={() => { rows.remove(pick); setPick('') }} /></Row>}
      </Row>
    </Col>
  )
}
