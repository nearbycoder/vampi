export const page = { title: 'Water line', icon: 'drop', about: 'Drag the surface to what you drank', style: {
  dark: true, colors: { bg: '#0c4fd6', surface: '#1a5fe4', raised: '#2a6df0', line: '#6f9dff', text: '#ffffff', muted: '#c9dbff', accent: '#ffffff', onAccent: '#0c4fd6' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 99, card: 20 } } }

export const samples = { './days': [1650, 2100, 1400, 1900, 2300, 1200, 1800].map((ml, i) => ({ id: today(-i - 1), ml, sips: [] })).concat([{ id: today(), ml: 850, sips: [350, 250, 250] }]) }
const CUPS = [[150, 'cup'], [250, 'coffee'], [330, 'drop'], [500, 'wine']]
const litres = ml => (ml / 1000).toFixed(2).replace(/0$/, '')

export default function WaterLine() {
  const days = useRecords('./days')
  const [goal, setGoal] = useSaved('goal', 2000)
  const [tick, setTick] = useState(0)
  const [drag, setDrag] = useState(null)
  useInterval(() => setTick(t => (t + 1) % 3600), 80)
  const day = days.get(today()) ?? { ml: 0, sips: [] }, ml = drag ?? day.ml, top = goal * 1.25, H = screen.height, W = screen.width, narrow = screen.narrow
  const foot = 24, head = 70, yOf = v => H - foot - (H - foot - head) * Math.min(1, v / top), y = yOf(ml)
  const add = n => days.put(today(), { ml: day.ml + n, sips: [...day.sips, n] })
  const undo = () => { const n = day.sips.at(-1); if (n !== undefined) days.put(today(), { ml: Math.max(0, day.ml - n), sips: day.sips.slice(0, -1) }) }
  const move = e => {
    const v = Math.max(0, Math.round((H - foot - e.y) / (H - foot - head) * top / 50) * 50)
    if (e.phase === 'end') { if (v !== day.ml) days.put(today(), { ml: v, sips: [...day.sips, v - day.ml] }); setDrag(null) } else setDrag(v)
  }
  const wave = (lift, long, speed) => Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${(i / 40 * W).toFixed(1)} ${(y + lift + Math.sin(i / 40 * W / long + tick * speed) * 7).toFixed(1)}`).join('') + `L${W} ${H}L0 ${H}Z`
  const marks = Array.from({ length: Math.floor(top / 250) + 1 }, (_, i) => i * 250), low = y > H * 0.55
  // The last seven days, today at the end.
  const week = Array.from({ length: 7 }, (_, i) => days.get(today(i - 6))?.ml ?? 0)
  return (
    <Stack w="fill" h={H} clip>
      <Draw x={0} y={0} w={W} h={H} onDrag={move} label="Water level" cursor="pointer">
        <Path d={wave(-8, narrow ? 60 : 130, 0.05)} fill="#7fb0ff" opacity={0.55} />
        <Path d={wave(0, narrow ? 80 : 170, -0.07)} fill={{ from: '#bfe0ff', to: '#4d93ff', angle: 180 }} />
        {marks.map(v => <Fragment key={v}>
          <Line x1={W - (v % 1000 ? 34 : 60)} x2={W} y1={yOf(v)} y2={yOf(v)} stroke={v < ml ? 'bg' : 'text'} strokeW={v % 1000 ? 1.5 : 3} />
          {v % 500 === 0 && <Label x={W - 68} y={yOf(v)} anchor="end" base="middle" size={13} weight={600} color={v < ml ? '#083a9e' : 'text'}>{litres(v)}</Label>}
        </Fragment>)}
        <Line x1={0} x2={W - 112} y1={yOf(goal)} y2={yOf(goal)} stroke={goal < ml ? 'bg' : 'text'} strokeW={1.5} dash={[4, 8]} />
      </Draw>
      <Col x={narrow ? 20 : 64} y={low ? y - (narrow ? 190 : 270) : y + 30} gap={0} motion="smooth">
        <Text size={narrow ? 110 : 190} weight={700} leading={0.9} track={-6} color={low ? 'text' : '#083a9e'}>{litres(ml)}</Text>
        <Text size={narrow ? 15 : 19} weight={500} color={low ? 'text' : '#083a9e'}>litres {ml >= goal ? 'and past the line' : `with ${litres(goal - ml)} to go`}</Text>
      </Col>
      <Row x={narrow ? 16 : 64} y={18} w={W - (narrow ? 32 : 128)} gap={8} justify="between">
        <Row gap={narrow ? 6 : 10} align="end" h={40}>
          {week.map((v, i) => <Col key={i} w={narrow ? 8 : 12} h={4 + 34 * Math.min(1, v / top)} radius={2} bg={i === 6 ? 'text' : 'line'} />)}
        </Row>
        <Row gap={8}>
          <Text size="sm" weight={500}>Line at</Text>
          <Stepper value={goal} min={1000} max={4000} step={250} onChange={setGoal} />
        </Row>
      </Row>
      <Row w="hug" x={narrow ? 12 : 64} y={H - 74} gap={narrow ? 6 : 10} pad={6} radius={32} bg="bg">
        {CUPS.map(([n, icon]) => (
          <Button key={n} h={44} kind="quiet" color="text" icon={narrow ? undefined : icon} onPress={() => add(n)} label={`Add ${n} ml`} hover={{ bg: 'raised' }}>
            {n}
          </Button>))}
        <Button h={44} kind="quiet" icon="undo" label="Undo the last"
          off={!day.sips.length} onPress={undo} />
      </Row>
    </Stack>
  )
}
