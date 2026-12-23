export const page = { title: 'House style', icon: 'book', about: 'Your rules of spelling and tone, and a page that checks them', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f1f1f1', line: '#111111', text: '#111111', muted: '#666666', accent: '#e3231b', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 0, card: 0 } } }
export const samples = { './rules': [
  ['email', 'e-mail', 'One word since about 2010.'], ['about', 'approximately', 'Nobody has ever said it aloud by choice.'], ['use', 'utilise', 'Unless you mean to use it for something it was not made for.'], ['fewer than', 'less than', 'With things you can count. Keep less for time, money and distance.'],
  ['help', 'facilitate', ''], ['more than', 'in excess of', 'Shorter, and nobody wonders what was in excess.'], ['to', 'in order to', 'The first two words never carry anything.'], ['now', 'at this point in time', ''], ['website', 'web site', 'Lower case, one word.'], ['sent', 'reached out', 'Say what was done: wrote, rang, sent.'],
].map(([yes, no, why]) => ({ yes, no, why })) }
const DRAFT = 'We reached out to approximately forty members by e-mail in order to understand how they utilise the reading room. At this point in time, less than a third book a desk before they come.'
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export default function HouseStyle() {
  const rules = useRecords('./rules')
  const [text, setText] = useSaved('text', DRAFT)
  const [edit, setEdit] = useState(false)
  const [open, setOpen] = useState(null)
  const set = [...rules].sort((a, b) => a.yes.toLowerCase() < b.yes.toLowerCase() ? -1 : 1), live = rules.filter(r => r.no.trim() && r.no.trim().toLowerCase() !== r.yes.trim().toLowerCase())
  const re = live.length ? new RegExp('\\b(' + [...live].sort((a, b) => b.no.length - a.no.length).map(r => esc(r.no.trim())).join('|') + ')(?![A-Za-z])', 'gi') : null
  const ruleOf = w => live.find(r => r.no.trim().toLowerCase() === w.toLowerCase()), cased = (w, y) => /^[A-Z]/.test(w) ? y[0].toUpperCase() + y.slice(1) : y
  const hits = re ? [...text.matchAll(re)] : [], bits = []
  let from = 0
  for (const m of hits) { bits.push(text.slice(from, m.index), m); from = m.index + m[0].length }
  bits.push(text.slice(from))
  const fix = m => { const r = ruleOf(m[0]); if (r?.yes) setText(text.slice(0, m.index) + cased(m[0], r.yes) + text.slice(m.index + m[0].length)) }
  const fixAll = () => re && setText(text.replace(re, w => { const r = ruleOf(w); return r?.yes ? cased(w, r.yes) : w }))
  const add = () => { const blank = rules.find(r => !r.yes && !r.no); setOpen(blank ? blank.id : rules.add({ yes: '', no: '', why: '' })) }
  const Side = screen.narrow ? Col : Row, white = { color: 'onAccent' }
  return (
    <Side w="fill" minH={screen.height} align="stretch" gap={0}>
      <Col w={screen.narrow ? 'fill' : 560} bg="accent" pad={screen.narrow ? [22, 26] : [44, 40]} gap={screen.narrow ? 22 : 34} justify="between">
        <Text {...white} size={screen.narrow ? 76 : 168} weight={700} leading={0.86} track={screen.narrow ? -4 : -10}>{hits.length}</Text>
        <Col w="fill" gap={18}>
          {edit ? <Entry focus {...white} lines={screen.narrow ? 9 : 8} size={screen.narrow ? 20 : 26} value={text} onChange={setText} label="Your text" placeholder="Paste what you have written" />
            : <Text {...white} size={screen.narrow ? 20 : 26} leading={1.4} weight={500} onPress={hits.length ? undefined : () => setEdit(true)}>{text ? bits.map((b, i) => typeof b === 'string' ? <Text key={i}>{b}</Text> : <Text key={i} bg="#111111" color="#ffffff" onPress={() => fix(b)}>{b[0]}</Text>) : 'Press to paste what you have written.'}</Text>}
          <Text {...white} size={15}>{hits.length ? 'Press a black word to put it right.' : text ? 'Nothing here breaks a rule.' : 'An empty page breaks no rules.'}</Text>
          <Row gap={8} wrap><Button bg="#ffffff" color="#111111" border="#ffffff" onPress={() => setEdit(!edit)}>{edit ? 'Check it' : 'Edit the text'}</Button>{hits.length > 1 && <Button bg="accent" color="onAccent" border="onAccent" onPress={fixAll}>Fix all {hits.length}</Button>}<Button bg="accent" color="onAccent" border="accent" icon="copy" label="Copy the text" onPress={() => app.copy(text)} /></Row>
        </Col>
      </Col>
      <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} pad={screen.narrow ? [22, 22] : [44, 40]} gap={0}>
        <Row w="fill" gap={12} pad={[0, 0, 14, 0]}><Text w={screen.narrow ? 120 : 190} size={15} weight={600}>Write</Text><Text grow size={15} weight={600}>Not</Text><Icon name="plus" size={20} label="Add a rule" onPress={add} /></Row>
        {set.map(r => open === r.id ? (
          <Col key={r.id} w="fill" bg="raised" pad={[14, 14]} gap={10} border="line" borders="t" borderW={2}>
            <Row w="fill" gap={8}><Input grow placeholder="Write" value={r.yes} onChange={yes => rules.put(r.id, { yes })} /><Input grow placeholder="Not" value={r.no} onChange={no => rules.put(r.id, { no })} /></Row>
            <Input placeholder="Why, in a line" value={r.why} onChange={why => rules.put(r.id, { why })} />
            <Row w="fill" gap={8}><Button kind="primary" onPress={() => setOpen(null)}>Done</Button><Space /><Button kind="quiet" icon="trash" onPress={() => { rules.remove(r.id); setOpen(null) }}>Remove</Button></Row>
          </Col>
        ) : (
          <Row key={r.id} w="fill" gap={12} pad={[0, 11]} border="line" borders="t" align="start" onPress={() => setOpen(r.id)} label={`Rule: ${r.yes}`}>
            <Text w={screen.narrow ? 120 : 190} size={screen.narrow ? 19 : 23} weight={700} leading={1.2}>{r.yes || '…'}</Text>
            <Col grow gap={3}><Text size={screen.narrow ? 17 : 19} color="muted" strike leading={1.3}>{r.no || '…'}</Text>{!!r.why && <Text size={14} leading={1.4}>{r.why}</Text>}</Col>
            {hits.some(m => ruleOf(m[0])?.id === r.id) && <Col w={12} h={12} bg="accent" />}
          </Row>))}
        {!set.length && <Text size={20}>No rules. The first is whichever word you argued about last.</Text>}
      </Col>
    </Side>
  )
}
