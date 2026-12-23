export const page = { title: 'Card catalogue', icon: 'archive', about: 'Facts and findings, filed in drawers', style: {
  dark: true, colors: { bg: '#2b1a10', surface: '#4a2e1c', raised: '#5a3a25', line: '#1b0f08', text: '#f3e6d2', muted: '#c4a785', accent: '#d8a546', onAccent: '#2b1a10' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 3, card: 3 } } }
export const samples = { './cards': [
  { head: 'Amber', body: 'Fossil resin, not sap. Floats in salt water, sinks in fresh. Baltic pieces are around forty million years old.', source: 'Museum label, Gdansk' },
  { head: 'Beacons', body: 'A chain of fires could carry one word only: yes or no had to be agreed beforehand.', source: 'Notes on signalling, p. 12' },
  { head: 'Bookworms', body: 'Several beetles share the name. The holes in old bindings are where the adults left, not where they came in.', source: 'Conservator, by letter' },
  { head: 'Candle clocks', body: 'Marked rings burn at an even rate only out of the draught. Horn panes were put around them.', source: 'Life of King Alfred' },
  { head: 'Gauge', body: 'Stephenson’s 4 ft 8½ in. Brunel laid 7 ft ¼ in and lost.', source: 'Railway Museum, York' },
  { head: 'Ink, iron gall', body: 'Goes on pale and turns black over a day as it meets the air. Eats paper if mixed too strong.', source: 'Workshop, March' },
  { head: 'Marginalia', body: 'Pointing hands are called manicules. Readers drew their own, so each can be told apart.', source: 'Sherman, Used Books' },
  { head: 'Pigeons', body: 'Fly home only. For a reply you must carry the other loft’s bird back with you.', source: 'Army manual, 1918' },
  { head: 'Tides', body: 'High water comes about fifty minutes later each day.', source: 'Harbour office' } ] }
const DRAWERS = ['AB', 'CD', 'EF', 'GH', 'IJ', 'KL', 'MN', 'OP', 'QR', 'ST', 'UV', 'WZ']
const drawerOf = head => { const c = (head[0] ?? 'A').normalize('NFD')[0].toUpperCase(); return DRAWERS.find(d => c >= d[0] && c <= d[1]) ?? 'AB' }

function Drawer({ name, n, on, onPress }) {
  return (
    <Col h={screen.narrow ? 66 : 146} bg={on ? 'raised' : { from: '#6b4529', to: '#54341e' }} border="line" borderW={2} radius={3} align="center" justify="center" gap={screen.narrow ? 5 : 10} onPress={onPress} label={`Drawer ${name[0]} to ${name[1]}`} shadow={on ? { y: 1, blur: 2, color: '#000000' } : { y: 4, blur: 8, color: '#00000066' }} motion="smooth">
      <Row w="hug" pad={2} bg="accent" radius={2}><Row w={screen.narrow ? 62 : 84} h={screen.narrow ? 24 : 32} bg={on ? '#fffdf4' : '#efe3c8'} justify="center" gap={6}><Text color="#2b1a10" weight={600} size={screen.narrow ? 14 : 17}>{name[0]} – {name[1]}</Text></Row></Row>
      <Draw w={34} h={screen.narrow ? 8 : 16} view={[34, 16]}><Path d="M3 2H31C31 12 25 15 17 15S3 12 3 2Z" fill={n ? 'accent' : '#8a6a3c'} /></Draw>
    </Col>
  )
}
export default function Catalogue() {
  const cards = useRecords('./cards').by('head')
  const [drawer, setDrawer] = useState('AB')
  const [front, setFront] = useState(null)
  const [q, setQ] = useState('')
  const has = c => (c.head + c.body + c.source).toLowerCase().includes(q.toLowerCase())
  const inside = q ? cards.filter(has) : cards.filter(c => drawerOf(c.head) === drawer), card = inside.find(c => c.id === front) ?? inside[0]
  const behind = inside.filter(c => c !== card).slice(-6), set = f => cards.put(card.id, f)
  const add = () => { setQ(''); const head = `${drawer[0]} new card`; setFront(cards.add({ head, body: '', source: '' })) }
  const paper = { color: '#23262b', font: 'slab' }
  const Side = screen.narrow ? Col : Row
  return (
    <Side w="fill" minH={screen.height} align="start" pad={screen.narrow ? 14 : [40, 44]} gap={screen.narrow ? 22 : 56}>
      <Col w={screen.narrow ? 'fill' : 430} gap={12}>
        <Row w="fill" h={48} pad={[14, 0]} gap={10} bg="#3a2315" border="line" borderW={2} radius={3}><Icon name="search" size={17} color="muted" /><Entry grow value={q} onChange={setQ} placeholder={`Look through ${cards.length} cards`} size={16} />{q && <Icon name="close" size={16} label="Clear" onPress={() => setQ('')} />}</Row>
        <Grid cols={3} gap={screen.narrow ? 6 : 8} pad={screen.narrow ? 6 : 8} bg="line" radius={4}>
          {DRAWERS.map(d => <Drawer key={d} name={d} on={!q && d === drawer} n={cards.filter(c => drawerOf(c.head) === d).length} onPress={() => { setDrawer(d); setQ('') }} />)}
        </Grid>
      </Col>
      <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={0} pad={[0, screen.narrow ? 0 : 36]}>
        <Row w="fill" pad={[0, 0, 20, 0]} gap={12}>
          <Text grow size={screen.narrow ? 20 : 26} weight={600}>{q ? `${inside.length} found` : `${inside.length || 'No'} ${inside.length === 1 ? 'card' : 'cards'} in ${drawer[0]} – ${drawer[1]}`}</Text>
          <Button kind="primary" icon="plus" onPress={add}>New card</Button>
        </Row>
        {behind.map((c, i) => <Row key={c.id} w="fill" h={36} pad={[18, 0]} bg={['#e6d9ba', '#eadfc3', '#eee4cb'][i % 3]} border="#b9a983" borders="tlr" radius={[4, 4, 0, 0]} onPress={() => setFront(c.id)} label={c.head} hover={{ bg: '#fffdf4' }}><Text {...paper} size={15} lines={1}>{c.head}</Text></Row>)}
        {card ? (
          <Col w="fill" bg="#fbf6e6" radius={[4, 4, 0, 0]} shadow={{ y: -3, blur: 12, color: '#00000055' }} pad={[16, 0, 14, 0]} enter="rise" key={card.id}>
            <Entry {...paper} value={card.head} onChange={head => { set({ head }); setFront(card.id); if (head) setDrawer(drawerOf(head)) }} size={24} weight={700} pad={[22, 6]} label="Heading" placeholder="Heading" />
            <Col w="fill" h={2} bg="#cf4a3c" />
            <Stack w="fill">
              <Draw w="fill" h={240}>{({ w }) => <>{Array.from({ length: 8 }, (_, i) => <Line key={i} x1={0} x2={w} y1={(i + 1) * 29} y2={(i + 1) * 29} stroke="#9fc0d4" strokeW={1} />)}</>}</Draw>
              <Entry {...paper} value={card.body} onChange={body => set({ body })} lines={8} size={20} pad={[22, 4]} label="Finding" placeholder="What did you find?" />
            </Stack>
            <Row w="fill" pad={[22, 0]} gap={8}><Text {...paper} size={15} italic>From</Text><Entry {...paper} grow value={card.source} onChange={source => set({ source })} size={15} label="Source" placeholder="where it came from" /><Icon name="trash" size={17} color="#6d5b48" label="Remove card" onPress={() => cards.remove(card.id)} /></Row>
            <Row w="fill" justify="center" h={24}><Col w={16} h={16} radius={8} bg="bg" /></Row>
          </Col>
        ) : <Col w="fill" h={260} bg="#3a2315" radius={4} align="center" justify="center" gap={6}><Text size={18}>{q ? 'Nothing under that word' : 'This drawer is empty'}</Text><Text color="muted" size={14}>A card files itself by the first letter of its heading.</Text></Col>}
      </Col>
    </Side>
  )
}
