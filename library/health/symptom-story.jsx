export const page = { title: 'Symptom story', icon: 'quote', about: 'Say it in one paragraph before you are asked', style: {
  dark: false, colors: { bg: '#f4f1ea', surface: '#ffffff', raised: '#e8e3d7', line: '#d2cbba', text: '#22201c', muted: '#6f695c', accent: '#00695f', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'serif' }, sizes: { sm: 13, md: 15, lg: 18 }, radius: { control: 8, card: 10 } } }

const BLANKS = {
  since: ['How long?', ['two days', 'a week', 'three weeks', 'some months', 'as long as I remember']], what: ['What is it?', ['a dull ache', 'a stabbing pain', 'a pressure', 'numbness', 'dizziness', 'an itch', 'a cough', 'tiredness']],
  where: ['Where?', ['in my lower back', 'in my head', 'in my stomach', 'in my chest', 'in my right knee', 'in both hands', 'all over']], when: ['When is it strongest?', ['in the morning', 'after meals', 'in the evening', 'at night', 'when I move', 'at no special time']],
  lasts: ['How long does it last?', ['a few seconds', 'some minutes', 'about an hour', 'half the day', 'all the time']], worse: ['What makes it worse?', ['Bending', 'Sitting long', 'Cold air', 'Stress', 'Eating', 'Nothing I know of']],
  better: ['What eases it?', ['warmth', 'lying down', 'walking about', 'a painkiller', 'fresh air', 'nothing so far']], level: ['How strong, from 1 to 10?', ['2', '3', '4', '5', '6', '7', '8', '9']],
  stops: ['What does it keep you from?', ['sleeping through', 'working', 'climbing stairs', 'lifting my child', 'nothing much']], fear: ['What worries you about it?', ['that it is getting worse', 'that it comes back', 'nothing in particular', 'that I need an operation']] }
const HINT = { since: 'how long', what: 'what', where: 'where', when: 'when', lasts: 'how long', worse: 'what', better: 'what', level: 'how much', stops: 'doing what', fear: 'what' }
const KEYS = Object.keys(BLANKS), TEXT = ['For ', 'since', ' I have had ', 'what', ' ', 'where', '. It is strongest ', 'when', ' and lasts ', 'lasts', '. ', 'worse', ' makes it worse, ', 'better', ' helps. I would call it a ', 'level', ' out of 10. It keeps me from ', 'stops', '. What worries me is ', 'fear', '.']
export const samples = { './stories': [
  { day: today(-1), said: { since: 'three weeks', what: 'a dull ache', where: 'in my lower back', when: 'in the morning', lasts: 'about an hour', worse: 'Sitting long', better: 'warmth', level: '5' } },
  { day: today(-40), said: { since: 'two days', what: 'a cough', where: 'in my chest', when: 'at night', lasts: 'some minutes', worse: 'Cold air', better: 'fresh air', level: '3', stops: 'sleeping through', fear: 'nothing in particular' } }] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), short = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`

export default function SymptomStory() {
  const stories = useRecords('./stories'), list = stories.by('-day')
  const [id, setId] = useState(null)
  const [at, setAt] = useState('stops')
  const [own, setOwn] = useState('')
  const story = stories.get(id) ?? list[0], said = story?.said ?? {}, narrow = screen.narrow, open = KEYS.filter(k => !said[k]), [ask, words] = BLANKS[at]
  const begin = () => { const blank = list.find(s => !Object.keys(s.said).length); setId(blank ? blank.id : stories.add({ day: today(), said: {} })); setAt('since'); setOwn('') }
  const say = v => { const all = { ...said, [at]: v }; stories.put(story.id, { said: all }); setOwn(''); const i = KEYS.indexOf(at), next = [...KEYS.slice(i + 1), ...KEYS.slice(0, i)].find(k => !all[k]); if (next) setAt(next) }
  const plain = () => TEXT.map(t => (BLANKS[t] ? said[t] ?? '...' : t)).join('')
  const move = by => { setAt(KEYS[(KEYS.indexOf(at) + by + KEYS.length) % KEYS.length]); setOwn('') }
  useKey('right', () => move(1)); useKey('left', () => move(-1))
  return (
    <Col w="fill" minH={screen.height} justify="between">
      <Col w="fill" align="center" pad={narrow ? [18, 20] : [60, 44]} gap={narrow ? 18 : 34}>
        <Row w={narrow ? screen.width - 36 : 960} gap={8} wrap>
          {list.map(s => <Button key={s.id} kind={s.id === story?.id ? 'primary' : 'outline'} onPress={() => { setId(s.id); setOwn('') }}>{short(s.day)}, {(s.said.what ?? 'new').replace(/^an? /, '')}</Button>)}
          <Button kind="quiet" icon="plus" onPress={begin}>New</Button>
          {story && <><Col grow /><Button kind="quiet" icon="copy" onPress={() => app.copy(plain())}>Copy</Button><Button kind="quiet" icon="trash" label="Remove this story" onPress={() => { stories.remove(story.id); setId(null) }} /></>}
        </Row>
        {story ? (
          <Text w={narrow ? screen.width - 36 : 960} font="title" size={narrow ? 25 : 42} leading={narrow ? 1.5 : 1.48} color="text">
            {TEXT.map((t, i) => (BLANKS[t]
              ? <Text key={i} color={at === t ? 'onAccent' : 'accent'} 
                  bg={at === t ? 'accent' : said[t] ? undefined : 'raised'} underline={at !== t} onPress={() => { setAt(t); setOwn('') }}>{said[t] ?? HINT[t]}</Text>
              : <Text key={i}>{t}</Text>))}
          </Text>
        ) : <Empty icon="quote" title="No story yet" action={<Button kind="primary" onPress={begin}>Begin</Button>}>Fill in the gaps one by one. It becomes a paragraph you can read out.</Empty>}
      </Col>
      {story && (
        <Col w="fill" align="center" bg="surface" border="line" borders="t" pad={narrow ? [18, 18] : [60, 28]}>
          <Col w={narrow ? screen.width - 36 : 960} gap={16}>
            <Row w="fill" gap={8}>
              <Text grow size={narrow ? 18 : 22} weight={600}>{ask}</Text>
              <Text size="sm" color="muted">{open.length ? `${open.length} to fill` : 'Complete'}</Text>
              <Button kind="quiet" icon="chevron-left" label="Gap before" onPress={() => move(-1)} /><Button kind="quiet" icon="chevron-right" label="Next gap" onPress={() => move(1)} />
            </Row>
            <Row w="fill" gap={8} wrap>{words.map(w => <Button key={w} kind={said[at] === w ? 'primary' : 'outline'} onPress={() => say(w)}>{w}</Button>)}</Row>
            <Row w="fill" gap={8}><Input grow placeholder="Or in your own words" value={own} onChange={setOwn} onEnter={() => own.trim() && say(own.trim())} /><Button h={narrow ? 44 : 36} off={!own.trim()} onPress={() => say(own.trim())}>Put in</Button></Row>
          </Col>
        </Col>)}
    </Col>
  )
}
