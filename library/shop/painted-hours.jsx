export const page = { title: 'Painted Hours', icon: 'door', about: 'Opening hours in gold leaf on the shop door', style: {
  dark: true, colors: { bg: '#0f2f28', surface: '#143a31', raised: '#1b483d', line: '#2f6153', text: '#f3e3b3', muted: '#a9b99a', accent: '#d8a93f', onAccent: '#0f2f28', red: '#b2382a', cream: '#f7efd9' },
  fonts: { body: 'slab', title: 'script' }, sizes: { sm: 15, md: 17, lg: 20 }, radius: { control: 3, card: 3 } } }
export const samples = { './hours': [
  { id: '1', from: 540, to: 1080 }, { id: '2', from: 540, to: 1080 }, { id: '3', from: 540, to: 1080 }, { id: '4', from: 540, to: 1200 }, { id: '5', from: 540, to: 1080 }, { id: '6', from: 600, to: 960 }, { id: '0', shut: true, from: 600, to: 900 }],
  './closed': [{ id: today(2), why: 'A wedding in the family' }, { id: today(3), why: 'Stocktaking' }] }
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const hm = m => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')}`
const span = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`
const dayOf = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)) }

function Flourish({ w = 260 }) {
  return <Draw w={w} h={22} view={[260, 22]}><Path d="M130 11C110 -4 92 2 92 11S108 20 112 11M130 11C150 26 168 20 168 11S152 2 148 11M90 11H8M170 11H252" stroke="accent" strokeW={1.6} /><Circle cx={4} cy={11} r={3} fill="accent" /><Circle cx={256} cy={11} r={3} fill="accent" /></Draw>
}
// The board hangs on two cords from a nail.
function Sign({ open, words, w }) {
  const h = w * 0.62
  return (
    <Stack w={w} h={h + 56}>
      <Draw x={0} y={0} w={w} h={60}><Path d={`M${w / 2} 6L26 60M${w / 2} 6L${w - 26} 60`} stroke="cream" strokeW={2} opacity={0.7} /><Circle cx={w / 2} cy={6} r={5} fill="accent" /></Draw>
      <Col x={0} y={56} w={w} h={h} bg={open ? 'cream' : 'red'} radius={8} border={open ? 'red' : 'cream'} borderW={5} align="center" justify="center" gap={2} motion="smooth" shadow={{ y: 12, blur: 26, color: '#00000066' }}>
        <Text font="title" size={w * 0.25} color={open ? 'red' : 'cream'} leading={1.75}>{open ? 'Open' : 'Closed'}</Text>
        <Text size={w * 0.062} weight={600} color={open ? '#4a3a22' : 'cream'} align="center">{words}</Text>
      </Col>
    </Stack>
  )
}

export default function PaintedHours() {
  const hours = useRecords('./hours'), closed = useRecords('./closed').by('id')
  const [name, setName] = useSaved('name', 'Hazel & Rye')
  const [trade, setTrade] = useSaved('trade', 'Bread, cheese and good things in jars')
  const [edit, setEdit] = useState(null)
  const [why, setWhy] = useState('')
  const [ahead, setAhead] = useState(7)
  const t = useNow(30000), d = new Date(t), at = d.getHours() * 60 + d.getMinutes(), narrow = screen.narrow
  const of = k => { const iso = today(k), wd = dayOf(iso).getUTCDay(), h = hours.get(String(wd)) ?? { shut: true }, off = closed.get(iso); return { iso, wd, off, ...h, shut: h.shut || !!off } }
  const now0 = of(0), open = !now0.shut && at >= now0.from && at < now0.to
  const next = () => { for (let k = 0; k < 15; k++) { const o = of(k); if (!o.shut && (k || at < o.from)) return `Back ${k === 0 ? 'today' : k === 1 ? 'tomorrow' : 'on ' + DAYS[o.wd]} at ${hm(o.from)}` } return 'Until further notice' }
  const words = open ? `Come in, ${span(now0.to - at)} left` : next()
  const row = edit && (hours.get(edit) ?? { from: 540, to: 1080, shut: true }), put = f => hours.put(edit, { from: row.from, to: row.to, ...f })
  const Move = ({ k, title }) => <Row w="fill"><Text grow>{title}</Text><Button size="sm" icon="minus" label={`${title} earlier`} onPress={() => put({ [k]: k === 'to' ? Math.max(row.from + 30, row.to - 15) : Math.max(0, row.from - 15) })} /><Text w={76} align="center" size={24} weight={600}>{hm(row[k])}</Text><Button size="sm" icon="plus" label={`${title} later`} onPress={() => put({ [k]: k === 'from' ? Math.min(row.to - 30, row.from + 15) : Math.min(1440, row.to + 15) })} /></Row>
  const upcoming = closed.filter(c => c.id >= today())
  const list = (
    <Col w="fill" gap={narrow ? 1 : 3}>
      {[1, 2, 3, 4, 5, 6, 0].map(k => { const h = hours.get(String(k)) ?? { shut: true }, me = now0.wd === k; return (
        <Row key={k} w="fill" h={narrow ? 42 : 46} gap={12} pad={[10, 0]} radius={3} bg={me ? 'accent/15' : undefined} hover={{ bg: 'raised' }} onPress={() => setEdit(String(k))} label={`Change ${DAYS[k]}`}>
          <Text size={narrow ? 20 : 24} weight={me ? 700 : 500} color={me ? 'accent' : 'text'}>{DAYS[k]}</Text>
          <Draw grow h={6}>{({ w }) => <Line x1={2} x2={w - 2} y1={4} y2={4} stroke="accent" strokeW={2} dash={[0.1, 8]} opacity={0.6} />}</Draw>
          <Text size={narrow ? 20 : 24} weight={me ? 700 : 500} color={h.shut ? 'muted' : me ? 'accent' : 'text'}>{h.shut ? 'closed' : `${hm(h.from)} to ${hm(h.to)}`}</Text>
        </Row>) })}
    </Col>
  )
  const away = (
    <Col w="fill" gap={8} align={narrow ? 'start' : 'center'}>
      {upcoming.map(c => { const x = dayOf(c.id); return <Row key={c.id} gap={8}><Text color="muted">Closed {DAYS[x.getUTCDay()]} {x.getUTCDate()} {MON[x.getUTCMonth()]}, {c.why}</Text><Icon name="close" size={16} color="muted" label={`Open after all on ${c.id}`} onPress={() => closed.remove(c.id)} /></Row> })}
      <Button kind="outline" size="sm" icon="calendar" onPress={() => { setWhy(''); setEdit('away') }}>Close for a day</Button>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? 14 : 26}>
      <Col w="fill" border="accent" borderW={2} pad={4}><Col w="fill" minH={screen.height - (narrow ? 40 : 64)} align="center" justify="center" border="accent/50" pad={narrow ? [16, 26] : [60, 34]} gap={narrow ? 22 : 34}>
        <Col w="fill" align="center" gap={narrow ? 4 : 0}>
          <Entry w="fill" align="center" font="title" size={narrow ? 46 : 84} h={narrow ? 80 : 144} color="accent" value={name} onChange={setName} label="Name of the shop" />
          <Entry w="fill" align="center" size={narrow ? 15 : 20} weight={500} value={trade} onChange={setTrade} label="What it sells" />
          <Flourish w={narrow ? 220 : 320} />
        </Col>
        {narrow ? <><Sign open={open} words={words} w={250} />{list}{away}</> : <Row w="fill" maxW={980} gap={90}><Col grow>{list}</Col><Col w={330} gap={26} align="center"><Sign open={open} words={words} w={310} />{away}</Col></Row>}
      </Col></Col>
      {row && edit !== 'away' && (
        <Dialog title={DAYS[+edit]} onClose={() => setEdit(null)} actions={<Button kind="primary" onPress={() => setEdit(null)}>Done</Button>}>
          <Switch checked={!row.shut} onChange={v => put({ shut: !v })}>Open on {DAYS[+edit]}s</Switch>
          {!row.shut && <><Move k="from" title="Doors open" /><Move k="to" title="Doors close" /></>}
        </Dialog>
      )}
      {edit === 'away' && (
        <Dialog title="Close for a day" onClose={() => setEdit(null)} actions={<Button kind="primary" off={!why.trim()} onPress={() => { closed.put(today(ahead), { why: why.trim() }); setEdit(null) }}>Paint it on</Button>}>
          <Row w="fill"><Text grow>{DAYS[dayOf(today(ahead)).getUTCDay()]} {dayOf(today(ahead)).getUTCDate()} {MON[dayOf(today(ahead)).getUTCMonth()]}</Text><Button size="sm" icon="minus" label="A day sooner" off={ahead < 1} onPress={() => setAhead(ahead - 1)} /><Button size="sm" icon="plus" label="A day later" onPress={() => setAhead(ahead + 1)} /></Row>
          <Input label="Why" placeholder="Family wedding" value={why} onChange={setWhy} />
        </Dialog>
      )}
    </Col>
  )
}
