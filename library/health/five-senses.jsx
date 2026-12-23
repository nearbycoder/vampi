export const page = { title: 'Five senses', icon: 'leaf', about: 'Five, four, three, two, one', style: {
  dark: false, colors: { bg: '#f4c64a', surface: '#ffffff', raised: '#ffffff', line: '#22201a', text: '#22201a', muted: '#4c4536', accent: '#22201a', onAccent: '#f4c64a' },
  fonts: { body: 'grotesk', title: 'display' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 99, card: 0 } } }

const STEPS = [
  { n: 5, bg: '#f4c64a', verb: 'things you can see', hint: 'A corner of light. The edge of a cup. Something green.' }, { n: 4, bg: '#ee8563', verb: 'things you can touch', hint: 'The chair behind you. Your sleeve. The table.' },
  { n: 3, bg: '#8fb8e6', verb: 'things you can hear', hint: 'Something near, something far, and yourself breathing.' }, { n: 2, bg: '#93c69a', verb: 'things you can smell', hint: 'Coffee, soap, rain. Air counts too.' }, { n: 1, bg: '#f1e6d2', verb: 'thing you can taste', hint: 'Or a sip of water, slowly.' }]
export const samples = { './rounds': [{ day: today(-1), at: '22:14', sec: 171, words: ['lamp', 'wool blanket', 'fridge', 'soap', 'mint'] }, { day: today(-4), at: '08:32', sec: 128, words: ['tree', 'cold rail', 'tram', 'bread', 'coffee'] }, { day: today(-9), at: '15:05', sec: 204, words: ['blue door', 'keys', 'typing', 'rain', 'tea'] }] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

export default function FiveSenses() {
  const rounds = useRecords('./rounds')
  const [at, setAt] = useState(0)
  const [seen, setSeen] = useState([])
  const [word, setWord] = useState('')
  const [words, setWords] = useState([])
  const [begin, setBegin] = useState(null)
  const step = STEPS[at], done = at >= STEPS.length, narrow = screen.narrow, W = screen.width, H = screen.height, d = new Date(now())
  const reset = () => { setAt(0); setSeen([]); setWord(''); setWords([]); setBegin(null) }
  const go = () => {
    const all = [...words, word.trim()]
    setWords(all); setWord(''); setSeen([]); setAt(at + 1)
    if (at === 4) rounds.add({ day: today(), at: `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`, sec: Math.round((now() - (begin ?? now())) / 1000), words: all })
  }
  const press = i => { setBegin(begin ?? now()); setSeen(seen.includes(i) ? seen.filter(x => x !== i) : [...seen, i]) }
  useKey('space', () => { if (!done) { const i = Array.from({ length: step.n }, (_, k) => k).find(k => !seen.includes(k)); if (i === undefined) go(); else press(i) } })
  // One dot is as tall as the page allows; five share the width.
  const size = done ? 0 : narrow ? Math.min(step.n > 2 ? 108 : 150, (W - 74) / Math.min(3, step.n)) : Math.min(330, (W - 120 - (step.n - 1) * 24) / step.n, H - 440)
  if (done) return (
    <Col w="fill" minH={H} bg="#22201a" pad={narrow ? [20, 28] : [70, 56]} gap={narrow ? 24 : 36}>
      <Text font="display" size={narrow ? 60 : 130} leading={1} color="#f1e6d2">Here, now.</Text>
      <Row w="fill" gap={8} wrap>{STEPS.map((s, i) => <Row key={s.n} h={narrow ? 48 : 64} pad={[narrow ? 16 : 26, 0]} radius={40} bg={s.bg}><Text size={narrow ? 16 : 22} weight={600} color="#22201a">{words[i] || s.n}</Text></Row>)}</Row>
      <Button size="lg" bg="#f1e6d2" color="#22201a" border="#f1e6d2" onPress={reset}>Once more</Button>
      <Col w="fill" gap={0}>
        <Text size="sm" color="#b5aa95">Earlier rounds</Text>
        {rounds.by('-day').slice(0, 7).map(r => <Row key={r.id} w="fill" minH={48} gap={16} border="#4a463b" borders="b">
          <Text w={narrow ? 56 : 110} color="#b5aa95" size="sm">{+r.day.slice(8)} {MON[+r.day.slice(5, 7) - 1]}{narrow ? '' : `, ${r.at}`}</Text>
          <Text grow lines={1} color="#f1e6d2">{r.words.filter(Boolean).join(', ') || 'Without words'}</Text><Text size="sm" color="#b5aa95">{Math.floor(r.sec / 60)}:{String(r.sec % 60).padStart(2, '0')}</Text>
          <Button kind="quiet" icon="trash" color="#b5aa95" hover={{ bg: '#3a372e' }} label="Remove round" onPress={() => rounds.remove(r.id)} />
        </Row>)}
      </Col>
    </Col>)
  return (
    <Col w="fill" minH={H} bg={step.bg} pad={narrow ? [20, 24] : [60, 40]} justify="between" gap={20} motion="smooth">
      <Row w="fill" align="start" gap={narrow ? 14 : 28}>
        <Text font="display" size={narrow ? 150 : 260} leading={0.98}>{step.n}</Text>
        <Col grow gap={8} pad={[narrow ? 22 : 48, 0, 0, 0]}><Text size={narrow ? 26 : 48} weight={600} leading={1.05} track={-1}>{step.verb}</Text><Text size={narrow ? 15 : 18} maxW={420} color="muted">{step.hint}</Text></Col>
      </Row>
      <Row w="fill" gap={narrow ? 14 : 24} wrap={narrow} justify={narrow ? 'start' : 'center'}>
        {Array.from({ length: step.n }, (_, i) => { const on = seen.includes(i); return (
          <Stack key={`${at}-${i}`} w={size} h={size} radius={size} bg={on ? 'text' : undefined} border="text" borderW={3} align="center" justify="center" onPress={() => press(i)} label={`Number ${i + 1}`} motion="spring" enter="pop">
            {on && <Icon name="check" size={size * 0.34} color={step.bg} />}
          </Stack>) })}
      </Row>
      <Row w="fill" gap={12}>
        <Row grow border="text" borders="b" borderW={2} minH={52}><Entry grow size={narrow ? 17 : 22} color="text" label="One of them in a word" placeholder="One of them, in a word" value={word} onChange={setWord} onEnter={go} /></Row>
        <Button size="lg" kind="primary" off={seen.length < step.n} iconEnd="arrow-right" onPress={go}>{at === 4 ? 'Finish' : 'Next'}</Button>
      </Row>
    </Col>
  )
}
