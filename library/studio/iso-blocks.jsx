export const page = { title: 'Three views', icon: 'box', about: 'Stack blocks, read plan and elevations', style: {
  dark: true, colors: { bg: '#1b4b86', surface: '#21558f', raised: '#2d649f', line: '#6d9bcb', text: '#eef5fc', muted: '#b5cfe8', accent: '#ffd76a', onAccent: '#1b3a63' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 0, card: 0 } } }

const N = 6, TOP = 6
const START = [0, 0, 0, 0, 0, 0, 0, 4, 4, 1, 1, 0, 0, 4, 5, 1, 1, 0, 0, 3, 2, 1, 0, 0, 0, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0]
const at = (h, x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : h[y * N + x])

// Everything is drawn from the back to the front, so nearer faces cover farther ones.
function Iso({ h, w, high, hot, onPress }) {
  const u = Math.min(w / (N * 1.82), high / (N + TOP + 0.6)), cx = w / 2, base = high - u * (N + 0.4)
  const p = (x, y, z) => [cx + (x - y) * u * 0.866, base + (x + y) * u * 0.5 - z * u], faces = []
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const z = at(h, x, y)
    for (let k = at(h, x + 1, y); k < z; k++) faces.push([[p(x + 1, y, k), p(x + 1, y + 1, k), p(x + 1, y + 1, k + 1), p(x + 1, y, k + 1)], '#2d649f'])
    for (let k = at(h, x, y + 1); k < z; k++) faces.push([[p(x, y + 1, k), p(x + 1, y + 1, k), p(x + 1, y + 1, k + 1), p(x, y + 1, k + 1)], '#3f79b5'])
    faces.push([[p(x, y, z), p(x + 1, y, z), p(x + 1, y + 1, z), p(x, y + 1, z)], z ? '#dbe9f7' : '#1f528d', [x, y]])
  }
  return (
    <Draw w={w} h={high} label="Model">
      {faces.map(([q, fill, tile], i) => <Poly key={i} closed points={q} fill={tile && hot === tile[1] * N + tile[0] ? 'accent' : fill} stroke={tile && !at(h, tile[0], tile[1]) ? '#4f83b9' : '#1b4b86'} strokeW={1} onPress={tile ? () => onPress(tile[0], tile[1]) : undefined} />)}
      <Label x={cx - u * N * 0.55} y={base + u * N * 0.86} anchor="center" size={11} color="muted">FRONT</Label><Label x={cx + u * N * 0.55} y={base + u * N * 0.86} anchor="center" size={11} color="muted">SIDE</Label>
    </Draw>
  )
}
function View({ title, w, cols, rows, fill, lines, onPress, children }) {
  const u = w / (N + 1)
  return (
    <Col w="hug" gap={6}>
      <Draw w={w} h={u * (rows + 0.6)} label={title} onPress={onPress}>
        <Path d={Array.from({ length: cols + 1 }, (_, i) => `M${(i + 0.5) * u} ${u * 0.3}v${rows * u}`).join('') + Array.from({ length: rows + 1 }, (_, i) => `M${u * 0.5} ${(i + 0.3) * u}h${cols * u}`).join('')} stroke="#6d9bcb66" strokeW={0.7} />
        <Path d={fill(u)} fill="#dbe9f722" /><Path d={lines(u)} stroke="text" strokeW={2} />{children?.(u)}
      </Draw>
      <Text size="xs" color="muted" track={1} upper>{title}</Text>
    </Col>
  )
}
// An elevation: the tallest block in each column, with a line where the height behind it changes.
const elevation = tall => ({
  fill: u => tall.map((t, i) => (t ? `M${(i + 0.5) * u} ${(TOP + 0.3) * u}v${-t * u}h${u}v${t * u}Z` : '')).join(''),
  lines: u => tall.map((t, i) => { const before = tall[i - 1] ?? 0, x = (i + 0.5) * u, y = k => (TOP + 0.3 - k) * u; return (t ? `M${x} ${y(t)}h${u}M${x} ${y(0)}h${u}` : '') + (t !== before ? `M${x} ${y(Math.max(t, before))}V${y(0)}` : '') + (i === N - 1 && t ? `M${x + u} ${y(t)}V${y(0)}` : '') }).join(''),
})

export default function ThreeViews() {
  const [h, setH] = useSaved('heights', START)
  const [cut, setCut] = useState(false)
  const [hot, setHot] = useState(null)
  const [past, setPast] = useState([])
  const slim = screen.narrow, w = slim ? screen.width - 32 : 580, small = slim ? 172 : 212
  const change = next => { setPast(p => [...p.slice(-60), h]); setH(next) }
  const put = (x, y) => { const i = y * N + x; setHot(i); change(h.map((v, j) => (j === i ? Math.max(0, Math.min(TOP, v + (cut ? -1 : 1))) : v))) }
  const press = e => { const u = e.w / (N + 1), x = Math.floor(e.x / u - 0.5), y = Math.floor(e.y / u - 0.3); if (x >= 0 && y >= 0 && x < N && y < N) put(x, y) }
  const cols = Array.from({ length: N }, (_, i) => i), blocks = h.reduce((a, v) => a + v, 0)
  const faces = h.reduce((a, v, i) => { const x = i % N, y = Math.floor(i / N); return a + (v ? 2 : 0) + [[1, 0], [-1, 0], [0, 1], [0, -1]].reduce((b, [p, q]) => b + Math.max(0, v - at(h, x + p, y + q)), 0) }, 0)
  const front = elevation(cols.map(x => Math.max(...cols.map(y => at(h, x, y))))), side = elevation(cols.map(i => Math.max(...cols.map(x => at(h, x, N - 1 - i)))))
  const plan = {
    fill: u => h.map((v, i) => (v ? `M${(i % N + 0.5) * u} ${(Math.floor(i / N) + 0.3) * u}h${u}v${u}h${-u}Z` : '')).join(''),
    lines: u => { let d = ''; for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { const X = (x + 0.5) * u, Y = (y + 0.3) * u; if (at(h, x, y) !== at(h, x, y - 1)) d += `M${X} ${Y}h${u}`; if (at(h, x, y) !== at(h, x - 1, y)) d += `M${X} ${Y}v${u}` } return d },
  }
  const views = [
    <View key="p" title="Plan" w={small} cols={N} rows={N} {...plan} onPress={press}>{u => h.map((v, i) => (v ? <Label key={i} x={(i % N + 1) * u} y={(Math.floor(i / N) + 0.82) * u} anchor="center" base="middle" size={11} color="muted">{v}</Label> : null))}</View>,
    <View key="f" title="Front" w={small} cols={N} rows={TOP} {...front} />, <View key="s" title="Side" w={small} cols={N} rows={TOP} {...side} />,
  ]
  const facts = <Col border="line" gap={0} w={slim ? 'fill' : small}>{[['Blocks', blocks], ['Faces to paint', faces], ['Tallest', Math.max(...h)], ['Footprint', h.filter(Boolean).length]].map(([k, v], i) => <Row key={k} w="fill" pad={[12, slim ? 7 : 10]} border="line" borders={i ? 't' : ''} borderW={i ? 1 : 0}><Text size="sm" color="muted" grow>{k}</Text><Text weight={700}>{v}</Text></Row>)}</Col>
  const tools = (
    <Row w={slim ? 'fill' : 'hug'} gap={8}>
      <Button kind={cut ? 'outline' : 'primary'} icon="plus" onPress={() => setCut(false)}>Stack</Button><Button kind={cut ? 'primary' : 'outline'} icon="minus" onPress={() => setCut(true)}>Take off</Button>
      <Button kind="quiet" icon="undo" label="Undo" off={!past.length} onPress={() => { setH(past.at(-1)); setPast(past.slice(0, -1)); setHot(null) }} /><Button kind="quiet" icon="trash" label="Clear the site" onPress={() => { change(h.map(() => 0)); setHot(null) }} />
    </Row>
  )
  const model = <Iso h={h} w={w} high={slim ? 330 : 560} hot={hot} onPress={put} />
  if (slim) return <Col w="fill" gap={16} pad={[16, 18]} align="center"><Row w="fill"><Text weight={700} size={18} grow>THREE VIEWS</Text><Text size="xs" color="muted">SCALE 1:20</Text></Row>{model}{tools}<Grid cols={2} gap={14} align="start">{views[0]}{views[1]}{views[2]}{facts}</Grid></Col>
  return (
    <Stack w="fill" h={screen.height} align="center" justify="center">
      <Col x={16} y={16} w={screen.width - 32} h={screen.height - 32} border="line" borderW={2} />
      <Row w="hug" gap={36} align="center">
        <Col w="hug" gap={14}><Row w="fill" align="end"><Col grow gap={2}><Text weight={700} size={22}>THREE VIEWS</Text><Text size="sm" color="muted">Press any square to build</Text></Col>{tools}</Row>{model}</Col>
        <Grid w={small * 2 + 24} cols={2} gap={[24, 28]} align="start">{views[0]}{facts}{views[1]}{views[2]}</Grid>
      </Row>
    </Stack>
  )
}
