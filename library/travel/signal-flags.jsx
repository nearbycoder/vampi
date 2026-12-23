export const page = { title: 'Signal flags', icon: 'flag', about: 'Hoist a word, or learn the 26 flags', style: {
  dark: false, colors: { bg: '#cfe3ef', surface: '#ffffff', raised: '#b7d3e4', line: '#8fb4cb', text: '#0c2538', muted: '#3f6079', accent: '#c8202f', onAccent: '#ffffff', good: '#156a4c', bad: '#b21826' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { sm: 15, md: 16, lg: 18 }, radius: { control: 3, card: 3 } } }
export const samples = { './hoists': [{ word: 'WELCOME' }, { word: 'SAFE TRIP' }], './known': [{ id: 'A', n: 2 }, { id: 'O', n: 1 }] }
const R = '#d5212e', B = '#0b4ea2', Y = '#f7cf1d', W = '#ffffff', K = '#141414'
// Each flag on a 60 square: v and h are bands, then the shapes laid over them.
const q = (x, y, w, h, c) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, c }),
  bands = (cs, way) => cs.map((c, i) => way === 'v' ? q(i * 60 / cs.length, 0, 60 / cs.length, 60, c) : q(0, i * 60 / cs.length, 60, 60 / cs.length, c)), all = c => q(0, 0, 60, 60, c), tail = 'M60 0L60 60L42 30Z'
const FLAG = {
  A: [q(0, 0, 30, 60, W), q(30, 0, 30, 60, B), { d: tail, c: 'cut' }], B: [all(R), { d: tail, c: 'cut' }], C: bands([B, W, R, W, B], 'h'), D: [all(Y), q(0, 15, 60, 30, B)], E: bands([B, R], 'h'), F: [all(W), { d: 'M30 0L60 30L30 60L0 30Z', c: R }], G: bands([Y, B, Y, B, Y, B], 'v'), H: bands([W, R], 'v'),
  I: [all(Y), { d: 'M15 30a15 15 0 1 0 30 0a15 15 0 1 0 -30 0', c: K }], J: bands([B, W, B], 'h'), K: bands([Y, B], 'v'), L: [all(Y), q(30, 0, 30, 30, K), q(0, 30, 30, 30, K)], M: [all(B),
    { d: 'M0 0h9L60 51v9h-9L0 9ZM60 0v9L9 60H0v-9L51 0Z', c: W }], N: [all(W), ...[0, 1, 2, 3].flatMap(i => [0, 1, 2, 3].filter(j => (i + j) % 2 === 0).map(j => q(i * 15, j * 15, 15, 15, B)))],
  O: [all(Y), { d: 'M0 0H60V60Z', c: R }], P: [all(B), q(20, 20, 20, 20, W)], Q: [all(Y)], R: [all(R), q(24, 0, 12, 60, Y), q(0, 24, 60, 12, Y)], S: [all(W),
    q(20, 20, 20, 20, B)], T: bands([R, W, B], 'v'), U: [all(W), q(0, 0, 30, 30, R), q(30, 30, 30, 30, R)], V: [all(W), { d: 'M0 0h9L60 51v9h-9L0 9ZM60 0v9L9 60H0v-9L51 0Z', c: R }],
  W: [all(B), q(12, 12, 36, 36, W), q(22, 22, 16, 16, R)], X: [all(W), q(24, 0, 12, 60, B), q(0, 24, 60, 12, B)], Y: [all(Y), { d: 'M0 0H12L0 12ZM24 0H36L0 36V24ZM48 0H60L0 60V48ZM60 12V24L24 60H12ZM60 36V48L48 60H36Z', c: R }], Z: [{ d: 'M0 0L30 30L0 60Z', c: K }, { d: 'M0 0H60L30 30Z', c: Y }, { d: 'M60 0V60L30 30Z', c: B }, { d: 'M0 60H60L30 30Z', c: R }] }
const SAYS = 'Diver down, keep clear|Dangerous cargo|Yes|Keep clear, manoeuvring with difficulty|Turning to starboard|Disabled, talk to me|I need a pilot|Pilot on board|Turning to port|On fire, keep well clear|I want to talk to you|Stop at once|Stopped, making no way|No|Man overboard|All aboard, we sail|My ship is healthy|No single meaning|Engines going astern|Keep clear, pair trawling|You are running into danger|I need help|I need a doctor|Stop and watch for my signals|Dragging my anchor|I need a tug'.split('|')

function Flag({ c, size, sky = 'bg', ...rest }) {
  return <Draw w={size} h={size} view={[60, 60]} label={`Flag ${c}`} {...rest}>{(FLAG[c] ?? []).map((s, i) => <Path key={i} d={s.d} fill={s.c === 'cut' ? sky : s.c} />)}{c !== 'A' && c !== 'B' && FLAG[c] && <Rect x={0} y={0} w={60} h={60} stroke={K} strokeW={0.8} opacity={0.35} />}</Draw>
}

export default function Flags() {
  const hoists = useRecords('./hoists'), known = useRecords('./known'), small = screen.narrow
  const [word, setWord] = useSaved('word', 'WELCOME')
  const [quiz, setQuiz] = useState(false)
  const [turn, setTurn] = useState(3)
  const [wrong, setWrong] = useState([])
  const [pick, setPick] = useState('W')
  const L = Object.keys(FLAG),
    weak = [...L].sort((a, b) => (known.get(a)?.n ?? 0) - (known.get(b)?.n ?? 0) || (L.indexOf(a) * 7 + turn) % 26 - (L.indexOf(b) * 7 + turn) % 26),
    asked = weak[turn % 5], picks = [asked, ...[5, 11, 17].map(k => L[(L.indexOf(asked) + k + turn % 4) % 26])].sort((a, b) => (L.indexOf(a) * 11 + turn) % 26 - (L.indexOf(b) * 11 + turn) % 26)
  const text = word.toUpperCase().replace(/[^A-Z ]/g, ''), chars = [...text].slice(0, 18), pole = small ? 6 : 10, F = small ? Math.min(54, (screen.width - 70) / Math.max(3, Math.ceil(chars.length / 2)) - 6) : Math.min(108, (screen.width - 140) / Math.max(5, chars.length) - 8)
  const answer = c => { if (c === asked) { known.put(asked, { n: Math.min(5, (known.get(asked)?.n ?? 0) + (wrong.length ? 0 : 1)) }); setPick(asked); setWrong([]); setTurn(turn + 1) } else { setWrong([...wrong, c]); known.put(asked, { n: 0 }) } }
  const lines = small && chars.length > 6 ? [chars.slice(0, Math.ceil(chars.length / 2)), chars.slice(Math.ceil(chars.length / 2))] : [chars],
    sum = L.filter(c => (known.get(c)?.n ?? 0) > 2).length
  return (
    <Col w="fill" minH={screen.height} gap={small ? 22 : 34} pad={[0, small ? 20 : 36]}>
      <Row w="fill" pad={[small ? 16 : 56, 0]} gap={12} wrap={small}>
        {quiz ? <Text size={26} weight={700} grow>Which letter is this?</Text> : <Row w={small ? 'fill' : 460} gap={8}><Entry grow size={small ? 28 : 34} weight={700} label="Word to hoist" value={word} onChange={setWord} placeholder="Type a word" />
          <Button kind="quiet" icon="bookmark" label="Keep this hoist" onPress={() => { if (text.trim() && !hoists.some(h => h.word === text)) hoists.add({ word: text }) }} /></Row>}
        {!small && !quiz && <Space />}<Button kind={quiz ? 'plain' : 'primary'} onPress={() => { setQuiz(!quiz); setWrong([]) }}>{quiz ? 'Back to hoisting' : 'Learn them'}</Button>
      </Row>
      {quiz ? (
        <Col w="fill" align="center" gap={24}><Flag c={asked} size={small ? 200 : 250} key={turn} />
          <Row gap={12}>{picks.map(c => <Stack key={c} w={small ? 74 : 92} h={small ? 74 : 92} bg={wrong.includes(c) ? 'raised' : 'surface'} border="text" borderW={2} align="center" justify="center" onPress={() => answer(c)} label={`Answer ${c}`}><Text size={36} weight={700} strike={wrong.includes(c)} color={wrong.includes(c) ? 'muted' : 'text'}>{c}</Text></Stack>)}</Row>
          <Text color="muted">{wrong.length ? `Not ${wrong.at(-1)}. Look again` : `${sum} of 26 known well`}</Text></Col>
      ) : (
        <Col w="fill" gap={18}>{lines.map((line, k) => <Stack key={k} w="fill" h={F + 44}><Draw x={0} y={0} w={screen.width} h={F + 44}><Path d={`M0 4Q${screen.width / 2} 44 ${screen.width} 4`} stroke="text" strokeW={2.5} /></Draw>
          <Row w="fill" h={F + 44} justify="center" align="start" gap={pole}>{line.map((c, i) => { const x = (i + .5 - line.length / 2) * (F + pole) / (screen.width / 2); return <Col key={i} w={c === ' ' ? F * .5 : F} pad={[0, 24 - 20 * x * x, 0, 0]} onPress={c === ' ' ? undefined : () => setPick(c)} label={c === ' ' ? undefined : `Letter ${c}`}>{c !== ' ' && <Flag c={c} size={F} />}</Col> })}</Row></Stack>)}
          <Row wrap gap={8} pad={[small ? 16 : 56, 0]}>{hoists.map(h => <Row key={h.id} h={34} gap={8} pad={[10, 0]} border="line" radius={3} onPress={() => setWord(h.word)} label={h.word}><Text>{h.word}</Text>
            <Icon name="close" size={14} color="muted" label={`Remove ${h.word}`} onPress={() => hoists.remove(h.id)} /></Row>)}</Row></Col>
      )}
      <Row w="fill" pad={[small ? 16 : 56, 0]} gap={16}><Text size={small ? 40 : 56} weight={700} w={small ? 40 : 60} leading={1}>{pick}</Text>
        <Text size={small ? 19 : 24} leading={1.25} grow>{SAYS[L.indexOf(pick)]}</Text></Row>
      <Grid pad={[small ? 16 : 56, 0]} cols={small ? 7 : 13} gap={small ? 8 : 14}>
        {L.map(c => { const n = known.get(c)?.n ?? 0; return <Col key={c} gap={3} align="center" onPress={() => setPick(c)} label={`About ${c}`} opacity={quiz ? 0.25 : 1}><Flag c={c} size={small ? 40 : 60} />
          <Text size="sm" weight={n > 2 ? 700 : 400} color={pick === c ? 'accent' : 'text'}>{c}</Text></Col> })}
      </Grid>
    </Col>
  )
}
