export const page = { title: 'Spines', icon: 'columns', about: 'Your bookcase, drawn spine by spine', style: {
  dark: true, colors: { bg: '#17332c', surface: '#1f4239', raised: '#2a5147', line: '#3b6257', text: '#f1ead9', muted: '#a9bfb3', accent: '#e8b64c', onAccent: '#17332c' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 4, card: 4 } } }
const CLOTH = ['#8c2f2b', '#d9cdb1', '#24405f', '#c9812e', '#3f4a3a', '#e6e0d2', '#5e3650', '#17191b', '#6f8f9c', '#b5523b']
const SIZES = { Small: 178, Middle: 204, Tall: 226 }
export const samples = { './books': [
  ['Emma', 'Austen', 474, 'Small', 1], ['Bleak House', 'Dickens', 989, 'Middle', 0], ['Dracula', 'Stoker', 418, 'Small', 7], ['Villette', 'Brontë', 573, 'Middle', 6], ['The Waves', 'Woolf', 228, 'Tall', 8], ['Ulysses', 'Joyce', 933, 'Tall', 2],
  ['Germinal', 'Zola', 532, 'Middle', 4], ['Dubliners', 'Joyce', 207, 'Small', 5], ['Nostromo', 'Conrad', 464, 'Middle', 9], ['Orlando', 'Woolf', 263, 'Middle', 3], ['Anna Karenina', 'Tolstoy', 838, 'Tall', 0], ['Cranford', 'Gaskell', 218, 'Small', 1],
  ['Hunger', 'Hamsun', 232, 'Middle', 7], ['The Trial', 'Kafka', 255, 'Tall', 5], ['Smoke', 'Turgenev', 244, 'Middle', 2], ['Kim', 'Kipling', 368, 'Small', 9], ['Jane Eyre', 'Brontë', 532, 'Middle', 4], ['Silas Marner', 'Eliot', 221, 'Small', 3], ['The Odyssey', 'Homer', 541, 'Tall', 6], ['Persuasion', 'Austen', 249, 'Small', 8],
  ['Oblomov', 'Goncharov', 586, 'Middle', 7], ['Walden', 'Thoreau', 352, 'Small', 4], ['The Idiot', 'Dostoevsky', 656, 'Tall', 9], ['Mrs Dalloway', 'Woolf', 194, 'Middle', 5], ['Typhoon', 'Conrad', 206, 'Small', 2], ['Middlemarch', 'Eliot', 880, 'Tall', 1], ['Nana', 'Zola', 470, 'Middle', 0],
  ['The Moonstone', 'Collins', 528, 'Middle', 6], ['Candide', 'Voltaire', 144, 'Small', 3], ['Moby-Dick', 'Melville', 654, 'Tall', 7], ['Shirley', 'Brontë', 624, 'Middle', 9], ['Victory', 'Conrad', 385, 'Middle', 8], ['Little Dorrit', 'Dickens', 921, 'Middle', 2],
].map(([title, author, pages, size, cloth], i) => ({ title, author, pages, size, cloth, place: i, lent: i === 9 ? 'Marta' : '' })) }
const thick = b => Math.round(Math.max(22, Math.min(66, 16 + b.pages / 19)))
const pale = c => [1, 5, 8, 3].includes(c)

function Spine({ b, on, onPress }) {
  const w = thick(b), h = SIZES[b.size] ?? 204, ink = pale(b.cloth) ? '#1c1c1a' : '#f0e3c2', letters = b.title.split(' ').reduce((t, w) => t.length + w.length < 15 ? t + ' ' + w : t), size = Math.max(11, Math.min(16, (h - 62) / letters.length / 0.98))
  return (
    <Col h={244} justify="end" pad={[0, 0, on ? 16 : 0, 0]} motion="spring">
      <Col w={w} h={h} bg={{ from: CLOTH[b.cloth], to: CLOTH[b.cloth] + 'd8', angle: 90 }} radius={[2, 2, 0, 0]} align="center" justify="between" pad={[0, 9]} opacity={b.lent ? 0.35 : 1} onPress={onPress} label={`${b.title}, ${b.author}`} tip={`${b.title}, ${b.author}`} shadow={{ x: 2, y: 0, blur: 3, color: '#00000066' }} hover={{ opacity: 0.85 }}>
        <Col w="fill" gap={3}><Col w="fill" h={2} bg={ink} opacity={0.7} /><Col w="fill" h={1} bg={ink} opacity={0.7} /></Col>
        <Text w={w} size={size} weight={600} color={ink} align="center" leading={0.98} font={b.cloth % 3 ? 'sans' : 'serif'}>{[...letters.toUpperCase()].join('\n')}</Text>
        <Col w="fill" h={2} bg={ink} opacity={0.7} />
      </Col>
    </Col>
  )
}
export default function Spines() {
  const books = useRecords('./books')
  const [by, setBy] = useSaved('order', 'place')
  const [open, setOpen] = useState(null)
  const book = books.get(open), room = screen.width - (screen.narrow ? 36 : 120)
  const sorted = by === 'size' ? [...books].sort((a, b) => SIZES[b.size] - SIZES[a.size] || b.pages - a.pages) : books.by(by), shelves = [[]]
  let used = 0
  for (const b of sorted) { if (used + thick(b) + 3 > room) { shelves.push([]); used = 0 } shelves.at(-1).push(b); used += thick(b) + 3 }
  while (shelves.length < 2) shelves.push([])
  const put = f => books.put(book.id, f), metres = books.reduce((n, b) => n + b.pages * 0.0055 + 0.4, 0) / 100
  const add = () => setOpen(books.add({ title: 'New book', author: '', pages: 300, size: 'Middle', cloth: books.length % CLOTH.length, place: books.length, lent: '' }))
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [20, 18, 300, 18] : [30, 60, 170, 60]} gap={0}>
      <Row w="fill" gap={16} align="end" wrap pad={[0, 0, 8, 0]}>
        <Text grow minW={230} font="title" size={screen.narrow ? 28 : 38} leading={1.1}>{books.length} book{books.length === 1 ? '' : 's'}, {metres.toFixed(2)} metres</Text>
        <Choice value={by} onChange={setBy} options={[{ value: 'place', label: 'As placed' }, { value: 'author', label: 'Author' }, { value: 'cloth', label: 'Cloth' }, { value: 'size', label: 'Height' }]} />
        <Button kind="primary" icon="plus" onPress={add}>Add</Button>
      </Row>
      {shelves.map((s, i) => (
        <Col key={i} w="fill" gap={0}>
          <Row w="fill" h={246} gap={3} align="end" pad={[6, 0]}>{s.map(b => <Spine key={b.id} b={b} on={b.id === open} onPress={() => setOpen(open === b.id ? null : b.id)} />)}</Row>
          <Col w="fill" h={12} bg={{ from: '#a5794a', to: '#7c5630' }} shadow={{ y: 8, blur: 12, color: '#00000066' }} />
        </Col>))}
      {!books.length && <Text color="muted">An empty case. Add the book nearest to you.</Text>}
      {book && (
        <Layer place="bottom">
          <Row w={screen.width} bg="surface" border="accent" borders="t" borderW={3} pad={screen.narrow ? [18, 16] : [60, 20]} gap={screen.narrow ? 12 : 28} wrap enter="rise">
            <Col grow minW={screen.narrow ? 330 : 260} gap={0}><Entry size={26} font="didone" value={book.title} onChange={title => put({ title })} label="Title" placeholder="Title" /><Entry size={16} color="muted" value={book.author} onChange={author => put({ author })} label="Author" placeholder="Author" /></Col>
            <Row gap={8}><Input w={76} type="number" value={String(book.pages)} onChange={v => put({ pages: Math.max(1, Math.round(+v) || 1) })} label="Pages" /><Text size={14} color="muted">pages</Text><Choice value={book.size} options={Object.keys(SIZES)} onChange={size => put({ size })} /></Row>
            <Row gap={5}>{CLOTH.map((c, i) => <Col key={c} w={screen.narrow ? 28 : 22} h={34} bg={c} radius={2} border={book.cloth === i ? 'accent' : 'line'} borderW={book.cloth === i ? 3 : 1} onPress={() => put({ cloth: i })} label={`Cloth ${i + 1}`} />)}</Row>
            <Row gap={6}><Input w={150} icon="user" placeholder="Lent to" value={book.lent} onChange={lent => put({ lent })} /><Button kind="quiet" icon="trash" label="Remove book" onPress={() => { books.remove(book.id); setOpen(null) }} /><Button kind="quiet" icon="chevron-down" label="Put back" onPress={() => setOpen(null)} /></Row>
          </Row>
        </Layer>)}
    </Col>
  )
}
