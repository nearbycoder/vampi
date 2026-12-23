export const page = { title: 'Log cabin quilt', icon: 'layers',
  about: 'One block, half light and half dark, set five ways', style: {
  dark: false,
  colors: { bg: '#e2dbe9', surface: '#f3eff7', raised: '#cfc4da', line: '#a797b8',
    text: '#2a1b3d', muted: '#665577', accent: '#a5243d', onAccent: '#fff5f5' },
  fonts: { body: 'serif', title: 'didone' },
  radius: { control: 4, card: 4 }, sizes: { sm: 14, md: 16, lg: 19 } } }
const CLOTH = {
  Plum: [['#f7e6d4', '#eec9b0', '#f3d9e0', '#e7bfae'], ['#4a1f45', '#7a2b50', '#30234f', '#8e3a5c']],
  Barn: [['#f4ecd8', '#e6d5ae', '#efe0c4', '#d9c08c'], ['#8c2f1f', '#5b3320', '#a4502c', '#3e2a20']],
  Sea: [['#e9f1ee', '#c9dfd9', '#dbe7f0', '#b3cfd0'], ['#173a4d', '#1f5a63', '#26476f', '#0f2a38']], Meadow: [['#fbf3c8', '#efe08f', '#f6ead6', '#e2d376'], ['#2f5230', '#567333', '#1f3b2d', '#6d7f2f']],
}
// Quarter turns of the block, by its place on the quilt. In turn 0 the dark half lies to the bottom right.
const near = (i, j) => (i ? (j ? 2 : 1) : j ? 3 : 0)
const SETS = {
  'Barn raising': (x, y, W, H) => near(x >= W / 2, y >= H / 2), 'Straight furrow': () => 0, 'Sunshine and shadow': (x, y) => near(x % 2 === 1, y % 2 === 1),
  'Streak of lightning': (x, y) => (x % 2 ? 1 : 0), 'Pinwheel': (x, y) => [[0, 1], [3, 2]][y % 2][x % 2],
}
const turn = (x, y, s, r) => [[x, y], [s - y, x], [s - x, s - y], [y, s - x]][r]

export default function LogCabinQuilt() {
  const n = screen.narrow, [set, setSet] = useSaved('set', 'Barn raising'),
    [cloth, setCloth] = useSaved('cloth', 'Plum'),
    [W, setW] = useSaved('across', 8), [H, setH] = useSaved('down', 8), [log, setLog] = useSaved('log', 2.5), [rounds, setRounds] = useSaved('rounds', 4),
    [turned, setTurned] = useSaved('turned', {})
  const heart = 5, size = heart + 2 * rounds * log, [light, dark] = CLOTH[cloth] ?? CLOTH.Plum,
    u = Math.min((n ? screen.width - 24 : screen.width - 480) / W, (n ? 420 : screen.height - 48) / H) / size, pw = W * size * u, ph = H * size * u
  // The logs of one block in the order they are sewn: two light, two dark, round after round.
  const logs = useMemo(() => { const out = [{ x: rounds * log, y: rounds * log, w: heart, h: heart, c: '#c9302c' }]
    for (let k = 1; k <= rounds; k++) { const s = heart + 2 * log * (k - 1), o = (rounds - k) * log, L = light[(k - 1) % 4], D = dark[(k - 1) % 4]; out.push({ x: o + log, y: o, w: s, h: log, c: L, len: s, k }, { x: o, y: o, w: log, h: s + log, c: L, len: s + log, k }, { x: o, y: o + log + s, w: s + log, h: log, c: D, len: s + log, k }, { x: o + log + s, y: o, w: log, h: s + 2 * log, c: D, len: s + 2 * log, k }) }
    return out }, [rounds, log, cloth])
  const paths = useMemo(() => { const g = {}; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = ((SETS[set] ?? SETS['Barn raising'])(x, y, W, H) + (turned[`${x},${y}`] ?? 0)) % 4
    for (const l of logs) { const a = turn(l.x, l.y, size, r), b = turn(l.x + l.w, l.y + l.h, size, r), x0 = (x * size + Math.min(a[0], b[0])) * u, y0 = (y * size + Math.min(a[1], b[1])) * u; g[l.c] = (g[l.c] ?? '') + `M${x0.toFixed(1)} ${y0.toFixed(1)}h${(Math.abs(a[0] - b[0]) * u).toFixed(1)}v${(Math.abs(a[1] - b[1]) * u).toFixed(1)}h-${(Math.abs(a[0] - b[0]) * u).toFixed(1)}Z` } } return g }, [logs, set, W, H, u, turned])
  const blocks = W * H, seam = 1.5,
    need = [...light, ...dark].map((c, i) => { const l = logs.filter(q => q.c === c && q.len); return { c, i, m: l.reduce((s, q) => s + q.len + seam, 0) * blocks / 100 } }).filter(f => f.m).map(f => ({ ...f, strips: Math.ceil(f.m * 100 / 106), cloth: Math.ceil(Math.ceil(f.m * 100 / 106) * (log + seam) / 10) / 10 }))
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="center" justify="center" gap={n ? 20 : 48} pad={n ? [12, 14] : [24, 24]}>
      <Draw w={pw} h={ph} label="The quilt. Tap a block to turn it" cursor="pointer" onPress={e => { const k = `${Math.floor(e.x / (size * u))},${Math.floor(e.y / (size * u))}`; setTurned({ ...turned, [k]: ((turned[k] ?? 0) + 1) % 4 }) }}>
        {Object.entries(paths).map(([c, d]) => <Path key={c} d={d} fill={c} stroke="#2a1b3d" strokeW={.35} />)}
      </Draw>
      <Col w={n ? 'fill' : 380} minW={280} gap={n ? 18 : 22}>
        <Col gap={6}><Text font="didone" weight={700} size={n ? 40 : 50} leading={1.02}>{set}</Text>
          <Text color="muted" leading={1.5}>{Math.round(W * size)} by {Math.round(H * size)} cm, {blocks} blocks of {size} cm. Tap a block to turn it.</Text></Col>
        <Row w="fill" gap={10}>{Object.entries(SETS).map(([k, f]) => <Draw key={k} w={n ? 58 : 66} h={n ? 58 : 66} label={k} onPress={() => { setSet(k); setTurned({}) }}><Rect x={1} y={1} w={(n ? 58 : 66) - 2} h={(n ? 58 : 66) - 2} fill={light[1]} />{Array.from({ length: 16 }, (_, i) => { const x = i % 4, y = Math.floor(i / 4), s = ((n ? 58 : 66) - 2) / 4, r = f(x, y, 4, 4), P = q => { const [a, b] = turn(q[0], q[1], 1, r); return [1 + (x + a) * s, 1 + (y + b) * s] }; return <Poly key={i} closed points={[P([1, 0]), P([1, 1]), P([0, 1])]} fill={dark[0]} /> })}{k === set && <Rect x={1.5} y={1.5} w={(n ? 58 : 66) - 3} h={(n ? 58 : 66) - 3} stroke="accent" strokeW={3} />}</Draw>)}</Row>
        <Row w="fill" gap={10}>{Object.entries(CLOTH).map(([k, [l, d]]) => <Row key={k} grow h={38} gap={0} clip radius={4} border={k === cloth ? 'accent' : 'line'} borderW={k === cloth ? 3 : 1} onPress={() => setCloth(k)} label={`${k} cloth`}>{[...l.slice(0, 2), ...d.slice(0, 3)].map(c => <Col key={c} grow h="fill" bg={c} />)}</Row>)}</Row>
        <Grid cols={n ? 1 : 2} gap={[24, 10]}>{[['Across', W, setW, 2, 12, 1], ['Down', H, setH, 2, 12, 1], ['Rounds', rounds, setRounds, 2, 4, 1], ['Log, cm', log, setLog, 1.5, 5, .5]].map(([l, v, f, a, b, s]) => <Row key={l} w="fill"><Text grow>{l}</Text>
          <Stepper value={v} min={a} max={b} step={s} onChange={f} /></Row>)}</Grid>
        <Col gap={0}><Row w="fill" h={32} border="text" borders="b" borderW={2}><Text grow weight={600}>Cut strips {log + seam} cm wide</Text>
          <Text size="sm" color="muted">from cloth 110 wide</Text></Row>
          {need.map(f => <Row key={f.i} w="fill" h={34} gap={10} border="line" borders="b"><Col w={26} h={18} bg={f.c} border="line" />
            <Text grow>{f.i < 4 ? 'Light' : 'Dark'} {f.i % 4 + 1}</Text>
            <Text color="muted">{f.strips} strips</Text>
              <Text w={62} align="end" weight={600}>{f.cloth.toFixed(1)} m</Text></Row>)}
          <Row w="fill" h={34} gap={10}><Col w={26} h={18} bg="#c9302c" />
            <Text grow>Hearths, {heart + seam} cm square</Text>
            <Text weight={600}>{blocks}</Text></Row></Col>
      </Col>
    </Row>
  )
}
