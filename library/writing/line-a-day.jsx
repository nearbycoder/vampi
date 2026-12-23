export const page = { title: 'Line a day', icon: 'calendar', about: 'The same date, five years on one page', style: {
  dark: false, colors: { bg: '#fdf4cf', surface: '#fffbe8', raised: '#f4e6ae', line: '#0d4f56', text: '#0a3c42', muted: '#4f7175', accent: '#e4572e', onAccent: '#fffbe8' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 20, card: 0 } } }
const MONTHS = 'January February March April May June July August September October November December'.split(' '), DAYS = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ')
const Y = +today().slice(0, 4)
const back = (years, days = 0) => `${Y - years}${today(days).slice(4)}`
export const samples = { './lines': [
  [back(1), 'Drove to Mother’s with the wardrobe on the roof. It lost a door at the roundabout and nobody has told her.'], [back(2), 'Rain by four. The baker gave us the last two loaves and would not be paid.'], [back(3), 'First night in the flat. We ate on the floor off one plate.'], [back(4), 'Worked late. The office cat has been adopted by the man from accounts.'],
  [back(0, -1), 'No power all day. Lit the stove at three and called it evening.'], [back(1, -1), 'Queue at the post office went round the corner and was, for once, cheerful.'], [back(3, -1), 'Signed for the keys. My hand shook, which the agent pretended not to see.'], [back(0, -2), 'Finished the quilt. One square is upside down and stays that way.'], [back(2, -3), 'Somebody else’s washing on our line.'],
  ...Array.from({ length: 60 }, (_, i) => i * 5 % 7 && [back(0, -4 - i), ['Walked home the long way.', 'Rain, soup, early bed.', 'A letter from Ilse at last.', 'The heron was back.'][i % 4]]).filter(Boolean),
].map(([id, text]) => ({ id, text })) }
const LIMIT = 180

export default function LineADay() {
  const lines = useRecords('./lines')
  const [off, setOff] = useState(0)
  const [on, setOn] = useState(null)
  const day = today(off), md = day.slice(5), weekday = d => DAYS[new Date(d + 'T12:00:00Z').getUTCDay()], real = d => new Date(d + 'T12:00:00Z').toISOString().slice(0, 10) === d
  useKey('left', () => on === null && setOff(off - 1)); useKey('right', () => on === null && off < 0 && setOff(off + 1))
  const write = (id, v) => v ? lines.put(id, { text: v.slice(0, LIMIT) }) : lines.remove(id)
  const have = new Set(lines.map(l => l.id)), start = Date.parse(`${Y}-01-01T12:00:00Z`), length = Math.round((Date.parse(`${Y + 1}-01-01T12:00:00Z`) - start) / 864e5), nth = d => Math.round((Date.parse(d + 'T12:00:00Z') - start) / 864e5)
  let run = 0
  while (have.has(today(-run - (have.has(today()) ? 0 : 1)))) run++
  const jump = e => { const n = Math.floor(e.x / e.w * length); setOff(Math.min(0, n - nth(today()))); setOn(null) }
  const big = screen.narrow ? 108 : 230, Side = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [20, 18] : [60, 44]} gap={screen.narrow ? 20 : 30} justify="between">
      <Side w="fill" gap={screen.narrow ? 16 : 64} align="start">
        <Col w={screen.narrow ? 'fill' : 330} gap={screen.narrow ? 8 : 18}>
          <Row w="fill" gap={12} align="end"><Text font="didone" weight={700} size={big} leading={0.96} track={-4}>{+day.slice(8)}</Text>{screen.narrow && <Text grow font="didone" italic size={30}>{MONTHS[+day.slice(5, 7) - 1]}</Text>}</Row>
          {!screen.narrow && <Text font="didone" italic size={46} leading={1}>{MONTHS[+day.slice(5, 7) - 1]}</Text>}
          <Row gap={6}><Button kind="outline" icon="chevron-left" label="Day before" onPress={() => { setOff(off - 1); setOn(null) }} /><Button kind="outline" icon="chevron-right" label="Next day" off={off >= 0} onPress={() => { setOff(off + 1); setOn(null) }} />{off !== 0 && <Button kind="quiet" onPress={() => { setOff(0); setOn(null) }}>Today</Button>}</Row>
          <Text size={16} color="muted">{run > 1 ? `${run} days in a row, ${lines.length} line${lines.length === 1 ? '' : 's'} in all` : `${lines.length} line${lines.length === 1 ? '' : 's'} in all`}</Text>
        </Col>
        <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={0}>
          {Array.from({ length: 5 }, (_, i) => {
            const y = +day.slice(0, 4) - i, id = `${y}-${md}`, l = lines.get(id), now = i === 0
            return real(id) && (
              <Row key={y} w="fill" gap={screen.narrow ? 12 : 26} align="start" border="line" borders="t" borderW={now ? 3 : 1} pad={[0, screen.narrow ? 13 : 17]} minH={screen.narrow ? 84 : 108}>
                <Col w={screen.narrow ? 50 : 74}><Text font="didone" size={screen.narrow ? 20 : 27} weight={700} leading={1.2} color={now ? 'accent' : 'text'}>{y}</Text><Text size={14} color="muted">{weekday(id)}</Text></Col>
                {on === id || (now && !l) ? <Col grow gap={4}><Entry focus={on === id} lines={screen.narrow ? 5 : 3} size={screen.narrow ? 18 : 22} value={l?.text ?? ''} onChange={v => { setOn(id); write(id, v) }} label={`Line for ${id}`} placeholder={now ? 'One line. What would you want to know in a year?' : 'You can still fill this in'} />{on === id && <Row w="fill"><Text grow size={14} color="muted">{LIMIT - (l?.text.length ?? 0)} letters left</Text><Text size={14} onPress={() => setOn(null)}>Done</Text></Row>}</Col>
                  : <Text grow size={screen.narrow ? 18 : 22} leading={1.4} color={l ? 'text' : 'muted'} italic={!l} onPress={() => setOn(id)}>{l?.text ?? 'No line'}</Text>}
              </Row>)
          })}
        </Col>
      </Side>
      <Col w="fill" gap={6}>
        <Draw w="fill" h={34} onPress={jump} cursor="pointer" label={`Days written in ${Y}. Press to go to one`}>{({ w }) => <><Path d={Array.from({ length }, (_, n) => n).filter(n => have.has(new Date(start + n * 864e5).toISOString().slice(0, 10))).map(n => `M${((n + 0.5) * w / length).toFixed(1)} 4V30`).join('')} stroke="text" strokeW={Math.max(1, w / length * 0.6)} cap="butt" /><Line x1={0} x2={w} y1={33} y2={33} stroke="line" strokeW={1} />{nth(day) >= 0 && <Rect x={(nth(day) + 0.5) * w / length - 2} y={0} w={4} h={34} fill="accent" motion="smooth" />}</>}</Draw>
        <Row w="fill" justify="between"><Text size={14} color="muted">January</Text><Text size={14} color="muted">{Y}</Text><Text size={14} color="muted">December</Text></Row>
      </Col>
    </Col>
  )
}
