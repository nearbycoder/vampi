export const page = { title: 'Braille', icon: 'grid', about: 'Six dots that hold the alphabet', style: {
  dark: false, colors: { bg: '#efefec', surface: '#f8f8f6', raised: '#e4e4e0', line: '#d2d2cd',
  text: '#2a2a2c', muted: '#74747a', accent: '#2a2a2c', onAccent: '#f8f8f6', good: '#2f7a55' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 999, card: 24 }, sizes: { md: 16 } } }

// A letter from a to j straight after a number takes the letter sign, dots 56.
// Dots are numbered 1 2 3 down the left and 4 5 6 down the right. K to T add dot 3; U, V, X, Y and Z add 3 and 6.
const TEN = { a: '1', b: '12', c: '14', d: '145',
  e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245' }
const LET = { ...TEN };
'klmnopqrst'.split('').forEach((c, i) => { LET[c] = [...TEN['abcdefghij'[i]], '3'].sort().join('') });
'uvxyz'.split('').forEach((c, i) => { LET[c] = [...TEN['abcde'[i]], '3', '6'].sort().join('') }); LET.w = '2456'
const BACK = Object.fromEntries(Object.entries(LET).map(([c, d]) => [d, c]))
const cellsOf = text => { const out = []; let num = false; for (const c of text.toLowerCase()) { if (/\d/.test(c)) { if (!num) out.push(['3456', '#']); num = true; out.push([TEN['jabcdefghi'[Number(c)]], c]) } else { if (num && TEN[c]) out.push(['56', '_']); num = false; if (c === ' ') out.push(['', ' ']); else if (LET[c]) out.push([LET[c], c]) } } return out }
const POS = { 1: [0, 0], 2: [0, 1], 3: [0, 2], 4: [1, 0], 5: [1, 1], 6: [1, 2] }

// A dot is pushed up from behind the paper: light above it, shade below.
const Dot = ({ x, y, r, on }) => on ? <><Circle cx={x + r * 0.16} cy={y + r * 0.26} r={r * 1.06} fill="#b9b9b2" />
  <Circle cx={x - r * 0.1} cy={y - r * 0.12} r={r} fill="#ffffff" />
  <Circle cx={x} cy={y} r={r * 0.94} fill={{ from: '#fdfdfb', to: '#dcdcd6', angle: 145 }} /></> : <Circle cx={x} cy={y} r={r * 0.2} fill="#cfcfc9" />
const Cell = ({ dots, w }) => <Draw w={w} h={w * 1.5} view={[40, 60]} label={`Dots ${dots || 'none'}`}>{[1, 2, 3, 4, 5, 6].map(d => <Dot key={d} x={11 + POS[d][0] * 18} y={12 + POS[d][1] * 18} r={6} on={dots.includes(String(d))} />)}</Draw>

export default function Braille() {
  const [text, setText] = useSaved('text', 'Room 204')
  const [dots, setDots] = useState('125')
  const [goal, setGoal] = useState(null)
  const [known, setKnown] = useSaved('known', { a: 2, b: 1, e: 1 })
  const made = BACK[dots], ok = goal && made === goal,
    cells = cellsOf(text), size = screen.narrow ? 170 : 300
  const flip = d => setDots(dots.includes(d) ? dots.replace(d, '') : [...dots, d].sort().join(''))
  const ask = () => { if (ok) setKnown({ ...known, [goal]: (known[goal] ?? 0) + 1 }); const l = Object.keys(LET).filter(c => c !== goal), low = Math.min(...l.map(c => known[c] ?? 0)), m = l.filter(c => (known[c] ?? 0) === low); setGoal(m[Math.floor(Math.random() * m.length)]); setDots('') }
  for (const d of '123456') useKey(d, () => flip(d))
  const Box = screen.narrow ? Col : Row, bw = screen.narrow ? 34 : 50
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={26} pad={screen.narrow ? [16, 20] : [56, 36]}>
      <Col w="fill" gap={14} pad={screen.narrow ? 16 : [30, 24]} bg="surface" radius={20} shadow={{ y: 8, blur: 26, color: '#2a2a2c1f' }}>
        <Row w="fill" gap={0} wrap minH={bw * 1.5 + 26}>
          {cells.map(([d, c], i) => <Col key={i} w={bw} align="center" gap={2}><Cell dots={d} w={bw} />
            <Text size={13} color="muted">{c === '#' ? '123' : c === '_' ? 'abc' : c}</Text></Col>)}
          {!cells.length && <Text color="muted">Nothing to emboss yet</Text>}
        </Row>
        <Entry w="fill" value={text} onChange={t => setText(t.slice(0, 34))} size={screen.narrow ? 18 : 22} weight={500} placeholder="Write a name, a door sign, a label" label="Text to write in braille" />
      </Col>
      <Box w="fill" align="center" justify="center" gap={screen.narrow ? 16 : 70}>
        <Draw w={size} h={size * 1.36} view={[40, 54.4]} label="Tap the dots" cursor="pointer" onPress={e => flip(String((e.x > e.w / 2 ? 4 : 1) + Math.min(2, Math.floor(e.y / e.h * 3))))}>
          <Rect x={0.4} y={0.4} w={39.2} h={53.6} r={5} fill="#f8f8f6" stroke={ok ? '#2f7a55' : '#e0e0db'} strokeW={0.6} />
          {[1, 2, 3, 4, 5, 6].map(d => { const x = 12 + POS[d][0] * 16, y = 11 + POS[d][1] * 16; return <Fragment key={d}><Dot x={x} y={y} r={5.4} on={dots.includes(String(d))} />
            <Label x={x + (d < 4 ? -8.6 : 8.6)} y={y} anchor="center" base="middle" size={2.4} color="#74747a">{d}</Label></Fragment> })}
        </Draw>
        <Col w={screen.narrow ? screen.width - 32 : 420} gap={screen.narrow ? 12 : 18}>
          <Text size={screen.narrow ? 28 : 46} weight={600} leading={1.1}>{goal ? ok ? `That is ${goal.toUpperCase()}` : `Raise the dots for ${goal.toUpperCase()}` : made ? `This is ${made.toUpperCase()}` : dots ? 'Not a letter' : 'An empty cell'}</Text>
          <Text color="muted">{goal && !ok ? `The first ten letters use only the top four dots.${made ? ` You have ${made.toUpperCase()}.` : ''}` : dots ? `Dots ${[...dots].join(', ')}` : 'Tap the dots, or press 1 to 6'}</Text>
          <Row gap={8} wrap><Button kind="primary" onPress={ask}>{goal ? ok ? 'Next letter' : 'Another letter' : 'Test me'}</Button>{goal && !ok && <Button onPress={() => setDots(LET[goal])}>Show me</Button>}{goal && <Button kind="quiet" onPress={() => setGoal(null)}>Stop</Button>}</Row>
        </Col>
      </Box>
      <Grid cols={screen.narrow ? 9 : 26} gap={screen.narrow ? 4 : 2} w="fill">
        {Object.keys(LET).sort().map(c => <Col key={c} w="fill" align="center" gap={0} pad={[0, 6]} radius={10} bg={!goal && made === c ? 'raised' : undefined} onPress={() => { setGoal(null); setDots(LET[c]) }} label={`Letter ${c}`}><Cell dots={goal ? '' : LET[c]} w={screen.narrow ? 26 : 30} />
          <Text size={13} weight={(known[c] ?? 0) > 1 ? 700 : 400} color={known[c] ? 'text' : 'muted'}>{c}</Text></Col>)}
      </Grid>
    </Col>
  )
}
