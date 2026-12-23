export const page = { title: 'Mandelbrot survey', icon: 'map', about: 'A contour map of a coast with no end', style: {
  dark: false, colors: { bg: '#f3efdf', surface: '#faf8ee', raised: '#e6e0ca', line: '#cbbf9c', text: '#2d2a22', muted: '#6d6653', accent: '#1d6a8a', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'serif' }, sizes: { xs: 11, sm: 12, md: 13, lg: 15, xl: 19, title: 28, hero: 40 }, radius: { control: 3, card: 2 } } }
export const samples = { './places': [
  { name: 'Seahorse Valley', x: -0.7463, y: 0.1102, wide: 0.012 }, { name: 'Elephant Valley', x: 0.2925, y: 0.0149, wide: 0.03 }, { name: 'The far island', x: -1.7644, y: 0, wide: 0.09 }, { name: 'Triple spiral', x: -0.0885, y: 0.6546, wide: 0.02 }] }

const whole = () => ({ x: screen.narrow ? -0.68 : -0.15, y: 0, wide: 3.7 })
// The smooth count of steps before a point runs away: the height of the land. Points that never do are water.
function height(cx, cy, most) {
  const q = (cx - 0.25) ** 2 + cy * cy
  if (q * (q + cx - 0.25) <= cy * cy / 4 || (cx + 1) ** 2 + cy * cy <= 0.0625) return most
  let x = 0, y = 0, i = 0, xx = 0, yy = 0
  while (i < most && xx + yy < 256) { y = 2 * x * y + cy; x = xx - yy + cx; xx = x * x; yy = y * y; i++ }
  return i >= most ? most : i + 1 - Math.log2(Math.log2(xx + yy) / 2)
}
function survey(v, cols, rows) {
  const most = Math.min(260, Math.round(50 + 38 * Math.log10(3.7 / v.wide))), d = v.wide / cols
  const land = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => height(v.x + (i - cols / 2) * d, v.y - (j - rows / 2) * d, most)))
  const dry = land.flat().filter(h => h < most).sort((a, b) => a - b), at = p => dry[Math.floor(p * (dry.length - 1))] ?? 1
  const levels = [0.04, 0.12, 0.22, 0.33, 0.44, 0.55, 0.65, 0.74, 0.82, 0.89, 0.945].map(at)
  return { land, levels, most }
}
// Where the land crosses a height, one short line for every square of the grid.
function contour(land, z, u) {
  let d = ''
  for (let j = 0; j + 1 < land.length; j++) for (let i = 0; i + 1 < land[0].length; i++) {
    const a = land[j][i], b = land[j][i + 1], c = land[j + 1][i + 1], e = land[j + 1][i], k = (a > z) + (b > z) * 2 + (c > z) * 4 + (e > z) * 8
    if (!k || k === 15) continue
    const t = (p, q) => (z - p) / (q - p), pts = []
    if ((a > z) !== (b > z)) pts.push([i + t(a, b), j])
    if ((b > z) !== (c > z)) pts.push([i + 1, j + t(b, c)])
    if ((e > z) !== (c > z)) pts.push([i + t(e, c), j + 1])
    if ((a > z) !== (e > z)) pts.push([i, j + t(a, e)])
    for (let m = 0; m + 1 < pts.length; m += 2) d += `M${(pts[m][0] * u).toFixed(1)} ${(pts[m][1] * u).toFixed(1)}L${(pts[m + 1][0] * u).toFixed(1)} ${(pts[m + 1][1] * u).toFixed(1)}`
  }
  return d || 'M0 0'
}
const flat = (land, test, u) => land.map((row, j) => { let d = ''; for (let i = 0; i < row.length; i++) if (test(row[i])) { const from = i; while (i + 1 < row.length && test(row[i + 1])) i++; d += `M${((from - 0.5) * u).toFixed(1)} ${((j - 0.5) * u).toFixed(1)}h${((i - from + 1) * u + 0.4).toFixed(1)}v${(u + 0.4).toFixed(1)}h${(-(i - from + 1) * u - 0.4).toFixed(1)}Z` } return d }).join('') || 'M0 0'

export default function MandelbrotSurvey() {
  const places = useRecords('./places')
  const [v, setV] = useSaved('view', whole())
  const [name, setName] = useState('')
  const n = screen.narrow, cols = n ? 78 : 150, high = n ? 480 : screen.height, cell = screen.width / cols, rows = Math.ceil(high / cell)
  const s = useMemo(() => survey(v, cols, rows), [v.x, v.y, v.wide, screen.width, high])
  const map = useMemo(() => { const u = cell; return { u, water: flat(s.land, h => h >= s.most, u), shade: flat(s.land, h => h > s.levels[6] && h < s.most, u), lines: s.levels.map(z => contour(s.land, z, u)), shore: contour(s.land, s.most - 0.5, u) } }, [s])
  const go = e => { const k = v.wide / cols / cell; setV({ x: v.x + (e.x - cols * cell / 2) * k, y: v.y - (e.y - rows * cell / 2) * k, wide: Math.max(2e-9, v.wide / 3) }) }
  const keep = () => { if (name.trim()) places.add({ name: name.trim(), ...v }); setName('') }
  const zoom = 3.7 / v.wide, digits = Math.min(12, Math.max(3, Math.ceil(-Math.log10(v.wide)) + 3))
  return (
    <Stack w="fill">
      <Draw w="fill" h={high} label="Map: press to go closer" cursor="zoom-in" onPress={go}>
        <Path d={map.shade} fill="#dfe6c4" />
        <Path d={map.water} fill="#bfdce6" />
        {map.lines.map((d, i) => <Path key={i} d={d} stroke="#a8763e" strokeW={i % 3 === 1 ? 1.5 : 0.7} opacity={0.85} />)}
        <Path d={map.shore} stroke="accent" strokeW={1.3} />
      </Draw>
      <Col x={n ? 0 : screen.width - 330} y={n ? high : 30} w={n ? screen.width : 300} pad={20} gap={14} bg="surface" border="line" shadow={n ? undefined : { x: 0, y: 6, blur: 20, color: '#2d2a2222' }}>
        <Row w="fill" align="start"><Col grow gap={2}><Text size="title" font="title" weight={600} leading={1}>Sheet {zoom < 1000 ? zoom.toFixed(zoom < 10 ? 1 : 0) : `${Math.round(zoom / 1000).toLocaleString('en-US')} 000`} : 1</Text><Text color="muted">Press the map to go three times closer</Text></Col></Row>
        <Col w="fill" gap={2} pad={[0, 10]} border="line" borders="tb">
          <Row w="fill"><Text grow color="muted">Real</Text><Text mono size="sm">{v.x.toFixed(digits)}</Text></Row><Row w="fill"><Text grow color="muted">Imaginary</Text><Text mono size="sm">{v.y.toFixed(digits)}</Text></Row>
          <Row w="fill"><Text grow color="muted">Contours</Text><Text>{Math.round(s.levels[0])} to {Math.round(s.levels.at(-1))} steps</Text></Row>
        </Col>
        <Row gap={8}><Button icon="minus" off={v.wide >= 3.7} onPress={() => setV(v.wide * 3 >= 3.7 ? whole() : { ...v, wide: v.wide * 3 })}>Further</Button><Button kind="outline" onPress={() => setV(whole())}>Whole coast</Button></Row>
        <Col w="fill" gap={0}>
          {places.map(p => <Row key={p.id} w="fill" minH={n ? 42 : 34} gap={8} border="line" borders="b" onPress={() => setV({ x: p.x, y: p.y, wide: p.wide })} hover={{ bg: 'raised' }}><Icon name="pin" size={14} color="accent" /><Text grow lines={1}>{p.name}</Text><Icon name="trash" size={14} color="muted" label="Remove" onPress={() => places.remove(p.id)} /></Row>)}
          {!places.length && <Text color="muted">No places marked yet.</Text>}
        </Col>
        <Input placeholder="Name this place" value={name} onChange={setName} onEnter={keep} end={<Icon name="plus" size={16} label="Mark it" onPress={keep} />} />
      </Col>
      {n && <Space h={high + 300 + places.length * 42} />}
    </Stack>
  )
}
