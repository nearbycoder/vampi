export const page = { title: 'Metronome', icon: 'music', about: 'Keep time, tap a tempo', style: {
  dark: false, colors: { bg: '#e9e4d8', surface: '#f5f1e7', raised: '#ddd6c5', line: '#b9b09b', text: '#22201b', muted: '#6d6656', accent: '#c2410c', onAccent: '#fff8ef' },
  fonts: { body: 'grotesk', title: 'condensed' }, radius: { control: 4, card: 4 } } }

const NAMES = [[40, 'Largo'], [66, 'Adagio'], [76, 'Andante'], [108, 'Moderato'], [120, 'Allegro'], [168, 'Presto'], [208, 'Prestissimo']]
const nameOf = bpm => NAMES.filter(([from]) => bpm >= from).at(-1)?.[1] ?? 'Grave'

function Dial({ bpm, onChange }) {
  const turn = e => {
    const angle = Math.atan2(e.y - e.h / 2, e.x - e.w / 2) * 180 / Math.PI
    const from = (angle - 135 + 360) % 360
    if (from <= 270) onChange(Math.round(40 + from / 270 * 180))
  }
  const at = 135 + (bpm - 40) / 180 * 270, r = at * Math.PI / 180
  return (
    <Stack w={300} h={300} align="center" justify="center">
      <Draw x={0} y={0} w={300} h={300} onDrag={turn} onPress={turn} label="Tempo" cursor="pointer">
        {Array.from({ length: 37 }, (_, i) => {
          const a = (135 + i * 7.5) * Math.PI / 180, long = i % 4 === 0
          return <Line key={i} x1={150 + Math.cos(a) * 142} y1={150 + Math.sin(a) * 142} x2={150 + Math.cos(a) * (long ? 124 : 132)} y2={150 + Math.sin(a) * (long ? 124 : 132)}
            stroke={135 + i * 7.5 <= at ? 'accent' : 'line'} strokeW={long ? 3 : 1.5} />
        })}
        <Circle cx={150} cy={150} r={108} fill="surface" stroke="line" strokeW={1} />
        <Circle cx={150 + Math.cos(r) * 92} cy={150 + Math.sin(r) * 92} r={6} fill="accent" />
      </Draw>
      <Col w="hug" align="center" gap={0}>
        <Text size={92} font="title" weight={600} leading={0.95}>{bpm}</Text>
        <Text size="sm" color="muted" upper track={2}>{nameOf(bpm)}</Text>
      </Col>
    </Stack>
  )
}

export default function Metronome() {
  const [bpm, setBpm] = useSaved('bpm', 96)
  const [beats, setBeats] = useSaved('beats', 4)
  const [on, setOn] = useState(false)
  const [beat, setBeat] = useState(0)
  const [taps, setTaps] = useState([])
  useInterval(() => setBeat(b => (b + 1) % beats), on ? 60000 / bpm : null)
  useKey('space', () => setOn(!on))
  const tap = () => {
    const recent = [...taps, now()].filter(t => now() - t < 3000)
    setTaps(recent)
    if (recent.length > 2) setBpm(Math.max(40, Math.min(220, Math.round(60000 * (recent.length - 1) / (recent.at(-1) - recent[0])))))
  }
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={36} pad={[20, 40]}>
      <Row w="hug" gap={14}>
        {Array.from({ length: beats }, (_, i) => (
          <Col key={i} w={on && beat === i ? 44 : 18} h={18} radius={9} bg={on && beat === i ? 'accent' : i === 0 ? 'text' : 'line'} motion="spring" />
        ))}
      </Row>
      <Dial bpm={bpm} onChange={setBpm} />
      <Row w="hug" gap={10}>
        <Button size="lg" onPress={tap}>Tap</Button>
        <Button size="lg" kind="primary" icon={on ? 'pause' : 'play'} onPress={() => { setBeat(0); setOn(!on) }}>{on ? 'Stop' : 'Start'}</Button>
        <Stepper value={beats} min={2} max={9} onChange={setBeats} />
      </Row>
    </Col>
  )
}
