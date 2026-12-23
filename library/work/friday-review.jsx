export const page = { title: 'Friday Review', icon: 'moon', about: 'Five questions before the weekend, one at a time', style: {
  dark: true, colors: { bg: '#1a1714', surface: '#241f1b', raised: '#302a24', line: '#4a4037', text: '#f4e9d8', muted: '#ab9c89', accent: '#e7b27a', onAccent: '#1f150b' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { sm: 14, md: 16, lg: 19 }, weights: { label: 500 }, radius: { control: 20, card: 0 }, control: { h: 40, touch: 46, pad: 20 } } }
const ASK = [['What moved this week?', 'Even a little'], ['What stood still, and why?', 'Be exact about the why'], ['What did you say yes to that you should not have?', 'Nothing is an answer too'], ['Who deserves a word of thanks?', 'A name, and for what'], ['What is the one thing for Monday morning?', 'It will wait for you here']]
const back = n => { const d = new Date(Date.parse(today())).getUTCDay(); return today(-((d + 2) % 7) - 7 * n) }
export const samples = { './weeks': [
  { id: back(1), a: ['The catalogue went to print, two days early.', 'The website. Nobody owns the texts.', 'Judging the student prize.', 'Farid, for the night at the printer.', 'Name one person for the texts.'], mood: 4 },
  { id: back(2), a: ['Three pages of the catalogue.', 'Everything else, because of the catalogue.', '', 'Lena, who took my calls.', 'Send the last corrections.'], mood: 2 }, { id: back(3), a: ['Chose the paper.', 'The budget, waiting for the bank.', 'A lunch.', 'The bindery.', 'Ring the bank before ten.'], mood: 3 },
] }
const MONTHS = 'January February March April May June July August September October November December'.split(' '), nice = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`, MOOD = ['Hard', 'Uneven', 'Fair', 'Good', 'Very good']

export default function FridayReview() {
  const weeks = useRecords('./weeks').by('-id'), small = screen.narrow, id = back(0), now0 = weeks.get(id)
  const [step, setStep] = useState(0), [read, setRead] = useState(null), [draft, setDraft] = useSaved('draft', { id, a: [] })
  const a = draft.id === id ? draft.a : [], old = weeks.get(read) ?? null, last = weeks.find(w => w.id !== id), done = step >= ASK.length, monday = last?.a?.[4]
  const write = v => { const l = ASK.map((_, i) => a[i] ?? ''); l[step] = v; setDraft({ id, a: l }) }
  const close = mood => { weeks.put(id, { a: ASK.map((_, i) => a[i] ?? ''), mood }); setRead(id); setStep(0) }
  const Past = (
    <Col w={small ? 'fill' : 250} gap={0}>
      <Row w="fill" minH={44} onPress={() => setRead(null)} label="This week"><Text grow color={!old ? 'accent' : 'text'}>This week</Text>{now0 && <Icon name="check" size={15} color="accent" />}</Row>
      {weeks.filter(w => w.id !== id || now0).slice(0, 9).map(w => <Row key={w.id} w="fill" minH={44} gap={10} border="line" borders="t" onPress={() => setRead(w.id)} label={nice(w.id)}><Text grow color={read === w.id ? 'accent' : 'muted'}>{nice(w.id)}</Text><Row gap={3}>{[1, 2, 3, 4, 5].map(n => <Col key={n} w={4} h={n <= w.mood ? 14 : 4} bg={n <= w.mood ? 'accent' : 'line'} />)}</Row></Row>)}
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} pad={small ? [22, 24] : [72, 52]} gap={small ? 34 : 0}>
      {!small && <Row w="fill"><Text italic color="muted" grow>Week of {nice(old ? old.id : id)}</Text>{!old && !done && <Text color="muted">{step + 1} of {ASK.length}</Text>}</Row>}
      <Grid w="fill" cols={small ? 1 : ['fill', 250]} gap={small ? 48 : 96} align="start">
        <Col minH={small ? 440 : screen.height - 150} justify={old ? 'start' : 'center'} gap={small ? 24 : 34} pad={old ? [0, small ? 0 : 44, 0, 0] : 0}>
          {old ? <>
            {ASK.map(([q], i) => <Col key={q} gap={6} w="fill" maxW={720}><Text italic size={16} color="muted">{q}</Text><Text size={small ? 20 : 25} leading={1.35} color={old.a[i] ? 'text' : 'muted'}>{old.a[i] || 'Left empty'}</Text></Col>)}
            <Row gap={10}><Text color="accent" italic>{MOOD[old.mood - 1]}</Text><Button kind="quiet" size="sm" onPress={() => { if (old.id === id) setDraft({ id, a: old.a }); weeks.remove(old.id); setRead(null) }}>{old.id === id ? 'Write it again' : 'Forget this week'}</Button></Row>
          </> : done ? <>
            <Text font="didone" size={small ? 42 : 72} leading={1.05}>And how was it, all in all?</Text>
            <Row gap={10} wrap>{MOOD.map((m, i) => <Button key={m} size="lg" kind="outline" onPress={() => close(i + 1)}>{m}</Button>)}</Row>
            <Row><Button kind="quiet" icon="arrow-left" onPress={() => setStep(ASK.length - 1)}>Back to the questions</Button></Row>
          </> : <>
            {step === 0 && monday && <Text italic size={small ? 16 : 18} color="accent">Last time you left this for Monday: {monday}</Text>}
            <Text key={step} font="didone" size={small ? 42 : 72} leading={1.05} track={-0.8} maxW={820}>{ASK[step][0]}</Text>
            <Entry key={'e' + step} w="fill" lines={3} size={small ? 20 : 26} label={ASK[step][0]} placeholder={ASK[step][1]} value={a[step] ?? ''} onChange={write} />
            <Row gap={10}><Button size="lg" kind="primary" iconEnd="arrow-right" onPress={() => setStep(step + 1)}>{a[step]?.trim() ? 'Go on' : 'Leave it empty'}</Button>{step > 0 && <Button size="lg" kind="quiet" onPress={() => setStep(step - 1)}>Back</Button>}</Row>
            <Row gap={6} w="fill" maxW={360}>{ASK.map((_, i) => <Col key={i} grow h={3} bg={i <= step ? 'accent' : 'line'} motion="smooth" onPress={() => setStep(i)} label={`Question ${i + 1}`} />)}</Row>
          </>}
        </Col>
        <Col pad={small ? 0 : [0, 44, 0, 0]}>{Past}</Col>
      </Grid>
    </Col>
  )
}
