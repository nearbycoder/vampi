export const page = { title: 'Truchet floor', icon: 'puzzle', about: 'Turn tiles until the lines join', style: {
  dark: true, colors: { bg: '#12362f', surface: '#184439', raised: '#1f5446', line: '#2c6a59', text: '#f3ead6', muted: '#a9c2b1', accent: '#f0a13c', onAccent: '#12362f' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 999, card: 8 }, control: { h: 36, touch: 44, pad: 16 } } }

const COLS = 14, ROWS = 14
const random = seed => () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647 }
const make = f => Array.from({ length: COLS * ROWS }, (_, i) => f(i % COLS, Math.floor(i / COLS))).join('')
const LAYS = [
  ['Waves', () => make((x, y) => (y % 2))], ['Rings', () => make((x, y) => (x + y) % 2)], ['Diamonds', () => make((x, y) => ((x % 4 < 2) === (y % 4 < 2) ? (x + y) % 2 : 1 - (x + y) % 2))],
  ['Drift', () => { const r = random(Math.floor(Math.random() * 1e6) + 7); return make((x, y) => (r() < 0.5 ? 1 : 0)) }],
]
// Sides of a tile: 0 top, 1 right, 2 bottom, 3 left. Tile 0 joins top-left and right-bottom, tile 1 top-right and bottom-left.
const JOIN = [[3, 2, 1, 0], [1, 0, 3, 2]], STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const follow = tiles => {
  const seen = new Set(), found = []
  const run = (x, y, side) => {
    const arcs = []
    while (x >= 0 && y >= 0 && x < COLS && y < ROWS) {
      const out = JOIN[+tiles[y * COLS + x]][side], id = `${x},${y},${Math.min(side, out)}`
      if (seen.has(id)) return { arcs, loop: true }
      seen.add(id)
      arcs.push([x, y, side, out])
      x += STEP[out][0]; y += STEP[out][1]; side = (out + 2) % 4
    }
    return { arcs, loop: false }
  }
  for (let i = 0; i < COLS; i++) { found.push(run(i, 0, 0), run(i, ROWS - 1, 2)) }
  for (let j = 0; j < ROWS; j++) { found.push(run(0, j, 3), run(COLS - 1, j, 1)) }
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) for (const s of [0, 2]) found.push(run(i, j, s))
  return found.filter(f => f.arcs.length)
}
const MID = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]
const arc = ([x, y, a, b]) => {
  const [p, q] = [MID[a], MID[b]], turn = (p[0] - 0.5) * (q[1] - 0.5) - (p[1] - 0.5) * (q[0] - 0.5)
  return `M${x + p[0]} ${y + p[1]}A0.5 0.5 0 0 ${turn > 0 ? 0 : 1} ${x + q[0]} ${y + q[1]}`
}

export default function TruchetFloor() {
  const [tiles, setTiles] = useSaved('tiles', make((x, y) => (x * 7 + y * 5 + x * y * 3 + (x >> 2)) % 5 < 2 ? 1 : 0))
  const [thick, setThick] = useSaved('thick', 0.24)
  const [kept, setKept] = useSaved('kept', [])
  const [past, setPast] = useState([])
  const slim = screen.narrow, size = slim ? screen.width : Math.min(screen.height, 800)
  const lines = useMemo(() => follow(tiles), [tiles])
  const best = lines.reduce((a, l) => (l.arcs.length > a.arcs.length ? l : a), lines[0]), loops = lines.filter(l => l.loop).length
  const change = next => { setPast(p => [...p.slice(-60), tiles]); setTiles(next) }
  const turn = e => {
    const x = Math.min(COLS - 1, Math.max(0, Math.floor(e.x / e.w * COLS))), y = Math.min(ROWS - 1, Math.max(0, Math.floor(e.y / e.h * ROWS))), i = y * COLS + x
    change(tiles.slice(0, i) + (tiles[i] === '1' ? '0' : '1') + tiles.slice(i + 1))
  }
  const floor = (
    <Draw w={size} h={size} view={[COLS, ROWS]} label="Floor. Press a tile to turn it" onPress={turn}>
      <Rect x={0} y={0} w={COLS} h={ROWS} fill="surface" />
      <Path d={make((x, y) => ((x + y) % 2 ? `M${x} ${y}h1v1h-1Z` : ''))} fill="raised" />
      <Path d={lines.filter(l => l !== best).flatMap(l => l.arcs.map(arc)).join('')} stroke="text" strokeW={thick} cap="butt" />
      <Path d={best.arcs.map(arc).join('')} stroke="accent" strokeW={thick} cap="butt" />
    </Draw>
  )
  const Figure = ({ n, words, color }) => <Row gap={14} align="end"><Text font="title" size={slim ? 44 : 76} leading={0.9} color={color} minW={slim ? 60 : 104}>{n}</Text><Text size="sm" color="muted" maxW={130}>{words}</Text></Row>
  const words = (
    <Col grow={!slim} gap={slim ? 22 : 34} pad={slim ? [18, 20] : [56, 44]} justify="between" h={slim ? undefined : size}>
      <Col gap={6}><Text font="title" size={slim ? 30 : 40} leading={1.1}>Truchet floor</Text><Text color="muted" maxW={330}>One tile, two ways to lay it. Press any tile to turn it and make a line longer or close a ring.</Text></Col>
      <Row w="fill" gap={20} wrap={!slim}><Figure n={best.arcs.length} words={best.loop ? 'tiles in the longest line, a closed loop' : 'tiles crossed by the longest line'} color="accent" /><Figure n={loops} words="closed loops on the floor" /></Row>
      <Col gap={14}>
        <Row w="fill" gap={8} wrap>{LAYS.map(([name, f]) => <Button key={name} onPress={() => change(f())}>{name}</Button>)}</Row>
        <Row w="fill" gap={16}><Text size="sm" color="muted" w={90}>Line width</Text><Col grow><Slider label="Line width" min={0.08} max={0.5} step={0.02} value={thick} onChange={setThick} /></Col><Button kind="quiet" icon="undo" label="Undo" off={!past.length} onPress={() => { setTiles(past.at(-1)); setPast(past.slice(0, -1)) }} /></Row>
      </Col>
      <Row w="fill" gap={10} wrap>
        <Col w={64} h={64} border="muted" radius="card" align="center" justify="center" label="Keep this floor" tip="Keep this floor" onPress={() => { if (!kept.includes(tiles)) setKept([tiles, ...kept].slice(0, 8)) }}><Icon name="plus" /></Col>
        {kept.map(t => <Draw key={t} w={64} h={64} view={[COLS, ROWS]} bg="surface" radius={8} label="Lay a kept floor" onPress={() => change(t)}><Path d={follow(t).flatMap(l => l.arcs.map(arc)).join('')} stroke="text" strokeW={0.3} cap="butt" /></Draw>)}
        {kept.length === 0 && <Text size="sm" color="muted">Keep a floor to lay it again</Text>}
        {kept.length > 0 && <Button kind="quiet" icon="trash" label="Remove the newest" onPress={() => setKept(kept.slice(1))} />}
      </Row>
    </Col>
  )
  if (slim) return <Col w="fill" gap={0}>{floor}{words}</Col>
  return <Row w="fill" minH={screen.height} gap={0} align="center">{words}{floor}</Row>
}
