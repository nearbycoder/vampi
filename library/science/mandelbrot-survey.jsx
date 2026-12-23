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
// The land on a grid of its own fineness, row by row.
const plan = (v, cols, rows, u, levels) => ({ v, cols, rows, u, levels, most: Math.min(260, Math.round(50 + 38 * Math.log10(3.7 / v.wide))), land: [] })
const row = p => { const { v, cols, rows, most, land } = p, d = v.wide / cols, y = v.y - (land.length - rows / 2) * d, x = v.x - cols / 2 * d, out = []; let sum = 0; for (let i = 0; i <= cols; i++) { const h = height(x + i * d, y, most); out.push(h); sum += h } land.push(out); return sum }
const levelsOf = p => { const dry = p.land.flat().filter(h => h < p.most).sort((a, b) => a - b); return [0.04, 0.12, 0.22, 0.33, 0.44, 0.55, 0.65, 0.74, 0.82, 0.89, 0.945].map(q => dry[Math.floor(q * (dry.length - 1))] ?? 1) }
// Where the land crosses each height, one short line for every square of the grid, and the shore; then the water and the high land, row by row.
function trace({ land, levels, most, u }) {
  const all = [...levels, most - 0.5], lines = all.map(() => []), at = (x, y) => `${(x * u).toFixed(1)} ${(y * u).toFixed(1)}`
  for (let j = 0; j + 1 < land.length; j++) { const up = land[j], down = land[j + 1]
    for (let i = 0; i + 1 < up.length; i++) {
      const a = up[i], b = up[i + 1], c = down[i + 1], e = down[i], low = Math.min(a, b, c, e), high = Math.max(a, b, c, e)
      if (low === high) continue
      for (let k = 0; k < all.length; k++) { const z = all[k]; if (z < low) continue; if (z >= high) break
        const p = []
        if (a > z !== b > z) p.push(at(i + (z - a) / (b - a), j))
        if (b > z !== c > z) p.push(at(i + 1, j + (z - b) / (c - b)))
        if (e > z !== c > z) p.push(at(i + (z - e) / (c - e), j + 1))
        if (a > z !== e > z) p.push(at(i, j + (z - a) / (e - a)))
        for (let m = 0; m + 1 < p.length; m += 2) lines[k].push(`M${p[m]}L${p[m + 1]}`)
      } } }
  const flat = test => land.map((l, j) => { let d = ''; for (let i = 0; i < l.length; i++) if (test(l[i])) { const from = i; while (i + 1 < l.length && test(l[i + 1])) i++; d += `M${at(from - 0.5, j - 0.5)}h${((i - from + 1) * u + 0.4).toFixed(1)}v${(u + 0.4).toFixed(1)}h${(-(i - from + 1) * u - 0.4).toFixed(1)}Z` } return d }).join('') || 'M0 0'
  const ink = lines.map(l => l.join('') || 'M0 0'), hill = levels[6]
  return { water: flat(h => h >= most), shade: flat(h => h > hill && h < most), lines: ink.slice(0, -1), shore: ink.at(-1), levels }
}
// A deep place takes millions of steps, so a sketch comes at once and the fine map a moment later.
const sketch = (v, cols, rows, cell) => { const k = v.wide > 1 ? 2 : 5, p = plan(v, Math.round(cols / k), Math.ceil(rows / k), cell * cols / Math.round(cols / k)); while (p.land.length <= p.rows) row(p); p.levels = levelsOf(p); return { map: trace(p), next: plan(v, cols, rows, cell, p.levels) } }
const refine = w => { const p = w.next; if (p.land.length > p.rows) { w.map = trace(p); w.next = null } else for (let sum = 0; sum < 60000 && p.land.length <= p.rows;) sum += row(p) + p.cols }

export default function MandelbrotSurvey() {
  const places = useRecords('./places')
  const [v, setV] = useSaved('view', whole())
  const [name, setName] = useState('')
  const n = screen.narrow, cols = n ? 78 : 150, high = n ? 480 : screen.height, cell = screen.width / cols, rows = Math.ceil(high / cell)
  const work = useMemo(() => sketch(v, cols, rows, cell), [v.x, v.y, v.wide, screen.width, high]), { map, next } = work, [, setTurn] = useState(0)
  useInterval(() => { refine(work); setTurn(t => t + 1) }, next ? 16 : null)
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
          <Row w="fill"><Text grow color="muted">Contours</Text><Text>{Math.round(map.levels[0])} to {Math.round(map.levels.at(-1))} steps</Text></Row>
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
