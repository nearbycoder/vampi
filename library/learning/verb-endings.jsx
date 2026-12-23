export const page = { title: 'Verb endings', icon: 'book', about: 'Regular Spanish verbs, with the ending in red', style: {
  dark: false, colors: { bg: '#f7f2e6', surface: '#fffcf3', raised: '#ece4d0', line: '#d3c8ae', text: '#1f1b16', muted: '#7b705d', accent: '#b3261e', onAccent: '#fff9ee', good: '#2f6b3c', bad: '#b3261e' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 2, card: 2 }, sizes: { md: 15 } } }

const WHO = ['yo', 'tú', 'él, ella, usted', 'nosotros', 'vosotros', 'ellos, ustedes']
const cut = s => s.split(' ')
const TENSES = [
  ['Present', 'I speak', { ar: cut('o as a amos áis an'), er: cut('o es e emos éis en'), ir: cut('o es e imos ís en') }],
  ['Preterite', 'I spoke', { ar: cut('é aste ó amos asteis aron'), er: cut('í iste ió imos isteis ieron'), ir: cut('í iste ió imos isteis ieron') }],
  ['Imperfect', 'I used to speak', { ar: cut('aba abas aba ábamos abais aban'), er: cut('ía ías ía íamos íais ían'), ir: cut('ía ías ía íamos íais ían') }],
  ['Future', 'I will speak', { all: cut('é ás á emos éis án') }],
  ['Conditional', 'I would speak', { all: cut('ía ías ía íamos íais ían') }],
]
export const samples = { './verbs': [{ word: 'hablar', means: 'to speak' }, { word: 'comer', means: 'to eat' }, { word: 'vivir', means: 'to live' }, { word: 'aprender', means: 'to learn' }, { word: 'escuchar', means: 'to listen' }, { word: 'subir', means: 'to go up' }] }

const formOf = (word, t, p) => { const kind = word.slice(-2), e = TENSES[t][2]; return e.all ? [word, e.all[p]] : [word.slice(0, -2), e[kind][p]] }

export default function VerbEndings() {
  const verbs = useRecords('./verbs')
  const [at, setAt] = useSaved('verb', 'hablar')
  const [mode, setMode] = useState('read')
  const [cell, setCell] = useState([0, 0])
  const [text, setText] = useState('')
  const [wrong, setWrong] = useState(false)
  const [right, setRight] = useSaved('right', {})
  const [adding, setAdding] = useState(false)
  const [word, setWord] = useState('')
  const [means, setMeans] = useState('')
  const verb = verbs.find(v => v.word === at) ?? verbs[0]
  const go = (t, p) => { setCell([t, p]); setText(''); setWrong(false) }
  const [t, p] = cell, known = k => right[`${verb?.word}/${k}`]
  const total = verb ? TENSES.reduce((n, _, a) => n + WHO.filter((_, b) => known(`${a}/${b}`)).length, 0) : 0
  const check = () => {
    if (!text.trim()) return
    const [stem, end] = formOf(verb.word, t, p), said = text.trim().toLowerCase()
    if (said !== end && said !== stem + end) { setWrong(true); return }
    setRight({ ...right, [`${verb.word}/${t}/${p}`]: true })
    go(p === 5 ? (t + 1) % 5 : t, (p + 1) % 6)
  }
  const good = /^[a-zñáéíóú]+(ar|er|ir)$/.test(word.trim().toLowerCase())
  const add = () => { if (!good) return; const w = word.trim().toLowerCase(); verbs.add({ word: w, means: means.trim() }); setAt(w); setWord(''); setMeans(''); setAdding(false) }
  const shown = screen.narrow ? [t] : [0, 1, 2, 3, 4]
  return (
    <Col w="fill" pad={screen.narrow ? [18, 22] : [56, 40]} gap={screen.narrow ? 18 : 28}>
      <Row w="fill" gap={18} align="end" wrap={screen.narrow}>
        {verb ? <Col grow minW={240} gap={4}>
          <Text font="title" size={screen.narrow ? 58 : 104} weight={500} leading={0.95}>{verb.word.slice(0, -2)}<Text color="accent">{verb.word.slice(-2)}</Text></Text>
          <Text italic size="lg" color="muted">{verb.means || 'no meaning written yet'}, a regular verb in -{verb.word.slice(-2)}</Text>
        </Col> : <Text grow size="title">No verbs yet</Text>}
        <Choice value={mode} options={[{ value: 'read', label: 'Read' }, { value: 'write', label: 'Write the endings' }]} onChange={m => { setMode(m); go(t, p) }} />
      </Row>
      <Row w="fill" gap={screen.narrow ? 14 : 22} wrap border="text" borders="tb" pad={[0, 10]}>
        {verbs.map(v => <Text key={v.id} size="lg" italic={v.word !== verb?.word} weight={v.word === verb?.word ? 700 : 400} color={v.word === verb?.word ? 'text' : 'muted'} onPress={() => setAt(v.word)}>{v.word}</Text>)}
        <Button size="sm" kind="quiet" icon="plus" onPress={() => setAdding(true)}>Verb</Button>
        {verb && <Button size="sm" kind="quiet" icon="trash" label={`Remove ${verb.word}`} onPress={() => verbs.remove(verb.id)} />}
      </Row>
      {screen.narrow && <Scroll dir="x" w="fill" gap={16}>{TENSES.map(([name], i) => <Col key={name} gap={4} minH={34} onPress={() => go(i, 0)}><Text weight={i === t ? 700 : 400} color={i === t ? 'accent' : 'muted'}>{name}</Text></Col>)}</Scroll>}
      {verb && <Grid cols={screen.narrow ? [112, 'fill'] : [124, 'fill', 'fill', 'fill', 'fill', 'fill']} gap={0}>
        {!screen.narrow && <Text> </Text>}
        {!screen.narrow && TENSES.map(([name, eg]) => <Col key={name} gap={0} pad={[0, 0, 12, 0]}><Text weight={700} size="lg">{name}</Text><Text size="sm" italic color="muted">{eg}</Text></Col>)}
        {WHO.map((who, b) => <Fragment key={who}>
          <Row h={52} border="line" borders="t"><Text italic color="muted" size={15}>{who}</Text></Row>
          {shown.map(a => {
            const [stem, end] = formOf(verb.word, a, b), on = mode === 'write' && a === t && b === p, seen = mode === 'read' || known(`${a}/${b}`)
            return (
              <Row key={a} h={52} border="line" borders="t" gap={0} pad={[8, 0]} bg={on ? 'accent/10' : undefined} onPress={mode === 'write' ? () => go(a, b) : undefined} label={`${TENSES[a][0]}, ${who}`}>
                <Text size={screen.narrow ? 24 : 21} color="muted">{stem}</Text>
                {seen ? <Text size={screen.narrow ? 24 : 21} weight={700} color="accent">{end}</Text> : <Col w={34} h={24} border={on ? 'accent' : 'line'} borders="b" borderW={2} />}
              </Row>
            )
          })}
        </Fragment>)}
      </Grid>}
      {verb && mode === 'write' && <Row w="fill" gap={14} wrap enter="fade">
        <Text italic size="lg">{TENSES[t][0].toLowerCase()}, {WHO[p]}: {formOf(verb.word, t, p)[0]}-</Text>
        <Input w={150} value={text} onChange={v => { setText(v); setWrong(false) }} onEnter={check} placeholder="ending" focus />
        <Button kind="primary" onPress={check}>Check</Button>
        <Text color={wrong ? 'bad' : 'muted'} grow>{wrong ? `Not quite. It is -${formOf(verb.word, t, p)[1]}; write it once.` : `${total} of 30 written`}</Text>
      </Row>}
      <Dialog open={adding} title="Add a regular verb" onClose={() => setAdding(false)} actions={<Button kind="primary" off={!good} onPress={add}>Add</Button>}>
        <Field label="Infinitive" value={word} onChange={setWord} placeholder="cantar" error={word && !good ? 'It ends in -ar, -er or -ir' : undefined} help="Irregular verbs such as ser or tener do not follow these tables." focus />
        <Field label="Meaning" value={means} onChange={setMeans} placeholder="to sing" onEnter={add} />
      </Dialog>
    </Col>
  )
}
