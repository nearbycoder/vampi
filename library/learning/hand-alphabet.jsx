export const page = { title: 'Hand alphabet', icon: 'user', about: 'Read words from the fingers, in American Sign Language', style: {
  dark: false, colors: { bg: '#e9573f', surface: '#f4705a', raised: '#d5452f', line: '#b93824', text: '#2a0d08', muted: '#5c1c10', accent: '#2a0d08', onAccent: '#ffe9dd' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 999, card: 20 } } }

// A right hand with the palm to you: the thumb is on the right. Fingers run from index to little finger.
// 1 is up, 0 is folded; `lean` spreads or crosses them; `thumb` is the way of the thumb from its root.
const T = { side: [[70, 84], [77, 68], [76, 50]], across: [[70, 84], [64, 72], [42, 69]], out: [[70, 84], [84, 78], [98, 74]], low: [[70, 84], [62, 79], [36, 78]], ring: [[69, 86], [88, 74], [85, 53]], mid: [[70, 84], [72, 68], [58, 55]] }
const HAND = {
  A: { up: [0, 0, 0, 0], thumb: T.side, say: 'A fist, thumb up along the side' },
  B: { up: [1, 1, 1, 1], thumb: T.low, say: 'Four fingers up and together, thumb across the palm' },
  D: { up: [1, 0, 0, 0], thumb: T.mid, say: 'Index up, the others meet the thumb' },
  E: { up: [0, 0, 0, 0], short: true, thumb: T.low, say: 'Fingertips bent down onto the thumb' },
  F: { up: [0, 1, 1, 1], lean: [0, 6, -2, -12], thumb: T.ring, ring: true, say: 'Index and thumb make a ring, three fingers up' },
  I: { up: [0, 0, 0, 1], thumb: T.across, say: 'Only the little finger up' },
  L: { up: [1, 0, 0, 0], thumb: T.out, say: 'Index up, thumb straight out' },
  R: { up: [1, 1, 0, 0], lean: [-13, 11, 0, 0], thumb: T.across, say: 'Index and middle finger crossed' },
  S: { up: [0, 0, 0, 0], thumb: T.across, say: 'A fist, thumb across the front' },
  U: { up: [1, 1, 0, 0], thumb: T.across, say: 'Two fingers up, held together' },
  V: { up: [1, 1, 0, 0], lean: [13, -9, 0, 0], thumb: T.across, say: 'Two fingers up, spread' },
  W: { up: [1, 1, 1, 0], lean: [13, 0, -13, 0], thumb: T.low, say: 'Three fingers up, spread' },
  Y: { up: [0, 0, 0, 1], lean: [0, 0, 0, -16], thumb: T.out, say: 'Thumb and little finger out' },
}
const WORDS = ['RIVER', 'BLUE', 'SILVER', 'FRIDAY', 'WAVE', 'BIRD', 'VALLEY', 'LADY', 'FIRE', 'SUBWAY', 'WIDE', 'READY', 'YELLOW'].filter(w => [...w].every(c => HAND[c]))
const X = [62, 51, 40, 30], LONG = [40, 45, 41, 31], SKIN = '#ffe3d3', INK = '#2a0d08'

function Hand({ of, size }) {
  const h = HAND[of], limb = (pts, w, k) => <Fragment key={k}><Poly points={pts} stroke={INK} strokeW={w + 3.2} /><Poly points={pts} stroke={SKIN} strokeW={w} /></Fragment>
  const up = i => { const a = (h.lean?.[i] ?? 0) * Math.PI / 180, l = LONG[i]; return limb([[X[i], 60], [X[i] + Math.sin(a) * l, 54 - Math.cos(a) * l]], 8.4, 'u' + i) }
  const order = of === 'R' ? [0, 1, 2, 3] : [3, 2, 1, 0]
  return (
    <Draw w={size} h={size * 1.12} view={[108, 121]} label={`Hand sign for ${of}`}>
      <Path d="M32 118L33 98Q24 88 25 62Q26 54 34 54L62 54Q70 54 71 64L72 84Q70 94 64 100L64 118" fill={SKIN} stroke={INK} strokeW={1.7} />
      {order.map(i => h.up[i] ? up(i) : null)}
      {[3, 2, 1, 0].map(i => h.up[i] ? null : h.ring && i === 0 ? limb([[62, 60], [71, 38], [84, 50]], 8, 'r') : limb([[X[i], 57], [X[i], h.short ? 66 : 71]], 8.4, 'f' + i))}
      {h.up.map((on, i) => !on && !(h.ring && i === 0) && <Line key={'n' + i} x1={X[i] - 2.4} x2={X[i] + 2.4} y1={h.short ? 67.5 : 60} y2={h.short ? 67.5 : 60} stroke={INK} strokeW={0.8} />)}
      {limb(h.thumb, 9, 't')}
    </Draw>
  )
}

export default function HandAlphabet() {
  const [at, setAt] = useSaved('letter', 'F')
  const [mode, setMode] = useState('learn')
  const [n, setN] = useSaved('word', 0)
  const [i, setI] = useState(-1)
  const [text, setText] = useState('')
  const [fast, setFast] = useSaved('pace', 900)
  const [read, setRead] = useSaved('read', 0)
  const word = WORDS[n % WORDS.length], playing = i >= 0 && i < word.length, ok = text.trim().toUpperCase() === word
  useInterval(() => setI(i + 1), mode === 'read' && playing ? fast : null)
  const next = () => { if (ok) setRead(read + 1); setN(n + 1); setText(''); setI(0) }
  const size = screen.narrow ? 270 : 470, Box = screen.narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={20} pad={screen.narrow ? [16, 20] : [56, 34]}>
      <Row w="fill" gap={12}><Text grow weight={600}>Thirteen letters that read well from the front</Text><Choice value={mode} options={[{ value: 'learn', label: 'Learn' }, { value: 'read', label: 'Read words' }]} onChange={m => { setMode(m); setI(m === 'read' ? 0 : -1); setText('') }} /></Row>
      <Box w="fill" justify="center" align="center" gap={screen.narrow ? 12 : 90}>
        {mode === 'learn' || playing ? <Hand of={mode === 'learn' ? at : word[i]} size={size} /> : <Col w={size} h={size * 1.12} align="center" justify="center"><Button size="lg" icon="repeat" onPress={() => setI(0)}>Show it again</Button></Col>}
        {mode === 'learn' ? <Col w={screen.narrow ? screen.width - 32 : 380} gap={8}>
          <Text size={screen.narrow ? 100 : 260} weight={700} leading={0.85} track={-6}>{at}</Text>
          <Text size={screen.narrow ? 'lg' : 24} weight={500} leading={1.3}>{HAND[at].say}</Text>
        </Col> : <Col w={screen.narrow ? screen.width - 32 : 380} gap={18}>
          <Text size={screen.narrow ? 30 : 48} weight={700} leading={1.05}>{ok ? `Yes, ${word.toLowerCase()}` : `Which word has these ${word.length} letters?`}</Text>
          <Row gap={6}>{[...word].map((_, k) => <Col key={k} w={k === i ? 30 : 14} h={14} radius={7} bg={k === i ? 'text' : 'line'} motion="spring" />)}</Row>
          <Entry w="fill" h={64} pad={[22, 0]} radius={32} bg="#ffe3d3" size={26} weight={600} value={text} onChange={setText} onEnter={() => ok && next()} placeholder="type it" label="The word" />
          <Row gap={10} wrap><Button kind="primary" onPress={next}>{ok ? 'Next word' : 'Skip it'}</Button><Choice value={fast} options={[{ value: 1400, label: 'Slow' }, { value: 900, label: 'Steady' }, { value: 500, label: 'Fast' }]} onChange={setFast} /></Row>
          <Text color="muted">{read} words read so far</Text>
        </Col>}
      </Box>
      <Row w="fill" gap={screen.narrow ? 6 : 8} wrap={screen.narrow} justify="center">
        {Object.keys(HAND).map(k => <Col key={k} w={screen.narrow ? 44 : 72} align="center" gap={2} pad={[0, 6]} radius={12} bg={mode === 'learn' && k === at ? 'raised' : undefined} onPress={() => { setMode('learn'); setAt(k) }} label={`Letter ${k}`}><Hand of={k} size={screen.narrow ? 36 : 52} /><Text size="sm" weight={700}>{k}</Text></Col>)}
      </Row>
    </Col>
  )
}
