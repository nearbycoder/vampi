export const page = { title: 'Brand sheet', icon: 'bookmark', about: 'A whole brand on one page', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f3f3f1', line: '#e2e2de', text: '#161616', muted: '#6a6a66', accent: '#161616', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 999, card: 0 } } }

export const samples = { './brands': [
  { name: 'Tidewater', line: 'Swimming lessons in the open sea', main: '#0b4f6c', second: '#f26b4e', soft: '#e8dfd0', ink: '#0c2430', head: 'didone', text: 'sans', mark: 'waves', yes: 'Calm, exact, a little salty', no: 'Never heroic, never cute' },
  { name: 'Fennel & Sons', line: 'Hardware since 1931', main: '#2f5d3a', second: '#f0b429', soft: '#efeadb', ink: '#1c2a1f', head: 'slab', text: 'serif', mark: 'leaf', yes: 'Plain words, exact measures', no: 'No jokes about tools' },
  { name: 'Orbit Laundry', line: 'Clean shirts by eight', main: '#4b3fd1', second: '#ffce3a', soft: '#ececf7', ink: '#17153b', head: 'black', text: 'grotesk', mark: 'rings', yes: 'Quick and cheerful', no: 'No small print' },
] }
const HEADS = ['didone', 'slab', 'black', 'geo', 'serif', 'condensed', 'grotesk', 'display'], TEXTS = ['sans', 'serif', 'grotesk', 'geo', 'mono', 'rounded'], MARKS = ['waves', 'leaf', 'rings', 'steps', 'sun', 'arch']
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const on = (bg, b) => (ratio(bg, b.soft) > ratio(bg, b.ink) ? b.soft : b.ink)

function Mark({ kind, size, a, b }) {
  return (
    <Draw w={size} h={size} view={[40, 40]}>
      {kind === 'waves' && [10, 20, 30].map((y, i) => <Path key={y} d={`M3 ${y}Q11.5 ${y - 9} 20 ${y}T37 ${y}`.replace(/T37 \d+/, `Q28.5 ${y + 9} 37 ${y}`)} stroke={i === 1 ? b : a} strokeW={5} cap="butt" />)}
      {kind === 'leaf' && <><Path d="M6 34C2 14 16 4 36 4C38 24 26 38 6 34Z" fill={a} /><Path d="M4 36L26 14" stroke={b} strokeW={3} /></>}
      {kind === 'rings' && <><Circle cx={20} cy={20} r={15} stroke={a} strokeW={6} /><Circle cx={30} cy={10} r={7} fill={b} /></>}
      {kind === 'steps' && [0, 1, 2, 3].map(i => <Rect key={i} x={2 + i * 9} y={29 - i * 9} w={9} h={9 + i * 9} fill={i === 3 ? b : a} />)}
      {kind === 'sun' && <><Path d="M4 26A16 16 0 0 1 36 26Z" fill={b} /><Path d="M2 32H38" stroke={a} strokeW={5} cap="butt" /></>}
      {kind === 'arch' && <><Path d="M4 38V20A16 16 0 0 1 36 20V38H27V20A7 7 0 0 0 13 20V38Z" fill={a} /><Circle cx={20} cy={34} r={4} fill={b} /></>}
    </Draw>
  )
}
const ROLES = [['main', 'Main'], ['second', 'Second'], ['soft', 'Paper'], ['ink', 'Ink']]

export default function BrandSheet() {
  const brands = useRecords('./brands')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [pick, setPick] = useState(null)
  const [code, setCode] = useState('')
  const slim = screen.narrow, b = brands.get(openId) ?? brands[0]
  const add = () => setOpenId(brands.add({ name: 'New brand', line: 'What it does', main: '#27474e', second: '#e0a458', soft: '#f3efe6', ink: '#1b2021', head: 'geo', text: 'sans', mark: 'arch', yes: 'How it speaks', no: 'What it never says' }))
  if (!b) return <Page title="Brand sheet"><Empty icon="bookmark" title="No brands yet" action={<Button kind="primary" onPress={add}>Begin one</Button>} /></Page>
  const save = f => brands.put(b.id, f), next = (l, v) => l[(l.indexOf(v) + 1) % l.length], H = screen.height, top = on(b.main, b)
  const set = t => { setCode(t); const q = t.startsWith('#') ? t : `#${t}`; if (/^#[0-9a-fA-F]{6}$/.test(q)) save({ [pick]: q.toLowerCase() }) }
  const cover = (
    <Col w="fill" h={slim ? 330 : H * 0.56} bg={b.main} pad={slim ? 20 : [44, 36]} justify="between">
      <Row w="fill"><Row gap={0} label="Next mark" tip="Next mark" onPress={() => save({ mark: next(MARKS, b.mark) })}><Mark kind={b.mark} size={slim ? 52 : 76} a={top} b={b.second} /></Row><Space /><Entry value={b.line} label="Line" w={slim ? 220 : 340} align="end" font={b.text} size={slim ? 14 : 16} color={top} onChange={line => save({ line })} /></Row>
      <Entry value={b.name} label="Name" font={b.head} size={Math.min(slim ? 60 : 168, (slim ? 330 : 1080) / Math.max(4, b.name.length) / 0.6)} color={top} onChange={name => save({ name })} />
    </Col>
  )
  const colours = (
    <Row w={slim ? 'fill' : '50%'} h={slim ? 150 : 'fill'} gap={0} align="stretch">{ROLES.map(([k, name], i) => <Col key={k} grow={[3, 1.6, 2, 1.4][i]} h="fill" bg={b[k]} pad={slim ? 10 : 16} justify="end" gap={1} border="line" borderW={k === 'soft' ? 0 : 0} label={`Change ${name}`} onPress={() => { setPick(pick === k ? null : k); setCode(b[k]) }}><Text size="sm" weight={600} color={on(b[k], b)} lines={1}>{name}</Text><Text size={slim ? 11 : 12} color={on(b[k], b)} lines={1}>{b[k]}</Text></Col>)}</Row>
  )
  const type = (
    <Col w={slim ? 'fill' : '25%'} h={slim ? undefined : 'fill'} pad={slim ? 20 : 24} bg={b.soft} justify="between" gap={16}>
      <Col w="fill" gap={2} label="Next headline letter" onPress={() => save({ head: next(HEADS, b.head) })}><Text font={b.head} size={64} color={b.ink} leading={1}>Aa</Text><Text size="sm" color={b.ink}>{`Headlines, ${b.head}`}</Text></Col>
      <Col w="fill" gap={4} label="Next text letter" onPress={() => save({ text: next(TEXTS, b.text) })}><Text font={b.text} size={15} color={b.ink} leading={1.5}>We answer within the day, in full sentences, and we sign with our names.</Text><Text size="sm" color={b.ink}>{`Text, ${b.text}`}</Text></Col>
    </Col>
  )
  const Voice = ({ k, name }) => <Col w="fill" gap={2}><Text size="sm" color="muted">{name}</Text><Entry value={b[k]} label={name} size={16} weight={500} onChange={v => save({ [k]: v })} /></Col>
  const pairs = [[b.ink, b.soft, 'Ink on paper'], [b.main, b.soft, 'Main on paper'], [b.second, b.main, 'Second on main']]
  const voice = (
    <Col w={slim ? 'fill' : '25%'} h={slim ? undefined : 'fill'} pad={slim ? 20 : 24} gap={14} justify="between">
      <Voice k="yes" name="It sounds" /><Voice k="no" name="It does not" />
      <Col w="fill" gap={5}>{pairs.map(([f, g, n]) => <Row key={n} w="fill" gap={10}><Row w={30} h={20} bg={g} border="line" justify="center"><Col w={12} h={8} bg={f} /></Row><Text size="sm" grow lines={1}>{n}</Text><Text size="sm" weight={600}>{ratio(f, g) >= 4.5 ? 'words' : ratio(f, g) >= 3 ? 'large only' : 'shapes only'}</Text></Row>)}</Col>
      <Row w="fill" gap={8} wrap><Stack w={36} h={36} radius={18} border="line" align="center" justify="center" label="New brand" onPress={add}><Icon name="plus" size={16} /></Stack>{brands.map(q => <Stack key={q.id} w={36} h={36} radius={18} bg={q.main} align="center" justify="center" border={q.id === b.id ? 'text' : q.main} borderW={q.id === b.id ? 2.5 : 0} label={`Open ${q.name}`} onPress={() => { setOpenId(q.id); setPick(null) }}><Mark kind={q.mark} size={17} a={on(q.main, q)} b={q.second} /></Stack>)}<Space /><Button kind="quiet" icon="trash" label="Delete brand" onPress={() => { brands.remove(b.id); setPick(null) }} /></Row>
    </Col>
  )
  const mixer = pick && (
    <Row w="fill" h={64} pad={[slim ? 16 : 44, 0]} gap={14} bg="raised" border="line" borders="tb"><Col w={34} h={34} radius={17} bg={b[pick]} border="line" /><Text size="sm" weight={600}>{ROLES.find(r => r[0] === pick)[1]}</Text><Entry w={92} value={code} label="Colour code" size={15} onChange={set} />
      {!slim && ['Red', 'Green', 'Blue'].map((n, i) => { const v = [1, 3, 5].map(q => parseInt(b[pick].slice(q, q + 2), 16)); return <Row key={n} grow gap={8}><Text size="sm" color="muted">{n}</Text><Col grow><Slider label={n} max={255} value={v[i]} onChange={x => { const h = '#' + v.map((q, j) => (j === i ? x : q).toString(16).padStart(2, '0')).join(''); setCode(h); save({ [pick]: h }) }} /></Col></Row> })}<Space /><Button size="sm" onPress={() => setPick(null)}>Done</Button></Row>
  )
  return slim ? <Col w="fill" gap={0}>{cover}{mixer}{colours}{type}{voice}</Col> : <Col w="fill" h={H} gap={0}>{cover}{mixer}<Row w="fill" grow gap={0} align="stretch" h="fill">{colours}{type}{voice}</Row></Col>
}
