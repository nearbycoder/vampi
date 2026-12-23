export const page = { title: 'Sixteen steps', icon: 'grid', about: 'Draw drum patterns and watch them run', style: {
  dark: true, colors: { bg: '#1d1c1a', surface: '#292724', raised: '#36332f', line: '#4a4640', text: '#efe8d8', muted: '#a89f8d', accent: '#ff5a1f', onAccent: '#1b0d05' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 20 }, radius: { control: 3, card: 6 } } }
const VOICES = ['Bass drum', 'Snare', 'Clap', 'Rim shot', 'Closed hat', 'Open hat', 'Tom', 'Cowbell'], KEYS = ['#d8321f', '#ef7f1a', '#f2c230', '#efe8d8']
export const samples = { './patterns': [
  { id: 'A', bpm: 124, rows: ['2...1...1...1...', '....2.......2...', '............1...', '..............1.', '1.1.1.1.1.1.1.1.', '..1...1...1...1.', '................', '................'] },
  { id: 'B', bpm: 96, rows: ['2..1..1...1.....', '....2..1.1..2...', '................', '......1.........', '1111111111111121', '.............1..', '..........1..1..', '................'] },
  { id: 'C', bpm: 108, rows: ['2.....1.2.......', '................', '....2.......2...', '1..1..1...1.1...', '1.1.1.1.1.1.1.1.', '................', '.........1.1....', '..1.1..1..1.1...'] },
  { id: 'D', bpm: 140, rows: ['2.........1.....', '........2.......', '........1.......', '................', '1.1.1.111.1.1111', '................', '................', '................'] } ] }
const EMPTY = VOICES.map(() => '.'.repeat(16)), next = { '.': '1', 1: '2', 2: '.' }

function Knob({ value, min, max, onChange, label }) {
  const at = (value - min) / (max - min), a = (135 + at * 270) * Math.PI / 180, from = useRef(value)
  return (
    <Row w="hug" gap={14}>
      <Draw w={72} h={72} label={label} cursor="pointer" onDrag={e => { if (e.phase === 'start') from.current = value; else onChange(Math.round(Math.max(min, Math.min(max, from.current + (e.dx - e.dy) / 2)))) }}>
        {Array.from({ length: 11 }, (_, i) => { const t = (135 + i * 27) * Math.PI / 180; return <Line key={i} x1={36 + Math.cos(t) * 31} y1={36 + Math.sin(t) * 31} x2={36 + Math.cos(t) * 35} y2={36 + Math.sin(t) * 35} stroke="muted" strokeW={1.5} /> })}
        <Circle cx={36} cy={37} r={26} fill="#0f0e0d" /><Circle cx={36} cy={36} r={22} fill={{ from: '#5a554d', to: '#2c2926', angle: 160 }} />
        <Line x1={36 + Math.cos(a) * 9} y1={36 + Math.sin(a) * 9} x2={36 + Math.cos(a) * 20} y2={36 + Math.sin(a) * 20} stroke="text" strokeW={3} />
      </Draw>
      <Col gap={0}><Text size={38} weight={600} leading={1}>{value}</Text><Text size="sm" color="muted">{label}</Text></Col>
    </Row>
  )
}
export default function SixteenSteps() {
  const patterns = useRecords('./patterns'), n = screen.narrow
  const [open, setOpen] = useSaved('open', 'A')
  const [voice, setVoice] = useState(0)
  const [on, setOn] = useState(false)
  const [step, setStep] = useState(-1)
  const [quiet, setQuiet] = useSaved('quiet', [])
  const now = patterns.get(open) ?? { id: open, bpm: 120, rows: EMPTY }, save = f => patterns.put(open, { bpm: now.bpm, rows: now.rows, ...f })
  useInterval(() => setStep(s => (s + 1) % 16), on ? 15000 / now.bpm : null)
  const run = () => { setOn(!on); setStep(on ? -1 : 0) }
  useKey('space', run)
  const press = (v, i) => save({ rows: now.rows.map((r, k) => k === v ? r.slice(0, i) + next[r[i]] + r.slice(i + 1) : r) })
  const hits = now.rows.reduce((a, r) => a + r.replaceAll('.', '').length, 0), sounding = v => step >= 0 && now.rows[v][step] !== '.' && !quiet.includes(v)
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [40, 32]} gap={n ? 18 : 22} justify={n ? 'start' : 'center'}>
      <Row w="fill" gap={n ? 16 : 32} wrap={n}>
        <Col gap={0} grow minW={150}><Text size={n ? 34 : 46} weight={600} leading={1}>Sixteen Steps</Text><Text color="muted">Pattern {open}, {hits} hits{hits ? '' : '. Press a key to begin'}</Text></Col>
        <Knob value={now.bpm} min={60} max={180} onChange={bpm => save({ bpm })} label="Tempo" />
        <Row gap={4}>
          {['A', 'B', 'C', 'D', 'E', 'F'].map(p => <Stack key={p} w={n ? 32 : 40} h={n ? 44 : 48} radius={3} bg={p === open ? 'text' : 'raised'} align="center" justify="center" onPress={() => setOpen(p)} label={`Pattern ${p}`}><Text size="lg" weight={600} color={p === open ? 'bg' : patterns.get(p) ? 'text' : 'muted'}>{p}</Text></Stack>)}
        </Row>
        <Button kind="primary" size="lg" h={48} icon={on ? 'stop' : 'play'} onPress={run}>{on ? 'Stop' : 'Run'}</Button>
      </Row>
      <Col w="fill" gap={n ? 3 : 6} pad={n ? 10 : 18} bg="surface" radius="card">
        {VOICES.map((v, k) => (
          <Row key={v} w="fill" gap={n ? 2 : 6} opacity={quiet.includes(k) ? 0.35 : 1}>
            <Row w={n ? 88 : 150} gap={8} minH={n ? 26 : 30} onPress={() => n ? setVoice(k) : setQuiet(quiet.includes(k) ? quiet.filter(q => q !== k) : [...quiet, k])} label={n ? `Edit ${v}` : `Mute ${v}`}>
              <Col w={8} h={8} radius={4} bg={sounding(k) ? 'accent' : 'line'} /><Text lines={1} size={n ? 'sm' : 'md'} weight={500} color={n && voice === k ? 'accent' : 'text'}>{v}</Text>
            </Row>
            {[...now.rows[k]].map((x, i) => { const c = KEYS[Math.floor(i / 4)]
              return <Stack key={i} grow h={n ? 16 : 46} radius={n ? 2 : 4} bg={x === '.' ? i === step ? 'line' : '#1b1a18' : c} border={i === step ? 'text' : 'line/0'} borderW={n ? 1 : 1.5} align="center" justify="center" onPress={n ? undefined : () => press(k, i)} label={n ? undefined : `${v} ${i + 1}`}>
                {!n && x === '2' && <Col w={14} h={14} radius={7} bg="#1b1a18" />}</Stack> })}
          </Row>
        ))}
        {!n && <Row w="fill" gap={6}><Text w={150} size="sm" color="muted">Press a name to mute it</Text>{Array.from({ length: 16 }, (_, i) => <Text key={i} grow align="center" size="sm" color={i === step ? 'accent' : i % 4 ? 'muted' : 'text'}>{i + 1}</Text>)}</Row>}
      </Col>
      {n && <Col w="fill" gap={10}>
        <Row w="fill"><Text grow size="lg" weight={600}>{VOICES[voice]}</Text><Switch checked={!quiet.includes(voice)} onChange={x => setQuiet(x ? quiet.filter(q => q !== voice) : [...quiet, voice])} label="Sounding" /></Row>
        <Grid cols={8} gap={5}>{[...now.rows[voice]].map((x, i) => <Col key={i} h={74} radius={4} bg={KEYS[Math.floor(i / 4)] + (x === '.' ? '/35' : '')} border={i === step ? 'text' : 'bg'} borderW={2} align="center" justify="end" pad={6} onPress={() => press(voice, i)} label={`Step ${i + 1}`}>
          {x !== '.' && <Col w={10} h={x === '2' ? 26 : 10} radius={5} bg="#1b1a18" />}<Text size="sm" weight={600} color={x === '.' ? 'text' : '#1b1a18'}>{i + 1}</Text></Col>)}</Grid>
      </Col>}
      <Row w="fill" gap={8}>
        <Text grow size="sm" color="muted">One press is a hit, two an accent, three takes it away.</Text>
        <Button size="sm" icon="copy" onPress={() => { const to = ['A', 'B', 'C', 'D', 'E', 'F'].find(p => !patterns.get(p)); if (to) { patterns.put(to, { bpm: now.bpm, rows: now.rows }); setOpen(to) } else app.notify('All six patterns are in use') }}>Copy</Button>
        <Button size="sm" icon="trash" onPress={() => patterns.remove(open)}>Clear</Button>
      </Row>
    </Col>
  )
}
