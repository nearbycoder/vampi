export const page = { title: 'Contour hike', icon: 'mountain', about: 'Draw a route on the map and read its climb', style: {
  dark: false, colors: { bg: '#eceadb', surface: '#f8f6ea', raised: '#dfe2c8', line: '#b9b48f', text: '#2c2f1f', muted: '#66694c', accent: '#c3341c', onAccent: '#fff6ee', good: '#4c7a3a', warn: '#a56a12', bad: '#b3301c' },
  fonts: { body: 'sans', title: 'slab' }, radius: { control: 6, card: 6 } } }
export const samples = { './points': [[.08, .84, 'Mill car park'], [.2, .7], [.27, .52, 'Sheepfold'], [.36, .38], [.44, .3, 'High Carrow'], [.56, .36], [.63, .5, 'The Saddle'], [.72, .43], [.79, .36, 'Little Tarn Edge'], [.88, .5], [.9, .7], [.8, .86, 'Ford']]
  .map(([x, y, name], n) => ({ x, y, name: name ?? '', n })) }
const HILLS = [[.44, .3, .16, 520], [.8, .33, .13, 380], [.62, .1, .2, 210], [.15, .2, .17, 190], [.3, .62, .15, 130], [.9, .85, .18, -60], [.05, .95, .3, -70], [.6, .8, .2, 90]]
const hills = (x, y) => { let a = 0; for (const q of HILLS) { const u = x - q[0], v = y - q[1]; a += q[3] * Math.exp(-(u * u + v * v * .55) / (q[2] * q[2])) } return a }
const height = (x, y) => 240 + 14 * Math.sin(x * 19 + y * 7) + 11 * Math.cos(y * 23 - x * 9) + hills(x, y)
const NX = 46, NY = 32, KM = 9.2
// Walks the squares of a grid once and joins the points where a level crosses their sides. A level is every 40 m from 200.
const contours = (grid, w, h) => { const out = Array(15).fill(''), at = (x, y) => `${(x * w / NX).toFixed(1)} ${(y * h / NY).toFixed(1)}`
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i + 1], e = grid[j + 1][i], low = Math.min(a, b, c, e), high = Math.max(a, b, c, e)
    for (let k = Math.max(0, Math.ceil((low - 200) / 40)); k < 15 && 200 + k * 40 < high; k++) {
      const z = 200 + k * 40, hit = []
      if (a > z !== b > z) hit.push(at(i + (a - z) / (a - b), j))
      if (b > z !== c > z) hit.push(at(i + 1, j + (b - z) / (b - c)))
      if (c > z !== e > z) hit.push(at(i + 1 - (c - z) / (c - e), j + 1))
      if (e > z !== a > z) hit.push(at(i, j + 1 - (e - z) / (e - a)))
      for (let m = 0; m + 1 < hit.length; m += 2) out[k] += `M${hit[m]}L${hit[m + 1]}`
    }
  } return out.map((d, k) => ({ level: 200 + k * 40, d })) }

export default function Hike() {
  const points = useRecords('./points', { sort: 'n' }), small = screen.narrow, Box = small ? Col : Row
  const [at, setAt] = useState(0.35)
  const [name, setName] = useState('')
  const W = small ? screen.width : Math.min(screen.width, 1600) - 340, H = small ? 420 : Math.max(480, screen.height - 210), P = small ? 130 : 210
  const lines = useMemo(() => {
    const grid = Array.from({ length: NY + 1 }, (_, j) => Array.from({ length: NX + 1 }, (_, i) => height(i / NX, j / NY)))
    return contours(grid, W, H)
  }, [W, H])
  const legs = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, (p.y - points[i].y) * .68) * KM), total = legs.reduce((a, b) => a + b, 0)
  const place = km => { let i = 0; while (i < legs.length - 1 && km > legs[i]) km -= legs[i++]; const a = points[i], b = points[i + 1] ?? a, t = legs[i] ? Math.min(1, km / legs[i]) : 0; return a && { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t } }
  const walk = points.length ? Array.from({ length: 81 }, (_, i) => { const p = place(total * i / 80); return height(p.x, p.y) }) : []
  const climbs = walk.slice(1).map((h, i) => h - walk[i]), up = climbs.reduce((a, c) => a + Math.max(0, c), 0), down = climbs.reduce((a, c) => a - Math.min(0, c), 0)
  const mins = Math.round((total / 5 + up / 600) * 12) * 5, here = place(total * at), top = Math.max(...walk, 1), low = Math.min(...walk, 0) || 0
  const py = h => 14 + (P - 30) * (1 - (h - low) / Math.max(60, top - low)), last = points.at(-1)
  const read = e => setAt(Math.max(0, Math.min(1, e.x / e.w)))
  const facts = [[total.toFixed(1), 'km'], [Math.round(up), 'm up'], [Math.round(down), 'm down'], [`${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`, 'hours']]
  const named = points.filter(p => p.name)
  const profile = (
      <Stack w="fill" h={P} bg="text">
        <Draw x={0} y={0} w={screen.width} h={P} onDrag={read} onPress={read} label="Profile" cursor="ew-resize">
          {walk.length > 1 && total > 0 && <Path d={`M0 ${P}` + walk.map((h, i) => `L${(i * screen.width / 80).toFixed(1)} ${py(h).toFixed(1)}`).join('') + `L${screen.width} ${P}Z`} fill="#c9cda0" />}
          {here && total > 0 && <Line x1={at * screen.width} x2={at * screen.width} y1={0} y2={P} stroke="accent" strokeW={2} />}
          {here && total > 0 && <Circle cx={at * screen.width} cy={py(height(here.x, here.y))} r={7} fill="accent" stroke="surface" strokeW={2} />}
        </Draw>
        {total > 0 ? <Text x={at > 0.75 ? at * screen.width - 172 : at * screen.width + 12} y={P - 34} w={160} align={at > 0.75 ? 'end' : 'start'} color="#2c2f1f" weight={600}>{Math.round(height(here.x, here.y))} m at {(total * at).toFixed(1)} km</Text>
          : <Text x={20} y={20} color="bg">Two points on the map make a profile.</Text>}
      </Stack>
  )
  return (
    <Col w="fill" gap={0}>
      <Box w="fill" align="start">
        <Stack w={W} h={H} bg="#e6e8cf" clip>
          <Draw x={0} y={0} w={W} h={H} label="Map. Press to add a point" onPress={e => points.put(`p${now()}-${points.length}`, { x: e.x / e.w, y: e.y / e.h, name: '', n: (last?.n ?? 0) + 1 })} cursor="crosshair">
            {Array.from({ length: Math.ceil(W / 90) }, (_, i) => <Line key={'v' + i} x1={i * 90} x2={i * 90} y1={0} y2={H} stroke="#6f9db5/30" strokeW={1} />)}
            {Array.from({ length: Math.ceil(H / 90) }, (_, i) => <Line key={'h' + i} y1={i * 90} y2={i * 90} x1={0} x2={W} stroke="#6f9db5/30" strokeW={1} />)}
            {lines.map(l => <Path key={l.level} d={l.d} stroke={l.level % 200 ? '#a8804a' : '#8a5a26'} strokeW={l.level % 200 ? 0.8 : 1.8} opacity={0.85} />)}
            {points.length > 1 && <Poly points={points.map(p => [p.x * W, p.y * H])} stroke="#ffffff" strokeW={7} opacity={0.7} />}
            {points.length > 1 && <Poly points={points.map(p => [p.x * W, p.y * H])} stroke="accent" strokeW={3} dash={[9, 6]} />}
            {points.map(p => <Circle key={p.id} cx={p.x * W} cy={p.y * H} r={p.name ? 5 : 2.5} fill={p.name ? 'surface' : 'accent'} stroke="accent" strokeW={2.5} />)}
            {here && <Circle cx={here.x * W} cy={here.y * H} r={11} fill="text" stroke="surface" strokeW={3} />}
          </Draw>
          {named.map((p, i) => <Text key={p.id} x={Math.min(p.x * W + 10, W - 118)} y={p.y * H - 22} size={13} weight={600} font="title" bg="#e6e8cf/80" lines={1}>{p.name}</Text>)}
        </Stack>
        {small && profile}
        <Col w={small ? 'fill' : undefined} grow={!small} h={small ? undefined : H} pad={small ? 20 : 26} gap={20} bg="surface">
          <Text font="title" size={small ? 28 : 34} weight={600} leading={1.05}>Carrow round</Text>
          <Grid cols={2} gap={[12, 14]}>{facts.map(([v, u]) => <Col key={u} gap={0}><Text size={30} font="title" weight={600} leading={1.1}>{v}</Text><Text color="muted" size="sm">{u}</Text></Col>)}</Grid>
          <Text color="muted" size="sm">Press the map to walk on from the last point. Time allows 5 km an hour and an hour for every 600 m of climb.</Text>
          {last && <Input key={last.id} placeholder={last.name || 'Name the last point'} value={name} onChange={setName} onEnter={() => { points.put(last.id, { name: name.trim() }); setName('') }} />}
          <Row gap={8}><Button icon="undo" off={!last} onPress={() => points.remove(last.id)}>Step back</Button><Button kind="quiet" off={!last} label="Clear route" onPress={() => points.forEach(p => points.remove(p.id))}>Clear</Button></Row>
        </Col>
      </Box>
      {!small && profile}
    </Col>
  )
}
