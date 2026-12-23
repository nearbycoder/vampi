export const page = { title: 'By heart', icon: 'feather', about: 'A poem that fades as you learn it', style: {
  dark: false, colors: { bg: '#fcfbf9', surface: '#ffffff', raised: '#f0ede7', line: '#dfdad0', text: '#1c1a17', muted: '#8a8377', accent: '#1c1a17', onAccent: '#fcfbf9', bad: '#b5402a' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 999, card: 4 }, sizes: { md: 16 } } }

export const samples = { './poems': [
  { title: 'The Tyger', by: 'William Blake, 1794', level: 2, text: 'Tyger Tyger, burning bright,\nIn the forests of the night;\nWhat immortal hand or eye,\nCould frame thy fearful symmetry?\n\nIn what distant deeps or skies,\nBurnt the fire of thine eyes?\nOn what wings dare he aspire?\nWhat the hand, dare seize the fire?' },
  { title: 'Fire and Ice', by: 'Robert Frost, 1920', level: 0, text: 'Some say the world will end in fire,\nSome say in ice.\nFrom what I\'ve tasted of desire\nI hold with those who favor fire.\nBut if it had to perish twice,\nI think I know enough of hate\nTo say that for destruction ice\nIs also great\nAnd would suffice.' },
  { title: 'Hope', by: 'Emily Dickinson, about 1861', level: 1, text: '"Hope" is the thing with feathers -\nThat perches in the soul -\nAnd sings the tune without the words -\nAnd never stops - at all -' }] }

const LEVELS = ['Whole', 'A few gaps', 'Half', 'First letters', 'Blank']
// Every word gets its own steady number, so the same gaps come back each time.
const lot = i => (i * 7919 + 13) % 97 / 97
const hidden = (level, i, w) => !/\w/.test(w) ? null : level === 1 ? (lot(i) < 0.22 && w.length > 3 ? 'all' : null) : level === 2 ? (lot(i) < 0.55 ? 'all' : null) : level === 3 ? 'first' : level === 4 ? 'all' : null

export default function ByHeart() {
  const poems = useRecords('./poems')
  const [at, setAt] = useSaved('poem', null)
  const [seen, setSeen] = useState({})
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const p = poems.get(at) ?? poems[0], level = p?.level ?? 0
  const lines = (p?.text ?? '').split('\n')
  const to = l => { poems.put(p.id, { level: Math.max(0, Math.min(4, l)) }); setSeen({}) }
  useKey('right', () => p && to(level + 1)); useKey('left', () => p && to(level - 1))
  const add = () => { if (body.trim()) { setAt(poems.add({ title: title.trim() || 'Untitled', by: '', level: 0, text: body.trim() })); setTitle(''); setBody(''); setAdding(false); setSeen({}) } }
  let n = -1
  const size = screen.narrow ? 21 : lines.length > 14 ? 23 : 30, peeks = Object.keys(seen).length
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={34} pad={screen.narrow ? [22, 24] : [0, 44]}>
      <Row w="fill" pad={[screen.narrow ? 0 : 150, 0]} gap={20} align="start">
        <Scroll dir="x" grow gap={24}>{poems.map(x => <Text key={x.id} italic={x.id !== p?.id} color={x.id === p?.id ? 'text' : 'muted'} lines={1} onPress={() => { setAt(x.id); setSeen({}) }}>{x.title}</Text>)}</Scroll>
        <Icon name="plus" size={18} label="Add a poem" onPress={() => setAdding(true)} />
        {p && <Icon name="trash" size={18} color="muted" label="Remove this poem" onPress={() => { poems.remove(p.id); setSeen({}) }} />}
      </Row>
      {p ? <Col gap={0} pad={[screen.narrow ? 0 : 150, 0]} w="fill">
        <Text size={screen.narrow ? 34 : 54} weight={400} italic leading={1.1}>{p.title}</Text>
        <Text color="muted" size="sm">{p.by}</Text>
        <Space h={screen.narrow ? 20 : 30} />
        {lines.map((l, i) => l.trim() === '' ? <Space key={i} h={size} /> : <Row key={i} w="fill" wrap gap={size * 0.27} minH={size * 1.5}>
          {l.split(' ').map((w, j) => {
            n++
            const k = n, how = seen[k] ? null : hidden(level, k, w), [, a, core, z] = w.match(/^([^\w]*)(.*?)([^\w]*)$/)
            if (!how) return <Text key={j} size={size} leading={1.4} color={seen[k] ? 'bad' : 'text'}>{w}</Text>
            return <Row key={j} gap={0} align="end" onPress={() => setSeen({ ...seen, [k]: true })} label="Peek at this word">
              <Text size={size} leading={1.4}>{a}{how === 'first' ? core[0] : ''}</Text>
              <Col w={Math.max(10, (core.length - (how === 'first' ? 1 : 0)) * size * 0.43)} h={size * 1.06} border="muted" borders="b" borderW={1} />
              <Text size={size} leading={1.4}>{z}</Text>
            </Row>
          })}
        </Row>)}
      </Col> : <Empty icon="feather" title="No poem yet">Add one you would like to know by heart.</Empty>}
      {p && <Col w="fill" gap={14} pad={[screen.narrow ? 0 : 150, 0]}>
        <Row w="fill" gap={0} align="end">
          {LEVELS.map((name, i) => <Col key={name} grow gap={8} onPress={() => to(i)} label={name}>
            {!screen.narrow && <Text size="sm" color={i === level ? 'text' : 'muted'} weight={i === level ? 700 : 400}>{name}</Text>}
            <Col w="fill" h={i <= level ? 4 : 1} bg={i <= level ? 'text' : 'line'} motion="smooth" />
          </Col>)}
        </Row>
        <Row w="fill" gap={12} wrap minH={40}>
          <Text grow minW={150} color="muted">{screen.narrow ? `${LEVELS[level]}. ` : ''}{peeks ? `${peeks} ${peeks === 1 ? 'peek' : 'peeks'}` : level === 4 ? 'Say it all, then tap to check' : level ? 'Tap a gap to peek' : 'Read it aloud twice'}</Text>
          {level > 0 && <Button onPress={() => to(level - 1)}>More words</Button>}
          {level < 4 ? <Button kind="primary" onPress={() => to(level + 1)}>Fewer words</Button> : <Button kind="primary" onPress={() => { poems.put(p.id, { level: 0 }); setSeen({}) }}>Start again</Button>}
        </Row>
      </Col>}
      <Dialog open={adding} w={520} title="A poem to learn" onClose={() => setAdding(false)} actions={<Button kind="primary" off={!body.trim()} onPress={add}>Keep it</Button>}>
        <Field label="Title" value={title} onChange={setTitle} placeholder="Sonnet 18" />
        <Field label="Lines" value={body} onChange={setBody} lines={8} placeholder="One line of the poem on each line" />
      </Dialog>
    </Col>
  )
}
