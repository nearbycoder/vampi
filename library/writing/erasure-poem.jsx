export const page = { title: 'Blackout', icon: 'eye-off', about: 'Find the poem inside somebody else’s page', style: {
  dark: false, colors: { bg: '#d9d6ce', surface: '#f3f0e6', raised: '#c9c5ba', line: '#141414', text: '#141414', muted: '#57544c', accent: '#141414', onAccent: '#f3f0e6' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 0, card: 0 } } }
const TEXTS = {
  'Moby-Dick': 'Call me Ishmael. Some years ago, never mind how long precisely, having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world. It is a way I have of driving off the spleen and regulating the circulation. Whenever I find myself growing grim about the mouth; whenever it is a damp, drizzly November in my soul; whenever I find myself involuntarily pausing before coffin warehouses, and bringing up the rear of every funeral I meet; then, I account it high time to get to sea as soon as I can.',
  'A Tale of Two Cities': 'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way.',
  'Walden': 'I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived. I did not wish to live what was not life, living is so dear; nor did I wish to practise resignation, unless it was quite necessary. I wanted to live deep and suck out all the marrow of life.' }
// Finds these words one after another in the page.
const pick = (text, words) => { let at = -1; const all = text.split(' '); return words.split(' ').map(w => { at = all.findIndex((x, i) => i > at && x.replace(/[.,;:]/g, '') === w); return at }) }
export const samples = { './poems': [{ from: 'Moby-Dick', text: TEXTS['Moby-Dick'], keep: pick(TEXTS['Moby-Dick'], 'Some years having nothing I thought I would see the world growing November in my soul') }, { from: 'Walden', text: TEXTS.Walden, keep: pick(TEXTS.Walden, 'I went to learn when I had not lived') }] }

export default function Blackout() {
  const poems = useRecords('./poems')
  const [open, setOpen] = useSaved('open', null)
  const [peek, setPeek] = useState(false)
  const [own, setOwn] = useState(null)
  const poem = poems.get(open) ?? poems[0], words = poem ? poem.text.split(/\s+/).filter(Boolean) : [], kept = new Set(poem?.keep)
  const tap = i => poems.put(poem.id, { keep: kept.has(i) ? poem.keep.filter(k => k !== i) : [...poem.keep, i].sort((a, b) => a - b) })
  const start = (from, text) => { setOpen(poems.add({ from, text: text.trim(), keep: [] })); setPeek(true); setOwn(null) }
  // Words that stood together stay on one line.
  const lines = (poem?.keep ?? []).filter(i => words[i]).reduce((l, i, n, all) => { const w = words[i].replace(/[.,;:]+$/, ''); if (n && i - all[n - 1] === 1) l[l.length - 1] += ' ' + w; else l.push(w); return l }, [])
  const Side = screen.narrow ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="stretch">
      <Col w={screen.narrow ? 'fill' : 720} bg="surface" pad={screen.narrow ? [22, 26] : [64, 56]} gap={26}>
        <Row w="fill" gap={12}><Text grow size={17} italic>{poem ? `From ${poem.from}` : 'No page yet'}</Text><Button kind="outline" size="sm" icon={peek ? 'eye' : 'eye-off'} onPress={() => setPeek(!peek)}>{peek ? 'Lay the ink' : 'Lift the ink'}</Button></Row>
        <Text size={screen.narrow ? 20 : 26} leading={1.5}>
          {words.map((w, i) => kept.has(i)
            ? <Text key={i} weight={peek ? 700 : 500} underline={peek} onPress={() => tap(i)}>{w + (kept.has(i + 1) ? ' ' : '')}</Text>
            : <Text key={i} color={peek ? 'muted' : 'text'} bg={peek ? undefined : 'text'} onPress={() => tap(i)}>{(kept.has(i - 1) ? ' ' : '') + w + ' '}</Text>)}
        </Text>
        {poem && <Text size={15} color="muted">Press a word to keep it. {kept.size} of {words.length} left standing.</Text>}
      </Col>
      <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} pad={screen.narrow ? [22, 30] : [52, 56]} justify="between" gap={40}>
        <Col gap={2} minH={240}>
          {lines.map((l, i) => <Text key={i} size={screen.narrow ? 28 : 34} leading={1.25}>{l}</Text>)}
          {!lines.length && <Text size={28} color="muted" italic>Nothing but ink so far.</Text>}
          <Space h={18} />
          {poem && <Row gap={8} wrap><Button icon="copy" kind="outline" onPress={() => app.copy(lines.join('\n'))}>Copy the poem</Button><Button kind="quiet" onPress={() => poems.put(poem.id, { keep: [] })}>Clear</Button><Button kind="quiet" icon="trash" onPress={() => { poems.remove(poem.id); setOpen(null) }}>Remove</Button></Row>}
        </Col>
        <Col w="fill" gap={0}>
          {poems.map(p => (
            <Row key={p.id} w="fill" gap={14} pad={[0, 10]} border="line" borders="t" onPress={() => setOpen(p.id)} label={`Page from ${p.from}`}>
              <Draw w={46} h={30}>{Array.from({ length: 5 }, (_, r) => <Rect key={r} x={0} y={r * 6} w={r === 4 ? 28 : 46} h={4} fill="text" />)}{p.keep.slice(0, 5).map((k, n) => <Rect key={n} x={k * 7 % 38} y={n * 6} w={8} h={4} fill="surface" />)}</Draw>
              <Text grow size={16} weight={p.id === poem?.id ? 700 : 400}>{p.from}</Text><Text size={14} color="muted">{p.keep.length} words</Text>
            </Row>))}
          <Row w="fill" gap={8} pad={[0, 14]} border="line" borders="t" wrap>
            <Menu items={Object.entries(TEXTS).map(([k, t]) => ({ label: k, onPress: () => start(k, t) }))}><Row h={36} gap={7} pad={[14, 0]} bg="text"><Icon name="plus" size={16} color="surface" /><Text size={14} color="surface">A fresh page</Text></Row></Menu>
            <Button kind="quiet" onPress={() => setOwn('')}>Paste my own</Button>
          </Row>
        </Col>
      </Col>
      {own !== null && <Dialog title="Your own page" onClose={() => setOwn(null)} actions={<Button kind="primary" off={own.trim().split(/\s+/).length < 5} onPress={() => start('My own page', own)}>Use it</Button>}><Input focus lines={8} value={own} onChange={setOwn} placeholder="A paragraph from a letter, a manual, a newspaper" /></Dialog>}
    </Side>
  )
}
