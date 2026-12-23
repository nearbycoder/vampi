export const page = { title: 'Harmonic scope', icon: 'activity', about: 'Build a wave from ten harmonics', style: {
  dark: false, colors: { bg: '#bdbdb1', surface: '#cfcfc4', raised: '#a9a99c', line: '#85857a', text: '#1b1c1a', muted: '#4b4c46', accent: '#c8401c', onAccent: '#fff4ea' },
  fonts: { body: 'condensed', title: 'condensed', mono: 'terminal' }, sizes: { xs: 13, sm: 15, md: 17, lg: 20, xl: 24, title: 30, hero: 50 }, radius: { control: 3, card: 4 } } }
export const samples = { './tones': [{ name: 'Clarinet, low register', parts: [100, 4, 75, 5, 50, 6, 20, 8, 12, 5] }, { name: 'Three terms of a square', parts: [100, 0, 33, 0, 20, 0, 0, 0, 0, 0] }] }

const NUM = Array.from({ length: 10 }, (_, i) => i + 1)
// Levels in percent of the fundamental. A minus turns the harmonic over.
const SHAPES = {
  Sine: NUM.map(k => k === 1 ? 100 : 0), Square: NUM.map(k => k % 2 ? 100 / k : 0), Saw: NUM.map(k => (k % 2 ? 100 : -100) / k),
  Triangle: NUM.map(k => k % 2 ? (k % 4 === 1 ? 100 : -100) / k / k : 0), Pulse: NUM.map(() => 40),
}
const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.6)

function Screen({ parts, cycles, shift, high }) {
  return (
    <Col w="fill" pad={screen.narrow ? 10 : 18} radius={14} bg="#2a2b28">
      <Draw w="fill" h={high} bg="#06170f" radius={16} label="Screen">
        {({ w, h }) => {
          const N = 220, at = t => parts.reduce((s, p, i) => s + p / 100 * Math.sin((i + 1) * t), 0)
          const ys = Array.from({ length: N + 1 }, (_, i) => at((i / N * cycles + shift) * 2 * Math.PI)), top = Math.max(1.3, ...ys.map(Math.abs))
          const line = ys.map((y, i) => `${i ? 'L' : 'M'}${(i / N * w).toFixed(1)} ${(h / 2 - y / top * h * 0.42).toFixed(1)}`).join('')
          const first = ys.map((_, i) => `${i ? 'L' : 'M'}${(i / N * w).toFixed(1)} ${(h / 2 - parts[0] / 100 * Math.sin((i / N * cycles + shift) * 2 * Math.PI) / top * h * 0.42).toFixed(1)}`).join('')
          let grid = '', small = ''
          for (let i = 1; i < 10; i++) grid += `M${w * i / 10} 0V${h}`
          for (let i = 1; i < 8; i++) grid += `M0 ${h * i / 8}H${w}`
          for (let i = 1; i < 50; i++) small += `M${(w * i / 50).toFixed(1)} ${h / 2 - 4}v8`
          return (
            <>
              <Path d={grid} stroke="#1c4b34" strokeW={1} /><Path d={small} stroke="#2c6b4b" strokeW={1} />
              <Path d={first} stroke="#2f8f5f" strokeW={1.2} dash={[4, 5]} />
              <Path d={line} stroke="#5dffa5" strokeW={9} opacity={0.12} /><Path d={line} stroke="#5dffa5" strokeW={4.5} opacity={0.3} /><Path d={line} stroke="#c9ffdf" strokeW={1.8} />
            </>
          )
        }}
      </Draw>
    </Col>
  )
}

function Fader({ k, value, onChange, high }) {
  const set = e => { const v = Math.round((1 - (e.y - 14) / (e.h - 28)) * 200 - 100); onChange(Math.max(-100, Math.min(100, Math.abs(v) < 5 ? 0 : v))) }
  return (
    <Col gap={4} align="center">
      <Draw w="fill" h={high} label={`Harmonic ${k}`} cursor="pointer" onPress={set} onDrag={set}>
        {({ w, h }) => {
          const c = w / 2, y = 14 + (1 - (value + 100) / 200) * (h - 28)
          return (
            <>
              <Path d={[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `M${c - (i % 4 ? 9 : 13)} ${14 + i * (h - 28) / 8}H${c + (i % 4 ? 9 : 13)}`).join('')} stroke="line" strokeW={1} />
              <Rect x={c - 2.5} y={8} w={5} h={h - 16} r={2} fill="#22231f" />
              <Rect x={c - 13} y={y - 9} w={26} h={20} r={2} fill="#00000040" /><Rect x={c - 13} y={y - 10} w={26} h={19} r={2} fill="#35362f" />
              <Rect x={c - 13} y={y - 1.5} w={26} h={2.5} fill={value ? 'accent' : '#e8e6da'} />
            </>
          )
        }}
      </Draw>
      <Text weight={600}>{k}</Text>
    </Col>
  )
}

const Read = ({ name, children }) => <Col grow gap={0} pad={[12, 6]} bg="#16211a" radius={3}><Text size="xs" color="#86a693" upper track={1}>{name}</Text><Text size={28} font="terminal" color="#8dffbf" leading={1} lines={1}>{children}</Text></Col>

export default function HarmonicScope() {
  const tones = useRecords('./tones')
  const [parts, setParts] = useSaved('parts', SHAPES.Square)
  const [cycles, setCycles] = useSaved('cycles', 2)
  const [run, setRun] = useState(false)
  const [shift, setShift] = useState(0)
  const [name, setName] = useState('')
  useInterval(() => setShift(s => (s + 0.008) % 1), run ? 40 : null)
  const n = screen.narrow, power = parts.reduce((s, p) => s + p * p / 2e4, 0), first = parts[0] * parts[0] / 2e4
  const wave = Array.from({ length: 180 }, (_, i) => parts.reduce((s, p, k) => s + p / 100 * Math.sin((k + 1) * i * Math.PI / 90), 0))
  const keep = () => { if (name.trim()) tones.add({ name: name.trim(), parts }); setName('') }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [36, 28]} gap={n ? 16 : 20}>
      <Row w="fill" gap={n ? 16 : 24} align="start" wrap={n}>
        <Col grow minW={n ? 340 : 0} gap={12}>
          <Screen parts={parts} cycles={cycles} shift={shift} high={n ? 220 : 340} />
          <Row w="fill" gap={6}>
            <Read name="Peak">{Math.max(...wave.map(Math.abs)).toFixed(3)}</Read><Read name="RMS">{Math.sqrt(power).toFixed(3)}</Read>
            <Read name="Distortion">{first ? `${(Math.sqrt((power - first) / first) * 100).toFixed(1)}%` : 'none'}</Read>
          </Row>
        </Col>
        <Col w={n ? '100%' : 270} gap={14}>
          <Col w="fill" gap={6}>
            <Text upper track={1.5} size="sm" weight={600}>Shape</Text>
            <Grid cols={n ? 3 : 2} gap={6}>{Object.entries(SHAPES).map(([k, v]) => <Button key={k} wide kind={near(parts, v) ? 'primary' : 'plain'} onPress={() => setParts(v)}>{k}</Button>)}</Grid>
          </Col>
          <Row w="fill" gap={10}><Text grow upper track={1.5} size="sm" weight={600}>Cycles shown</Text><Stepper value={cycles} min={1} max={6} onChange={setCycles} /></Row>
          <Row w="fill" gap={10}><Text grow upper track={1.5} size="sm" weight={600}>Run</Text><Switch label="Run" checked={run} onChange={setRun} /></Row>
          <Col w="fill" gap={0}>
            <Text upper track={1.5} size="sm" weight={600}>Kept tones</Text>
            {tones.map(t => <Row key={t.id} w="fill" minH={36} gap={8} border="line" borders="b" onPress={() => setParts(t.parts)}><Text grow lines={1}>{t.name}</Text><Icon name="trash" size={15} color="muted" label="Remove" onPress={() => tones.remove(t.id)} /></Row>)}
            <Space h={8} />
            <Input placeholder="Name this one" value={name} onChange={setName} onEnter={keep} end={<Icon name="plus" size={16} label="Keep" onPress={keep} />} />
          </Col>
        </Col>
      </Row>
      <Col w="fill" gap={8} pad={n ? 10 : [22, 16]} bg="surface" border="line" radius="card">
        <Row w="fill"><Text grow upper track={1.5} size="sm" weight={600}>Harmonics</Text><Text size="sm" color="muted">Middle is off, below turns it over</Text></Row>
        <Grid cols={10} gap={n ? 2 : 14}>{parts.map((p, i) => <Fader key={i} k={i + 1} value={p} high={n ? 180 : 190} onChange={v => setParts(parts.map((q, j) => j === i ? v : q))} />)}</Grid>
      </Col>
    </Col>
  )
}
