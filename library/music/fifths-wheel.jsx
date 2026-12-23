export const page = { title: 'Fifths wheel', icon: 'target', about: 'Turn the circle, build a progression, move it to any key', style: {
  dark: false, colors: { bg: '#f1e8d3', surface: '#f8f2e3', raised: '#e4d8bd', line: '#1d2b3a', text: '#15202c', muted: '#5e6467', accent: '#e4501f', onAccent: '#fff5e6', good: '#1f6f8b' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 0, card: 0 } } }
export const samples = { './turns': [{ name: 'Turnaround', steps: [0, 5, 1, 4] }, { name: 'Ballad', steps: [0, 5, 3, 4] }, { name: 'Two five one', steps: [1, 4, 0] }] }
const MAJOR = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'], MINOR = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm']
const SIGN = [0, 1, 2, 3, 4, 5, 6, -5, -4, -3, -2, -1], ROMAN = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'], AT = [[0, 0], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, 1], [2, 2]]
const SHARP = 'M10 -5V-19L5 -18V-28L10 -29V-49H13V-30L20 -31V-51H23V-32L28 -33V-23L23 -22V-8L28 -9V1L23 3V21H20V3L13 5V25H10V6L5 7V-3ZM20 -7V-21L13 -20V-5Z'
const FLAT = 'M5 -62H8V-22Q12 -26 16 -26Q20 -26 22 -24Q25 -22 25 -18Q25 -15 23 -12Q21 -9 18 -6L11 -1Q9 1 8 3Q6 4 5 6ZM8 -1Q11 -4 12 -6Q14 -9 15 -10Q16 -12 17 -14Q18 -16 18 -17Q18 -20 16 -21Q15 -22 13 -22Q12 -22 10 -21Q9 -20 8 -18Z'
const place = (d, x, y, s) => d.replace(/([MLQVHZ])([^MLQVHZ]*)/g, (_, c, r) => c + (r.match(/-?\d+/g) ?? []).map((v, i) => (c === 'V' || (c !== 'H' && i % 2) ? y + v * s : x + v * s).toFixed(1)).join(' '))
// The three keys at the foot of the circle want other names than the wheel shows.
const OTHER = { 5: { Bbm: 'A#m' }, 6: { Db: 'C#', Bbm: 'A#m', Fm: 'E#m' }, 7: { 'F#': 'Gb', 'D#m': 'Ebm' } }
const chordAt = (key, i) => { const own = x => OTHER[key]?.[x] ?? x; const [turn, ring] = AT[i]; return ring === 2 ? own(MINOR[(key + 2) % 12]).replace('m', '') + '°' : own((ring ? MINOR : MAJOR)[(key + turn + 12) % 12]) }
const wedge = (c, r1, r2, a, b) => { const p = (r, d) => `${(c + r * Math.sin(d)).toFixed(1)} ${(c - r * Math.cos(d)).toFixed(1)}`, mid = (a + b) / 2, k = 1 / Math.cos((b - a) / 2)
  return `M${p(r1, a)}L${p(r2, a)}Q${p(r2 * k, mid)} ${p(r2, b)}L${p(r1, b)}Q${p(r1 * k, mid)} ${p(r1, a)}Z` }

function Wheel({ keyAt, onKey, size }) {
  const c = size / 2, R = [c - 4, c * 0.68, c * 0.4], step = Math.PI / 6
  const pick = e => { const x = e.x - e.w / 2, y = e.y - e.h / 2; if (Math.hypot(x, y) > c * 0.3) onKey((Math.round(Math.atan2(x, -y) / step) + 12) % 12) }
  return (
    <Draw w={size} h={size} onPress={pick} onDrag={pick} cursor="pointer" label="Circle of fifths">
      {MAJOR.map((name, i) => {
        const near = [0, 1, 11].includes((i - keyAt + 12) % 12), on = i === keyAt, a = i * step
        const say = (t, r, s, color) => <Label x={c + r * Math.sin(a)} y={c - r * Math.cos(a)} anchor="center" base="middle" size={s} font="title" color={color}>{t}</Label>
        return (
          <Fragment key={name}>
            <Path d={wedge(c, R[1], R[0], a - step / 2, a + step / 2)} fill={on ? 'accent' : near ? 'good' : i % 2 ? '#e4d8bd' : '#ecdfc4'} stroke="bg" strokeW={4} />
            <Path d={wedge(c, R[2], R[1], a - step / 2, a + step / 2)} fill={near ? on ? '#15202c' : '#2b4155' : i % 2 ? '#d9cba9' : '#e0d3b5'} stroke="bg" strokeW={4} />
            {say(name, c * 0.835, size * 0.052, near ? '#fff5e6' : 'text')}{say(MINOR[i], c * 0.54, size * 0.031, near ? '#fff5e6' : 'text')}
          </Fragment>
        )
      })}
      <Label x={c} y={c - 4} anchor="center" size={size * 0.12} font="title">{MAJOR[keyAt]}</Label>
      <Label x={c} y={c + 24} anchor="center" size={13} color="muted">{SIGN[keyAt] === 0 ? 'no sharps or flats' : `${Math.abs(SIGN[keyAt])} ${SIGN[keyAt] > 0 ? 'sharp' : 'flat'}${Math.abs(SIGN[keyAt]) > 1 ? 's' : ''}`}</Label>
    </Draw>
  )
}
function Signature({ n }) { // The lines a sharp or flat stands on, counted in half spaces from the top line
  const at = n > 0 ? [0, 3, -1, 2, 5, 1] : [4, 1, 5, 2, 6, 3]
  return (
    <Draw w="fill" h={92} label="Key signature">
      {({ w }) => <>{[0, 1, 2, 3, 4].map(i => <Line key={i} x1={0} x2={w} y1={22 + i * 12} y2={22 + i * 12} stroke="text" strokeW={1.2} />)}
        {at.slice(0, Math.abs(n)).map((p, i) => <Path key={i} d={place(n > 0 ? SHARP : FLAT, 10 + i * 19, 22 + p * 6 + (n > 0 ? 7 : 7.5), 0.52)} fill="text" strokeW={0} />)}
        <Rect x={w - 6} y={22} w={6} h={48} fill="text" /><Line x1={w - 11} x2={w - 11} y1={22} y2={70} stroke="text" strokeW={1.5} /></>}
    </Draw>
  )
}
export default function FifthsWheel() {
  const turns = useRecords('./turns'), n = screen.narrow
  const [keyAt, setKey] = useSaved('key', 3)
  const [open, setOpen] = useSaved('turn', 's1')
  const turn = turns.get(open) ?? turns[0]
  useKey('right', () => setKey((keyAt + 1) % 12)); useKey('left', () => setKey((keyAt + 11) % 12))
  const Box = n ? Col : Row
  return (
    <Box w="fill" minH={screen.height} gap={0} align="stretch">
      <Col w={n ? 'fill' : 600} align="center" justify="center" pad={n ? [15, 20] : 0}><Wheel keyAt={keyAt} onKey={setKey} size={n ? 360 : 540} /></Col>
      <Col grow={!n} gap={26} pad={n ? [12, 20, 32, 20] : [24, 48, 56, 48]} justify="center">
        <Signature n={SIGN[keyAt]} />
        <Col w="fill" gap={8}>
          <Text weight={600}>Chords in {MAJOR[keyAt]} major</Text>
          <Row w="fill" gap={3}>
            {ROMAN.map((r, i) => <Col key={r} grow gap={4} pad={[0, 12]} align="center" bg={[0, 3, 4].includes(i) ? 'accent' : i === 6 ? 'raised' : 'text'} onPress={() => turn && turns.put(turn.id, { steps: [...turn.steps, i].slice(-8) })} label={`Add ${r}`}>
              <Text size={n ? 13 : 18} font="title" lines={1} color={i === 6 ? 'text' : 'onAccent'}>{chordAt(keyAt, i)}</Text><Text size="xs" color={i === 6 ? 'text' : 'onAccent'}>{r}</Text></Col>)}
          </Row>
        </Col>
        {turn ? <Col w="fill" gap={14} border="text" borders="t" borderW={3} pad={[14, 0, 0, 0]}>
          <Row w="fill" gap={6}><Input grow value={turn.name} onChange={v => turns.put(turn.id, { name: v })} label="Name of the progression" />
            <Button icon="undo" label="Take the last chord away" off={!turn.steps.length} onPress={() => turns.put(turn.id, { steps: turn.steps.slice(0, -1) })} /><Button icon="trash" label="Remove progression" onPress={() => turns.remove(turn.id)} /></Row>
          <Row w="fill" minH={64} gap={n ? 14 : 22} wrap>{turn.steps.length ? turn.steps.map((s, i) => <Text key={i} font="title" size={n ? 30 : 40} leading={1.1} color={[0, 3, 4].includes(s) ? 'accent' : 'text'}>{chordAt(keyAt, s)}</Text>) : <Text color="muted">Press chords above to add them here.</Text>}</Row>
        </Col> : <Text color="muted">No progressions yet.</Text>}
        <Row w="fill" gap={8} wrap>{turns.map(t => <Button key={t.id} size="sm" kind={t.id === turn?.id ? 'primary' : 'outline'} onPress={() => setOpen(t.id)}>{t.name || 'Untitled'}</Button>)}<Button size="sm" icon="plus" label="New progression" onPress={() => setOpen(turns.add({ name: 'New', steps: [0] }))} /></Row>
      </Col>
    </Box>
  )
}
