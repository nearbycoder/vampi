export const page = { title: 'Visiting cards', icon: 'credit-card', about: 'Both sides, true to size', style: {
  dark: false, colors: { bg: '#cfc8bd', surface: '#ded8ce', raised: '#c2baad', line: '#a89f90', text: '#26221d', muted: '#5f574b', accent: '#26221d', onAccent: '#f4efe6' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 3, card: 3 } } }

const STOCKS = [['Chalk', '#f8f5ee', '#22201c', '#a8442a'], ['Ink', '#1f2a37', '#f1ebdf', '#d6a354'], ['Clay', '#b9573a', '#fbeee2', '#2d1c16'], ['Lichen', '#c9d0b4', '#263126', '#8a3d22'], ['Butter', '#f2d88b', '#2a2415', '#2f5a52']]
const LAYS = ['Corner', 'Centre', 'Column', 'Big name']
export const samples = { './cards': [
  { name: 'Marta Lindqvist', job: 'Violin maker', firm: 'Lindqvist Strings', a: '+46 31 555 01 42', b: 'marta@lindqviststrings.example', c: 'Vallgatan 8, Gothenburg', lay: 'Corner', stock: 0, face: 'serif' },
  { name: 'Tomas Okafor', job: 'Architect', firm: 'Okafor Reed', a: '+44 20 5550 0173', b: 'tomas@okaforreed.example', c: '14 Mill Yard, London', lay: 'Column', stock: 1, face: 'geo' },
  { name: 'Ada Brandt', job: 'Bread, daily', firm: 'Brandt', a: 'From six until sold out', b: 'brandtbread.example', c: 'Lindenallee 3, Leipzig', lay: 'Big name', stock: 4, face: 'slab' },
] }
const initials = s => (s || '?').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase()

// 85 by 55 millimetres, with 5 of margin. Small type is 2.4 mm high, about 7 points on paper.
function Front({ c, w, guides }) {
  const [, paper, ink, hot] = STOCKS[c.stock], T = ({ y, x = 5, s = 2.5, a = 'start', color = ink, bold, serif, children }) => <Label x={x} y={y} size={s} anchor={a} weight={bold ? 700 : 400} color={color} font={serif ? c.face : 'sans'}>{children || ''}</Label>
  const long = Math.min(5.4, 74 / Math.max(6, c.name.length) / 0.52), words = c.name.split(/\s+/).slice(0, 3), big = Math.min(17, 75 / Math.max(3, ...words.map(q => q.length)) / 0.58)
  return (
    <Draw w={w} h={w * 55 / 85} view={[85, 55]} bg={paper} radius={2} label={`Front, ${c.name}`}>
      {c.lay === 'Corner' && <><T y={10} s={long} serif bold>{c.name}</T><T y={14.6} color={hot}>{c.job}</T><T y={42.6}>{c.a}</T><T y={46.3}>{c.b}</T><T y={50}>{c.c}</T><Rect x={72} y={42} w={8} h={8} fill={hot} /></>}
      {c.lay === 'Centre' && <><T x={42.5} y={25} s={long} a="center" serif bold>{c.name}</T><Line x1={38} x2={47} y1={29} y2={29} stroke={hot} strokeW={0.35} /><T x={42.5} y={34} a="center">{c.job}</T><T x={42.5} y={49.5} s={2.3} a="center">{`${c.a}   ${c.c}`}</T></>}
      {c.lay === 'Column' && <><Rect x={0} y={0} w={27} h={55} fill={hot} /><Label x={5} y={14} size={10} weight={700} color={paper} font={c.face}>{initials(c.firm)}</Label><T x={32} y={11} s={Math.min(5, long)} serif bold>{c.name}</T><T x={32} y={15.6}>{c.job}</T><T x={32} y={42.6}>{c.a}</T><T x={32} y={46.3}>{c.b}</T><T x={32} y={50}>{c.c}</T></>}
      {c.lay === 'Big name' && <>{words.map((q, i) => <Label key={i} x={4.4} y={5 + big * (0.74 + i * 0.88)} size={big} weight={700} color={ink} font={c.face} track={-big * 0.03}>{q}</Label>)}<T y={46.3} color={hot} bold>{c.job}</T><T y={50}>{c.a}</T><T x={80} y={46.3} a="end">{c.b}</T><T x={80} y={50} a="end">{c.c}</T></>}
      {guides && <Rect x={5} y={5} w={75} h={45} stroke="#00a0d8" strokeW={0.25} dash={[1, 1]} />}
    </Draw>
  )
}
function Back({ c, w }) {
  const [, paper, ink, hot] = STOCKS[c.stock], two = initials(c.firm)
  return (
    <Draw w={w} h={w * 55 / 85} view={[85, 55]} bg={c.lay === 'Big name' || c.lay === 'Corner' ? hot : ink} radius={2} label={`Back, ${c.firm}`}>
      {c.lay === 'Centre' ? <><Circle cx={42.5} cy={27.5} r={13} stroke={paper} strokeW={0.5} /><Label x={42.5} y={28} anchor="center" base="middle" size={10} color={paper} font={c.face}>{two}</Label></>
        : c.lay === 'Column' ? <>{Array.from({ length: 9 }, (_, i) => <Line key={i} x1={i * 11 - 8} x2={i * 11 + 14} y1={55} y2={0} stroke={hot} strokeW={2.4} />)}<Rect x={5} y={42} w={c.firm.length * 2.6 + 6} h={8} fill={ink} /><Label x={8} y={47.4} size={4} weight={700} color={paper} font={c.face}>{c.firm}</Label></>
          : <Label x={42.5} y={29} anchor="center" base="middle" size={Math.min(12, 70 / Math.max(4, c.firm.length) / 0.55)} weight={700} color={paper} font={c.face}>{c.firm}</Label>}
    </Draw>
  )
}

export default function VisitingCards() {
  const cards = useRecords('./cards')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [guides, setGuides] = useState(false)
  const [count, setCount] = useSaved('count', 250)
  const slim = screen.narrow, c = cards.get(openId) ?? cards[0]
  const add = () => setOpenId(cards.add({ name: 'New Name', job: 'What you do', firm: 'Firm', a: 'Telephone', b: 'Email', c: 'Address', lay: 'Centre', stock: cards.length % 5, face: 'serif' }))
  if (!c) return <Page title="Visiting cards"><Empty icon="credit-card" title="The box is empty" action={<Button kind="primary" onPress={add}>Set a card</Button>} /></Page>
  const save = f => cards.put(c.id, f), w = slim ? 340 : 510, shade = { y: 10, blur: 26, color: '#26221d44' }
  // Ten cards to an A4 sheet, with three sheets spoilt while the press is set.
  const sheets = Math.ceil(count / 10) + 3
  const table = slim ? <Col w="fill" gap={14} align="center"><Col w="hug" shadow={shade}><Front c={c} w={w} guides={guides} /></Col><Col w="hug" shadow={shade}><Back c={c} w={w} /></Col></Col>
    : <Stack w={590} h={736}><Col x={80} y={376} w={510} shadow={shade}><Back c={c} w={510} /></Col><Col x={0} y={76} w={510} shadow={shade}><Front c={c} w={510} guides={guides} /></Col></Stack>
  const Line2 = ({ k, name }) => <Row w="fill" gap={12} minH={slim ? 44 : 38} border="line" borders="b"><Text size="sm" color="muted" w={74}>{name}</Text><Entry grow value={c[k]} label={name} onChange={v => save({ [k]: v })} /></Row>
  const panel = (
    <Col grow={!slim} w={slim ? 'fill' : undefined} gap={slim ? 20 : 24}>
      <Row w="fill" gap={slim ? 8 : 10} wrap><Col w={76} h={49} border="muted" radius={2} align="center" justify="center" label="New card" onPress={add}><Icon name="plus" /></Col>{cards.map(q => <Col key={q.id} w={76} h={49} label={`Open ${q.name}`} onPress={() => setOpenId(q.id)} shadow={q.id === c.id ? { y: 0, blur: 0, spread: 2.5, color: '#26221d' } : null}><Front c={q} w={76} /></Col>)}</Row>
      <Col w="fill" gap={0}><Line2 k="name" name="Name" /><Line2 k="job" name="Work" /><Line2 k="firm" name="Firm" /><Line2 k="a" name="Line one" /><Line2 k="b" name="Line two" /><Line2 k="c" name="Line three" /></Col>
      <Row w="fill" gap={6} wrap>{LAYS.map(l => <Button key={l} size="sm" kind={c.lay === l ? 'primary' : 'outline'} onPress={() => save({ lay: l })}>{l}</Button>)}</Row>
      <Row w="fill" gap={10} wrap={slim}>{STOCKS.map(([n, p, i, h], k) => <Col key={n} gap={4} align="center" label={`Paper ${n}`} onPress={() => save({ stock: k })}><Row w={58} h={36} bg={p} align="end" border={c.stock === k ? 'text' : p} borderW={c.stock === k ? 2 : 0} radius={2}><Col grow h={8} bg={i} /><Col grow h={8} bg={h} /></Row><Text size="xs" weight={c.stock === k ? 700 : 400}>{n}</Text></Col>)}</Row>
      <Row w="fill" gap={14}><Text size="sm" color="muted">Letter</Text>{['serif', 'geo', 'slab', 'didone', 'condensed'].map(f => <Text key={f} font={f} size={24} color={c.face === f ? 'text' : 'muted'} underline={c.face === f} label={`Letter ${f}`} onPress={() => save({ face: f })}>Ag</Text>)}<Space /><Button size="sm" kind={guides ? 'primary' : 'outline'} onPress={() => setGuides(!guides)}>Margin</Button></Row>
      <Row w="fill" gap={12}><Stepper value={count} min={50} max={2000} step={50} onChange={setCount} /><Text size="sm" color="muted" grow>{`cards, ${sheets} sheets of A4`}</Text><Button kind="quiet" icon="trash" label="Delete card" onPress={() => cards.remove(c.id)} /></Row>
    </Col>
  )
  return slim ? <Col w="fill" gap={26} pad={[16, 24]} align="center">{table}{panel}</Col> : <Row w="fill" minH={screen.height} gap={56} pad={[52, 30]}>{table}{panel}</Row>
}
