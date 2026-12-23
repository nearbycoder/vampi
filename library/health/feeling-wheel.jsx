export const page = { title: 'Feeling wheel', icon: 'heart', about: 'Find the word, from the middle outwards', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f1f1ee', line: '#dcdcd6', text: '#1d1f1e', muted: '#6b6f6c', accent: '#1d1f1e', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { sm: 14, md: 15, lg: 18 }, radius: { control: 99, card: 18 } } }

const CORE = [
  { n: 'Glad', ink: '#f6c945', words: ['Proud', 'Playful', 'Grateful', 'Hopeful'] }, { n: 'Calm', ink: '#8ecf9a', words: ['Rested', 'Safe', 'Content', 'Close'] }, { n: 'Unsure', ink: '#7cc3d8', words: ['Torn', 'Shy', 'Startled', 'Confused'] },
  { n: 'Sad', ink: '#7d9be0', words: ['Lonely', 'Let down', 'Tired', 'Homesick'] }, { n: 'Afraid', ink: '#d99ac0', words: ['Nervous', 'Pressed', 'Small', 'Worried'] }, { n: 'Angry', ink: '#ef7f63', words: ['Annoyed', 'Hurt', 'Jealous', 'Fed up'] }]
const L = [[0, 510, 'Hopeful', 'Light in the kitchen'], [1, 1210, 'Tired', ''], [1, 780, 'Playful', 'Snowball on the way back'], [2, 1100, 'Annoyed', 'Third meeting moved'], [3, 1290, 'Content', ''], [4, 600, 'Nervous', 'Before the call'], [5, 1180, 'Close', 'Dinner with Sam'], [6, 900, 'Proud', '']]
const coreOf = w => CORE.find(c => c.n === w || c.words.includes(w)) ?? CORE[0]
export const samples = { './felt': L.map(([ago, at, word, note]) => ({ day: today(-ago), at, word, note })) }
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export default function FeelingWheel() {
  const felt = useRecords('./felt')
  const [core, setCore] = useState(null)
  const [word, setWord] = useState(null)
  const [note, setNote] = useState('')
  const narrow = screen.narrow, S = narrow ? screen.width - 20 : Math.min(730, screen.height - 50), c = S / 2, r0 = S * 0.095, r1 = S * 0.27, r2 = S * 0.485, d = new Date(now()), at = d.getUTCHours() * 60 + d.getUTCMinutes()
  const p = (r, a) => `${(c + r * Math.cos(a)).toFixed(1)} ${(c + r * Math.sin(a)).toFixed(1)}`, A = Math.PI / 3
  const wedge = (a, b, r, R) => `M${p(r, a)}L${p(R, a)}A${R} ${R} 0 0 1 ${p(R, b)}L${p(r, b)}A${r} ${r} 0 0 0 ${p(r, a)}Z`
  const press = e => {
    const x = e.x - c, y = e.y - c, r = Math.hypot(x, y), a = (Math.atan2(y, x) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2), i = Math.floor(a / A) % 6
    if (r < r0) { setCore(null); setWord(null) } else if (r < r1) { setCore(CORE[i].n); setWord(CORE[i].n) } else if (r < r2 + 10) { setCore(CORE[i].n); setWord(CORE[i].words[Math.min(3, Math.floor((a - i * A) / (A / 4)))]) }
  }
  const save = () => { if (word) felt.add({ day: today(), at, word, note: note.trim() }); setWord(null); setCore(null); setNote('') }
  const list = [...felt].sort((a, b) => (a.day + clock(a.at) < b.day + clock(b.at) ? 1 : -1)), month = CORE.map(k => ({ ...k, k: felt.filter(f => f.day > today(-30) && coreOf(f.word).n === k.n).length }))
  const when = x => (x.day === today() ? 'Today' : x.day === today(-1) ? 'Yesterday' : DAYS[new Date(x.day + 'T12:00:00Z').getUTCDay()]), Flow = narrow ? Col : Row, ink = word ? coreOf(word).ink : 'text'
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={narrow ? 16 : 70} pad={narrow ? [10, 18] : [40, 20]}>
      <Draw w={S} h={S} onPress={press} label="Wheel of feelings" cursor="pointer">
        {CORE.flatMap((k, i) => { const a = i * A - Math.PI / 2, off = core && core !== k.n, m = a + A / 2; return [
          ...k.words.map((w, j) => { const s = a + j * A / 4, on = word === w, q = s + A / 8, far = narrow ? (r1 + r2) / 2 + 4 : (r1 + r2) / 2 + 6; return <Fragment key={w}>
            <Path d={wedge(s, s + A / 4, r1 + 2, on ? r2 + 8 : r2)} fill={k.ink} stroke="bg" strokeW={2} opacity={off ? 0.22 : on ? 1 : 0.55} motion="smooth" />
            {(!narrow || core === k.n) && <Label x={c + Math.cos(q) * (far + (narrow ? 14 : 14 * Math.abs(Math.cos(q))))} y={c + Math.sin(q) * (far + (j % 2 && Math.abs(Math.sin(q)) > 0.8 ? 22 : -6))} anchor="center" base="middle" size={narrow ? 11 : 13} weight={on ? 700 : 500} color="text" opacity={off ? 0.35 : 1}>{w}</Label>}</Fragment> }),
          <Path key={k.n} d={wedge(a, a + A, r0, r1)} fill={k.ink} stroke="bg" strokeW={3} opacity={off ? 0.35 : 1} motion="smooth" />,
          <Label key={k.n + 'l'} x={c + Math.cos(m) * (r0 + r1) / 2} y={c + Math.sin(m) * (r0 + r1) / 2} anchor="center" base="middle" size={narrow ? 14 : 20} weight={600} color="text">{k.n}</Label>] })}
        <Circle cx={c} cy={c} r={r0 - 4} fill="bg" /><Label x={c} y={c} anchor="center" base="middle" size={narrow ? 11 : 14} color="muted">{word ? 'clear' : 'now'}</Label>
      </Draw>
      <Col w={narrow ? 'fill' : 360} gap={narrow ? 16 : 26}>
        {word ? <Col w="fill" gap={14}>
          <Text size={narrow ? 48 : 72} weight={600} leading={1} track={-1}>{word}</Text><Col w={90} h={8} bg={ink} />
          <Input label="What was around it" placeholder="What was around it" value={note} onChange={setNote} onEnter={save} />
          <Button size="lg" kind="primary" onPress={save}>Keep {word.toLowerCase()} at {clock(at)}</Button>
        </Col> : <Text size={narrow ? 26 : 36} weight={500} leading={1.15}>What is it right now? Start in the middle.</Text>}
        <Row w="fill" h={16} gap={2}>{month.map(k => k.k > 0 && <Col key={k.n} grow={k.k} h="fill" bg={k.ink} tip={`${k.n} ${k.k}`} />)}</Row>
        <Col w="fill" gap={0}>
          {list.slice(0, narrow ? 4 : 6).map(x => (
            <Row key={x.id} w="fill" gap={12} minH={52}
              border="line" borders="b">
              <Col w={14} h={14} radius={7} bg={coreOf(x.word).ink} />
              <Col grow>
                <Text weight={600}>{x.word}</Text>{x.note ? <Text size="sm" color="muted" lines={1}>{x.note}</Text> : null}</Col>
              <Text size="sm" color="muted">{when(x)}, {clock(x.at)}</Text>
              <Button size="sm" kind="quiet" icon="trash" label={`Remove ${x.word}`} onPress={() => felt.remove(x.id)} />
            </Row>))}
        </Col>
      </Col>
    </Flow>
  )
}
