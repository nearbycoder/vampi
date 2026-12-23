export const page = { title: 'Tree herbarium', icon: 'tree', about: 'An indented list drawn as a tree, or set in lines', style: {
  dark: false, colors: { bg: '#f3eee2', surface: '#fffdf6', raised: '#e6dec9', line: '#c9bd9f', text: '#2f2a1c', muted: '#776c4f', accent: '#53691f', onAccent: '#ffffff', warn: '#a8501c' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 25, title: 34, hero: 48 }, radius: { control: 2, card: 2 } } }
const FIRST = `shop/
  src/
    pages/
      cart.jsx
      login.jsx
      orders.jsx
    parts/
      button.jsx
      table.jsx
    money.js
    routes.js
  tests/
    cart.test.js
    money.test.js
  docs/
    setup.md
    release.md
  package.json
  README.md`
// Reads spaces, tabs, bullets, or a tree that was already set in lines.
function read(text) {
  const root = { kids: [], deep: -1, id: 'root' }, path = [root]
  text.split('\n').forEach((l, i) => { const m = l.replace(/\t/g, '  ').match(/^([\s│├└─|`+-]*?)(?:[-*] )?([^\s│├└─|].*)$/); if (!m) return; const deep = m[1].length; while (path.at(-1).deep >= deep) path.pop(); const node = { name: m[2].trim(), kids: [], deep, line: i, id: `${path.at(-1).id}/${m[2].trim()}${i}` }; path.at(-1).kids.push(node); path.push(node) })
  return root.kids
}
const set = (l, lead = '', top = true) => l.flatMap((k, i) => { const end = i === l.length - 1; return [top ? k.name : `${lead}${end ? '└── ' : '├── '}${k.name}`, ...set(k.kids, top ? '' : lead + (end ? '    ' : '│   '), false)] })
const count = l => l.reduce((a, k) => a + 1 + count(k.kids), 0), leaves = (k, shut) => shut.includes(k.id) || !k.kids.length ? 1 : k.kids.reduce((a, x) => a + leaves(x, shut), 0), depth = l => l.length ? 1 + Math.max(...l.map(k => depth(k.kids))) : 0
const ends = n => n.includes('.') ? n.split('.').at(-1).toLowerCase() : ''

export default function TreeHerbarium() {
  const n = screen.narrow
  const [text, setText] = useSaved('text', FIRST)
  const [shut, setShut] = useSaved('shut', [])
  const [way, setWay] = useSaved('way', 'Branch')
  const [at, setAt] = useState(null)
  const roots = useMemo(() => read(text), [text]), tree = roots.length === 1 ? roots[0] : { name: 'all', kids: roots, id: 'root' }, total = count(roots), deep = depth([tree]), lines = set(roots).join('\n')
  // Leaves take one place each; a branch stands in the middle of what it carries.
  const spots = []; let row = 0; const place = (k, d, up) => { const s = { k, d, up }, open = !shut.includes(k.id) && k.kids.length; spots.push(s); if (open) { const l = k.kids.map(x => place(x, d + 1, s)); s.at = (l[0].at + l.at(-1).at) / 2 } else s.at = row++; return s }
  place(tree, 0, null); const wide = Math.max(1, leaves(tree, shut)), kinds = Object.entries(Object.groupBy(spots.filter(s => !s.k.kids.length), s => ends(s.k.name) || 'other')).sort((a, b) => b[1].length - a[1].length)
  const flat = way === 'Branch', H = flat ? Math.max(n ? 420 : 600, wide * (n ? 28 : 32)) : n ? 390 : 680, press = s => { setAt(s.k.id); if (s.k.kids.length) setShut(shut.includes(s.k.id) ? shut.filter(x => x !== s.k.id) : [...shut, s.k.id]) }, here = spots.find(s => s.k.id === at)
  const road = s => s ? [...road(s.up), s.k.name.replace(/\/$/, '')] : [], hot = new Set(); for (let s = here; s; s = s.up) hot.add(s.k.id)
  const drawn = ({ w }) => {
    const R = Math.min(w, H) / 2 - (n ? 58 : 92), step = (w - (n ? 138 : 240)) / Math.max(1, deep - 1)
    const pos = s => { if (flat) return [(n ? 46 : 74) + s.d * step, (s.at + 0.5) * H / wide]; const a = (s.at + 0.5) / wide * Math.PI * 2 - Math.PI / 2, r = s.d / Math.max(1, deep - 1) * R; return [w / 2 + r * Math.cos(a), H / 2 + r * Math.sin(a), a] }
    return (<>
      {spots.filter(s => s.up).map(s => { const [x, y, a] = pos(s), [u, v, b] = pos(s.up), on = hot.has(s.k.id), q = R / Math.max(1, deep - 1) / 2, m = (u + x) / 2, d = flat ? `M${u} ${v}C${m} ${v} ${m} ${y} ${x} ${y}` : `M${u} ${v}C${s.up.d ? u + q * Math.cos(b) : u} ${s.up.d ? v + q * Math.sin(b) : v} ${x - q * Math.cos(a)} ${y - q * Math.sin(a)} ${x} ${y}`; return <Path key={s.k.id} d={d} stroke={on ? 'warn' : 'accent'} strokeW={Math.max(1.2, 5 - s.d * 1.25)} opacity={on ? 1 : 0.65} /> })}
      {spots.map(s => { const [x, y, a] = pos(s), leaf = !s.k.kids.length, closed = shut.includes(s.k.id) && !leaf, on = hot.has(s.k.id), left = !flat && s.d > 0 && Math.cos(a) < -0.05, mid = !flat && Math.abs(Math.cos(a)) < 0.3, name = s.k.name.length > (n ? 13 : 24) ? s.k.name.slice(0, n ? 12 : 23) + '…' : s.k.name
        return <Fragment key={s.k.id}>{leaf ? <Path d={`M${x} ${y}q5 -6 11 0q-6 6 -11 0Z`} fill={on ? 'warn' : 'accent'} /> : <Circle cx={x} cy={y} r={closed ? 8 : 5} fill={closed ? 'surface' : on ? 'warn' : 'accent'} stroke={on ? 'warn' : 'accent'} strokeW={2.5} />}
          <Label x={flat ? (leaf ? x + 17 : x - 3) : x + (left ? -12 : mid ? 0 : 15)} y={flat ? (leaf ? y : y - 13) : mid ? y + (Math.sin(a) < 0 ? -13 : 17) : y} anchor={flat && !leaf || left && !mid ? 'end' : mid && s.d ? 'center' : 'start'} base="middle" size={n ? 13 : 15} weight={leaf ? 400 : 700} italic={leaf}>{closed ? `${name} +${count(s.k.kids)}` : name}</Label>
          <Rect x={x - 12} y={y - 13} w={flat && leaf ? 110 : 26} h={26} fill="bg/0" onPress={() => press(s)} /></Fragment> })}
    </>)
  }
  return (
    <Row w="fill" minH={screen.height} pad={n ? 14 : 32} gap={n ? 18 : 36} align="start" wrap={n}>
      <Col w={n ? '100%' : undefined} grow={!n} gap={0} bg="surface" border="line" pad={n ? 8 : 22}>
        {total ? <Draw w="fill" h={H} label="The tree: press a branch to fold it">{drawn}</Draw> : <Empty icon="tree" title="Nothing has been planted">Write a list and indent what belongs under a line.</Empty>}
      </Col>
      <Col w={n ? '100%' : 340} gap={n ? 16 : 20}>
        <Col gap={2}><Text size={n ? 24 : 30} weight={700} leading={1.15}>{here ? here.k.name : tree.name}</Text><Text color="muted" italic>{here ? `${road(here).join('/')}${here.k.kids.length ? `, ${count(here.k.kids)} under it` : ''}` : `${total} name${total === 1 ? '' : 's'}, ${deep} deep`}</Text></Col>
        <Row w="fill" gap={8}><Choice value={way} options={['Branch', 'Rosette']} onChange={setWay} /><Button kind="quiet" onPress={() => setShut([])}>Open all</Button></Row>
        <Text size="sm" color="muted">{kinds.slice(0, 5).map(([k, l]) => `${l.length} ${k}`).join(', ')}</Text>
        <Entry w="fill" lines={n ? 12 : 17} font="mono" size={13} label="List" placeholder={'folder/\n  file.js'} value={text} onChange={v => { setText(v); setAt(null) }} bg="surface" border="line" pad={12} />
        <Row w="fill" gap={8} wrap><Button kind="primary" icon="copy" onPress={() => app.copy(lines)}>Copy, set in lines</Button><Button onPress={() => setText(lines)}>Set it here</Button></Row>
      </Col>
    </Row>
  )
}
