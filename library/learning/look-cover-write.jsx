export const page = { title: 'Spelling book', icon: 'pen', about: 'Look, cover, write, check', style: {
  dark: false, colors: { bg: '#d8e2e6', surface: '#fffefa', raised: '#e8eef0', line: '#b9cbd3', text: '#22316e', muted: '#66738f', accent: '#22316e', onAccent: '#ffffff', good: '#2c7a4b', bad: '#d23b3b' },
  fonts: { body: 'rounded', title: 'hand' }, radius: { control: 6, card: 2 } } }

export const samples = { './words': [
  { word: 'necessary', hint: 'one collar, two sleeves: one c, two s', tries: [0, 1] }, { word: 'rhythm', hint: 'no vowel but the y', tries: [0] }, { word: 'separate', hint: 'there is a rat in it', tries: [1, 1] },
  { word: 'definitely', hint: 'it has finite inside', tries: [1] }, { word: 'accommodate', hint: 'two c, two m', tries: [0, 0] }, { word: 'embarrass', hint: 'two r, two s', tries: [] },
  { word: 'conscience', hint: 'con and science', tries: [] }, { word: 'parliament', hint: 'i am in it', tries: [1, 1, 1] }, { word: 'occurrence', hint: 'two c, two r, then ence', tries: [] }] }

const ROW = 46

export default function SpellingBook() {
  const words = useRecords('./words')
  const [at, setAt] = useState(null)
  const [step, setStep] = useState('look')
  const [text, setText] = useState('')
  const [adding, setAdding] = useState('')
  const [hint, setHint] = useState('')
  const now_ = words.get(at) ?? words.find(w => (w.tries ?? []).slice(-2).join('') !== '11') ?? words[0]
  const next = () => { const i = words.findIndex(w => w.id === now_.id), l = [...words.slice(i + 1), ...words.slice(0, i + 1)]; setAt((l.find(w => (w.tries ?? []).slice(-2).join('') !== '11') ?? l[0]).id); setStep('look'); setText('') }
  const check = () => {
    if (step !== 'write' || !text.trim()) return
    words.put(now_.id, { tries: [...(now_.tries ?? []), text.trim().toLowerCase() === now_.word ? 1 : 0].slice(-5) }); setStep('check')
  }
  const add = () => { const w = adding.trim().toLowerCase(); if (w && !words.some(x => x.word === w)) words.add({ word: w, hint: hint.trim(), tries: [] }); setAdding(''); setHint('') }
  const ok = text.trim().toLowerCase() === now_?.word, wide = screen.narrow ? screen.width : 940
  const lines = Math.max(13, words.length + 9)
  const said = [...text.trim().toLowerCase()], letters = [...(now_?.word ?? '')]
  return (
    <Col w="fill" align="center" pad={screen.narrow ? 0 : [40, 36]}>
      <Stack w={wide} bg="surface" radius={3} shadow={{ y: 8, blur: 26, color: '#22316e33' }} clip>
        <Draw x={0} y={0} w={wide} h={ROW * lines}>
          {Array.from({ length: lines }, (_, i) => <Line key={i} x1={0} x2={wide} y1={ROW * (i + 1)} y2={ROW * (i + 1)} stroke="#b7d3e2" strokeW={1} />)}
          <Line x1={screen.narrow ? 34 : 92} x2={screen.narrow ? 34 : 92} y1={0} y2={ROW * lines} stroke="#e58c8c" strokeW={1.5} />
          {!screen.narrow && Array.from({ length: 3 }, (_, i) => <Circle key={i} cx={40} cy={ROW * (2 + i * 5)} r={11} fill="bg" stroke="line" strokeW={1} />)}
        </Draw>
        <Col w="fill" minH={ROW * lines} pad={[0, screen.narrow ? 14 : 40, 0, screen.narrow ? 46 : 112]} gap={0}>
          <Row w="fill" h={ROW} align="end" gap={10}><Text font="hand" size={34} weight={700} grow leading={1.1}>Spelling</Text><Text font="hand" size={26} color="muted" leading={1.3}>{today().split('-').reverse().join('. ')}</Text></Row>
          {now_ ? <>
            <Row w="fill" h={ROW * 3} align="end" pad={[0, 0, 4, 0]} gap={12}>
              {step === 'look' && <Text font="hand" size={screen.narrow ? 66 : 112} weight={700} leading={1}>{now_.word}</Text>}
              {step === 'write' && <Entry w="fill" focus value={text} onChange={setText} onEnter={check} font="hand" size={screen.narrow ? 62 : 104} h={ROW * 2.6} placeholder="write it here" label="Write the word" />}
              {step === 'check' && <Row gap={0}>{Array.from({ length: Math.max(said.length, letters.length) }, (_, i) => <Text key={i} font="hand" size={screen.narrow ? 62 : 108} weight={700} leading={1} color={said[i] === letters[i] ? 'good' : 'bad'}>{said[i] ?? '_'}</Text>)}</Row>}
            </Row>
            <Row w="fill" h={ROW} align="end" pad={[0, 0, 6, 0]}><Text font="hand" size={28} color={step === 'check' ? ok ? 'good' : 'bad' : 'muted'} lines={1}>{step === 'look' ? now_.hint || 'Look at it for as long as you like' : step === 'write' ? 'It is covered. Write it from memory.' : ok ? 'All right' : `It is ${now_.word}`}</Text></Row>
            <Row w="fill" h={ROW} gap={8}>
              {step === 'look' && <Button kind="primary" onPress={() => { setStep('write'); setText('') }}>Cover it</Button>}
              {step === 'write' && <><Button kind="primary" onPress={check}>Check</Button><Button onPress={() => setStep('look')}>Look again</Button></>}
              {step === 'check' && <><Button kind="primary" onPress={next}>Next word</Button><Button onPress={() => { setStep('look'); setText('') }}>Once more</Button></>}
            </Row>
          </> : <Row h={ROW * 5}><Text font="hand" size={34}>Write your first word below</Text></Row>}
          <Row w="fill" h={ROW} align="end" pad={[0, 0, 8, 0]}><Text size="sm" color="muted" grow>My words</Text><Text size="sm" color="muted">{words.filter(w => w.tries?.slice(-2).join('') === '11').length} of {words.length} right twice running</Text></Row>
          {words.map(w => (
            <Row key={w.id} w="fill" h={ROW} align="end" gap={10} onPress={() => { setAt(w.id); setStep('look'); setText('') }} label={`Practise ${w.word}`}>
              <Text font="hand" size={32} leading={1.25} underline={w.id === now_?.id} w={screen.narrow ? 160 : 250} lines={1}>{w.id === now_?.id && step === 'write' ? '. . . . . .' : w.word}</Text>
              <Row gap={5} grow h={ROW - 6}>{(w.tries ?? []).map((t, i) => <Icon key={i} name={t ? 'check' : 'close'} size={22} color={t ? 'good' : 'bad'} />)}</Row>
              <Icon name="trash" size={16} color="muted" label={`Remove ${w.word}`} onPress={() => words.remove(w.id)} />
            </Row>
          ))}
          <Row w="fill" h={ROW} gap={10}>
            <Entry w={screen.narrow ? 130 : 250} value={adding} onChange={setAdding} onEnter={add} font="hand" size={30} placeholder="new word" label="New word" />
            <Entry grow value={hint} onChange={setHint} onEnter={add} font="hand" size={26} placeholder="a way to remember it" label="A way to remember it" />
            <Button size="sm" icon="plus" label="Add the word" onPress={add} />
          </Row>
        </Col>
      </Stack>
    </Col>
  )
}
