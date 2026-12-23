export const page = { title: 'Tear-off day', icon: 'calendar', about: 'Three good things on each page of the block', style: {
  dark: false, colors: { bg: '#d8d3c7', surface: '#fffdf7', raised: '#ebe6da', line: '#bdb6a6', text: '#1a1715', muted: '#6b645a', accent: '#c8102e', onAccent: '#fffdf7' },
  fonts: { body: 'didone', title: 'didone' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 0, card: 0 } } }

const MON = 'January February March April May June July August September October November December'.split(' '), DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const samples = { './pages': [
  { id: today(), things: ['Frost on the garden, sun by nine', '', ''] }, { id: today(-1), things: ['Oskar laughed at breakfast', 'Finished the blue scarf', 'Soup at the corner place'] }, { id: today(-2), things: ['Slept until seven', 'A long call with Mum', ''] },
  { id: today(-3), things: ['Swam forty lengths', 'New bread knife', 'Nobody on the late bus'] }, { id: today(-5), things: ['Found the lost glove', '', ''] }, { id: today(-6), things: ['First tangerines', 'The report is in', 'Piano next door'] }] }
const at = d => new Date(d + 'T12:00:00Z'), days = (a, b) => Math.round((at(b) - at(a)) / 864e5)

export default function TearOffDay() {
  const pages = useRecords('./pages')
  const [back, setBack] = useState(0)
  const id = today(-back), day = at(id), red = day.getUTCDay() === 0, things = pages.get(id)?.things ?? ['', '', ''], narrow = screen.narrow
  const put = (i, v) => pages.put(id, { things: things.map((t, k) => (k === i ? v : t)) })
  const nth = days(id.slice(0, 4) + '-01-01', id) + 1, whole = pages.filter(p => p.things.some(t => t.trim()))
  let row = whole.some(p => p.id === today()) ? 0 : 1; const first = row
  while (whole.some(p => p.id === today(-row))) row++
  const past = pages.by('-id').filter(p => p.id < today() && p.things.some(t => t.trim())), again = past.find(p => days(p.id, today()) % 365 === 0) ?? past.at(-1)
  useKey('left', () => setBack(back + 1)); useKey('right', () => setBack(Math.max(0, back - 1)))
  const w = narrow ? screen.width - 40 : 500, h = narrow ? 590 : Math.min(690, screen.height - 90), ink = red ? 'accent' : 'text', Flow = narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} justify="center" align="center" gap={narrow ? 34 : 90} pad={narrow ? [20, 26] : [40, 36]}>
      <Stack w={w} h={h + 14}>
        {[14, 10, 5].map(k => <Col key={k} x={k / 3} y={k} w={w} h={h} bg="surface" border="line" />)}
        <Col x={0} y={0} w={w} h={h} bg="surface" border="line" align="center" key={id} enter="fade">
          <Row w="fill" h={34} bg="accent" justify="center" gap={w * 0.5}><Col w={12} h={12} radius={6} bg="#5e0614" /><Col w={12} h={12} radius={6} bg="#5e0614" /></Row>
          <Row w="fill" pad={[14, 22, 0, 22]}><Text grow size="sm" color="muted">Day {nth}</Text><Text size="lg" weight={600} color={ink}>{MON[day.getUTCMonth()]}</Text><Text grow align="right" size="sm" color="muted">{id.slice(0, 4)}</Text></Row>
          <Text size={narrow ? 190 : 250} weight={700} leading={1.22} color={ink} track={-6}>{+id.slice(8)}</Text>
          <Text size={narrow ? 24 : 28} italic color={ink}>{DAYS[day.getUTCDay()]}</Text>
          <Col grow />
          <Col w="fill" pad={[8, 26, 22, 26]} gap={0}>
            {things.map((t, i) => (
              <Row key={i} w="fill" gap={12} minH={46} border="line" borders="b">
                <Text italic size="lg" color="accent" w={14}>{i + 1}</Text>
                <Entry grow size={narrow ? 15 : 17} label={`Good thing ${i + 1}`} placeholder={['Something good', 'And another', 'And one more'][i]} value={t} onChange={v => put(i, v)} />
              </Row>))}
          </Col>
        </Col>
      </Stack>
      <Col w={narrow ? 'fill' : 380} gap={narrow ? 24 : 34}>
        <Row gap={8}>
          <Button size="lg" icon="arrow-left" onPress={() => setBack(back + 1)}>Page before</Button>
          <Button size="lg" iconEnd="arrow-right" off={!back} onPress={() => setBack(back - 1)}>Next</Button>
        </Row>
        <Col gap={0}><Text size={64} weight={600} leading={1}>{row - first}</Text><Text color="muted" size="lg">{row - first === 1 ? 'page in a row' : 'pages in a row'}, {whole.length} in all</Text></Col>
        {again && <Col w="fill" gap={8} border="text" borders="t" pad={[14, 0, 0, 0]}>
          <Text italic color="accent" size="lg">From {+again.id.slice(8)} {MON[+again.id.slice(5, 7) - 1]}</Text>
          {again.things.filter(t => t.trim()).map((t, i) => <Text key={i} size={narrow ? 18 : 22} leading={1.3}>{t}</Text>)}
        </Col>}
        <Row gap={narrow ? 6 : 8} w="fill">{Array.from({ length: 7 }, (_, i) => { const d = today(i - 6), n = (pages.get(d)?.things ?? []).filter(t => t.trim()).length; return (
          <Col key={d} grow h={62} bg="surface" border={d === id ? 'text' : 'line'} align="center" justify="center" gap={5} onPress={() => setBack(6 - i)} label={`Page of ${d}`}>
            <Text size="lg" weight={600} color={at(d).getUTCDay() ? 'text' : 'accent'} leading={1}>{+d.slice(8)}</Text>
            <Row w="hug" gap={3} h={5}>{Array.from({ length: n }, (_, k) => <Col key={k} w={5} h={5} radius={3} bg="accent" />)}</Row>
          </Col>) })}
        </Row>
      </Col>
    </Flow>
  )
}
