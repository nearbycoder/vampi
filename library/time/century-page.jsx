export const page = { title: 'Century page', icon: 'grid', about: 'A hundred years, and the seven ways a year can begin', style: {
  dark: false, colors: { bg: '#e7eaee', surface: '#f3f5f7', raised: '#d9dee5', line: '#b7bfca', text: '#17202e', muted: '#5b6675', accent: '#c8321f', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 11, sm: 13, md: 14, lg: 17, xl: 22 }, radius: { control: 0, card: 0 } } }
export const samples = { './moments': [{ day: '1931-05-02', what: 'Ingrid born' }, { day: '1956-06-16', what: 'Ingrid and Paul married' }, { day: '1969-07-20', what: 'Watched the moon landing at Aunt Eva’s' }, { day: '1961-10-08', what: 'Mum born' }, { day: '1988-02-29', what: 'I was born, on a leap day' }, { day: '2009-08-15', what: 'Bought the house' }, { day: '2017-11-04', what: 'Nils born' }] }

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), DAYS = 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' ')
// One ink for each weekday a year can begin on.
const INKS = ['#24466e', '#3c7a89', '#6d9b7b', '#d2b04c', '#d97b3a', '#b8412f', '#6d3a5d'], LIGHT = [2, 3, 4]
const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0, first = (y, m = 0) => (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
const readDay = t => { const m = t.match(/^\s*(\d{1,2})[ .]+([A-Za-z]{3})[a-z]*[ .]+(\d{4})\s+(.+)$/), k = m && MONTHS.findIndex(x => x.toLowerCase() === m[2].toLowerCase()); return m && k >= 0 && +m[1] >= 1 && +m[1] <= daysIn(+m[3], k) ? { day: `${m[3]}-${String(k + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`, what: m[4].trim() } : null }

export default function CenturyPage() {
  const n = screen.narrow, moments = useRecords('./moments'), Y0 = +today().slice(0, 4)
  const [start, setStart] = useSaved('start', 1931)
  const [year, setYear] = useState(Y0)
  const [words, setWords] = useState('')
  const size = n ? screen.width - 28 : Math.min(screen.height - 128, 680), u = size / 10, by = useMemo(() => Object.groupBy([...moments], m => m.day.slice(0, 4)), [moments])
  const move = to => { const s = Math.max(1601, Math.min(2901, to)); setStart(s); setYear(Math.max(s, Math.min(s + 99, year))) }
  const press = e => setYear(start + Math.min(9, Math.floor(e.y / e.h * 10)) * 10 + Math.min(9, Math.floor(e.x / e.w * 10)))
  const twins = [], new_ = readDay(words); for (let y = year - 60; y <= year + 60; y++) if (y !== year && first(y) === first(year) && leap(y) === leap(year)) twins.push(y)
  const add = () => { if (!new_) return; moments.add(new_); const y = +new_.day.slice(0, 4); setYear(y); if (y < start || y > start + 99) setStart(Math.max(1601, y - 50)); setWords('') }
  const near = [...twins.filter(y => y < year).slice(-3), ...twins.filter(y => y > year).slice(0, 3)]
  const mine = [...(by[year] ?? [])].sort((a, b) => a.day < b.day ? -1 : 1), marked = new Map(mine.map(m => [m.day, m]))
  const cell = i => {
    const y = start + i, x = (i % 10) * u, t = Math.floor(i / 10) * u, f = first(y), on = y === year, ink = LIGHT.includes(f) ? '#17202e' : '#ffffff'
    return (
      <Fragment key={y}>
        <Rect x={x + 1} y={t + 1} w={u - 2} h={u - 2} fill={INKS[f]} />
        {leap(y) && <Path d={`M${x + u - 1 - u * 0.3} ${t + 1}H${x + u - 1}V${t + 1 + u * 0.3}Z`} fill="bg" />}
        <Label x={x + (n ? 5 : 9)} y={t + (n ? 16 : 24)} size={n ? 12 : 17} weight={500} color={ink}>{n ? `’${String(y % 100).padStart(2, '0')}` : y}</Label>
        {(by[y] ?? []).slice(0, 4).map((m, k) => <Circle key={m.id} cx={x + (n ? 8 : 13) + k * (n ? 7 : 12)} cy={t + u - (n ? 8 : 13)} r={n ? 2.6 : 4} fill={ink} />)}
        {on && <Rect x={x + 2.5} y={t + 2.5} w={u - 5} h={u - 5} stroke="#17202e" strokeW={5} />}{on && <Rect x={x + 5} y={t + 5} w={u - 10} h={u - 10} stroke="#ffffff" strokeW={1.5} />}
      </Fragment>)
  }
  // The whole calendar of the chosen year, twelve small months.
  const cal = ({ w }) => { const cols = 3, gw = 22, cw = (w - gw * (cols - 1)) / cols, c = cw / 7, rh = n ? 15 : 14, bh = rh * 6 + 32
    return MONTHS.map((k, m) => { const x = (m % cols) * (cw + gw), y = Math.floor(m / cols) * bh
      return <Fragment key={k}><Label x={x} y={y + 12} size={13} weight={600}>{k}</Label><Line x1={x} x2={x + cw} y1={y + 18} y2={y + 18} stroke="text" strokeW={1} />
        {Array.from({ length: daysIn(year, m) }, (_, i) => { const q = first(year, m) + i, key = `${year}-${String(m + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`, hit = marked.has(key), cx = x + (q % 7 + 0.5) * c, cy = y + 28 + Math.floor(q / 7) * rh
          return <Fragment key={i}>{hit && <Circle cx={cx} cy={cy} r={8} fill="accent" />}<Label x={cx} y={cy} anchor="center" base="middle" size={11} color={hit ? '#ffffff' : key === today() ? 'accent' : q % 7 > 4 ? 'muted' : 'text'}>{i + 1}</Label></Fragment> })}</Fragment> }) }
  const Side = n ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [40, 30]} gap={n ? 14 : 18}>
      <Row w="fill" gap={8}><Text size={n ? 25 : 34} weight={700} track={-1}>{start} to {start + 99}</Text><Space /><Button kind="outline" icon="minus" label="Ten years earlier" onPress={() => move(start - 10)} /><Button kind="outline" icon="plus" label="Ten years later" onPress={() => move(start + 10)} /></Row>
      <Side w="fill" gap={n ? 18 : 44} align="start">
        <Draw w={size} h={size} label="Years: press one" cursor="pointer" onPress={press}>{Array.from({ length: 100 }, (_, i) => cell(i))}</Draw>
        <Col grow={!n} w={n ? '100%' : undefined} gap={n ? 14 : 14}>
          <Row w="fill" gap={12} align="end"><Text size={n ? 50 : 60} weight={700} leading={0.9} track={-2}>{year}</Text><Text grow color="muted">Begins on a {DAYS[first(year)]}{leap(year) ? ', leap year' : ''}</Text></Row>
          <Draw w="fill" h={(n ? 122 : 116) * 4} label={`Calendar of ${year}`}>{cal}</Draw>
          <Row w="fill" gap={6} wrap><Text size="sm" color="muted">Same calendar as</Text>{near.map(y => <Text key={y} size="sm" weight={600} underline onPress={() => { setYear(y); if (y < start || y > start + 99) move(Math.floor(y / 10) * 10 - 49) }}>{y}</Text>)}</Row>
          <Col w="fill" gap={0} border="text" borders="t">
            {mine.map(m => <Row key={m.id} w="fill" minH={36} gap={12} border="line" borders="b"><Text w={52} weight={600}>{+m.day.slice(8)} {MONTHS[+m.day.slice(5, 7) - 1]}</Text><Text grow>{m.what}</Text><Icon name="close" size={15} color="muted" label={`Remove ${m.what}`} onPress={() => moments.remove(m.id)} /></Row>)}
            <Row w="fill" h={44} gap={8}><Entry grow label="A date to mark" placeholder="4 Nov 2017 Nils born" value={words} onChange={setWords} onEnter={add} /><Icon name="plus" size={18} label="Mark it" color={new_ ? 'accent' : 'muted'} onPress={add} /></Row>
          </Col>
        </Col>
      </Side>
    </Col>
  )
}
