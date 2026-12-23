export const page = { title: 'Lamp rows', icon: 'lightbulb', about: 'The time as a sum of lamps, after the Berlin clock of 1975', style: {
  dark: false, colors: { bg: '#cfccc4', surface: '#dedbd4', raised: '#bfbbb1', line: '#a39e92', text: '#1a1917', muted: '#5f5b52', accent: '#c4281a', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 26 }, radius: { control: 3, card: 3 } } }
export const samples = { './times': [{ at: 750, what: 'Lunch' }, { at: 1050, what: 'Shut the laptop' }, { at: 1335, what: 'Lights out' }] }

const RED = '#ff3a22', RED0 = '#4a1712', GOLD = '#ffc52b', GOLD0 = '#4d3a10'
const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const lampsOf = m => [Math.floor(m / 300), Math.floor(m / 60) % 5, Math.floor(m % 60 / 5), m % 5]
const read = t => { const m = t.trim().match(/^(\d{1,2})[:.](\d{2})\s+(.+)$/); return m && +m[1] < 24 && +m[2] < 60 ? { at: +m[1] * 60 + +m[2], what: m[3] } : null }

export default function LampRows() {
  const n = screen.narrow, times = useRecords('./times', { sort: 'at' }), d = new Date(useNow(500)), here = d.getHours() * 60 + d.getMinutes()
  const [pick, setPick] = useState(null)
  const [set, setSet] = useState(null)
  const [words, setWords] = useState('')
  const goal = times.get(pick) ?? times.find(t => t.at > here), m = set ?? here, lit = lampsOf(m), want = goal && set === null ? lampsOf(goal.at) : null, left = goal ? (goal.at - here + 1440) % 1440 : 0, item = read(words)
  const W = n ? screen.width - 28 - 58 : Math.min(660, screen.width * 0.52), gap = n ? 5 : 9, H = n ? 66 : Math.min(102, (screen.height - 330) / 4)
  // Pressing a lamp lights the row up to it; the last one lit goes out again.
  const press = (row, i) => { const l = [...lit], worth = [300, 60, 5, 1]; l[row] = l[row] === i + 1 ? i : i + 1; const v = l.reduce((a, x, k) => a + x * worth[k], 0); setSet(v % 1440) }
  const rows = [[4, 300, 'five hours each', lit[0] * 5], [4, 60, 'one hour each', lit[1]], [11, 5, 'five minutes each', lit[2] * 5], [4, 1, 'one minute each', lit[3]]]
  const lamp = (row, i, count) => {
    const on = i < lit[row], red = row < 2 || (row === 2 && i % 3 === 2), due = want && i < want[row] && !on, r = n ? 5 : 8, end = row === 0 || row === 3 ? r * 2.4 : r
    return <Col key={i} w={(W - gap * (count + 1) - 2 * gap) / count} h={H - gap * 2} radius={[i ? r : end, i < count - 1 ? r : end, i < count - 1 ? r : end, i ? r : end]} bg={on ? (red ? RED : GOLD) : red ? RED0 : GOLD0} border={due ? '#efe6d2' : on ? (red ? '#ff8d7c' : '#ffe08c') : '#000000'} borderW={due ? 2.5 : 1.5}
      shadow={on ? { y: 0, blur: 22, color: red ? '#ff3a2266' : '#ffc52b55' } : undefined} motion="smooth" onPress={() => press(row, i)} label={`${rows[row][1]} minute${rows[row][1] === 1 ? '' : 's'}, lamp ${i + 1}${on ? ', lit' : ''}`} />
  }
  const sec = d.getSeconds() % 2 === 0, dome = n ? 74 : 104
  const wall = (
    <Col w={n ? '100%' : W + 90} align="center" gap={0}>
      <Row w="fill" gap={n ? 10 : 20}><Col w={W} align="center"><Stack w={dome} h={dome} radius={dome / 2} bg={sec ? GOLD : GOLD0} border="#161514" borderW={n ? 7 : 10} shadow={sec ? { y: 0, blur: 34, color: '#ffc52b88' } : undefined} motion="smooth" /></Col></Row>
      <Col w="fill" gap={n ? 6 : 10}>
        {rows.map(([count, , , sum], row) => (
          <Row key={row} w="fill" gap={n ? 10 : 20}>
            <Row w={W} h={H} gap={gap} pad={[gap * 2, 0]} radius={n ? 12 : 18} bg="#161514" justify="center" shadow={{ y: 6, blur: 14, color: '#00000044' }}>{Array.from({ length: count }, (_, i) => lamp(row, i, count))}</Row>
            <Text w={n ? 48 : 70} size={n ? 30 : 46} weight={700} track={-1.5} leading={1}>{sum}</Text>
          </Row>))}
      </Col>
    </Col>)
  const Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="center" justify={n ? 'start' : 'center'} gap={n ? 24 : 60} pad={n ? 14 : 36}>
      {wall}
      <Col w={n ? '100%' : 320} gap={n ? 16 : 24}>
        <Col gap={2}><Text size={n ? 52 : 68} weight={700} track={-3} leading={1}>{clock(m)}</Text><Text color="muted">{lit[0] * 5} + {lit[1]} hours, {lit[2] * 5} + {lit[3]} minute{lit[3] === 1 ? '' : 's'}</Text></Col>
        {set !== null ? <Row gap={10}><Text grow>You set these lamps by hand.</Text><Button onPress={() => setSet(null)}>Now</Button></Row> : goal ? <Text size="lg">{goal.what} in {left >= 60 ? `${Math.floor(left / 60)} h ` : ''}{left % 60} min. The rims show which lamps will be lit by then.</Text> : <Text color="muted">Add a time to see which lamps will be lit.</Text>}
        <Col gap={0}>
          {times.map(t => <Row key={t.id} w="fill" h={46} gap={14} border="line" borders="t" onPress={() => { setPick(t.id); setSet(null) }} label={`Show ${t.what}`}><Text w={52} weight={700}>{clock(t.at)}</Text><Text grow lines={1} weight={goal?.id === t.id ? 700 : 400}>{t.what}</Text><Icon name="close" size={15} color="muted" label={`Remove ${t.what}`} onPress={() => times.remove(t.id)} /></Row>)}
          <Row w="fill" h={48} gap={8} border="line" borders="tb"><Entry grow label="Another time" placeholder="17:30 Shut the laptop" value={words} onChange={setWords} onEnter={() => { if (item) { setPick(times.add(item)); setWords('') } }} /><Icon name="plus" size={18} color={item ? 'accent' : 'muted'} label="Add" onPress={() => { if (item) { setPick(times.add(item)); setWords('') } }} /></Row>
        </Col>
        {!n && <Text size="sm" color="muted">Press lamps to set a time yourself. Each third lamp of the long row is red: a quarter of an hour.</Text>}
      </Col>
    </Side>
  )
}
