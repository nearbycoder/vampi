export const page = { title: 'Decision Ledger', icon: 'book', about: 'What was decided, why, and what replaced it', style: {
  dark: false, colors: { bg: '#f7f2e6', surface: '#fdfaf2', raised: '#ece4d2', line: '#cfc4ab', text: '#231d14', muted: '#75694f', accent: '#7a1f1f', onAccent: '#fdfaf2' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 2, card: 0 } } }
export const samples = { './decisions': [
  { id: '7', n: 7, date: today(-141), title: 'One price for every country', why: 'Eleven price lists took two days a month to keep in step, and customers compared them in public.', so: 'Margins fall in Switzerland. Finance reports in euros only.', who: 'Ruth, Daniel', by: '11' },
  { id: '8', n: 8, date: today(-118), title: 'We stop printing the catalogue', why: 'It cost more than the orders it brought in for three years running.', so: 'The studio moves one person to photography. Ninety customers are told by letter.', who: 'Ruth, Noor' },
  { id: '9', n: 9, date: today(-77), title: 'Returns are free for thirty days', why: 'Fear of a bad fit is the first reason people give for leaving the basket.', so: 'We carry about four per cent more returns. Reviewed after a season.', who: 'Noor, Daniel, Ilse' },
  { id: '10', n: 10, date: today(-40), title: 'The workshop stays in Ghent', why: 'Moving saves a fifth on rent, and would lose half the people who know how the lasts are made.', so: 'We renew for six years and rent the second floor out.', who: 'Ruth, Ilse' },
  { id: '11', n: 11, date: today(-12), title: 'Two prices: inside and outside the union', why: 'Duties made one price impossible to keep.', so: 'The shop shows the right one by address, with duty included.', who: 'Daniel, Ruth' },
] }
const MONTHS = 'January February March April May June July August September October November December'.split(' '), nice = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`

export default function DecisionLedger() {
  const all = useRecords('./decisions').by('-n'), small = screen.narrow
  const [at, setAt] = useSaved('at', '11'), [draft, setDraft] = useState(null), [q, setQ] = useState(''), [index, setIndex] = useState(false)
  const one = all.get(at) ?? all[0], was = one && all.filter(d => d.by === one.id), by = one && all.get(one.by)
  const list = all.filter(d => `${d.title} ${d.why} ${d.who}`.toLowerCase().includes(q.toLowerCase()))
  const write = () => { if (!draft.title.trim()) return; const n = (all[0]?.n ?? 0) + 1, id = String(n); all.add({ ...draft, id, n, date: today(), replaces: undefined }); if (draft.replaces) all.put(draft.replaces, { by: id }); setAt(id); setDraft(null) }
  const Index = () => (
    <Col w="fill" gap={0}>
      <Row w="fill" gap={8} pad={[0, 0, 10, 0]}><Icon name="search" size={15} color="muted" /><Entry grow placeholder="Find" value={q} onChange={setQ} /></Row>
      {list.map(d => (
        <Row key={d.id} w="fill" gap={12} align="start" pad={[0, 11]} border="line" borders="t" onPress={() => { setAt(d.id); setDraft(null); setIndex(false) }} label={d.title}>
          <Text w={26} color={d.id === one?.id ? 'accent' : 'muted'} weight={d.id === one?.id ? 700 : 400}>{d.n}</Text>
          <Text grow leading={1.3} color={d.by ? 'muted' : 'text'} strike={!!d.by} weight={d.id === one?.id && !draft ? 700 : 400}>{d.title}</Text>
        </Row>
      ))}
      {list.length === 0 && <Text color="muted" italic>Nothing found.</Text>}
    </Col>
  )
  const Part = ({ side, children }) => <Grid w="fill" cols={small ? 1 : [120, 'fill']} gap={small ? 4 : 28}><Text italic color="muted" size={16}>{side}</Text>{children}</Grid>
  const Write = ({ k, lines, hint }) => <Entry w="fill" lines={lines} size={19} label={k} placeholder={hint} value={draft[k]} onChange={v => setDraft({ ...draft, [k]: v })} />
  return (
    <Row w="fill" minH={screen.height} align="stretch">
      {!small && <Col w={330} pad={[30, 40]} gap={20} border="line" borders="r">
        <Text size={15} italic color="muted">{all.length} decisions, {all.filter(d => !d.by).length} in force</Text>
        <Index />
      </Col>}
      <Col grow pad={small ? [20, 18] : [72, 40, 60, 72]} gap={small ? 22 : 30}>
        <Row w="fill" gap={8}>
          {small && <Button kind="outline" size="sm" icon="list" onPress={() => setIndex(!index)}>Index</Button>}
          <Space />
          {draft ? <Button kind="quiet" onPress={() => setDraft(null)}>Do not record it</Button> : <Button kind="outline" onPress={() => setDraft({ title: '', why: '', so: '', who: '' })}>Record a decision</Button>}
        </Row>
        {small && index ? <Index /> : draft ? (
          <Col w="fill" maxW={680} gap={24}>
            <Text size={small ? 84 : 150} weight={300} leading={0.9} color="accent">{(all[0]?.n ?? 0) + 1}</Text>
            <Entry w="fill" size={small ? 27 : 36} focus placeholder="We will…" label="Decision" value={draft.title} onChange={title => setDraft({ ...draft, title })} />
            <Part side="Because">{Write({ k: 'why', lines: 3, hint: 'What made it necessary' })}</Part>
            <Part side="Which means">{Write({ k: 'so', lines: 3, hint: 'What changes, and what it costs' })}</Part>
            <Part side="Decided by">{Write({ k: 'who', hint: 'Names' })}</Part>
            <Part side="Replaces"><Select w={small ? 340 : 420} placeholder="No earlier decision" value={draft.replaces} options={[{ value: undefined, label: 'No earlier decision' }, ...all.filter(d => !d.by).map(d => ({ value: d.id, label: `${d.n}. ${d.title}` }))]} onChange={replaces => setDraft({ ...draft, replaces })} /></Part>
            <Button kind="primary" size="lg" onPress={write}>Enter it in the ledger</Button>
          </Col>
        ) : one ? (
          <Col w="fill" maxW={680} gap={small ? 20 : 26}>
            <Text size={small ? 84 : 150} weight={300} leading={0.9} color={one.by ? 'muted' : 'accent'}>{one.n}</Text>
            <Text size={small ? 29 : 40} weight={600} leading={1.14} track={-0.5}>{one.title}</Text>
            <Text italic color="muted">{nice(one.date)}. {one.who}.</Text>
            {by && <Row w="fill" pad={[0, 12]} border="accent" borders="tb" onPress={() => setAt(by.id)}><Text color="accent" grow>No longer in force. Replaced by {by.n}, {by.title.toLowerCase()}.</Text></Row>}
            <Part side="Because"><Text size={19} leading={1.55}>{one.why || 'Not written down.'}</Text></Part>
            <Part side="Which means"><Text size={19} leading={1.55}>{one.so || 'Not written down.'}</Text></Part>
            {was.map(d => <Part key={d.id} side="Replaces"><Text size={19} leading={1.55} color="accent" onPress={() => setAt(d.id)}>{d.n}. {d.title}</Text></Part>)}
            <Row><Button kind="quiet" size="sm" onPress={() => { was.forEach(d => all.put(d.id, { by: undefined })); all.remove(one.id) }}>Strike from the ledger</Button></Row>
          </Col>
        ) : <Text italic size={20} color="muted">No decisions are recorded.</Text>}
      </Col>
    </Row>
  )
}
