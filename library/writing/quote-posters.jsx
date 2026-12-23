export const page = { title: 'Quotations', icon: 'quote', about: 'One sentence at a time, as large as it will go', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#ececec', line: '#c9c9c9', text: '#111111', muted: '#5c5c5c', accent: '#111111', onAccent: '#ffffff', bad: '#a8321f' }, radius: { control: 24, card: 0 } } }
// Paper, ink and letter: every quotation is set in one of these.
const LOOKS = [['#e63b2e', '#fff3e4', 'display', 1.02], ['#f2efe6', '#111111', 'didone', 1.12], ['#1d3fbb', '#f3d9ff', 'black', 1.08], ['#0e3b2e', '#f6c945', 'slab', 1.1], ['#ffc2d1', '#5a0f2e', 'grotesk', 1.1], ['#111111', '#ffffff', 'condensed', 1.0], ['#e8b931', '#2b1a4f', 'serif', 1.12]]
const FIT = { display: 0.42, didone: 0.5, black: 0.63, slab: 0.46, grotesk: 0.54, condensed: 0.41, serif: 0.48 }
export const samples = { './quotes': [
  ['The truth is rarely pure and never simple.', 'Oscar Wilde', 'The Importance of Being Earnest', 0], ['I am no bird; and no net ensnares me.', 'Charlotte Brontë', 'Jane Eyre', 3], ['Forever is composed of nows.', 'Emily Dickinson', 'Poem 690', 5],
  ['Beware; for I am fearless, and therefore powerful.', 'Mary Shelley', 'Frankenstein', 2], ['There is no gate, no lock, no bolt that you can set upon the freedom of my mind.', 'Virginia Woolf', 'A Room of One’s Own', 1], ['Our life is frittered away by detail. Simplify, simplify.', 'Henry David Thoreau', 'Walden', 4], ['Though this be madness, yet there is method in’t.', 'William Shakespeare', 'Hamlet', 6],
].map(([text, who, from, look]) => ({ text, who, from, look })) }

export default function Quotations() {
  const quotes = useRecords('./quotes')
  const [at, setAt] = useSaved('at', 0)
  const [form, setForm] = useState(null)
  const n = quotes.length, i = n ? Math.min(at, n - 1) : 0, q = quotes[i], [paper, ink, font, leading] = LOOKS[q?.look ?? 5] ?? LOOKS[0]
  const go = by => n && setAt((i + by + n) % n)
  useKey(['right', 'space'], () => go(1)); useKey('left', () => go(-1))
  const w = screen.width - (screen.narrow ? 44 : 130), h = screen.height - (screen.narrow ? 270 : 250), text = q?.text ?? 'Nothing kept yet.'
  // The largest size at which the words still fit the sheet, broken as they will be broken.
  let size = screen.narrow ? 96 : 190
  for (; size > 22; size -= 2) { const per = w / (size * FIT[font]); let lines = 1, used = 0; const words = text.split(' '); for (const x of words) { if (used && used + x.length > per) { lines++; used = 0 } used += x.length + 1 } if (lines * size * leading <= h && Math.max(...words.map(x => x.length)) <= per) break }
  const save = () => { if (!form.text.trim()) return; const f = { text: form.text.trim(), who: form.who.trim() || 'Unknown', from: form.from.trim(), look: form.look }; if (form.id) quotes.put(form.id, f); else { quotes.add(f); setAt(n) } setForm(null) }
  return (
    <Col w="fill" minH={screen.height} bg={paper} justify="between" pad={screen.narrow ? [22, 24] : [64, 44]} gap={24} motion="smooth">
      <Row w="fill" gap={8}>
        <Text grow color={ink} size={15}>{n ? `${i + 1} of ${n}` : ''}</Text>
        {q && <Icon name="edit" color={ink} label="Edit" onPress={() => setForm({ ...q })} />}<Space w={10} />{q && <Icon name="copy" color={ink} label="Copy" onPress={() => app.copy(`“${q.text}” ${q.who}${q.from ? ', ' + q.from : ''}`)} />}<Space w={10} />
        <Icon name="plus" size={22} color={ink} label="Add a quotation" onPress={() => setForm({ text: '', who: '', from: '', look: n % LOOKS.length })} />
      </Row>
      <Text key={q?.id} w={w} size={size} font={font} color={ink} leading={leading} weight={['grotesk', 'slab', 'serif', 'condensed', 'didone'].includes(font) ? 700 : 400} track={font === 'grotesk' ? -1.5 : 0} onPress={() => go(1)} label="Next">{text}</Text>
      <Row w="fill" gap={20} align="end" wrap={screen.narrow}>
        <Col grow gap={0} minW={220}><Text color={ink} size={screen.narrow ? 18 : 22} weight={600}>{q?.who ?? 'Add the sentence you keep repeating'}</Text>{q && <Text color={ink} size={16}>{q.from}</Text>}</Col>
        <Row gap={6} wrap>{quotes.map((x, k) => <Col key={x.id} w={screen.narrow ? 32 : 28} h={k === i ? 46 : 36} bg={LOOKS[x.look]?.[0] ?? '#111111'} border={ink} borderW={k === i ? 3 : 1} onPress={() => setAt(k)} label={x.text} tip={x.who} motion="spring" />)}</Row>
      </Row>
      {form && (
        <Dialog title={form.id ? 'This quotation' : 'A new quotation'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { quotes.remove(form.id); setForm(null) }}>Remove</Button>}<Button kind="primary" off={!form.text.trim()} onPress={save}>Keep</Button></>}>
          <Input focus lines={3} placeholder="The words, exactly" value={form.text} onChange={text => setForm({ ...form, text })} />
          <Input placeholder="Who said it" value={form.who} onChange={who => setForm({ ...form, who })} />
          <Input placeholder="Where" value={form.from} onChange={from => setForm({ ...form, from })} />
          <Row w="fill" gap={6}>{LOOKS.map(([p, k, f], j) => <Stack key={j} grow h={48} bg={p} border={form.look === j ? 'text' : 'line'} borderW={form.look === j ? 3 : 1} align="center" justify="center" onPress={() => setForm({ ...form, look: j })} label={`Look ${j + 1}`}><Text size={20} font={f} color={k}>Aa</Text></Stack>)}</Row>
        </Dialog>)}
    </Col>
  )
}
