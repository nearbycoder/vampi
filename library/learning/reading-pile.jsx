export const page = { title: 'The pile of read books', icon: 'book', about: 'Every book you finish lies on top of the last', style: {
  dark: false, colors: { bg: '#c9d6cf', surface: '#dfe8e2', raised: '#b6c7be', line: '#93aa9e', text: '#16251f', muted: '#50665b', accent: '#16251f', onAccent: '#e9f0ec' },
  fonts: { body: 'grotesk', title: 'serif' }, radius: { control: 4, card: 8 }, sizes: { md: 15 } } }

const B = (title, by, pages, ago, stars) => ({ title, by, pages, on: today(-ago), stars })
export const samples = { './books': [
  B('Jane Eyre', 'Charlotte Bronte', 532, 330, 5), B('The Time Machine', 'H. G. Wells', 118, 298, 4), B('Things Fall Apart', 'Chinua Achebe', 209, 262, 5), B('Frankenstein', 'Mary Shelley', 280, 230, 4), B('A Room of One\'s Own', 'Virginia Woolf', 112, 201, 4), B('Dune', 'Frank Herbert', 688, 160, 5),
  B('The Old Man and the Sea', 'Ernest Hemingway', 127, 121, 3), B('Persepolis', 'Marjane Satrapi', 341, 96, 5), B('Silent Spring', 'Rachel Carson', 378, 70, 4), B('The Hobbit', 'J. R. R. Tolkien', 310, 41, 4), B('Kindred', 'Octavia E. Butler', 264, 9, 5)] }
const INK = [['#7a2432', '#f3dcc4'], ['#e0b03c', '#2b2110'], ['#22456b', '#e6edf2'], ['#ece4d2', '#33302a'], ['#c65a35', '#fff1e2'], ['#2f5b45', '#e4eedd'], ['#1e1d22', '#d9b46a'], ['#9fb7c9', '#1a2833'], ['#5b3b63', '#f1e3f0']]
const lot = (s, n) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) % n
// A leaf is about a tenth of a millimetre and has two pages; the cover adds two.
const thick = b => b.pages / 2 * 0.1 + 2

export default function ReadingPile() {
  const books = useRecords('./books', { sort: 'on' })
  const [goal, setGoal] = useSaved('goal', 18)
  const [at, setAt] = useState(null)
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [by, setBy] = useState('')
  const [pages, setPages] = useState('')
  const cm = books.reduce((s, b) => s + thick(b), 0) / 10, all = books.reduce((s, b) => s + b.pages, 0), cur = books.get(at)
  const W = screen.narrow ? screen.width : Math.min(700, screen.width * 0.58), wide = W - (screen.narrow ? 86 : 120), floor = 34, H = Math.max(screen.narrow ? 480 : screen.height, 0)
  const total = Math.max(cm * 10, 60), k = Math.min(screen.narrow ? 2.3 : 3.3, (H - floor - 70) / Math.max(total, books.length * 22 / (screen.narrow ? 2.3 : 3.3))), tall = b => Math.max(21, thick(b) * k * (screen.narrow ? 0.9 : 1))
  const n = Number(pages), good = title.trim() && n > 0 && n < 5000
  const add = () => { if (good) { setAt(books.add({ title: title.trim(), by: by.trim(), pages: Math.round(n), on: today(), stars: 0 })); setTitle(''); setBy(''); setPages(''); setAdding(false) } }
  let y = H - floor
  const put = books.map(b => { const h = tall(b); y -= h; const w = wide * (0.74 + lot(b.title, 25) / 100); return { b, h, y, w, x: 14 + (wide - w) / 2 + lot(b.by + b.title, 23) - 11 } })
  const Box = screen.narrow ? Col : Row
  return (
    <Box w="fill" minH={screen.height} gap={0} align="end" justify="between">
      <Col w={screen.narrow ? 'fill' : screen.width - W - 40} h={screen.narrow ? undefined : screen.height} justify="between" gap={18} pad={screen.narrow ? [16, 20, 0, 16] : [44, 0, 44, 56]}>
        <Col gap={2}>
          <Text font="serif" size={screen.narrow ? 72 : 124} weight={400} leading={0.95} track={-3}>{cm.toFixed(1)}<Text size={screen.narrow ? 26 : 40}> cm</Text></Text>
          <Text size={screen.narrow ? 16 : 20}>{books.length} {books.length === 1 ? 'book' : 'books'}, {all.toLocaleString('en-US')} pages</Text>
        </Col>
        {cur ? <Col gap={8} enter="fade" key={cur.id}>
          <Text font="serif" size={screen.narrow ? 24 : 36} leading={1.12}>{cur.title}</Text>
          <Text color="muted">{[cur.by, `${cur.pages} pages`, `finished ${cur.on}`].filter(Boolean).join(', ')}</Text>
          <Row gap={6}>{[1, 2, 3, 4, 5].map(i => <Row key={i} w={30} h={30} radius={15} justify="center" bg={i <= cur.stars ? 'text' : 'surface'} onPress={() => books.put(cur.id, { stars: i === cur.stars ? 0 : i })} label={`${i} of 5`}><Text size="sm" weight={600} color={i <= cur.stars ? 'bg' : 'muted'}>{i}</Text></Row>)}<Button size="sm" kind="quiet" icon="trash" label="Take it off the pile" onPress={() => { books.remove(cur.id); setAt(null) }} /></Row>
        </Col> : !screen.narrow && <Text color="muted" maxW={300}>Tap a spine to see when you read it and what you thought.</Text>}
        <Row gap={12} wrap>
          <Button kind="primary" size="lg" icon="plus" onPress={() => setAdding(true)}>I finished a book</Button>
          <Row gap={6}><Text color="muted">Goal</Text><Stepper value={goal} min={1} max={200} onChange={setGoal} /></Row>
        </Row>
      </Col>
      <Draw w={W} h={H} label="The pile">
        <Rect x={0} y={H - floor} w={W} h={floor} fill="#8a9f93" /><Rect x={0} y={H - floor} w={W} h={3} fill="#6f867a" />
        {Array.from({ length: Math.floor((H - floor) / (k * 50)) }, (_, i) => { const y = H - floor - (i + 1) * k * 50; return <Fragment key={i}><Line x1={W - 40} x2={W - 24} y1={y} y2={y} stroke="muted" strokeW={1} /><Label x={W - 20} y={y} base="middle" size={12} color="muted">{(i + 1) * 5}</Label></Fragment> })}
        <Line x1={W - 32} x2={W - 32} y1={20} y2={H - floor} stroke="muted" strokeW={1} />
        {put.map(({ b, h, y, w, x }) => { const [bg, ink] = INK[lot(b.title, INK.length)], on = b.id === at, s = Math.min(15, h * 0.62), room = Math.floor((w - 60) / (s * 0.56)); return <Fragment key={b.id}>
          <Rect x={x + (on ? -10 : 0)} y={y + 0.8} w={w} h={h - 1.6} r={2.5} fill={bg} motion="spring" onPress={() => setAt(on ? null : b.id)} /><Rect x={x + (on ? -10 : 0) + 10} y={y + 0.8} w={3} h={h - 1.6} fill={ink} opacity={0.55} /><Rect x={x + (on ? -10 : 0) + w - 14} y={y + 0.8} w={3} h={h - 1.6} fill={ink} opacity={0.55} />
          <Label x={x + (on ? -10 : 0) + 24} y={y + h / 2} base="middle" size={s} font={lot(b.by, 2) ? 'serif' : 'condensed'} weight={600} color={ink}>{b.title.slice(0, room)}</Label>
          {b.title.length + b.by.length + 4 < room && <Label x={x + (on ? -10 : 0) + w - 24} y={y + h / 2} anchor="end" base="middle" size={Math.max(11, s * 0.76)} color={ink} opacity={0.85}>{b.by}</Label>}
        </Fragment> })}
        {books.length < goal && <Label x={14 + wide / 2} y={Math.max(16, y - 14)} anchor="center" size={13} color="muted">{`${goal - books.length} more to reach ${goal}`}</Label>}
      </Draw>
      <Dialog open={adding} title="What did you finish" onClose={() => setAdding(false)} actions={<Button kind="primary" off={!good} onPress={add}>Put it on the pile</Button>}>
        <Field label="Title" value={title} onChange={setTitle} placeholder="Middlemarch" focus />
        <Row w="fill" gap={12}><Field grow label="Author" value={by} onChange={setBy} placeholder="George Eliot" /><Field w={110} label="Pages" type="number" value={pages} onChange={setPages} placeholder="880" onEnter={add} /></Row>
      </Dialog>
    </Box>
  )
}
