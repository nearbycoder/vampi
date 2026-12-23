export const page = { title: 'Review Replies', icon: 'quote', about: 'Answer what customers wrote, in your own words', style: {
  dark: false, colors: { bg: '#ded8f5', surface: '#f3f0fd', raised: '#cfc6ef', line: '#b3a6e0', text: '#21124d', muted: '#5d4d8f', accent: '#21124d', onAccent: '#f3f0fd', star: '#ff7a45', pale: '#c4b9e8' },
  fonts: { body: 'grotesk', title: 'didone' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 22, card: 24 }, control: { h: 42, touch: 48, pad: 18 } } }
export const samples = { './reviews': [
  { who: 'Marta K.', n: 2, text: 'Lovely shop, but the chair I ordered came with a scratched leg and nobody rang me back for a week.', day: today(-1) }, { who: 'Old Harbour Inn', n: 5, text: 'Forty stools, on time, and every one of them level. We will be back for the terrace.', day: today(-2) },
  { who: 'Devon', n: 4, text: 'Good advice about the oil finish. The parking is a nightmare though.', day: today(-4) }, { who: 'S. Whitaker', n: 1, text: 'Closed at four on a Friday although the website says six. I drove an hour.', day: today(-5) },
  { who: 'Ingrid P.', n: 5, text: 'They repaired my grandmother’s sewing table and would not let me pay for the second hinge.', day: today(-9), reply: 'Hello Ingrid, it was a pleasure to have that table on the bench. Come by when the drawer needs waxing. Ruben' }, { who: 'Paul & Edie', n: 3, text: 'Nice things, slow till.', day: today(-14), reply: 'Hello both, fair point. There are two of us at the till on Saturdays now. Ruben' }] }
const PARTS = { low: ['I am sorry, that should not have happened.', 'We will replace it, and collect the old one.', 'The fault was ours.', 'Please ring me directly, 555 0148.', 'I have corrected it today.'], high: ['Thank you for writing this down.', 'That means a lot to a shop of four people.', 'I passed it on to the workshop.', 'Come by and say hello next time.', 'Good point, we are looking into it.'] }
const ago = iso => { const d = Math.round((Date.parse(today()) - Date.parse(iso)) / 864e5); return d < 1 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago` }
const starD = (cx, cy, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.48 : r; return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * k).toFixed(1)} ${(cy + Math.sin(a) * k).toFixed(1)}` }).join('') + 'Z'
const Star5 = ({ n, size }) => <Draw w={size * 5.4} h={size} label={`${n} of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Path key={i} d={starD(size * (0.5 + i * 1.1), size * 0.53, size * 0.5)} fill={i < n ? 'star' : 'pale'} />)}</Draw>

export default function ReviewReplies() {
  const reviews = useRecords('./reviews').by('-day')
  const [at, setAt] = useState(null)
  const [drafts, setDrafts] = useSaved('drafts', {})
  const [sign, setSign] = useSaved('sign', 'Ruben')
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, open = reviews.filter(r => !r.reply), r = reviews.get(at) ?? open.toSorted((a, b) => a.n - b.n)[0] ?? reviews[0], avg = reviews.length ? reviews.reduce((a, x) => a + x.n, 0) / reviews.length : 0
  const draft = r ? drafts[r.id] ?? '' : '', write = v => setDrafts({ ...drafts, [r.id]: v }), first = r ? `Hello ${r.who.replace(/ [A-Z]\.$/, '')}, ` : ''
  const piece = p => write(draft.includes(p) ? draft.replace(' ' + p, '').replace(p, '').trim() : (draft || first.trim()) + ' ' + p)
  const send = () => { if (!draft.trim()) return; reviews.put(r.id, { reply: `${draft.trim()} ${sign}` }); setDrafts({ ...drafts, [r.id]: '' }); setAt(null) }
  const next = d => { const i = reviews.findIndex(x => x.id === r.id); setAt(reviews[(i + d + reviews.length) % reviews.length].id) }
  const save = () => { if (form.text.trim()) { setAt(reviews.add({ who: form.who.trim() || 'Somebody', n: form.n, text: form.text.trim(), day: today() })); setForm(null) } }
  const strip = (
    <Row w="fill" gap={narrow ? 8 : 14} align="end">
      <Col grow gap={0}><Text size={narrow ? 26 : 32} weight={600} leading={1.15}>{open.length ? `${open.length} to answer` : 'All answered'}</Text><Text color="muted">{avg.toFixed(1)} stars from {reviews.length} reviews</Text></Col>
      {!narrow && reviews.toReversed().map(x => <Col key={x.id} w={26} h={14 + x.n * 11} radius={6} bg={x.id === r?.id ? 'text' : x.reply ? 'pale' : 'star'} onPress={() => setAt(x.id)} label={`${x.who}, ${x.n} stars`} motion="smooth" />)}
      <Button kind="outline" icon="plus" label="Write down a review" border="muted" onPress={() => setForm({ who: '', text: '', n: 4 })} />
    </Row>
  )
  if (!r) return <Col w="fill" minH={screen.height} pad={40}>{strip}<Text>No reviews yet.</Text></Col>
  const words = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={narrow ? 16 : 28}>
      <Star5 n={r.n} size={narrow ? 34 : 54} />
      <Text font="title" size={narrow ? (r.text.length > 90 ? 28 : 34) : (r.text.length > 90 ? 42 : 52)} leading={1.18}>{r.text}</Text>
      <Row w="fill" gap={8}><Text weight={600} size="lg" grow>{r.who}, <Text color="muted" weight={400}>{ago(r.day)}</Text></Text><Button kind="quiet" icon="arrow-left" label="Review before" onPress={() => next(-1)} /><Button kind="quiet" icon="arrow-right" label="Next review" onPress={() => next(1)} /></Row>
    </Col>
  )
  const reply = r.reply ? (
    <Col w={narrow ? 'fill' : 440} bg="surface" radius={24} pad={narrow ? 20 : 30} gap={16}><Text color="muted" weight={600}>You answered</Text><Text size={19} leading={1.5}>{r.reply}</Text><Row gap={8}><Button onPress={() => { write(r.reply.replace(new RegExp(` ${sign}$`), '')); reviews.put(r.id, { reply: null }) }}>Write it again</Button><Button kind="quiet" icon="copy" onPress={() => app.copy(r.reply)}>Copy</Button><Button kind="quiet" icon="trash" label="Remove this review" onPress={() => { reviews.remove(r.id); setAt(null) }} /></Row></Col>
  ) : (
    <Col w={narrow ? 'fill' : 440} bg="surface" radius={24} pad={narrow ? 18 : 28} gap={16}>
      <Entry w="fill" lines={narrow ? 6 : 8} size={19} label="Your answer" placeholder={`${first}…`} value={draft} onChange={write} />
      <Row w="fill" gap={8} wrap>{PARTS[r.n < 4 ? 'low' : 'high'].map(p => { const on = draft.includes(p); return <Row key={p} minH={38} pad={[14, 7]} radius={19} bg={on ? 'text' : 'raised'} onPress={() => piece(p)} label={p}><Text size="sm" weight={500} color={on ? 'onAccent' : 'text'}>{p}</Text></Row> })}</Row>
      <Row w="fill" gap={10} pad={[14, 0, 0, 0]} border="line" borders="t"><Text color="muted">Signed</Text><Entry grow weight={600} label="Signed" value={sign} onChange={setSign} /><Text size="sm" color={draft.length > 400 ? 'star' : 'muted'}>{draft.length} of 400</Text><Button kind="primary" off={!draft.trim() || draft.length > 400} onPress={send}>Answer</Button></Row>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [18, 20] : [64, 44]} gap={narrow ? 28 : 64}>
      {strip}
      {narrow ? <>{words}{reply}</> : <Row w="fill" gap={72} align="start">{words}{reply}</Row>}
      {form && <Dialog title="A review from elsewhere" onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save}>Keep it</Button>}><Field label="Who wrote it" value={form.who} onChange={v => setForm({ ...form, who: v })} /><Row gap={8}>{[1, 2, 3, 4, 5].map(n => <Icon key={n} name="star" size={28} color={n <= form.n ? 'star' : 'pale'} label={`${n} stars`} onPress={() => setForm({ ...form, n })} />)}</Row><Input lines={4} placeholder="What they wrote" value={form.text} onChange={v => setForm({ ...form, text: v })} /></Dialog>}
    </Col>
  )
}
