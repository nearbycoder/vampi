export const page = { title: 'Cookbook', icon: 'book', about: 'Recipes that scale to the table', style: {
  dark: false, colors: { bg: '#d9d2c4', surface: '#fbf7ee', raised: '#f1eadb', line: '#d8cdb8', text: '#2a211b', muted: '#75675a', accent: '#8a2b1c', onAccent: '#fbf7ee', bad: '#a8321f' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 3, card: 2 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './recipes': [
  { id: 'lentils', title: 'Lentils with burnt leeks', part: 'Weeknights', serves: 4, time: '45 min', intro: 'The leeks go nearly black outside and turn to cream within. Do not lose your nerve.',
    items: '300 g puy lentils\n4 leeks\n60 ml olive oil\n2 tbsp sherry vinegar\n1.5 tsp Dijon mustard\n1 garlic clove\n150 g feta\n0.5 bunch parsley',
    steps: 'Simmer {lentils} in plenty of unsalted water for 22 minutes, until just tender. Drain well.\nHalve {leeks} lengthways. Cook them cut side down in a dry, very hot pan for 9 minutes, then turn.\nBeat {vinegar} with {mustard} and the grated garlic, then whisk in {oil}.\nDress the lentils while warm. Lay the leeks over, crumble on {feta} and finish with the parsley.' },
  { id: 'galette', title: 'Plum and rye galette', part: 'Baking', serves: 8, time: '2 hours', intro: 'A free-form tart that forgives everything except warm butter.',
    items: '180 g plain flour\n70 g rye flour\n170 g cold butter\n60 ml iced water\n700 g plums\n80 g sugar\n1 egg', steps: 'Rub {butter} into both flours, leaving pieces the size of peas. Bring together with {water}; rest for an hour in the cold.\nSlice {plums} and toss with {sugar}.\nRoll the dough to a rough circle, pile the fruit in the middle and fold the edge over.\nBrush with the beaten egg. Bake at 200 °C for 45 minutes, until the juices bubble thickly.' },
  { id: 'broth', title: 'Chicken in ginger broth', part: 'Sundays', serves: 6, time: '1 h 40', intro: 'Start it after lunch. The house will smell right by four.',
    items: '1.6 kg whole chicken\n2.5 l water\n80 g ginger\n6 spring onions\n3 tbsp light soy\n400 g rice noodles', steps: 'Cover {chicken} with {water}. Bring slowly to a tremble and skim.\nAdd {ginger}, sliced, and half the spring onions. Hold below a simmer for 70 minutes.\nLift out the bird, shred it, and season the broth with {soy}.\nCook {noodles}, divide between bowls and ladle over.' }] }

const read = l => { const m = l.trim().match(/^([\d.]+)\s*(kg|g|ml|l|tbsp|tsp|cups?|bunch)?\s+(.+)$/); return m ? { n: +m[1], unit: m[2] ?? '', name: m[3] } : { n: 0, unit: '', name: l.trim() } }
const part = n => { const q = Math.round(n * 4) / 4, w = Math.floor(q), f = ['', '¼', '½', '¾'][(q - w) * 4]; return (w || !f ? w : '') + f }
const amount = (i, by) => {
  let n = i.n * by, u = i.unit
  if (!i.n) return ''
  if ((u === 'g' || u === 'ml') && n >= 1000) { n /= 1000; u = u === 'g' ? 'kg' : 'l' }
  if (u === 'kg' || u === 'l') return `${+n.toFixed(2)} ${u}`
  if (u === 'g' || u === 'ml') return `${n > 50 ? Math.round(n / 5) * 5 : Math.max(1, Math.round(n))} ${u}`
  return `${part(Math.max(0.25, n))}${u ? ' ' + u : ''}`
}
function Step({ text, items, by }) {
  return <Text leading={1.6} size={17}>{text.split(/(\{[^}]+\})/).map((t, k) => {
    const it = t[0] === '{' && items.find(i => i.name.toLowerCase().includes(t.slice(1, -1).toLowerCase()))
    return it ? <Text key={k} color="accent" italic>{`${amount(it, by)} ${it.name}`}</Text> : t.replace(/[{}]/g, '')
  })}</Text>
}
function Editor({ book, r, onDone }) {
  const [d, setD] = useState(r ?? { title: '', part: 'Weeknights', serves: 4, time: '30 min', intro: '', items: '', steps: '' })
  const set = k => v => setD({ ...d, [k]: v })
  const save = () => { if (d.title.trim()) onDone(r ? (book.put(r.id, d), r.id) : book.add(d)) }
  return (
    <Dialog title={r ? 'Edit recipe' : 'New recipe'} w={620} onClose={() => onDone()} actions={<>{r && <Button kind="danger" onPress={() => { book.remove(r.id); onDone(null) }}>Delete</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
      <Input placeholder="Title" value={d.title} onChange={set('title')} />
      <Row w="fill" gap={8}><Input placeholder="Chapter" grow value={d.part} onChange={set('part')} /><Input label="Time" w={100} value={d.time} onChange={set('time')} /><Input label="Serves" type="number" w={76} value={String(d.serves)} onChange={v => set('serves')(Math.max(1, parseInt(v) || 1))} /></Row>
      <Input placeholder="A line about it" value={d.intro} onChange={set('intro')} />
      <Row w="fill" gap={8} align="start"><Input placeholder="300 g flour" label="Ingredients, one to a line" lines={7} grow value={d.items} onChange={set('items')} /><Input grow={1.6} lines={7} placeholder="Method. {flour} puts the amount in." value={d.steps} onChange={set('steps')} /></Row>
    </Dialog>
  )
}
export default function Cookbook() {
  const book = useRecords('./recipes')
  const [open, setOpen] = useSaved('open', 'lentils')
  const [people, setPeople] = useSaved('people', {})
  const [edit, setEdit] = useState(null)
  const small = screen.narrow, r = book.get(open) ?? book[0], serves = r ? people[r.id] ?? r.serves : 1, by = r ? serves / r.serves : 1
  const items = r ? r.items.split('\n').filter(l => l.trim()).map(read) : []
  const at = book.findIndex(b => b.id === r?.id), turn = d => book.length && setOpen(book[(at + d + book.length) % book.length].id)
  const serve = n => setPeople({ ...people, [r.id]: Math.max(1, Math.min(60, n)) })
  useKey('left', () => turn(-1)); useKey('right', () => turn(1))
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? 0 : [36, 24]} gap={0}>
      {edit && <Editor book={book} r={edit === 'new' ? null : r} onDone={id => { setEdit(null); if (id) setOpen(id) }} />}
      <Row w="fill" maxW={1120} gap={2} pad={small ? [16, 10] : [40, 0]} wrap>
        {book.map(b => <Row key={b.id} pad={[14, 9]} bg={b.id === r?.id ? 'surface' : 'raised/60'} radius={[4, 4, 0, 0]} onPress={() => setOpen(b.id)}><Text size="sm" italic color={b.id === r?.id ? 'accent' : 'muted'}>{b.title.split(' ').slice(0, 3).join(' ')}</Text></Row>)}
        <Button kind="quiet" icon="plus" label="New recipe" onPress={() => setEdit('new')} />
      </Row>
      {!r ? <Col w="fill" maxW={1120} bg="surface" pad={60}><Empty icon="book" title="An empty book" action={<Button kind="primary" onPress={() => setEdit('new')}>Write the first recipe</Button>} /></Col> : (
        <Grid cols={small ? 1 : [480, 'fill']} gap={0} w="fill" maxW={1120} bg="surface" shadow={{ y: 10, blur: 34, color: '#4a3a2633' }} minH={small ? undefined : 660}>
          <Col pad={small ? [32, 24, 8, 24] : [56, 52, 48, 48]} gap={22} bg={small ? undefined : { from: '#fbf7ee', via: '#fbf7ee', to: '#ede4d3', angle: 90 }}>
            <Row w="fill"><Text size="sm" upper track={2} color="accent" grow>{r.part}</Text><Button kind="quiet" size="sm" icon="edit" label="Edit" onPress={() => setEdit('edit')} /></Row>
            <Text size={small ? 38 : 50} weight={600} leading={1.02} track={-1}>{r.title}</Text>
            <Text italic color="muted" leading={1.5}>{r.intro}</Text>
            <Row w="fill" gap={12} pad={[0, 10]} border="text" borders="tb"><Text italic grow>For {serves} · {r.time}</Text><Stepper value={serves} min={1} max={60} onChange={serve} /></Row>
            <Col gap={9}>{items.map((i, k) => <Row key={k} w="fill" gap={16} align="start"><Text w={76} align="end" italic color="accent">{amount(i, by)}</Text><Text grow>{i.name}</Text></Row>)}</Col>
          </Col>
          <Col pad={small ? [16, 24, 48, 24] : [64, 52, 56, 40]} gap={28} justify="between">
            <Col gap={28}>{r.steps.split('\n').filter(s => s.trim()).map((s, k) => (
              <Row key={k} w="fill" gap={20} align="start"><Text size={44} w={34} leading={0.95} color="accent/62" weight={300}>{k + 1}</Text><Col grow><Step text={s} items={items} by={by} /></Col></Row>))}</Col>
            <Row w="fill" gap={8}><Button kind="quiet" icon="arrow-left" label="Previous recipe" onPress={() => turn(-1)} /><Space /><Text italic size="sm" color="muted">{at + 1} of {book.length}</Text><Space /><Button kind="quiet" icon="arrow-right" label="Next recipe" onPress={() => turn(1)} /></Row>
          </Col>
        </Grid>)}
    </Col>
  )
}
