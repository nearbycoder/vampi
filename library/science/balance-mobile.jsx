export const page = { title: 'Balance mobile', icon: 'wind', about: 'Hang four plates from three wires until all are level', style: {
  dark: false, colors: { bg: '#eaf2f7', surface: '#ffffff', raised: '#d6e4ed', line: '#a9c0ce', text: '#0f1418', muted: '#506672', accent: '#e0271a', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 23, title: 34, hero: 60 }, radius: { control: 999, card: 0 } } }

// Three wires, one under the other. On the left end of each hangs a plate; on the right the next wire, and at last a plate.
const INKS = ['#e0271a', '#0f1418', '#f4b80c', '#1c5fb8'], LONG = [1, 0.74, 0.54]
const load = (w, i) => w.slice(i).reduce((a, b) => a + b, 0)
const fair = (w, i) => load(w, i + 1) / load(w, i) // where the loop must sit, as a part of the wire from its left end
const PUZZLES = [[4, 3, 2, 1], [6, 2, 3, 3], [2, 5, 1, 4], [8, 3, 2, 3], [5, 5, 5, 5], [3, 7, 2, 6], [9, 4, 1, 2]]

export default function BalanceMobile() {
  const n = screen.narrow, high = n ? 560 : screen.height
  const [w, setW] = useSaved('plates', [4, 3, 2, 1])
  const [loop, setLoop] = useSaved('loops', [0.55, 0.5, 0.4])
  const [pick, setPick] = useState(0)
  const [help, setHelp] = useState(false)
  const [t, setT] = useState(0)
  const [tilt, setTilt] = useState(null)
  const grip = useRef(null)
  // Force times arm on both sides. What is left over turns the wire, up to a stop.
  const pull = [0, 1, 2].map(i => w[i] * loop[i] - load(w, i + 1) * (1 - loop[i])), want = pull.map((p, i) => Math.abs(p) < load(w, i) * 0.012 ? 0 : -Math.max(-0.5, Math.min(0.5, p / load(w, i) * 1.9))), now = tilt ?? want, level = want.every(v => v === 0)
  useInterval(() => { setT(v => v + 0.04); setTilt(now.map((v, i) => v + (want[i] - v) * 0.12)) }, 40)
  const frame = (W, H) => {
    // How far the wires reach on each side of the hook, so that the whole mobile always fits its room.
    let reach = 0, west = 0, east = 0
    LONG.forEach((l, i) => { west = Math.max(west, loop[i] * l - reach); reach += (1 - loop[i]) * l; east = Math.max(east, reach) })
    const A = n ? 34 : 430, B = W - (n ? 34 : 70), k = Math.min(H * 0.72, (B - A) / (west + east)), out = []
    let x = A + west * k + (B - A - (west + east) * k) / 2, y = H * (n ? 0.1 : 0.13)
    for (let i = 0; i < 3; i++) {
      const a = now[i] + Math.sin(t * 0.9 + i * 1.7) * 0.012, L = LONG[i] * k, c = Math.cos(a), s = Math.sin(a), left = [x - c * loop[i] * L, y - s * loop[i] * L], right = [x + c * (1 - loop[i]) * L, y + s * (1 - loop[i]) * L]
      out.push({ x, y, left, right, L, c, s })
      x = right[0]; y = right[1] + H * (n ? 0.19 : 0.24)
    }
    return out
  }
  const drag = e => {
    const f = frame(e.w, e.h)
    if (e.phase === 'start') { const near = f.map((q, i) => [i, Math.hypot(q.x - e.x, q.y - e.y)]).sort((a, b) => a[1] - b[1])[0]; grip.current = near[1] < 60 ? { i: near[0], from: loop[near[0]] } : null }
    else if (grip.current) { const { i, from } = grip.current, v = Math.round(Math.max(0.04, Math.min(0.96, from + e.dx / f[i].L)) * 200) / 200; setLoop(loop.map((q, j) => j === i ? v : q)) }
  }
  const leaf = (x, y, m, i) => {
    const r = Math.sqrt(m) * (n ? 12 : 17), sway = Math.sin(t * 0.7 + i * 2) * 0.06, s = [[[-0.9, 0.1], [-0.6, 1.5], [0.5, 1.7], [1, 0.6], [0.5, 0], [0, -0.1]], [[-0.7, 0], [-1.2, 1], [-0.1, 1.9], [1.1, 1.3], [0.8, 0.2], [0, 0]], [[-1.3, 0.5], [-0.7, 1.4], [0.8, 1.3], [1.4, 0.4], [0.6, 0], [0, 0]], [[-0.5, 0], [-1, 1.2], [0, 2.1], [0.9, 1.1], [0.5, 0], [0, 0]]][i], P = ([a, b]) => `${(x + (a * Math.cos(sway) - b * Math.sin(sway)) * r).toFixed(1)} ${(y + 24 + (a * Math.sin(sway) + b * Math.cos(sway)) * r).toFixed(1)}`
    const m2 = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = `M${P(m2(s[5], s[0]))}` + s.map((q, k) => `Q${P(q)} ${P(m2(q, s[(k + 1) % 6]))}`).join('') + 'Z'
    return <Fragment key={i}><Line x1={x} y1={y} x2={x} y2={y + 26} stroke="text" strokeW={1.6} />{pick === i && <Path d={d} stroke={INKS[i]} strokeW={11} opacity={0.3} />}<Path d={d} fill={INKS[i]} onPress={() => setPick(i)} /><Label x={x} y={y + 24 + r * 0.86} anchor="center" base="middle" size={Math.max(14, Math.min(26, r * 0.75))} weight={700} color={i === 2 ? '#0f1418' : '#ffffff'}>{m}</Label></Fragment>
  }
  const air = ({ w: W, h: H }) => {
    const f = frame(W, H)
    return (
      <>
        <Line x1={f[0].x} y1={0} x2={f[0].x} y2={f[0].y} stroke="text" strokeW={1.8} />
        {f.map((q, i) => <Fragment key={i}>
          {i > 0 && <Line x1={f[i - 1].right[0]} y1={f[i - 1].right[1]} x2={q.x} y2={q.y} stroke="text" strokeW={1.6} />}
          <Path d={`M${q.left.join(' ')}Q${q.x + q.s * 26} ${q.y - q.c * 26} ${q.right.join(' ')}`} stroke="text" strokeW={3.4} />
          {help && (() => { const p = fair(w, i) - loop[i], x = q.x + q.c * p * q.L, y = q.y + q.s * p * q.L; return <Path d={`M${x} ${y - 30}v18m-6 -7l6 7l6 -7`} stroke="accent" strokeW={2.4} /> })()}
          <Circle cx={q.x} cy={q.y - 8} r={9} fill={want[i] === 0 ? 'text' : 'bg'} stroke="text" strokeW={3} />
        </Fragment>)}
        {f.map((q, i) => leaf(q.left[0], q.left[1], w[i], i))}{leaf(f[2].right[0], f[2].right[1], w[3], 3)}
      </>
    )
  }
  const i = Math.min(pick, 2), a = (loop[i] * 100 * LONG[i]), b = (1 - loop[i]) * 100 * LONG[i]
  return (
    <Stack w="fill">
      <Draw w="fill" h={high} label="Mobile: drag a ring along its wire" cursor="grab" onDrag={drag}>{air}</Draw>
      <Col x={n ? 18 : 52} y={n ? high : 48} w={n ? screen.width - 36 : 320} gap={n ? 16 : 26}>
        <Col gap={6}><Text size={n ? 34 : 48} weight={700} leading={1.02} track={-1.2}>{level ? 'It hangs level' : `${want.filter(v => v === 0).length} of 3 wires are level`}</Text><Text size="lg" color="muted" leading={1.4}>Slide the rings along the wires. Start at the bottom: a wire above must carry all that hangs below it.</Text></Col>
        <Col w="fill" gap={0} border="text" borders="t" borderW={2}>
          {[['Left of the ring', w[i], a], ['Right of the ring', load(w, i + 1), b]].map(([k, g, arm]) => <Row key={k} w="fill" minH={38} border="line" borders="b"><Text grow color="muted">{k}</Text><Text>{g} g × {arm.toFixed(1)} cm</Text><Text w={62} align="end" weight={700}>{(g * arm).toFixed(0)}</Text></Row>)}
          <Text size="sm" color="muted">{['Top', 'Middle', 'Bottom'][i]} wire. Weight times arm must match.</Text>
        </Col>
        <Row w="fill" gap={12}><Col w={16} h={16} radius={8} bg={INKS[pick]} /><Text grow>Plate, grams</Text><Stepper value={w[pick]} min={1} max={12} onChange={v => setW(w.map((q, k) => k === pick ? v : q))} /></Row>
        <Row gap={8} wrap><Button kind="primary" onPress={() => { const at = PUZZLES.findIndex(p => p.join() === w.join()); setW(PUZZLES[(at + 1) % PUZZLES.length]); setLoop([0.5, 0.5, 0.5]); setHelp(false) }}>Another set</Button><Button kind="outline" onPress={() => setHelp(!help)}>{help ? 'Hide the marks' : 'Mark the places'}</Button></Row>
      </Col>
      {n && <Space h={high + 420} />}
    </Stack>
  )
}
