export const page = { title: 'Family sampler', icon: 'heart', about: 'Your household as a cross-stitch pattern, ready to sew', style: {
  dark: false, colors: { bg: '#e9dfca', surface: '#f7f1e3', raised: '#ded2b8', line: '#c4b595', text: '#33291f', muted: '#6d5f4b', accent: '#8d2a2b', onAccent: '#fbf4e6', bad: '#9c2b22' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 2, card: 2 }, sizes: { md: 15, sm: 14 } } }
export const samples = { './kin': [['Olena', '1961', 'Woman'], ['Mateo', '1958', 'Man'], ['Ruta', '1988', 'Woman'], ['Dario', '1991', 'Man'], ['Nina', '2016', 'Girl'], ['Biscuit', '2020', 'Dog']].map(([name, year, kind]) => ({ name, year, kind })) }
const ABC = 'ehhvhhhuhhuhhuehgggheuhhhhhuvgguggvvggugggehgnhhehhhvhhhe44444e72222ichikokihggggggvhrllhhhhpljhhhehhhhheuhhugggehhhliduhhukihfgge11uv444444hhhhhhehhhhha4hhhllrhha444ahha44444v1248gvehjlphe4c4444eeh168gveh161he26aiv22vgu11heegguhhev124488ehhehheehhf11e'
const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
// Pictures in stitches: r red, b blue, g green, k dark, y gold, s skin.
const PICS = {
  Woman: ['  kkk  ', '  sss  ', '  sss  ', '  rrr  ', ' rrrrr ', 's rrr s', '  rrr  ', ' rrrrr ', 'rrrrrrr', '  k k  '], Man: ['  kkk  ', '  sss  ', '  sss  ', ' bbbbb ', 'b bbb b', 's bbb s', '  bbb  ', '  k k  ', '  k k  ', '  k k  '],
  Girl: ['       ', '       ', ' ykkky ', '  sss  ', '  ggg  ', ' sgggs ', '  ggg  ', ' ggggg ', '  k k  ', '       '], Boy: ['       ', '       ', '  kkk  ', '  sss  ', ' yyyyy ', 's yyy s', '  yyy  ', '  b b  ', '  k k  ', '       '],
  Dog: ['       ', '       ', '       ', '     k ', 'k    kk', 'kkkkkk ', ' kkkkk ', ' k   k ', ' k   k ', '       '], Cat: ['       ', '       ', ' k   k ', ' kkkkk ', ' kykyk ', '  kkk  ', '  kkkk ', ' kkkk k', ' kkkk k', ' kkkkk '] }
const HOUSE = ['      r       r      ', '      rrrrrrrrr      ', '    rrrrrrrrrrrrr    ', '  rrrrrrrrrrrrrrrrr  ', ' rrrrrrrrrrrrrrrrrrr ', '  y               y  ', '  y bbb  kkk  bbb y  ', '  y b b  k k  b b y  ', '  y bbb  k k  bbb y  ', '  y      k k      y  ', '  yyyyyyykkkyyyyyyy  ']
const TREE = ['  g  ', ' ggg ', ' ggg ', 'ggggg', ' ggg ', 'ggggg', 'ggggg', '  k  ', '  k  ']
const THREADS = { Heirloom: { r: '#9b2d2e', b: '#2f4a73', g: '#4d6b3c', k: '#33291f', y: '#c08a2b', s: '#d19a72' }, Winter: { r: '#1f3f66', b: '#5d86a8', g: '#3c6a68', k: '#1c2733', y: '#93a9b4', s: '#c7a28c' }, Meadow: { r: '#c1492f', b: '#6a5490', g: '#6d8b2f', k: '#4a3524', y: '#e0a21c', s: '#d6a07e' } }
const NAMES = { r: 'Roof red', b: 'Window blue', g: 'Garden', k: 'Outline', y: 'Straw', s: 'Skin' }
const CLOTH = { Linen: '#f3ebd9', White: '#ffffff', Dusk: '#d9d6cf' }

export default function Sampler() {
  const kin = useRecords('./kin', { sort: 'year' }), small = screen.narrow
  const [family, setFamily] = useSaved('family', 'Kovalenko')
  const [set, setSet] = useSaved('threads', 'Heirloom')
  const [cloth, setCloth] = useSaved('cloth', 'Linen')
  const [count, setCount] = useSaved('count', 14)
  const [name, setName] = useState('')
  const [year, setYear] = useState('')
  const [kind, setKind] = useState('Woman')
  const cells = { r: new Set(), b: new Set(), g: new Set(), k: new Set(), y: new Set(), s: new Set() }
  const dot = (c, x, y) => cells[c].add(x + ' ' + y)
  const word = (t, x, y, c, s = 1) => [...t.toUpperCase().normalize('NFD').replace(/[^A-Z0-9 ]/g, '')].forEach((l, i) => { const at = KEYS.indexOf(l); if (at >= 0) for (let r = 0; r < 7; r++) { const row = parseInt(ABC[at * 7 + r], 32); for (let b = 0; b < 5; b++) if (row >> (4 - b) & 1) for (let p = 0; p < s * s; p++) dot(c, x + (i * 6 + b) * s + p % s, y + r * s + Math.floor(p / s)) } })
  const pic = (rows, x, y) => rows.forEach((row, j) => [...row].forEach((c, i) => c !== ' ' && dot(c, x + i, y + j)))
  const W = small ? 66 : 126, cols = small ? 1 : 2, rows = Math.max(1, Math.ceil(kin.length / cols)), title = family.slice(0, small ? 10 : 9), big = small ? 1 : 2, top = 9 + 7 * big + 7, H = top + rows * 14 + 24
  word(title, Math.round((W - title.length * 6 * big + big) / 2), 9, 'r', big)
  for (let x = 14; x < W - 14; x += 4) { dot('g', x, top - 4); dot('g', x + 1, top - 3); dot('g', x + 2, top - 4); dot('y', x + 3, top - 5) }
  kin.forEach((p, i) => { const x = small ? 7 : 10 + (i % 2) * 58, y = top + Math.floor(i / cols) * 14; pic(PICS[p.kind], x, y); word(p.name.slice(0, small ? 8 : 7), x + 9, y + 2, 'k') })
  const hx = Math.floor(W / 2) - 10; pic(HOUSE, hx, H - 18); pic(TREE, hx - 9, H - 16); pic(TREE, hx + 25, H - 16); if (!small) { word(kin[0]?.year ?? '', 9, H - 14, 'b'); word(today().slice(0, 4), W - 32, H - 14, 'b') }
  for (let i = 3; i < W - 3; i++) for (const y of [3, H - 4]) { dot('b', i, y); if (i % 6 === 0 && i < W - 5) { dot('r', i, y + (y < 9 ? 2 : -2)); dot('r', i + 1, y + (y < 9 ? 2 : -2)) } }
  for (let j = 3; j < H - 3; j++) for (const x of [3, W - 4]) { dot('b', x, j); if (j % 6 === 0 && j > 6 && j < H - 7) dot('r', x + (x < 9 ? 2 : -2), j) }
  const all = Object.values(cells).reduce((a, s) => a + s.size, 0), cm = n => Math.round(n / count * 2.54), dye = THREADS[set]
  const w = small ? screen.width - 24 : Math.min(screen.width - 420, (screen.height - 60) * W / H)
  const add = () => { if (!name.trim()) return; kin.add({ name: name.trim(), year: year || today().slice(0, 4), kind }); setName(''); setYear('') }
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 24 : 44} pad={small ? 12 : 30}>
      <Col w={w} bg="surface" shadow={{ y: 6, blur: 20, color: '#33291f33' }}>
        <Draw w={w} h={w * H / W} view={[W, H]} bg={CLOTH[cloth]} label={`Pattern of ${all} stitches`}>
          <Path d={Array.from({ length: Math.floor(W / 2) }, (_, i) => `M${i * 2 + 1} 0V${H}`).join('') + Array.from({ length: Math.floor(H / 2) }, (_, i) => `M0 ${i * 2 + 1}H${W}`).join('')} stroke="#7a6a50" strokeW={0.06} opacity={0.35} />
          {Object.entries(cells).map(([c, l]) => <Path key={c} d={[...l].map(k => `M${k}m.17 .17l.66 .66m0-.66l-.66 .66`).join('')} stroke={dye[c]} strokeW={0.34} />)}
        </Draw>
      </Col>
      <Col w={small ? 'fill' : 316} gap={20}>
        <Col gap={0} w="fill"><Text size={34} weight={600} leading={1.1}>{all.toLocaleString('en-US')} stitches</Text><Text color="muted">{cm(W)} by {cm(H)} cm at {count} count, about {Math.max(1, Math.round(all / 140))} hours</Text></Col>
        <Input value={family} onChange={setFamily} label="Family name" placeholder="Family name" />
        <Col w="fill" gap={0}>
          {kin.map(p => <Row key={p.id} w="fill" minH={small ? 42 : 32} gap={10} border="line" borders="b"><Text grow lines={1} weight={600}>{p.name}</Text><Text color="muted">{p.kind}, {p.year}</Text><Icon name="close" size={15} color="muted" label={`Unpick ${p.name}`} onPress={() => kin.remove(p.id)} /></Row>)}
          {!kin.length && <Text italic color="muted">Nobody is stitched yet.</Text>}
        </Col>
        <Col w="fill" gap={8}><Row w="fill" gap={8}><Input grow placeholder="Name" value={name} onChange={setName} onEnter={add} /><Input w={84} placeholder="Born" value={year} onChange={v => setYear(v.replace(/\D/g, '').slice(0, 4))} onEnter={add} /></Row>
          <Row w="fill" gap={8}><Select w={150} value={kind} options={Object.keys(PICS)} onChange={setKind} /><Button kind="primary" icon="plus" h={small ? 44 : 36} onPress={add}>Stitch in</Button></Row></Col>
        <Col w="fill" gap={7}>{Object.entries(cells).filter(([, l]) => l.size).map(([c, l]) => <Row key={c} w="fill" gap={10}><Col w={34} h={12} radius={6} bg={dye[c]} /><Text grow>{NAMES[c]}</Text><Text color="muted">{l.size}, {Math.ceil(l.size * 28 / count / 1700)} skein</Text></Row>)}</Col>
        <Row gap={8} wrap><Select value={set} options={Object.keys(THREADS)} onChange={setSet} /><Select value={cloth} options={Object.keys(CLOTH)} onChange={setCloth} /><Select value={count} options={[11, 14, 16, 18].map(value => ({ value, label: `${value} count` }))} onChange={setCount} /></Row>
      </Col>
    </Row>)
}
