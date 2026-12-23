export const page = { title: 'Spine Finder', icon: 'book', about: 'Type a word and the right books step out of the shelf', style: {
  dark: false, colors: { bg: '#eadfca', surface: '#f7f0e1', raised: '#dccdb1', line: '#b59f7a', text: '#2b1d12', muted: '#6e5a42', accent: '#7a2e1d', onAccent: '#f7f0e1', wood: '#6b4526', deep: '#4b2f19' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 2, card: 2 }, control: { h: 38, touch: 46, pad: 16 } } }
const B = (title, by, topic, price, n, ink, h, w) => ({ title, by, topic, price, n, ink, h, w })
export const samples = { './books': [
  B('The Salt Roads North', 'I. Halvorsen', 'Travel', 22, 3, '#2f4a5a', 0.92, 40), B('Small Harbours', 'Cora Penn', 'Travel', 16, 1, '#c7a14a', 0.76, 30), B('A Year of Ferries', 'T. Okoro', 'Travel', 19, 2, '#7a2e1d', 0.84, 34), B('Maps for the Lost', 'Ana Brandão', 'Travel', 28, 0, '#e9e0cc', 0.97, 46), B('Slow Trains East', 'J. Whitlock', 'Travel', 14, 4, '#3f5a3d', 0.72, 32),
  B('Bread and Weather', 'M. Lindgren', 'Cooking', 32, 2, '#b8683a', 0.95, 52), B('One Pan, Four Seasons', 'R. Castel', 'Cooking', 24, 5, '#e6d3a8', 0.88, 38), B('The Pickle Book', 'Hana Mori', 'Cooking', 18, 1, '#51683a', 0.74, 32), B('Broth', 'D. Achebe', 'Cooking', 21, 2, '#1f2a33', 0.82, 28),
  B('The Clockmaker’s Winter', 'E. Varga', 'Novels', 13, 6, '#26345c', 0.8, 40), B('Nine Letters to Ruth', 'P. Delorme', 'Novels', 12, 2, '#cf8f86', 0.74, 30), B('Low Water', 'S. Amsel', 'Novels', 15, 3, '#5c7d86', 0.83, 34), B('The Orchard Verdict', 'G. Tanaka', 'Novels', 14, 1, '#8c2f39', 0.78, 38), B('Everyone at the Table', 'L. Moreau', 'Novels', 16, 4, '#e2c46c', 0.86, 42), B('Glasshouse', 'I. Noor', 'Novels', 11, 0, '#40563f', 0.72, 28),
  B('How Rivers Think', 'K. Asante', 'Nature', 25, 2, '#345b63', 0.9, 38), B('Moss', 'F. Rhys', 'Nature', 17, 3, '#6d7f3f', 0.72, 26), B('The Weight of Birds', 'O. Lindqvist', 'Nature', 20, 2, '#d9cdb4', 0.85, 34), B('Tides, an Almanac', 'C. Penn', 'Nature', 12, 5, '#20364d', 0.78, 30), B('Beetles of the Wood', 'V. Hart', 'Nature', 30, 1, '#7b4a24', 0.96, 48)] }
const TOPICS = ['Novels', 'Travel', 'Nature', 'Cooking', 'Other'], pale = c => parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.6 + parseInt(c.slice(5, 7), 16) * 0.1 > 150
const spine = t => t.replace(/[’,]s?/g, '').split(' ').sort((a, b) => b.length - a.length)[0].toUpperCase()
const PAINTS = ['#2f4a5a', '#7a2e1d', '#c7a14a', '#3f5a3d', '#26345c', '#8c2f39']

export default function SpineFinder() {
  const books = useRecords('./books')
  const [q, setQ] = useState('')
  const [at, setAt] = useState(null)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, words = q.toLowerCase().split(/\s+/).filter(Boolean), hit = b => words.every(w => `${b.title} ${b.by} ${b.topic}`.toLowerCase().includes(w))
  const found = words.length ? books.filter(hit) : [], cur = books.get(at) ?? (found.length === 1 ? found[0] : null)
  const shelves = TOPICS.map(t => books.where({ topic: t }).by('by')).filter(l => l.length), sh = narrow ? 158 : Math.max(150, Math.min(250, (screen.height - 236) / Math.ceil(shelves.length / 2)))
  const save = () => { if (!form.title.trim()) return; const i = books.length; setAt(books.add({ title: form.title.trim(), by: form.by.trim() || 'Unknown', topic: form.topic, price: Math.max(0, parseFloat(form.price) || 0), n: 1, ink: PAINTS[i % 6], h: 0.72 + (i * 7 % 5) / 20, w: 30 + i * 5 % 14 })); setForm(null); setQ('') }
  const Shelf = ({ list }) => (
    <Col w="fill" gap={0}>
      <Scroll dir="x" w="fill" h={sh} gap={2} align="end" pad={[narrow ? 16 : 22, 0]}>
        {list.map(b => { const on = words.length ? hit(b) : b.id === at, quiet = words.length && !on, hgt = Math.round(b.h * (sh - 30)), ink = pale(b.ink) ? '#2b1d12' : '#f7f0e1', bw = Math.round(b.w * (narrow ? 1.45 : 2)), word = spine(b.title), step = Math.min(narrow ? 15 : 21, (hgt - 32) / word.length, bw * 0.5); return (
          <Col key={b.id} h={sh} w={bw} justify="end" pad={[0, 0, on ? 16 : 0, 0]} motion="spring" opacity={quiet ? 0.32 : b.n ? 1 : 0.6} onPress={() => setAt(b.id)} label={`${b.title}, ${b.by}`}>
            <Draw w={bw} h={hgt}>
              <Rect x={0} y={0} w={bw} h={hgt} r={2} fill={b.ink} /><Rect x={0} y={0} w={4} h={hgt} fill="#000000" opacity={0.12} />
              <Line x1={5} x2={bw - 5} y1={12} y2={12} stroke={ink} strokeW={1} opacity={0.7} /><Line x1={5} x2={bw - 5} y1={hgt - 14} y2={hgt - 14} stroke={ink} strokeW={1} opacity={0.7} />
              {Array.from(spine(b.title)).slice(0, Math.floor((hgt - 30) / step)).map((c, i) => <Label key={i} x={bw / 2} y={14 + step * (i + 0.9)} anchor="center" size={step - 1} weight={600} color={ink} font="serif">{c}</Label>)}
              {!b.n && <Line x1={4} y1={hgt - 4} x2={bw - 4} y2={4} stroke={ink} strokeW={1} opacity={0.5} />}
            </Draw>
          </Col>) })}
      </Scroll>
      <Row w="fill" h={24} bg="wood" pad={[narrow ? 16 : 22, 0]} border="deep" borders="b" borderW={5}><Text size={13} color="#f3e2c3" grow>{list[0].topic}</Text>{words.length > 0 && <Text size={13} color="#f3e2c3">{list.filter(hit).length || ''}</Text>}</Row>
    </Col>
  )
  const facts = cur && (
    <Row w="fill" bg="surface" gap={narrow ? 14 : 26} pad={narrow ? [16, 14] : [26, 18]} enter="rise" align="center" wrap={narrow}>
      <Col grow minW={narrow ? 320 : 0} gap={2}><Text font="title" size={narrow ? 26 : 34} leading={1.15}>{cur.title}</Text><Text color="muted">{cur.by}. {cur.topic}, shelf {TOPICS.indexOf(cur.topic) + 1}, book {books.where({ topic: cur.topic }).by('by').findIndex(b => b.id === cur.id) + 1} from the left</Text></Col>
      <Text size={24} weight={600}>€{cur.price}</Text>
      <Text color={cur.n ? 'text' : 'accent'} w={104}>{cur.n ? `${cur.n} in stock` : 'None left'}</Text>
      <Button kind="primary" off={!cur.n} onPress={() => books.put(cur.id, { n: cur.n - 1 })}>Sell one</Button><Button onPress={() => books.put(cur.id, { n: cur.n + 1 })}>One came in</Button><Button kind="quiet" icon="trash" label="Take it off the shelf" onPress={() => { books.remove(cur.id); setAt(null) }} />
    </Row>
  )
  return (
    <Col w="fill" minH={screen.height} gap={0} justify="between">
      <Row w="fill" gap={20} pad={narrow ? [16, 18] : [48, 28]} align="end">
        <Entry grow font="title" size={narrow ? 34 : 60} h={narrow ? 52 : 84} placeholder="Which book?" label="Find a book" value={q} onChange={v => { setQ(v); setAt(null) }} />
        {words.length > 0 ? <Button kind="quiet" icon="close" label="Clear the search" onPress={() => setQ('')} /> : <Button kind="outline" icon="plus" label="Shelve a book" onPress={() => setForm({ title: '', by: '', topic: 'Novels', price: '' })}>{narrow ? null : 'Shelve a book'}</Button>}
      </Row>
      <Col w="fill" gap={0} justify="end">
        {facts || <Row w="fill" pad={[narrow ? 16 : 48, 12]}><Text color="muted">{words.length ? (found.length ? `${found.length} books step forward. Press one.` : 'Nothing by that name. Try the author, or one word of the title.') : `${books.reduce((a, b) => a + b.n, 0)} books on ${shelves.length} shelves. Try penn, or water.`}</Text></Row>}
        {narrow ? shelves.map(l => <Shelf key={l[0].topic} list={l} />) : <Grid cols={2} gap={[6, 0]}>{shelves.map(l => <Shelf key={l[0].topic} list={l} />)}</Grid>}
      </Col>
      {form && <Dialog title="Shelve a book" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Put it up</Button>}><Field label="Title" value={form.title} onChange={v => setForm({ ...form, title: v })} /><Field label="Author" value={form.by} onChange={v => setForm({ ...form, by: v })} /><Row w="fill" gap={12} align="end"><Select label="Shelf" value={form.topic} options={TOPICS} onChange={v => setForm({ ...form, topic: v })} /><Input grow type="number" placeholder="Price" value={form.price} onChange={v => setForm({ ...form, price: v })} /></Row></Dialog>}
    </Col>
  )
}
