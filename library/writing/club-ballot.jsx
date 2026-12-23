export const page = { title: 'Club ballot', icon: 'users', about: 'The book club votes by rank, and the count is shown', style: {
  dark: false, colors: { bg: '#c8dcd0', surface: '#fbfaf1', raised: '#b4cdbf', line: '#1a2520', text: '#1a2520', muted: '#4c5f55', accent: '#1a2520', onAccent: '#fbfaf1' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 0, card: 0 } } }
export const samples = {
  './books': [['b1', 'The Makioka Sisters', 'Tanizaki', 576], ['b2', 'Train Dreams', 'Johnson', 116], ['b3', 'Middlemarch', 'Eliot', 880], ['b4', 'Kindred', 'Butler', 264], ['b5', 'Pedro Páramo', 'Rulfo', 124]].map(([id, title, author, pages]) => ({ id, title, author, pages })),
  './votes': [['Priya', 'b3', 'b1', 'b4'], ['Tom', 'b2', 'b5', 'b4'], ['Elena', 'b4', 'b1'], ['Marcus', 'b5', 'b2'], ['June', 'b1', 'b4', 'b3'], ['Sam', 'b2', 'b4'], ['Ola', 'b4', 'b2', 'b1']].map(([who, ...ranks]) => ({ who, ranks })) }

// Each round the book with the fewest votes goes, and its votes pass to the next name on those papers.
const countUp = (books, votes) => {
  let left = books.map(b => b.id)
  const rounds = []
  while (left.length) {
    const heaps = Object.fromEntries(left.map(id => [id, 0]))
    for (const v of votes) { const top = v.ranks.find(id => left.includes(id)); if (top) heaps[top]++ }
    const live = Object.values(heaps).reduce((a, b) => a + b, 0), order = [...left].sort((a, b) => heaps[b] - heaps[a]), won = live > 0 && (heaps[order[0]] > live / 2 || left.length === 1) ? order[0] : null
    const firsts = id => votes.filter(v => v.ranks[0] === id).length, low = heaps[order.at(-1)], out = won || !live ? null : left.filter(id => heaps[id] === low).sort((a, b) => firsts(a) - firsts(b) || votes.filter(v => v.ranks.includes(a)).length - votes.filter(v => v.ranks.includes(b)).length)[0]
    rounds.push({ heaps, order, live, won, out })
    if (won || !live) break
    left = left.filter(id => id !== out)
  }
  return rounds
}
export default function ClubBallot() {
  const books = useRecords('./books'), votes = useRecords('./votes')
  const [mine, setMine] = useState([])
  const [who, setWho] = useState('')
  const [form, setForm] = useState(null)
  const [round, setRound] = useState(99)
  const rounds = countUp(books, votes), at = Math.min(round, rounds.length - 1), r = rounds[at], win = rounds.at(-1)?.won, book = id => books.get(id), ranks = mine.filter(id => book(id)), old = votes.find(v => v.who.toLowerCase() === who.trim().toLowerCase())
  const tick = id => setMine(ranks.includes(id) ? ranks.filter(x => x !== id) : [...ranks, id])
  const cast = () => { if (!who.trim() || !ranks.length) return; if (old) votes.put(old.id, { ranks }); else votes.add({ who: who.trim(), ranks }); setMine([]); setWho(''); setRound(99) }
  const add = () => { if (!form.title.trim()) return; books.add({ title: form.title.trim(), author: form.author.trim(), pages: Math.max(1, Math.round(+form.pages) || 200) }); setForm(null) }
  const most = Math.max(1, votes.length), Side = screen.narrow ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="start" justify="center" pad={screen.narrow ? [14, 14, 40, 14] : [44, 48]} gap={screen.narrow ? 28 : 60}>
      <Col w={screen.narrow ? 'fill' : 470} bg="surface" pad={screen.narrow ? [16, 20] : [30, 30]} gap={0} shadow={{ y: 10, blur: 26, color: '#1a252044' }}>
        <Row w="fill" justify="between" pad={[0, 0, 12, 0]}>{Array.from({ length: 5 }, (_, i) => <Col key={i} w={9} h={9} radius={5} bg="bg" />)}<Text size={14} mono>No. {String(votes.length + 1).padStart(4, '0')}</Text></Row>
        <Col w="fill" border="line" borders="tb" borderW={3} pad={[0, 12]} gap={2}><Text size={screen.narrow ? 25 : 31} weight={700} leading={1.1}>What shall we read next?</Text><Text size={16}>Number the books in the order you want them. As many or as few as you like.</Text></Col>
        {books.map(b => { const n = ranks.indexOf(b.id); return (
          <Row key={b.id} w="fill" gap={14} border="line" borders="b" pad={[0, 10]} minH={64}>
            <Row grow gap={14} onPress={() => tick(b.id)} label={`${b.title}, ${n < 0 ? 'no number' : `number ${n + 1}`}`}><Col grow gap={0}><Text size={20} weight={700} leading={1.2}>{b.title}</Text><Text size={15} color="muted">{[b.author, `${b.pages} pages`].filter(Boolean).join(', ')}</Text></Col>
              <Col w={46} h={46} border="line" borderW={2} align="center" justify="center">{n >= 0 && <Text font="hand" size={42} leading={1} weight={700} color="#2346a8">{n + 1}</Text>}</Col></Row>
          </Row>) })}
        <Row w="fill" gap={8} pad={[0, 14, 0, 0]}><Row grow border="line" borders="b"><Entry grow font="hand" size={28} color="#2346a8" value={who} onChange={setWho} onEnter={cast} label="Your name" placeholder="Sign here" /></Row><Button size="lg" kind="primary" off={!who.trim() || !ranks.length} onPress={cast}>{old ? 'Change my vote' : 'Into the box'}</Button></Row>
        <Row w="fill" pad={[0, 12, 0, 0]} gap={16}><Text size={15} underline onPress={() => setForm({ title: '', author: '', pages: '' })}>Put up another book</Text>{ranks.length > 0 && <Text size={15} underline onPress={() => setMine([])}>Rub out</Text>}</Row>
      </Col>
      <Col grow={!screen.narrow} maxW={560} w={screen.narrow ? 'fill' : undefined} gap={24}>
        <Col gap={2}><Text size={17}>{win ? 'If the box were opened now' : 'The count'}</Text><Text size={screen.narrow ? 38 : 58} weight={700} leading={1.02} track={-1}>{win ? book(win).title : votes.length ? 'No winner yet' : 'The box is empty'}</Text></Col>
        {!!r && votes.length > 0 && <Col w="fill" gap={12}>
          <Row gap={6} wrap>{rounds.map((x, i) => <Row key={i} h={36} pad={[13, 0]} border="line" borderW={2} bg={i === at ? 'accent' : undefined} onPress={() => setRound(i)} label={`Round ${i + 1}`}><Text size={15} weight={700} color={i === at ? 'onAccent' : 'text'}>{i === rounds.length - 1 ? 'Last round' : `Round ${i + 1}`}</Text></Row>)}</Row>
          <Draw w="fill" h={r.order.length * 54 + 10} label="Votes in this round">{({ w }) => { const lane = w / most; return <>
            {r.order.map((id, i) => <Fragment key={id}><Label x={0} y={i * 54 + 15} size={16} weight={id === r.won ? 700 : 400}>{book(id).title}{id === r.out ? ', out after this round' : ''}</Label>
              {Array.from({ length: r.heaps[id] }, (_, k) => <Rect key={k} x={k * lane} y={i * 54 + 22} w={lane - 4} h={20} fill={id === r.won ? 'accent' : id === r.out ? 'raised' : '#5f8a76'} stroke={id === r.out ? 'line' : undefined} strokeW={1.5} motion="smooth" />)}{!r.heaps[id] && <Line x1={0} x2={20} y1={i * 54 + 32} y2={i * 54 + 32} stroke="line" strokeW={2} />}</Fragment>)}
            <Line x1={r.live / 2 * lane - 2} x2={r.live / 2 * lane - 2} y1={0} y2={r.order.length * 54} stroke="line" strokeW={2} dash={[3, 5]} /></> }}</Draw>
          <Text size={16} leading={1.45}>{r.won ? `${r.heaps[r.won]} of ${r.live} papers, more than half.` : r.out ? `Nobody passes the dotted line. ${book(r.out).title} has the fewest, so its papers go to the next name on them.` : ''}</Text>
        </Col>}
        <Row w="fill" gap={8} wrap>{votes.map(v => <Row key={v.id} h={36} pad={[12, 0]} gap={8} bg="raised"><Text size={15}>{v.who}</Text><Icon name="close" size={14} label={`Remove the paper of ${v.who}`} onPress={() => votes.remove(v.id)} /></Row>)}</Row>
      </Col>
      {form && <Dialog title="Another book on the paper" onClose={() => setForm(null)} actions={<Button kind="primary" off={!form.title.trim()} onPress={add}>Add it</Button>}><Input focus placeholder="Title" value={form.title} onChange={title => setForm({ ...form, title })} /><Row w="fill" gap={8}><Input grow placeholder="Author" value={form.author} onChange={author => setForm({ ...form, author })} /><Input w={100} type="number" placeholder="Pages" value={form.pages} onChange={pages => setForm({ ...form, pages })} /></Row>
        {books.length > 2 && <Row w="fill" gap={12} wrap>{books.map(b => <Text key={b.id} size={14} strike color="muted" onPress={() => books.remove(b.id)} label={`Remove ${b.title}`}>{b.title}</Text>)}</Row>}</Dialog>}
    </Side>
  )
}
