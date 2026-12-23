export const page = { title: 'Typing lesson', icon: 'keyboard', about: 'Ten fingers, one row at a time', style: {
  dark: false, colors: { bg: '#c9c6bb', surface: '#e6e3d8', raised: '#f3f1e8', line: '#a39f91', text: '#2b2a26', muted: '#5f5c51', accent: '#c8452b', onAccent: '#fff6ec', bad: '#b3281a', good: '#3f6b4d' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 5, card: 10 }, sizes: { md: 14 } } }

const ROWS = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./']
const SHIFT = [0, 0.28, 0.75]
// The finger that owns each column, from the left little finger to the right one.
const FINGER = [0, 1, 2, 3, 3, 4, 4, 5, 6, 7]
const NAMES = ['left little finger', 'left ring finger', 'left middle finger', 'left index finger', 'right index finger', 'right middle finger', 'right ring finger', 'right little finger']
const INK = ['#d98a7b', '#e0b25c', '#8fae7a', '#7aa3b8', '#8d8fc0', '#8fae7a', '#e0b25c', '#d98a7b']
const LESSONS = [
  { name: 'Home row', lines: ['a sad lad asks a lass', 'a glass flask falls', 'a flag had a dash'] },
  { name: 'Index fingers', lines: ['burn my fuzzy green rug', 'the further then the truth', 'grumpy hunter by the hut'] },
  { name: 'Top row', lines: ['we were quiet together', 'write your report today', 'try to keep the pier tidy'] },
  { name: 'Bottom row', lines: ['six men can move a van', 'zinc boxes come in carbon', 'calm bronze, cool mint'] },
  { name: 'Every letter', lines: ['pack my box with five dozen liquor jugs', 'the five boxing wizards jump quickly', 'how vexingly quick daft zebras jump'] },
]
const spot = c => { for (let r = 0; r < 3; r++) { const i = ROWS[r].indexOf(c); if (i >= 0) return { r, i, f: FINGER[i] } } return null }

function Keys({ next, slip, w }) {
  const u = w / 10.95, h = u * 0.98
  return (
    <Draw w={w} h={h * 4 + 6} label="Keyboard with the next key lit">
      {ROWS.flatMap((row, r) => [...row].map((c, i) => {
        const x = (i + SHIFT[r]) * u + 2, y = r * h + 2, on = c === next, bad = c === slip, s = u - 5, d = on ? 3 : 0, ink = INK[FINGER[i]]
        return <Fragment key={c}>
          <Rect x={x} y={y + 3} w={s} h={h - 5} r={6} fill="#8d897b" />
          <Rect x={x} y={y + d} w={s} h={h - 7} r={6} fill={on ? '#c8452b' : bad ? '#f0c3b8' : '#efece1'} motion="smooth" />
          <Rect x={x + s * 0.11} y={y + d + 2} w={s * 0.78} h={h - 15} r={5} fill={on ? '#d9583d' : bad ? '#f7d8d0' : '#faf8f0'} motion="smooth" />
          <Rect x={x + s * 0.3} y={y + d + h - (h < 44 ? 15.5 : 18)} w={s * 0.4} h={h < 44 ? 2 : 3} r={1.5} fill={on ? '#fff6ec' : ink} />
          <Label x={x + s / 2} y={y + d + h * (h < 44 ? 0.29 : 0.36)} anchor="center" base="middle" size={Math.max(12, u * 0.27)} weight={600} color={on ? '#fff6ec' : '#2b2a26'}>{c.toUpperCase()}</Label>
        </Fragment> }))}
      <Rect x={u * 2.6} y={h * 3 + 5} w={u * 5.4} h={h - 7} r={6} fill="#8d897b" /><Rect x={u * 2.6} y={h * 3 + (next === ' ' ? 5 : 2)} w={u * 5.4} h={h - 8} r={6} fill={next === ' ' ? '#c8452b' : '#efece1'} motion="smooth" />
      <Label x={u * 5.3} y={h * 3.45} anchor="center" base="middle" size={12} color={next === ' ' ? '#fff6ec' : '#5f5c51'}>either thumb</Label>
    </Draw>
  )
}

export default function TypingLesson() {
  const [les, setLes] = useSaved('lesson', 0)
  const [line, setLine] = useSaved('line', 0)
  const [at, setAt] = useState(0)
  const [slip, setSlip] = useState(null)
  const [wrong, setWrong] = useState([])
  const [t0, setT0] = useState(0)
  const [last, setLast] = useState(null)
  const [best, setBest] = useSaved('best', { 0: { wpm: 31, right: 97 }, 1: { wpm: 24, right: 93 } })
  const L = LESSONS[les], text = L.lines[line % L.lines.length], next = text[at], narrow = screen.narrow, w = Math.min(860, screen.width - 32), key = next && spot(next)
  const reset = () => { setAt(0); setWrong([]); setSlip(null) }
  const hit = c => {
    if (c !== next) { if (c !== slip) setSlip(c); if (!wrong.includes(at)) setWrong([...wrong, at]); return }
    setSlip(null)
    if (at === 0) setT0(now())
    if (at < text.length - 1) { setAt(at + 1); return }
    // A word counts as five signs, as in every typing test.
    const wpm = Math.min(250, Math.round((text.length - 1) / 5 / Math.max(0.02, (now() - t0) / 60000))), right = Math.round(100 * (1 - wrong.length / text.length)), b = best[les]
    setLast({ wpm, right }); if (right >= 90 && (!b || wpm > b.wpm)) setBest({ ...best, [les]: { wpm, right } })
    setLine((line + 1) % L.lines.length); reset()
  }
  for (const c of 'abcdefghijklmnopqrstuvwxyz,.;') useKey(c, () => hit(c))
  useKey('space', () => hit(' '))
  const size = narrow ? 24 : Math.min(38, w / text.length * 1.62)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={24} pad={narrow ? [16, 20] : [32, 34]}>
      <Row w={w} gap={narrow ? 6 : 10} wrap>
        {LESSONS.map((l, i) => <Col key={l.name} w={narrow ? (w - 6) / 2 : (w - 40) / 5} gap={3} pad={[12, 9]} radius={6} bg={i === les ? 'raised' : undefined} border={i === les ? 'text' : 'line'} onPress={() => { setLes(i); setLine(0); setLast(null); reset() }} label={l.name}>
          <Text weight={600}>{l.name}</Text><Text size={12} color="muted">{best[i] ? `${best[i].wpm} wpm, ${best[i].right}%` : 'Not yet done'}</Text></Col>)}
      </Row>
      <Col w={w} gap={16} pad={narrow ? [16, 20] : [30, 30]} radius={10} bg="#2f3a33" border="#1f2722" borderW={3}>
        <Text w="fill" size={size} leading={1.5} color="#dfe8cf">{[...text].map((c, i) => <Text key={i} color={i < at ? (wrong.includes(i) ? '#f0937e' : '#7f9480') : i === at ? '#1f2722' : '#dfe8cf'} bg={i === at ? '#dfe8cf' : undefined}>{c}</Text>)}</Text>
        <Row w="fill" justify="between" gap={12}><Text size={13} color={slip ? '#f0937e' : '#a9bba6'}>{slip ? `That was ${slip === ' ' ? 'the space bar' : slip.toUpperCase()}. ` : ''}{next === ' ' ? 'Space: either thumb' : key ? `${next.toUpperCase()}: ${NAMES[key.f]}` : ''}</Text><Text size={13} color="#a9bba6">{at}/{text.length}</Text></Row>
      </Col>
      {narrow && <Entry w="fill" h={44} pad={[12, 0]} bg="raised" border="line" radius={6} value="" placeholder="Tap here to type" label="Type the line" onChange={v => v && hit(v.at(-1).toLowerCase())} />}
      <Keys next={next} slip={slip} w={w} />
      <Row w={w} gap={12} wrap justify="between"><Text color="muted">{last ? `Last line: ${last.wpm} words a minute, ${last.right}% right` : 'Rest your index fingers on F and J and begin.'}</Text><Button size="sm" onPress={() => { setLine((line + 1) % L.lines.length); reset() }}>Another line</Button></Row>
    </Col>
  )
}
