export const page = { title: 'Menu press', icon: 'printer', about: 'Write tonight’s menu and see it set', style: {
  dark: false, colors: { bg: '#5d7263', surface: '#ffffff', raised: '#edf0ea', line: '#cfd6cd', text: '#1a211c', muted: '#5d6a60', accent: '#b5432a', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 8, card: 0 } } }
const FIRST = `# To start
Smoked eel, beetroot, horseradish | 11
Leeks vinaigrette, egg, brown butter | 9
Chicken liver parfait, toasted brioche | 10

# After that
Whole plaice, capers, seaweed butter | 24
Pork chop, white beans, sage | 23
Squash agnolotti, amaretti | 19
~ Bitter leaves or new potatoes, 5

# And then
Rhubarb and custard | 8
Three cheeses, oatcakes | 12
Coffee and a truffle | 5`
export const samples = { './menus': [{ id: 'm1', name: 'The Weir', line: 'Wednesday supper', words: FIRST, face: 'serif', cut: 'Classic', ink: '#1a211c', paper: '#fffdf6' },
  { id: 'm2', name: 'Sunday', line: 'One sitting, 1 pm', words: '# Lunch\nCelery soup, blue cheese toast\nRoast rump of beef, all of it\nApple and bramble crumble\n~ Three courses, 32', face: 'condensed', cut: 'Poster', ink: '#0d3b66', paper: '#ffffff' }] }

const FACES = ['serif', 'didone', 'geo', 'condensed', 'type', 'slab'], INKS = ['#1a211c', '#8a2217', '#0d3b66', '#2c5a35'], PAPERS = ['#fffdf6', '#ffffff', '#f3dfd6', '#dfe7ea']
const CUTS = {
  Classic: { align: 'center', head: 46, dish: 17, gap: 26, price: 'after' },
  Ledger: { align: 'start', head: 40, dish: 16, gap: 24, price: 'edge' },
  Poster: { align: 'start', head: 92, dish: 24, gap: 30, price: 'after' },
}
const parse = t => t.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
  if (l[0] === '#') return { kind: 'part', text: l.slice(1).trim() }
  if (l[0] === '~') return { kind: 'note', text: l.slice(1).trim() }
  const [text, price] = l.split('|').map(s => s.trim()); return { kind: 'dish', text, price }
})
function Paper({ m, w }) {
  const c = CUTS[m.cut] ?? CUTS.Classic, k = w / 560, lines = parse(m.words), mid = c.align === 'center', s = n => Math.max(11, Math.round(n * k)), long = lines.length > 16 ? 0.86 : 1
  return (
    <Col w={w} minH={w * 1.38} bg={m.paper} pad={[s(46), s(52)]} gap={s(c.gap * long)} align={mid ? 'center' : 'start'} shadow={{ y: 18, blur: 40, color: '#1a2a1e66' }} motion="smooth">
      <Col gap={s(6)} align={mid ? 'center' : 'start'} border={m.ink} borders={c.price === 'edge' ? 'b' : ''} borderW={c.price === 'edge' ? 2 : 0} pad={c.price === 'edge' ? [0, 0, s(14), 0] : 0}>
        <Text size={s(c.head)} font={m.face} weight={m.cut === 'Poster' ? 700 : 500} color={m.ink} leading={0.95} align={mid ? 'center' : 'start'} upper={m.cut === 'Poster'}>{m.name || 'Untitled'}</Text>
        {m.line && <Text size={s(15)} font={m.face} italic={m.face === 'serif' || m.face === 'didone'} color={m.ink}>{m.line}</Text>}
      </Col>
      {lines.reduce((g, l) => { if (l.kind === 'part' || !g.length) g.push([]); g.at(-1).push(l); return g }, []).map((g, i) => (
        <Col key={i} gap={s(9 * long)} align={mid ? 'center' : 'start'}>
          {g.map((l, n) => l.kind === 'part' ? <Text key={n} size={s(13)} font={m.face} weight={700} upper track={2} color={m.ink}>{l.text}</Text>
            : l.kind === 'note' ? <Text key={n} size={s(14)} font={m.face} italic={m.face === 'serif' || m.face === 'didone'} color={m.ink} opacity={0.75} align={mid ? 'center' : 'start'}>{l.text}</Text>
            : c.price === 'edge' ? <Row key={n} w="fill" gap={12} align="start"><Text grow size={s(c.dish)} font={m.face} color={m.ink}>{l.text}</Text><Text size={s(c.dish)} font={m.face} color={m.ink}>{l.price ?? ''}</Text></Row>
            : <Text key={n} size={s(c.dish * long)} font={m.face} color={m.ink} leading={1.3} align={mid ? 'center' : 'start'}>{l.text}{l.price ? `  ${l.price}` : ''}</Text>)}
        </Col>))}
    </Col>
  )
}
export default function Press() {
  const menus = useRecords('./menus'), small = screen.narrow
  const [at, setAt] = useSaved('at', 'm1')
  const m = menus.get(at) ?? menus[0], put = f => menus.put(m.id, f), Flow = small ? Col : Row
  const fresh = () => setAt(menus.add({ name: 'New menu', line: today(), words: '# To start\nA dish | 9', face: 'geo', cut: 'Ledger', ink: '#1a211c', paper: '#ffffff' }))
  const prices = m ? parse(m.words).filter(l => l.price && +l.price).map(l => +l.price) : []
  if (!m) return <Col w="fill" minH={screen.height} justify="center" align="center"><Button kind="primary" size="lg" icon="plus" onPress={fresh}>Set a menu</Button></Col>
  const dots = (list, key) => <Row gap={8}>{list.map(c => <Col key={c} w={30} h={30} radius={15} bg={c} border={m[key] === c ? 'accent' : 'line'} borderW={m[key] === c ? 3 : 1} label={key === 'ink' ? 'Ink' : 'Paper'} onPress={() => put({ [key]: c })}><Text> </Text></Col>)}</Row>
  return (
    <Flow w="fill" minH={screen.height} align="stretch" gap={0}>
      <Col grow={!small} align="center" justify="center" pad={small ? [16, 24] : 40}><Paper m={m} w={small ? screen.width - 32 : Math.min(540, screen.width - 520)} /></Col>
      <Col w={small ? 'fill' : 400} bg="surface" pad={small ? [16, 22] : 28} gap={16}>
        <Row w="fill" gap={8}><Select w={small ? 230 : 226} value={m.id} options={menus.map(x => ({ value: x.id, label: `${x.name}${x.line ? ', ' + x.line : ''}` }))} onChange={setAt} /><Space /><Button icon="plus" kind="quiet" label="New menu" onPress={fresh} /><Button icon="trash" kind="quiet" label="Delete this menu" onPress={() => menus.remove(m.id)} /></Row>
        <Row w="fill" gap={8}><Input grow placeholder="House" value={m.name} onChange={name => put({ name })} /><Input grow placeholder="Under it" value={m.line} onChange={line => put({ line })} /></Row>
        <Input lines={small ? 9 : 13} label="Dishes" placeholder={'# A course\nA dish | 12\n~ A note'} value={m.words} onChange={words => put({ words })} />
        <Text size="sm" color="muted">{prices.length ? `${prices.length} prices, ${Math.min(...prices)} to ${Math.max(...prices)}. ` : ''}Start a course with #, a note with ~, and put | before a price.</Text>
        <Choice wide value={m.cut} options={Object.keys(CUTS)} onChange={cut => put({ cut })} />
        <Grid cols={6} gap={6}>{FACES.map(f => <Row key={f} h={46} justify="center" radius="control" bg={m.face === f ? 'text' : 'raised'} onPress={() => put({ face: f })} label={f}><Text size={21} font={f} color={m.face === f ? 'surface' : 'text'}>Rg</Text></Row>)}</Grid>
        <Row w="fill" gap={12}>{dots(INKS, 'ink')}<Space />{dots(PAPERS, 'paper')}</Row>
      </Col>
    </Flow>
  )
}
