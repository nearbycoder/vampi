export const page = { title: 'Chord shapes', icon: 'music', about: 'Press a shape on the neck and read its name', style: {
  dark: false, colors: { bg: '#e8e3d9', surface: '#f3efe6', raised: '#dcd5c7', line: '#c4bba9', text: '#1b1714', muted: '#6c6155', accent: '#a5281b', onAccent: '#fff6ec' },
  fonts: { body: 'grotesk', title: 'didone' }, radius: { control: 3, card: 3 } } }
export const samples = { './shapes': [
  { frets: [null, 3, 2, 0, 1, 0] }, { frets: [null, 0, 2, 0, 1, 0] }, { frets: [3, 2, 0, 0, 3, 3] }, { frets: [null, null, 0, 2, 3, 1] },
  { frets: [null, 5, 7, 5, 7, 5] }, { frets: [0, 7, 6, 7, 8, null] }, { frets: [1, 3, 3, 2, 1, 1] }, { frets: [null, 3, 2, 4, 3, null] } ] }
const OPEN = [40, 45, 50, 55, 59, 64], N = 12, NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
const KINDS = [['', 'major', '0 4 7'], ['m', 'minor', '0 3 7'], ['7', 'dominant seventh', '0 4 7 10'], ['maj7', 'major seventh', '0 4 7 11'], ['m7', 'minor seventh', '0 3 7 10'],
  ['sus4', 'suspended fourth', '0 5 7'], ['sus2', 'suspended second', '0 2 7'], ['6', 'major sixth', '0 4 7 9'], ['m6', 'minor sixth', '0 3 7 9'], ['dim', 'diminished', '0 3 6'],
  ['dim7', 'diminished seventh', '0 3 6 9'], ['m7b5', 'half diminished', '0 3 6 10'], ['aug', 'augmented', '0 4 8'], ['add9', 'major with a ninth', '0 2 4 7'], ['9', 'ninth', '0 2 4 7 10'],
  ['maj9', 'major ninth', '0 2 4 7 11'], ['m9', 'minor ninth', '0 2 3 7 10'], ['7sus4', 'seventh, suspended', '0 5 7 10'], ['7#9', 'seventh, sharp ninth', '0 3 4 7 10'], ['5', 'power chord', '0 7']]
const heard = frets => frets.map((f, i) => f === null ? null : OPEN[i] + f).filter(x => x !== null)
const nameOf = frets => {
  const tones = heard(frets).map(x => x % 12), bass = tones[0], set = [...new Set(tones)]
  if (!set.length) return { name: '–', kind: 'All strings are muted' }
  if (set.length === 1) return { name: NOTES[bass], kind: 'One note' }
  for (const whole of [true, false]) for (const root of set) {
    const has = set.map(t => (t - root + 12) % 12), hit = KINDS.find(([, , need]) => {
      const n = need.split(' ').map(Number), m = whole ? n : n.filter(x => x !== 7)
      return m.length === has.length && m.every(x => has.includes(x)) && (whole || n.length > 3)
    })
    if (hit) return { name: NOTES[root] + hit[0] + (root === bass ? '' : '/' + NOTES[bass]), kind: `${NOTES[root]} ${hit[1]}${whole ? '' : ', no fifth'}${root === bass ? '' : `, ${NOTES[bass]} in the bass`}` }
  }
  return { name: set.map(t => NOTES[t]).join(' '), kind: 'No common name for these notes' }
}

function Neck({ frets, onFret }) {
  const up = screen.narrow, nut = 46, at = (n, long) => nut + (1 - 2 ** (-n / 12)) / (1 - 2 ** (-N / 12)) * (long - nut - 6)
  const press = e => {
    const a = (up ? e.y : e.x), c = up ? e.x / e.w : 1 - e.y / e.h, long = up ? e.h : e.w, i = Math.max(0, Math.min(5, Math.floor(c * 6)))
    let f = 0; while (f < N && at(f, long) < a) f++
    onFret(i, f)
  }
  return (
    <Draw w="fill" h={up ? 560 : 330} onPress={press} cursor="pointer" label="Fretboard">
      {({ w, h }) => {
        const long = up ? h : w, wide = up ? w : h, P = (a, i) => { const c = (i + 0.5) / 6 * wide; return up ? [c, a] : [a, wide - c] }
        const box = (a, b, fill, k) => up ? <Rect key={k} x={0} y={a} w={wide} h={b} fill={fill} /> : <Rect key={k} x={a} y={0} w={b} h={wide} fill={fill} />
        return (
          <>
            {box(nut, long - nut, { from: '#3a2720', to: '#2a1a15', angle: up ? 90 : 180 })}
            {[3, 5, 7, 9].map(n => { const a = (at(n, long) + at(n - 1, long)) / 2; return <Circle key={n} cx={up ? wide / 2 : a} cy={up ? a : wide / 2} r={8} fill="#d9d0bd" opacity={0.55} /> })}
            {[2, 4].map(k => { const a = (at(12, long) + at(11, long)) / 2, c = wide * k / 6; return <Circle key={k} cx={up ? c : a} cy={up ? a : c} r={7} fill="#d9d0bd" opacity={0.55} /> })}
            {Array.from({ length: N + 1 }, (_, n) => box(at(n, long) - (n ? 1 : 4), n ? 2.5 : 7, n ? '#b9b2a4' : '#efe7d6', 'f' + n))}
            {OPEN.map((_, i) => { const [x1, y1] = P(nut - 4, i), [x2, y2] = P(long, i); return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i < 3 ? '#c9a873' : '#e4e0d6'} strokeW={3.6 - i * 0.45} cap="butt" opacity={frets[i] === null ? 0.35 : 1} /> })}
            {frets.map((f, i) => {
              const [x, y] = P(f ? (at(f, long) + at(f - 1, long)) / 2 : 20, i)
              if (f === null) return <Path key={i} d={`M${x - 6} ${y - 6}l12 12m0 -12l-12 12`} stroke="muted" strokeW={2.2} />
              return <Fragment key={i}><Circle cx={x} cy={y} r={f ? 16 : 14} fill={f ? 'accent' : undefined} stroke={f ? '#fff6ec' : 'text'} strokeW={2} /><Label x={x} y={y} anchor="center" base="middle" size={13} weight={600} color={f ? 'onAccent' : 'text'}>{NOTES[(OPEN[i] + f) % 12]}</Label></Fragment>
            })}
          </>
        )
      }}
    </Draw>
  )
}
function Shape({ frets, on, onPress, onRemove }) {
  const low = Math.min(...frets.filter(f => f), 12), from = Math.max(...frets.map(f => f ?? 0)) > 4 ? low : 1
  return (
    <Col w="fill" gap={8} pad={[0, 12]} align="center" border={on ? 'accent' : 'line'} borders="t" borderW={on ? 3 : 1} onPress={onPress} label={nameOf(frets).name}>
      <Text font="title" size="xl" lines={1}>{nameOf(frets).name}</Text>
      <Draw w={78} h={84}>
        {[0, 1, 2, 3, 4].map(n => <Line key={n} x1={14} x2={69} y1={12 + n * 16} y2={12 + n * 16} stroke="text" strokeW={n || from > 1 ? 1 : 4} cap="butt" />)}
        {frets.map((f, i) => <Line key={i} x1={14 + i * 11} x2={14 + i * 11} y1={12} y2={76} stroke="text" strokeW={1} />)}
        {frets.map((f, i) => f ? <Circle key={'d' + i} cx={14 + i * 11} cy={20 + (f - from) * 16} r={4.8} fill="text" /> : f === 0 ? <Circle key={'d' + i} cx={14 + i * 11} cy={5} r={3} stroke="text" strokeW={1.2} /> : <Path key={'d' + i} d={`M${11 + i * 11} 2l6 6m0 -6l-6 6`} stroke="muted" strokeW={1.2} />)}
        {from > 1 && <Label x={7} y={24} size={11} anchor="center" color="muted">{from}</Label>}
      </Draw>
      {on && <Icon name="trash" size={16} color="muted" label="Remove this shape" onPress={onRemove} />}
    </Col>
  )
}
export default function ChordShapes() {
  const shapes = useRecords('./shapes')
  const [frets, setFrets] = useSaved('hand', [null, 3, 2, 0, 0, 0])
  const { name, kind } = nameOf(frets), here = shapes.find(s => s.frets.join() === frets.join()), n = screen.narrow
  const put = (i, f) => setFrets(frets.map((x, j) => j !== i ? x : f === 0 ? (x === 0 ? null : 0) : x === f ? 0 : f))
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 20] : [56, 40]} gap={n ? 18 : 30}>
      <Row w="fill" align="end" gap={16} wrap={n}>
        <Col grow gap={2} minW={220}>
          <Text font="title" size={n ? 60 : name.length > 9 ? 72 : 112} leading={1}>{name}</Text>
          <Text color="muted" size="lg">{kind}</Text>
        </Col>
        <Row gap={8}>
          <Button icon="undo" onPress={() => setFrets([0, 0, 0, 0, 0, 0])}>Open strings</Button>
          <Button kind="primary" icon={here ? 'check' : 'plus'} off={!!here} onPress={() => shapes.add({ frets })}>{here ? 'Kept' : 'Keep shape'}</Button>
        </Row>
      </Row>
      <Neck frets={frets} onFret={put} />
      {shapes.length ? <Grid cols={n ? 3 : 8} gap={n ? 14 : 18}>{shapes.length > 120 && <Text color="muted">The first 120 of {shapes.length}</Text>}{shapes.slice(0, 120).map(s => <Shape key={s.id} frets={s.frets} on={s.id === here?.id} onPress={() => setFrets(s.frets)} onRemove={() => shapes.remove(s.id)} />)}</Grid>
        : <Text color="muted">No shapes kept yet. Press one on the neck and keep it.</Text>}
    </Col>
  )
}
