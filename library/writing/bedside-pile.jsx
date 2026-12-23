export const page = { title: 'Bedside pile', icon: 'bed', about: 'What is waiting by the bed, and when you will reach the table', style: {
  dark: true, colors: { bg: '#161a2c', surface: '#20263d', raised: '#2b3250', line: '#3a4264', text: '#f6ecd8', muted: '#a3a7bd', accent: '#ffc65c', onAccent: '#161a2c' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 18, card: 8 } } }
const CLOTH = ['#c8553d', '#e8dcc0', '#2f6f73', '#e0a030', '#7d8fb3', '#8a3b52', '#55734a']
export const samples = { './books': [
  ['The Leopard', 'Lampedusa', 319, 140], ['Stoner', 'Williams', 278, 0], ['The Rings of Saturn', 'Sebald', 296, 0], ['Austerlitz', 'Sebald', 415, 0], ['The Summer Book', 'Jansson', 172, 0], ['War and Peace', 'Tolstoy', 1225, 0], ['Pedro Páramo', 'Rulfo', 124, 0],
].map(([title, author, pages, at], i) => ({ title, author, pages, at, place: i + 1, cloth: i % CLOTH.length })) }
const DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), MONTHS = 'January February March April May June July August September October November December'.split(' ')
const dateAfter = n => { const d = new Date(today(n) + 'T12:00:00Z'); return n < 7 ? DAYS[d.getUTCDay()] : `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${n > 300 ? ' ' + d.getUTCFullYear() : ''}` }

export default function BedsidePile() {
  const books = useRecords('./books').by('place')
  const [pace, setPace] = useSaved('pace', 25)
  const [on, setOn] = useState(null)
  const [form, setForm] = useState(null)
  let left = 0
  const pile = books.map(b => { left += Math.max(0, b.pages - b.at); return { ...b, done: Math.ceil(left / pace) } }), cm = books.reduce((n, b) => n + b.pages * 0.0055 + 0.3, 0)
  const move = (i, by) => { const j = i + by; if (j < 0 || j >= pile.length) return; books.put(pile[i].id, { place: j + 1 }); books.put(pile[j].id, { place: i + 1 }) }
  const read = b => { const at = Math.min(b.pages, b.at + pace); books.put(b.id, { at }) }
  const add = () => { if (!form.title.trim()) return; books.add({ title: form.title.trim(), author: form.author.trim(), pages: Math.max(10, Math.round(+form.pages) || 250), at: 0, place: 0.5, cloth: books.length % CLOTH.length }); setForm(null) }
  const full = screen.narrow ? screen.width - 32 : 560, Side = screen.narrow ? Col : Row
  return (
    <Stack w="fill" minH={screen.height}>
      <Draw x={0} y={0} w={screen.width} h={screen.height}>
        {screen.narrow ? <Poly points={[[150, 0], [240, 0], [470, screen.height], [-80, screen.height]]} fill={{ from: '#ffc65c33', to: '#ffc65c05' }} stroke="none" closed />
          : <><Poly points={[[800, 118], [920, 118], [1240, screen.height], [480, screen.height]]} fill={{ from: '#ffc65c40', to: '#ffc65c08' }} stroke="none" closed /><Line x1={860} x2={860} y1={0} y2={62} stroke="line" strokeW={3} /><Path d="M828 62H892L922 118H798Z" fill="accent" /></>}
      </Draw>
      <Side w="fill" minH={screen.height} pad={screen.narrow ? [22, 16, 40, 16] : [56, 60, 0, 60]} gap={screen.narrow ? 26 : 60} align="stretch" justify="between">
        <Col w={screen.narrow ? 'fill' : 400} gap={screen.narrow ? 14 : 26}>
          <Col gap={0}><Text size={screen.narrow ? 62 : 118} weight={300} leading={0.95} color="accent">{cm.toFixed(1)}</Text><Text size={screen.narrow ? 17 : 21}>centimetres still to read</Text></Col>
          <Text size={screen.narrow ? 17 : 19} leading={1.45} color="muted" maxW={340}>{books.length ? <>At {pace} pages a night you touch the table on <Text color="text" weight={600}>{dateAfter(pile.at(-1).done)}</Text>.</> : 'You can see the table. Put something on it.'}</Text>
          <Col w={screen.narrow ? 'fill' : 300} gap={6}><Slider min={5} max={100} step={5} value={pace} onChange={setPace} label="Pages a night" /><Text size={14} color="muted">{pace} pages a night</Text></Col>
          <Row><Button size="lg" kind="outline" icon="plus" onPress={() => setForm({ title: '', author: '', pages: '' })}>Lay one on top</Button></Row>
        </Col>
        <Col w={full} justify="end" align="center" gap={0}>
          {pile.map((b, i) => {
            const open = b.id === on, h = Math.max(34, Math.min(104, b.pages / 9)), w = full * (0.72 + (b.pages * 7 + b.title.length * 13) % 26 / 100), ink = b.cloth === 1 || b.cloth === 3 ? '#1b1a16' : '#fbf1dc'
            return (
              <Fragment key={b.id}>
                <Row w={w} h={open ? Math.max(48, h) : h} bg={{ from: CLOTH[b.cloth], to: CLOTH[b.cloth] + 'cc' }} radius={[4, 2, 2, 4]} pad={[18, 0]} gap={10} onPress={() => setOn(open ? null : b.id)} label={`${b.title} by ${b.author}`} motion="spring" shadow={{ y: 2, blur: 3, color: '#00000066' }}>
                  <Col w={3} h="fill" bg={ink} opacity={0.5} /><Text grow size={Math.min(24, 13 + h / 8)} weight={600} color={ink} lines={1}>{b.title}</Text><Text size={14} color={ink} lines={1}>{b.at && b.at < b.pages ? `p. ${b.at}` : b.at ? 'Read' : b.author}</Text>
                </Row>
                {open && <Row w={w} h={52} gap={4} justify="center" enter="fade"><Button size="sm" kind="primary" off={b.at >= b.pages} onPress={() => read(b)}>Read {Math.min(pace, b.pages - b.at)}</Button><Button size="sm" kind="quiet" color="text" icon="arrow-up" label="Higher" onPress={() => move(i, -1)} /><Button size="sm" kind="quiet" color="text" icon="arrow-down" label="Lower" onPress={() => move(i, 1)} /><Button size="sm" kind="quiet" color="text" icon="trash" label="Take it off the pile" onPress={() => { books.remove(b.id); setOn(null) }} />{!screen.narrow && <Text size={14} color="muted">finished {dateAfter(b.done)}</Text>}</Row>}
              </Fragment>)
          })}
          <Col w={full} h={14} bg="#6d4a34" radius={[3, 3, 0, 0]} />{!screen.narrow && <Row w={full - 60} justify="between"><Col w={16} h={64} bg="#543827" /><Col w={16} h={64} bg="#543827" /></Row>}
        </Col>
      </Side>
      {form && <Dialog title="On top of the pile" onClose={() => setForm(null)} actions={<Button kind="primary" off={!form.title.trim()} onPress={add}>Lay it down</Button>}><Input focus placeholder="Title" value={form.title} onChange={title => setForm({ ...form, title })} /><Row w="fill" gap={8}><Input grow placeholder="Author" value={form.author} onChange={author => setForm({ ...form, author })} /><Input w={100} type="number" placeholder="Pages" value={form.pages} onChange={pages => setForm({ ...form, pages })} /></Row></Dialog>}
    </Stack>
  )
}
