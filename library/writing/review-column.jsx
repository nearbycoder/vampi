export const page = { title: 'The Reader', icon: 'newspaper', about: 'Your book reviews, set as a newspaper', style: {
  dark: false, colors: { bg: '#fafaf7', surface: '#ffffff', raised: '#ecece6', line: '#111111', text: '#111111', muted: '#5b5b56', accent: '#111111', onAccent: '#fafaf7' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 0, card: 0 } } }
const VERDICTS = ['Keep', 'Lend', 'Leave']
export const samples = { './reviews': [
  { day: today(-2), book: 'The Summer Book', author: 'Tove Jansson', head: 'An island, an old woman, no fuss', verdict: 'Keep', body: 'Very little happens and all of it matters. A grandmother and a child spend a summer on an island small enough to walk round before breakfast, and they argue about God, worms and the correct way to be angry. The mother’s death is mentioned once, in a single line, and then the whole book leans on it.\n\nWhat I admired most is how cross everybody is allowed to be. Nobody learns to be nicer. The chapters stop a sentence before you expect, like someone going indoors without saying good night. I read it slowly and then began it again.' },
  { day: today(-16), book: 'The Moonstone', author: 'Wilkie Collins', head: 'A diamond passes through many hands', verdict: 'Lend', body: 'The steward who tells the first part is the best company in the book, and it never quite recovers when he puts down his pen. But the machinery is superb. Lend it to somebody with a long train journey.' },
  { day: today(-31), book: 'On the Art of Reading', author: 'Arthur Quiller-Couch', head: 'Twelve lectures, two good ones', verdict: 'Leave', body: 'He is right about nearly everything and takes too long about it. The lecture on children is worth copying out. The rest can be left on the train.' },
  { day: today(-48), book: 'Cranford', author: 'Elizabeth Gaskell', head: 'Small economies, large hearts', verdict: 'Keep', body: 'A town run by ladies who save string. I went in for the jokes and was ambushed by Miss Matty and her sovereigns.' } ] }
const MONTHS = 'January February March April May June July August September October November December'.split(' '), DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ')
const dateOf = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`

function Lead({ r, onEdit }) {
  const words = r.body.replaceAll('\n\n', '\n').split(' '), big = r.body[0] ?? '', beside = screen.narrow ? 12 : 16, cols = screen.narrow || words.length < 70 ? 1 : 2
  const first = words.slice(0, beside).join(' ').slice(1), rest = words.slice(beside), half = Math.ceil((rest.length - (cols > 1 ? beside * 0.6 : 0)) / cols), body = { size: 17, leading: 1.5 }
  return (
    <Col w="fill" gap={screen.narrow ? 12 : 18} onPress={onEdit} label={`Edit the review of ${r.book}`}>
      <Text font="didone" weight={700} size={screen.narrow ? 38 : 64} leading={1.04} track={-1}>{r.head || r.book}</Text>
      <Row w="fill" gap={14} border="line" borders="tb" pad={[0, 8]}><Text grow size={16}><Text italic>{r.book}</Text> by {r.author}</Text><Text size={16} weight={700} upper track={2}>{r.verdict}</Text></Row>
      <Grid cols={cols} gap={30}>
        <Col w="fill" gap={2}>
          <Row w="fill" align="start" gap={10}><Text font="didone" weight={900} size={94} leading={0.86}>{big}</Text><Text grow {...body}>{first}</Text></Row>
          <Text {...body}>{rest.slice(0, half).join(' ')}</Text>
        </Col>
        {cols > 1 && <Text {...body}>{rest.slice(half).join(' ')}</Text>}
      </Grid>
    </Col>
  )
}
export default function TheReader() {
  const reviews = useRecords('./reviews').by('-day')
  const [form, setForm] = useState(null)
  const [only, setOnly] = useState(null)
  const shown = only ? reviews.where({ verdict: only }) : reviews, [lead, ...rest] = shown, d = new Date(today() + 'T12:00:00Z'), Side = screen.narrow ? Col : Row
  const save = () => { const { id, ...f } = form; if (!f.book.trim() || !f.body.trim()) return; if (id) reviews.put(id, f); else reviews.add({ ...f, day: today() }); setForm(null) }
  return (
    <Col w="fill" align="center" pad={screen.narrow ? [16, 18] : [56, 26]}>
      <Col w="fill" maxW={1120} gap={screen.narrow ? 18 : 26}>
        <Col w="fill" gap={6}>
          <Row w="fill" gap={12}><Text grow size={14}>{DAYS[d.getUTCDay()]}, {dateOf(today())}</Text><Text size={14} onPress={() => setForm({ book: '', author: '', head: '', verdict: 'Keep', body: '' })} underline>Write a review</Text></Row>
          <Col w="fill" h={4} bg="text" />
          <Text w="fill" align="center" font="didone" weight={900} size={screen.narrow ? 62 : 132} leading={1.02} track={screen.narrow ? -1 : -4}>The Reader</Text>
          <Row w="fill" border="line" borders="tb" pad={[0, 7]} gap={screen.narrow ? 16 : 34} justify="center">
            {[null, ...VERDICTS].map(v => <Text key={v ?? 'all'} size={16} weight={only === v ? 700 : 400} italic={only !== v} onPress={() => setOnly(v)}>{v ?? 'All'} {v ? reviews.where({ verdict: v }).length : reviews.length}</Text>)}
          </Row>
        </Col>
        {lead ? (
          <Side w="fill" align="start" gap={screen.narrow ? 26 : 36}>
            <Col grow={screen.narrow ? undefined : 2.4} w={screen.narrow ? 'fill' : undefined}><Lead r={lead} onEdit={() => setForm(lead)} /></Col>
            <Col grow={screen.narrow ? undefined : 1} w={screen.narrow ? 'fill' : undefined} gap={0} border="line" borders={screen.narrow ? 't' : 'l'} pad={screen.narrow ? 0 : [0, 0, 0, 28]}>
              {rest.map((r, i) => (
                <Col key={r.id} w="fill" gap={5} pad={[i || screen.narrow ? 16 : 0, 0, 16, 0]} border={i ? 'line' : undefined} borders="t" onPress={() => setForm(r)} label={`Edit the review of ${r.book}`}>
                  <Text font="didone" weight={700} size={24} leading={1.12}>{r.head || r.book}</Text>
                  <Text size={15} leading={1.45} lines={5}>{r.body}</Text>
                  <Text size={14} color="muted"><Text italic>{r.book}</Text>, {dateOf(r.day)}. {r.verdict}.</Text>
                </Col>))}
              {!rest.length && <Text size={16} italic color="muted">No other notices in this edition.</Text>}
            </Col>
          </Side>
        ) : <Text w="fill" align="center" size={22} italic color="muted">{only ? `Nothing filed under ${only}.` : 'The presses are waiting for a first review.'}</Text>}
      </Col>
      {form && (
        <Sheet title={form.id ? 'Corrections' : 'A new review'} w={460} onClose={() => setForm(null)}>
          <Input placeholder="Book" value={form.book} onChange={book => setForm({ ...form, book })} /><Input placeholder="Author" value={form.author} onChange={author => setForm({ ...form, author })} />
          <Input placeholder="Headline" value={form.head} onChange={head => setForm({ ...form, head })} />
          <Input lines={11} placeholder="What stayed with you, and what did not" value={form.body} onChange={body => setForm({ ...form, body })} />
          <Choice wide options={VERDICTS} value={form.verdict} onChange={verdict => setForm({ ...form, verdict })} />
          <Row w="fill" gap={8}><Button kind="primary" off={!form.book.trim() || !form.body.trim()} onPress={save}>Print it</Button><Space />{form.id && <Button kind="quiet" icon="trash" onPress={() => { reviews.remove(form.id); setForm(null) }}>Withdraw</Button>}</Row>
        </Sheet>)}
    </Col>
  )
}
