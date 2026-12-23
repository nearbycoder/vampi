export const page = { title: 'Paperbacks', icon: 'book', about: 'The books in the house, a colour for each kind', style: {
  dark: false, colors: { bg: '#e9e3d5', surface: '#fbf7ec', raised: '#ddd5c3', line: '#c9bfa9', text: '#1d1b18', muted: '#6b6455', accent: '#24479b', onAccent: '#fbf7ec' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 2, card: 2 } } }
const KINDS = { Novel: '#24479b', Crime: '#a8232f', Essays: '#c98a12', Nature: '#2f6d4c', Poetry: '#74386a' }
export const samples = { './books': [
  { title: 'Mrs Dalloway', author: 'Virginia Woolf', kind: 'Novel', pages: 194, at: 194 },
  { title: 'The Hound of the Baskervilles', author: 'Arthur Conan Doyle', kind: 'Crime', pages: 174, at: 61 },
  { title: 'Walden', author: 'Henry David Thoreau', kind: 'Nature', pages: 352, at: 120 },
  { title: 'A Room of One’s Own', author: 'Virginia Woolf', kind: 'Essays', pages: 112, at: 112 },
  { title: 'Leaves of Grass', author: 'Walt Whitman', kind: 'Poetry', pages: 145, at: 0 },
  { title: 'The Moonstone', author: 'Wilkie Collins', kind: 'Crime', pages: 528, at: 0 },
  { title: 'Persuasion', author: 'Jane Austen', kind: 'Novel', pages: 249, at: 249 },
  { title: 'The Peregrine', author: 'J. A. Baker', kind: 'Nature', pages: 191, at: 88 },
  { title: 'Middlemarch', author: 'George Eliot', kind: 'Novel', pages: 880, at: 412 } ] }

const Emblem = ({ kind, ink, size = 34 }) => (
  <Draw w={size} h={size} view={[34, 34]}>
    {kind === 'Novel' && <><Circle cx={17} cy={17} r={12} fill={ink} /><Circle cx={22} cy={13} r={10} fill={KINDS[kind]} /></>}
    {kind === 'Crime' && <><Circle cx={14} cy={14} r={8.5} stroke={ink} strokeW={3} /><Line x1={21} y1={21} x2={30} y2={30} stroke={ink} strokeW={4} /></>}
    {kind === 'Essays' && <Path d="M5 29L25 5l5 5L10 29Z" fill={ink} />}
    {kind === 'Nature' && <Path d="M17 3C29 13 29 24 17 31C5 24 5 13 17 3Z" fill={ink} />}
    {kind === 'Poetry' && [6, 13, 20, 27].map((y, i) => <Line key={y} x1={4} x2={[30, 22, 27, 14][i]} y1={y} y2={y} stroke={ink} strokeW={3} />)}
  </Draw>
)
function Cover({ book, big, onPress }) {
  const h = big ? 400 : 264, read = book.pages ? book.at / book.pages : 0, ink = KINDS[book.kind]
  return (
    <Stack w="fill" h={h} bg={ink} radius={2} clip shadow={{ y: 3, blur: 8, color: '#1d1b1833' }} onPress={onPress} label={book.title} hover={{ shadow: { y: 9, blur: 20, color: '#1d1b1855' } }} motion="smooth">
      <Col w="fill" h="fill">
        <Row w="fill" h={h * 0.2} pad={[14, 0]}><Text color="#fbf7ec" size={big ? 14 : 12} track={2} upper>{book.kind}</Text></Row>
        <Col w="fill" grow bg="surface" pad={[big ? 26 : 14, big ? 26 : 20, 14, 14]} gap={8}>
          <Text size={big ? 34 : book.title.length > 20 ? 17 : 21} weight={700} leading={1.08} lines={4}>{book.title}</Text>
          <Text size={big ? 16 : 13} color="muted" lines={2}>{book.author}</Text>
        </Col>
        <Row w="fill" h={h * 0.24} pad={[0, 22, 0, 14]} justify="between"><Emblem kind={book.kind} ink="#fbf7ec" size={big ? 50 : 32} /><Text size={12} color="#fbf7ec">{read >= 1 ? 'Read' : book.at ? `p. ${book.at}` : book.pages}</Text></Row>
      </Col>
      {read > 0 && <Col x={big ? 30 : 0} y={0} w="fill" h={h * read} align="end" pad={[6, 0]} motion="spring"><Col w={8} h="fill" bg="#f2d9a0" shadow={{ x: 1, y: 1, blur: 2, color: '#00000055' }} /></Col>}
    </Stack>
  )
}
export default function Paperbacks() {
  const books = useRecords('./books')
  const [kind, setKind] = useState(null)
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState(null)
  const shown = kind ? books.where({ kind }) : books, book = open && books.get(open)
  const set = f => books.put(book.id, f)
  const add = () => { if (!draft.title.trim()) return; books.add({ title: draft.title.trim(), author: draft.author.trim() || 'Unknown', kind: draft.kind, pages: Math.max(1, Math.round(+draft.pages) || 200), at: 0 }); setDraft(null) }
  const read = books.filter(b => b.at >= b.pages).length
  return (
    <Col w="fill" align="center" pad={screen.narrow ? [16, 20] : [44, 40]}>
      <Grid maxW={1120} minCol={screen.narrow ? 150 : 168} gap={screen.narrow ? 14 : 20}>
        <Col h={264} justify="between">
          <Col gap={2}><Text size={screen.narrow ? 76 : 92} weight={700} leading={0.86} track={-4}>{books.length}</Text><Text size={15}>paperbacks,</Text><Text size={15}>{read} of them read</Text></Col>
          <Col w="fill">{Object.keys(KINDS).map(k => (
            <Row key={k} w="fill" h={27} gap={8} onPress={() => setKind(kind === k ? null : k)} opacity={kind && kind !== k ? 0.45 : 1}>
              <Col w={kind === k ? 26 : 12} h={12} bg={KINDS[k]} motion="spring" /><Text size={13} grow>{k}</Text><Text size={13} color="muted">{books.where({ kind: k }).length}</Text>
            </Row>))}
          </Col>
        </Col>
        {shown.map(b => <Cover key={b.id} book={b} onPress={() => setOpen(b.id)} />)}
        <Col h={264} border="muted" borderW={1.5} radius={2} align="center" justify="center" gap={8} hover={{ bg: 'raised' }} onPress={() => setDraft({ title: '', author: '', pages: '', kind: kind ?? 'Novel' })} label="Add a book"><Icon name="plus" /><Text size={13}>{shown.length ? 'Add a book' : 'The first of its kind'}</Text></Col>
      </Grid>
      {book && (
        <Layer dim place={screen.narrow ? 'bottom' : 'center'} onClose={() => setOpen(null)}>
          <Row w={screen.narrow ? screen.width : 660} bg="bg" align="stretch" enter="rise">
            {!screen.narrow && <Col w={280}><Cover book={book} big /></Col>}
            <Col grow pad={28} gap={16} justify="center">
              {screen.narrow && <Text size={24} weight={700}>{book.title}</Text>}
              <Col><Text size={64} weight={700} leading={1}>{book.at}</Text><Text color="muted">{book.at >= book.pages ? 'Read to the end' : `of ${book.pages} pages, ${book.pages - book.at} to go`}</Text></Col>
              <Slider value={book.at} max={book.pages} onChange={at => set({ at })} label="Page" />
              <Row gap={8} wrap><Button onPress={() => set({ at: Math.min(book.pages, book.at + 10) })}>10 pages on</Button><Button kind="primary" onPress={() => set({ at: book.pages })}>Finished</Button></Row>
              <Row w="fill" justify="between"><Button kind="quiet" icon="trash" onPress={() => { setOpen(null); books.remove(book.id) }}>Remove</Button><Button kind="quiet" onPress={() => setOpen(null)}>Close</Button></Row>
            </Col>
          </Row>
        </Layer>)}
      {draft && (
        <Dialog title="A new paperback" onClose={() => setDraft(null)} actions={<Button kind="primary" off={!draft.title.trim()} onPress={add}>Put it on the shelf</Button>}>
          <Input focus placeholder="Title" value={draft.title} onChange={title => setDraft({ ...draft, title })} />
          <Row w="fill" gap={8}><Input grow placeholder="Author" value={draft.author} onChange={author => setDraft({ ...draft, author })} /><Input w={100} type="number" placeholder="Pages" value={draft.pages} onChange={pages => setDraft({ ...draft, pages })} /></Row>
          <Row w="fill" gap={6}>{Object.keys(KINDS).map(k => <Col key={k} grow h={56} pad={8} justify="end" bg={KINDS[k]} opacity={draft.kind === k ? 1 : 0.4} onPress={() => setDraft({ ...draft, kind: k })} label={k}><Text size={12} color="#fbf7ec" lines={1}>{k}</Text></Col>)}</Row>
        </Dialog>)}
    </Col>
  )
}
