export const page = { title: 'Year of moods', icon: 'smile', about: 'One square a day, five colours', style: {
  dark: false, colors: { bg: '#fbfbf8', surface: '#ffffff', raised: '#efefe9', line: '#dedfd6', text: '#1b1d1a', muted: '#6b6e66', accent: '#1b1d1a', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 0, card: 0 } } }

const MOODS = [['Hard', '#2c3e63'], ['Low', '#6f8fb5'], ['Even', '#d9d2b8'], ['Good', '#f0ab4b'], ['Bright', '#e2593b']]
const MON = 'January February March April May June July August September October November December'.split(' ')
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const NOTES = { 1: 'Slept badly, better after a walk', 4: 'Lunch with Ines', 9: 'Finished the long report', 12: 'Quiet Sunday, soup' }
export const samples = { './days': Array.from({ length: 356 }, (_, i) => { const v = 2.2 + 1.3 * Math.sin(i / 27 + 1) + 1.5 * Math.sin(i * 1.7) * Math.cos(i * 0.61); return i % 23 === 11 ? null : { id: today(-i - 1), mood: Math.max(0, Math.min(4, Math.round(v))), note: NOTES[i] ?? '' } }).filter(Boolean) }
const pad = n => String(n).padStart(2, '0')

export default function YearOfMoods() {
  const days = useRecords('./days')
  const [back, setBack] = useState(0)
  const [id, setId] = useState(today())
  const year = +today().slice(0, 4) - back, day = days.get(id), wide = !screen.narrow
  const lengths = MON.map((_, m) => new Date(Date.UTC(year, m + 1, 0)).getUTCDate())
  const of = new Map(days.filter(d => d.id.startsWith(String(year))).map(d => [d.id, d])), all = [...of.values()].filter(d => d.mood >= 0)
  // Wide: months are rows. On a phone they are columns.
  const cell = wide ? Math.floor((Math.min(1140, screen.width - 100) - 56) / 31) : Math.floor((screen.width - 32 - 24) / 12), high = wide ? Math.min(38, Math.floor((screen.height - 300) / 12)) : 15
  const left = wide ? 56 : 24, top = 18, w = left + cell * (wide ? 31 : 12), h = top + high * (wide ? 12 : 31)
  const press = e => { const a = Math.floor((e.x - left) / cell), b = Math.floor((e.y - top) / high), m = wide ? b : a, d = wide ? a : b; const k = `${year}-${pad(m + 1)}-${pad(d + 1)}`; if (m >= 0 && m < 12 && d >= 0 && d < lengths[m] && k <= today()) setId(k) }
  const put = f => days.put(id, { mood: day?.mood ?? 2, note: day?.note ?? '', ...f })
  const Flow = wide ? Row : Col
  return (
    <Col w="fill" minH={screen.height} align="center" pad={wide ? [40, 34] : [16, 20]}>
      <Col w={wide ? w : 'fill'} gap={wide ? 24 : 18}>
        <Row w="fill" align="end" gap={8}>
          <Text grow size={wide ? 60 : 40} weight={700} leading={0.9} track={-2}>{year}</Text>
          <Button kind="quiet" icon="chevron-left" label="Year before" onPress={() => setBack(back + 1)} /><Button kind="quiet" icon="chevron-right" label="Year after" off={!back} onPress={() => setBack(back - 1)} />
        </Row>
        <Draw w={w} h={h} onPress={press} label="Days of the year" cursor="pointer">
          {Array.from({ length: wide ? 31 : 12 }, (_, i) => (!wide || i % 5 === 4 || !i) && <Label key={i} x={left + cell * (i + 0.5)} y={11} anchor="center" size={11} color="muted">{wide ? i + 1 : MON[i][0]}</Label>)}
          {Array.from({ length: wide ? 12 : 31 }, (_, i) => (wide || i % 5 === 4 || !i) && <Label key={i} x={0} y={top + high * (i + 0.5)} base="middle" size={11} color="muted">{wide ? MON[i].slice(0, 3) : i + 1}</Label>)}
          {lengths.flatMap((n, m) => Array.from({ length: n }, (_, d) => { const k = `${year}-${pad(m + 1)}-${pad(d + 1)}`, v = of.get(k)?.mood; return <Rect key={k} x={left + cell * (wide ? d : m) + 1} y={top + high * (wide ? m : d) + 1} w={cell - 2} h={high - 2} fill={v >= 0 ? MOODS[v][1] : k > today() ? 'bg' : 'raised'} stroke={k === id ? 'text' : k > today() ? 'line' : undefined} strokeW={k === id ? 2.5 : 0.7} /> }))}
        </Draw>
        <Flow w="fill" gap={wide ? 40 : 14} align={wide ? 'center' : 'start'}>
          <Col w={wide ? 200 : 'fill'}><Text weight={700} size="lg">{id === today() ? 'How is today?' : WEEK[new Date(id + 'T12:00:00Z').getUTCDay()]}</Text><Text color="muted" size="sm">{+id.slice(8)} {MON[+id.slice(5, 7) - 1]}</Text></Col>
          <Row gap={0} w={wide ? 330 : 'fill'}>
            {MOODS.map(([n, c], i) => (
              <Col key={n} grow gap={5} onPress={() => put({ mood: i })} label={n} align="center">
                <Col w="fill" h={40} bg={c} border={day?.mood === i ? 'text' : c} borderW={3} />
                <Text size={12} weight={day?.mood === i ? 700 : 400}>{n}</Text>
              </Col>))}
          </Row>
          <Row grow={wide} w={wide ? undefined : 'fill'} gap={6} border="text" borders="b" minH={44}>
            <Entry grow label="A line about the day" placeholder="A line about the day" value={day?.note ?? ''} onChange={note => put({ note })} />
            {day && <Button kind="quiet" icon="close" label="Clear this day" onPress={() => days.remove(id)} />}
          </Row>
        </Flow>
        <Row w="fill" gap={wide ? 28 : 14} wrap>
          {MOODS.map(([n, c], i) => (
            <Row key={n} gap={7}>
              <Col w={9} h={9} bg={c} />
              <Text size="sm" color="muted">{n} <Text color="text" weight={600}>{all.filter(d => d.mood === i).length}</Text></Text>
            </Row>))}
        </Row>
      </Col>
    </Col>
  )
}
