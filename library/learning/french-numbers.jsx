export const page = { title: 'French numbers', icon: 'hash', about: 'How ninety-seven became four twenties and seventeen', style: {
  dark: false, colors: { bg: '#f3f1ec', surface: '#ffffff', raised: '#e4e0d6', line: '#cfc9bb', text: '#12204d', muted: '#6c7083', accent: '#d7263d', onAccent: '#ffffff', good: '#1c7a52', bad: '#d7263d' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 2, card: 2 }, sizes: { md: 15 } } }

const ONE = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split(' ')
const TEN = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante', 7: 'septante', 8: 'huitante', 9: 'nonante' }
const WHERE = { fr: 'France', be: 'Belgium', ch: 'Vaud, Switzerland' }

// Two digits, with the sum hidden in the words: in France seventy is sixty and ten, eighty is four twenties.
const two = (n, at) => {
  if (n < 20) return [ONE[n], n > 16 ? `10 + ${n - 10}` : '']
  const t = Math.floor(n / 10), u = n % 10, own = t < 7 || (t === 7 || t === 9) && at !== 'fr' || t === 8 && at === 'ch'
  if (own) return [u === 0 ? TEN[t] : u === 1 ? `${TEN[t]} et un` : `${TEN[t]}-${ONE[u]}`, u ? `${t * 10} + ${u}` : '']
  if (t === 7) return [u === 1 ? 'soixante et onze' : `soixante-${ONE[10 + u]}`, u ? `60 + ${10 + u}` : '60 + 10']
  if (n === 80) return ['quatre-vingts', '4 × 20']
  return [`quatre-vingt-${ONE[n - 80]}`, `4 × 20 + ${n - 80}`]
}
const say = (n, at) => {
  if (n < 100) return two(n, at)[0]
  const h = Math.floor(n / 100), r = n % 100
  return `${h > 1 ? ONE[h] + ' ' : ''}cent${h > 1 && !r ? 's' : ''}${r ? ' ' + two(r, at)[0] : ''}`
}
const TONE = { 0: '#ffffff', 60: '#f6c9ce', 80: '#c9d3f3' }

export default function FrenchNumbers() {
  const [n, setN] = useSaved('number', 97)
  const [at, setAt] = useSaved('country', 'fr')
  const [quiz, setQuiz] = useState(false)
  const [text, setText] = useState('')
  const [miss, setMiss] = useState(false)
  const [score, setScore] = useSaved('right', 12)
  const low = n % 100, sum = two(low, at)[1], big = screen.narrow ? 150 : 300
  const roll = () => { let k = n; while (k === n) k = Math.random() < 0.65 ? 60 + Math.floor(Math.random() * 40) : Math.floor(Math.random() * 1000); setN(k); setText(''); setMiss(false) }
  const check = () => { if (!text.trim()) return; if (Number(text) === n) { setScore(score + 1); roll() } else setMiss(true) }
  const step = d => { if (!quiz) setN(Math.max(0, Math.min(999, n + d))) }
  useKey('left', () => step(-1)); useKey('right', () => step(1)); useKey('up', () => step(-10)); useKey('down', () => step(10))
  const group = k => at === 'fr' ? (k >= 80 ? 80 : k >= 70 ? 60 : 0) : at === 'be' && k >= 80 && k < 90 ? 80 : 0
  const Box = screen.narrow ? Col : Row, cell = screen.narrow ? (screen.width - 32) / 10 : 41
  // Bars of twenty, sixty or ten, so that the sum can be seen.
  const parts = sum.includes('×') ? [20, 20, 20, 20, low - 80] : sum ? sum.split(' + ').map(Number) : low ? [low] : []
  return (
    <Box w="fill" minH={screen.height} align="center" justify="between" gap={screen.narrow ? 24 : 50} pad={screen.narrow ? [16, 20] : [56, 36]}>
      <Col w={screen.narrow ? screen.width - 32 : screen.width - 112 - 460} gap={screen.narrow ? 8 : 12}>
        {quiz ? <Row gap={12} minH={big * 0.9} align="end" w="fill"><Entry w={screen.narrow ? 270 : 420} type="number" focus value={text} onChange={t => { setText(t); setMiss(false) }} onEnter={check} font="didone" size={big * 0.8} h={big * 0.95} placeholder="?" color={miss ? 'accent' : 'text'} label="The number" /></Row>
          : <Text font="didone" size={big} leading={1.12} track={-6}>{n}</Text>}
        <Text size={screen.narrow ? 28 : 44} weight={600} leading={1.12}>{say(n, at)}</Text>
        {!quiz && <Col gap={8} w="fill" minH={64}>
          <Draw w="fill" h={22} label={sum || String(low)}>{({ w }) => { let x = 0; return parts.filter(Boolean).map((p, i) => { const wide = p / 100 * w, from = x; x += wide; return <Rect key={i} x={from} y={0} w={wide - 3} h={22} fill={sum.includes('×') && i < 4 ? '#3454c4' : i || !sum ? 'text' : p === 60 ? 'accent' : '#8d93ad'} motion="smooth" /> }) }}</Draw>
          <Text size="lg" color="muted">{n > 99 && sum ? `${n - low} + ` : ''}{sum || 'A word of its own'}</Text>
        </Col>}
        {quiz ? <Row gap={10} wrap><Button kind="primary" onPress={check}>Check</Button><Button onPress={roll}>Another</Button><Button kind="quiet" onPress={() => { setQuiz(false); setMiss(false) }}>Back to the table</Button><Text color={miss ? 'bad' : 'muted'}>{miss ? `Not ${text}. ${two(low, at)[1] ? `Its last part is ${two(low, at)[1]}` : 'Read it once more'}` : `${score} read right`}</Text></Row>
          : <Row gap={10} wrap><Button kind="primary" onPress={() => { setQuiz(true); roll() }}>Hide the figures</Button><Row gap={4}><Button icon="minus" label="A hundred less" off={n < 100} onPress={() => setN(n - 100)} /><Button icon="plus" label="A hundred more" off={n > 899} onPress={() => setN(n + 100)} /></Row><Text size="sm" color="muted">by hundreds</Text></Row>}
      </Col>
      <Col w={screen.narrow ? screen.width - 32 : 412} gap={16}>
        <Choice wide={screen.narrow} value={at} options={[{ value: 'fr', label: 'France' }, { value: 'be', label: 'Belgium' }, { value: 'ch', label: 'Vaud' }]} onChange={setAt} />
        <Draw w={cell * 10} h={cell * 10} label="Numbers from 0 to 99" opacity={quiz ? 0.25 : 1} onPress={e => { if (!quiz) setN(n - low + Math.min(99, Math.floor(e.y / e.h * 10) * 10 + Math.floor(e.x / e.w * 10))) }} cursor="pointer">
          {Array.from({ length: 100 }, (_, k) => { const x = k % 10 * cell, y = Math.floor(k / 10) * cell, on = k === low && !quiz; return <Fragment key={k}><Rect x={x + 1} y={y + 1} w={cell - 2} h={cell - 2} fill={on ? 'text' : TONE[group(k)]} motion="smooth" /><Label x={x + cell / 2} y={y + cell / 2} anchor="center" base="middle" size={14} weight={on ? 700 : 500} color={on ? 'bg' : 'text'}>{k}</Label></Fragment> })}
        </Draw>
        <Text size="sm" color="muted">{at === 'fr' ? 'In France the pink row counts on from sixty, the blue rows from four twenties.' : at === 'be' ? 'Belgium says septante and nonante, but keeps quatre-vingts for eighty.' : 'In Vaud every ten has its own name: septante, huitante, nonante.'}</Text>
      </Col>
    </Box>
  )
}
