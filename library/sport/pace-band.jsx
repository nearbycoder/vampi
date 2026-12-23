export const page = { title: 'Pace band', icon: 'watch', about: 'Splits for the time you want', style: {
  dark: false, colors: { bg: '#f1e9ff', surface: '#ffffff', raised: '#e0d3f7', line: '#b9a4df', text: '#1c0f38', muted: '#614f86', accent: '#4a1fb8', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 21 }, radius: { control: 6, card: 6 } } }
const RACES = [['Marathon', 42.195], ['Half', 21.0975], ['10 km', 10], ['5 km', 5]]
const GOALS = { Marathon: 12600, Half: 6300, '10 km': 2820, '5 km': 1380 }
const hms = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}` }
// `lean` of 4 means the second half is run four hundredths faster than the first.
const timeAt = (km, dist, goal, lean) => { const p = km / dist, k = lean / 100; return goal * (p + k * p * (1 - p)) }

function Band({ marks, dist, goal, lean, done, onMark, w, race }) {
  const row = screen.narrow ? 34 : 28
  return (
    <Col w={w} gap={0} bg="#ffffff" shadow={{ y: 14, blur: 40, color: '#4a1fb833' }}>
      <Row w="fill" h={screen.narrow ? 64 : 52} bg="accent" pad={[16, 0]}><Text grow size={26} weight={700} color="#ffffff">{race}</Text><Text size={26} weight={700} color="#ffffff">{hms(goal)}</Text></Row>
      {marks.map((km, i) => {
        const at = timeAt(km, dist, goal, lean), five = km % 5 === 0 || km === dist, on = done === km, half = Math.abs(km - dist / 2) < 0.51 && dist > 15
        return (
          <Row key={km} w="fill" h={five ? row + 8 : row} pad={[16, 0]} gap={10} bg={on ? '#ffe14d' : five ? 'raised' : i % 2 ? '#faf7ff' : '#ffffff'} onPress={() => onMark(on ? null : km)} label={`${km} kilometres at ${hms(at)}`}>
            <Text w={56} size={five ? 24 : 18} weight={five ? 700 : 500}>{km === dist ? 'End' : km}</Text>
            <Text grow size="sm" color="muted">{half ? 'Halfway' : ''}</Text>
            <Text size={five ? 24 : 18} weight={five ? 700 : 500}>{hms(at)}</Text>
          </Row>
        )
      })}
      <Row w="fill" h={24} bg="accent" justify="center" gap={6}>{Array.from({ length: 9 }, (_, i) => <Col key={i} w={8} h={8} radius={4} bg="bg" />)}</Row>
    </Col>
  )
}

export default function PaceBand() {
  const [race, setRace] = useSaved('race', 'Marathon')
  const [goals, setGoals] = useSaved('goals', GOALS)
  const [lean, setLean] = useSaved('lean', 2)
  const [done, setDone] = useState(null)
  const [real, setReal] = useState(0)
  const small = screen.narrow, dist = RACES.find(r => r[0] === race)[1], goal = goals[race], set = v => setGoals({ ...goals, [race]: Math.max(dist * 150, Math.min(dist * 600, v)) })
  const marks = [...Array.from({ length: Math.floor(dist - 0.001) }, (_, i) => i + 1), dist], pace = goal / dist
  const want = done ? timeAt(done, dist, goal, lean) : 0, end = done ? (want + real) + (timeAt(dist, dist, goal, lean) - want) * (1 + real / Math.max(1, want)) : goal
  const cut = small ? marks.length : Math.ceil(marks.length / (marks.length > 25 ? 2 : 1))
  const words = (
    <Col grow={!small} gap={small ? 20 : 28}>
      <Row gap={small ? 14 : 22} w="fill">{RACES.map(([r]) => <Text key={r} size={small ? 22 : 26} weight={700} color={r === race ? 'text' : 'muted'} underline={r === race} onPress={() => { setRace(r); setDone(null) }}>{r}</Text>)}</Row>
      <Col gap={0}>
        <Text size={small ? 106 : 176} weight={700} leading={0.88} track={-3}>{hms(goal)}</Text>
        <Text size={small ? 24 : 32} weight={500} color="muted">{`${hms(pace)} a kilometre`}</Text>
      </Col>
      <Row gap={6}>{[[-300, '−5 min'], [-60, '−1'], [60, '+1'], [300, '+5 min']].map(([d, l]) => <Button key={d} size="lg" onPress={() => set(goal + d)}>{l}</Button>)}</Row>
      <Col gap={8} maxW={440}>
        <Row w="fill"><Text grow>How to spread it</Text><Text weight={700}>{lean ? `${lean}% faster at the end` : 'Even all the way'}</Text></Row>
        <Slider value={lean} min={0} max={8} onChange={setLean} label="Faster at the end" />
      </Col>
      <Col gap={12} maxW={440} border="line" borders="t" pad={[0, 18]}>
        {done
          ? <>
            <Row w="fill" gap={10}><Text grow>{`At ${done === dist ? 'the end' : `${done} km`} you are`}</Text><Button size="sm" icon="minus" label="Earlier" onPress={() => setReal(real - 15)} /><Text weight={700} minW={100} align="center">{real === 0 ? 'on time' : `${hms(Math.abs(real))} ${real > 0 ? 'late' : 'early'}`}</Text><Button size="sm" icon="plus" label="Later" onPress={() => setReal(real + 15)} /></Row>
            <Text size="lg">Keep this up and you finish in <Text weight={700}>{hms(end)}</Text>.</Text>
          </>
          : <Text color="muted">Tap a kilometre on the band when you pass it, to see where you will end.</Text>}
      </Col>
    </Col>
  )
  const band = list => <Band marks={list} dist={dist} goal={goal} lean={lean} race={race} done={done} onMark={k => { setDone(k); setReal(0) }} w={small ? screen.width - 32 : 250} />
  return small
    ? <Col gap={30} pad={[16, 22]}>{words}{band(marks)}</Col>
    : <Row w="fill" minH={screen.height} align="center" gap={60} pad={[64, 24]}>{words}<Row gap={24} align="start">{band(marks.slice(0, cut))}{cut < marks.length && band(marks.slice(cut))}</Row></Row>
}
