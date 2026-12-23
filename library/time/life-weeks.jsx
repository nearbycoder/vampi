export const page = { title: 'Life in weeks', icon: 'hourglass', about: 'Ninety years, one stitch for each week', style: {
  dark: false, colors: { bg: '#ede5d8', surface: '#f7f1e6', raised: '#dfd4c1', line: '#c5b69e', text: '#33291f', muted: '#776854', accent: '#a4462c', onAccent: '#fff8ee' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 25 }, radius: { control: 2, card: 2 } } }
const INKS = ['#c98b52', '#7c8f5e', '#3f6b72', '#a4462c', '#8b6a8e', '#c2a13e', '#4d5a7c']
export const samples = { './chapters': [{ name: 'Home in Aarhus', from: '1988-02-29' }, { name: 'School', from: '1994-08-15' }, { name: 'University, Lund', from: '2007-09-03' }, { name: 'First jobs in Leeds', from: '2011-10-10' }, { name: 'With Sam', from: '2015-05-22' }, { name: 'The house and Nils', from: '2017-11-04' }] }

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), DAY = 864e5, YEARS = 90
const nice = t => { const d = new Date(t); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` }
const readDay = t => { const m = t.trim().match(/^(\d{1,2})[ .]+([A-Za-z]{3})[a-z]*[ .]+(\d{4})$/), k = m && MONTHS.findIndex(x => x.toLowerCase() === m[2].toLowerCase()); if (!m || k < 0) return null; const d = Date.UTC(+m[3], k, +m[1]); return new Date(d).getUTCDate() === +m[1] ? new Date(d).toISOString().slice(0, 10) : null }

export default function LifeWeeks() {
  const n = screen.narrow, chapters = useRecords('./chapters', { sort: 'from' }), now0 = Date.parse(today())
  const [born, setBorn] = useSaved('born', '1988-02-29')
  const [bornWords, setBornWords] = useState(null)
  const [pick, setPick] = useState(null)
  const [draft, setDraft] = useState({ name: '', from: '' })
  const [by, bm, bd] = born.split('-').map(Number)
  // A row is a year of life, birthday to birthday; its last week also holds the odd day or two. A 29 February birthday falls on 1 March in common years.
  const birthday = a => Date.UTC(by + a, bm - 1, bd), weekOf = t => { let a = new Date(t).getUTCFullYear() - by; if (birthday(a) > t) a--; return a * 52 + Math.min(51, Math.floor((t - birthday(a)) / DAY / 7)) }
  const start = i => birthday(Math.floor(i / 52)) + (i % 52) * 7 * DAY, all = YEARS * 52, here = Math.max(0, Math.min(all - 1, weekOf(now0))), at = pick ?? here
  const stops = chapters.map((c, k) => ({ ...c, k, week: Math.max(0, weekOf(Date.parse(c.from))) })), chapterAt = i => stops.findLast(s => s.week <= i), mine = chapterAt(at)
  const down = n ? YEARS : 52, u = n ? (screen.width - 52) / 52 : (screen.width - 96) / 90, v = n ? u : (screen.height - 262) / 52, g = u * 0.8, b = v * 0.8
  const spot = i => { const a = Math.floor(i / 52), w = i % 52; return n ? [24 + w * u, a * v + 14] : [a * u, w * v + 20] }
  const under = e => { const a = n ? Math.floor((e.y - 14) / v) : Math.floor(e.x / u), w = n ? Math.floor((e.x - 24) / u) : Math.floor((e.y - 20) / v); setPick(Math.max(0, Math.min(YEARS - 1, a)) * 52 + Math.max(0, Math.min(51, w))) }
  const cloth = useMemo(() => {
    const parts = stops.map(() => []), rest = [], none = [], sq = i => { const [x, y] = spot(i); return `M${x.toFixed(1)} ${y.toFixed(1)}h${g.toFixed(1)}v${b.toFixed(1)}h${(-g).toFixed(1)}z` }
    for (let i = 0; i < all; i++) { if (i > here) rest.push(sq(i)); else { const s = chapterAt(i); (s ? parts[s.k] : none).push(sq(i)) } }
    return { parts: parts.map(p => p.join('')), rest: rest.join(''), none: none.join('') }
  }, [born, JSON.stringify(stops), here, u])
  const [px, py] = spot(at), day = readDay(draft.from), add = () => { if (day && draft.name.trim() && day >= born) { chapters.add({ name: draft.name.trim(), from: day }); setDraft({ name: '', from: '' }) } }
  const age = Math.floor(at / 52), Side = n ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={n ? [14, 18] : [48, 30]} gap={n ? 16 : 20} justify="between">
      <Side w="fill" gap={n ? 4 : 28} align={n ? 'start' : 'end'}>
        <Text size={n ? 30 : 40} leading={1.1}>Week {(at + 1).toLocaleString('en-GB')}</Text>
        <Text grow={!n} size="lg" color="muted">{at === here ? 'This week' : `${nice(start(at))} to ${nice((at % 52 === 51 ? birthday(age + 1) : start(at) + 7 * DAY) - DAY)}`}, aged {age}{at <= here && mine ? `. ${mine.name}` : at > here ? `. ${(at - here).toLocaleString('en-GB')} weeks from now` : ''}</Text>
        {at !== here && <Button kind="quiet" onPress={() => setPick(null)}>This week</Button>}
      </Side>
      <Draw w="fill" h={down * v + (n ? 18 : 24)} label="Weeks of a life: drag over them" cursor="crosshair" onPress={under} onDrag={under}>
        {cloth.rest && <Path d={cloth.rest} fill="line" opacity={0.42} />}{cloth.none && <Path d={cloth.none} fill="muted" />}
        {cloth.parts.map((d, k) => d && <Path key={k} d={d} fill={INKS[k % INKS.length]} />)}
        {Array.from({ length: 9 }, (_, k) => k * 10).map(a => n ? <Label key={a} x={0} y={a * u + 19} size={11} color="muted">{a}</Label> : <Label key={a} x={a * u} y={11} size={13} color="muted">{a}</Label>)}
        {at !== here && <Rect x={spot(here)[0] - 2} y={spot(here)[1] - 2} w={g + 4} h={b + 4} stroke="text" strokeW={1.5} />}
        <Rect x={px - 3.5} y={py - 3.5} w={g + 7} h={b + 7} fill="text" /><Rect x={px} y={py} w={g} h={b} fill="surface" />
      </Draw>
      <Side w="fill" gap={n ? 18 : 40} align="start">
        <Grid cols={n ? 1 : 3} gap={[28, n ? 4 : 6]}>
          {stops.map((s, k) => { const end = stops[k + 1]?.week ?? here + 1, long = Math.max(0, end - s.week); return (
            <Row key={s.id} w="fill" minH={n ? 36 : 28} gap={10} onPress={() => setPick(Math.min(all - 1, s.week))} label={s.name}><Col w={13} h={13} bg={INKS[k % INKS.length]} /><Text grow lines={1}>{s.name}</Text><Text size="sm" color="muted">{long.toLocaleString('en-GB')}</Text><Icon name="close" size={13} color="muted" label={`Remove ${s.name}`} onPress={() => chapters.remove(s.id)} /></Row>) })}
        </Grid>
        <Col w={n ? '100%' : 350} gap={8}>
          <Row w="fill" gap={8}><Input grow placeholder="A new chapter" value={draft.name} onChange={name => setDraft({ ...draft, name })} onEnter={add} /><Input w={118} placeholder="4 Nov 2017" value={draft.from} onChange={from => setDraft({ ...draft, from })} onEnter={add} /><Button kind="primary" icon="plus" label="Add chapter" off={!day || !draft.name.trim()} onPress={add} /></Row>
          {bornWords === null ? <Text size="sm" color="muted" onPress={() => setBornWords(nice(Date.parse(born)))}>Born {nice(Date.parse(born))}. Change</Text>
            : <Input focus label="Day of birth" value={bornWords} onChange={t => { setBornWords(t); const d = readDay(t); if (d && d <= today() && d > '1905') setBorn(d) }} onEnter={() => setBornWords(null)} end={<Icon name="check" size={16} label="Done" onPress={() => setBornWords(null)} />} />}
        </Col>
      </Side>
    </Col>
  )
}
