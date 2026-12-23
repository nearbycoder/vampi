export const page = { title: 'Epicycle pen', icon: 'pen', about: 'Draw a shape and let turning circles copy it', style: {
  dark: true, colors: { bg: '#241030', surface: '#321842', raised: '#432456', line: '#573569', text: '#fbeefa', muted: '#c0a3cb', accent: '#c8ff4d', onAccent: '#1c2600' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 80 }, radius: { control: 999, card: 0 } } }

const N = 128
const SHAPES = {
  Pi: [[-1, -0.55], [-0.86, -0.8], [-0.6, -0.86], [1, -0.86], [1, -0.58], [0.52, -0.58], [0.46, 0.3], [0.52, 0.56], [0.68, 0.6], [0.84, 0.44], [0.94, 0.5], [0.82, 0.78], [0.56, 0.88], [0.28, 0.78], [0.2, 0.44], [0.28, -0.58], [-0.24, -0.58], [-0.34, 0.16], [-0.5, 0.72], [-0.7, 0.88], [-0.84, 0.76], [-0.78, 0.56], [-0.6, 0.2], [-0.48, -0.58], [-0.72, -0.56], [-0.88, -0.42]],
  Star: Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.42 : 1, a = -Math.PI / 2 + i * Math.PI / 5; return [Math.cos(a) * r, Math.sin(a) * r] }),
  Heart: Array.from({ length: 40 }, (_, i) => { const t = i / 40 * 2 * Math.PI; return [Math.sin(t) ** 3 * 0.98, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17] }),
}
// The outline at N places the same distance apart, all the way round.
function even(points) {
  const loop = [...points, points[0]], far = [0]
  for (let i = 1; i < loop.length; i++) far.push(far[i - 1] + Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]))
  let k = 0
  return Array.from({ length: N }, (_, i) => { const d = far.at(-1) * i / N; while (far[k + 1] < d) k++; const t = (d - far[k]) / (far[k + 1] - far[k] || 1); return [0, 1].map(q => loop[k][q] + (loop[k + 1][q] - loop[k][q]) * t) })
}
// Fourier's sum: one circle for every whole number of turns, with its size and where it starts.
function circles(points) {
  const p = even(points), out = []
  for (let f = -N / 2; f < N / 2; f++) {
    let re = 0, im = 0
    for (let i = 0; i < N; i++) { const a = -2 * Math.PI * f * i / N, c = Math.cos(a), s = Math.sin(a); re += p[i][0] * c - p[i][1] * s; im += p[i][0] * s + p[i][1] * c }
    out.push({ f, r: Math.hypot(re, im) / N, a: Math.atan2(im, re) })
  }
  return out.sort((a, b) => !a.f ? -1 : !b.f ? 1 : b.r - a.r)
}
const chain = (list, t) => { let x = 0, y = 0; return list.map(c => { const a = c.a + 2 * Math.PI * c.f * t, from = [x, y]; x += Math.cos(a) * c.r; y += Math.sin(a) * c.r; return { from, to: [x, y], r: c.r } }) }

export default function EpicyclePen() {
  const n = screen.narrow, high = n ? 480 : screen.height
  const [shape, setShape] = useSaved('shape', SHAPES.Pi)
  const [count, setCount] = useSaved('count', 18)
  const [t, setT] = useState(0.62)
  const [run, setRun] = useState(true)
  const [ink, setInk] = useState(null)
  const all = useMemo(() => circles(shape), [shape]), used = all.slice(0, count + 1)
  const copy = useMemo(() => Array.from({ length: 241 }, (_, i) => chain(used, i / 240).at(-1).to), [shape, count])
  const off = useMemo(() => { const p = even(shape); return Math.sqrt(p.reduce((s, q, i) => { const c = chain(used, i / N).at(-1).to; return s + (c[0] - q[0]) ** 2 + (c[1] - q[1]) ** 2 }, 0) / N) }, [shape, count])
  useInterval(() => setT(v => (v + 0.004) % 1), run && !ink ? 33 : null)
  const pen = e => {
    const k = Math.min(e.w, e.h) * 0.36, p = [(e.x - e.w * (n ? 0.5 : 0.6)) / k, (e.y - e.h / 2) / k]
    if (e.phase === 'start') setInk([p])
    else if (e.phase === 'move' && ink) { if (Math.hypot(p[0] - ink.at(-1)[0], p[1] - ink.at(-1)[1]) > 0.02) setInk([...ink, p]) }
    else if (ink) { if (ink.length > 8) { setShape(ink.slice(0, 600)); setT(0) } setInk(null) }
  }
  const board = ({ w, h }) => {
    const k = Math.min(w, h) * 0.36, P = ([x, y]) => `${(w * (n ? 0.5 : 0.6) + x * k).toFixed(1)} ${(h / 2 + y * k).toFixed(1)}`, line = l => l.map((p, i) => `${i ? 'L' : 'M'}${P(p)}`).join('')
    if (ink) return <Path d={line(ink)} stroke="accent" strokeW={4} />
    const arms = chain(used, t).slice(1), tip = arms.at(-1)?.to ?? chain(used, t)[0].to, done = Math.floor(t * 240)
    return (
      <>
        <Path d={line(shape) + 'Z'} stroke="line" strokeW={9} />
        {arms.filter(c => c.r * k > 2).slice(0, 60).map((c, i) => { const [x, y] = P(c.from).split(' ').map(Number); return <Circle key={i} cx={x} cy={y} r={c.r * k} stroke="#ff8ad0" strokeW={1.2} opacity={Math.max(0.3, 0.85 - i * 0.04)} /> })}
        <Path d={line([...copy.slice(done), copy[0]])} stroke="accent" strokeW={1.4} opacity={0.45} />
        <Path d={line([...copy.slice(0, done + 1), tip])} stroke="accent" strokeW={4} />
        <Path d={line([arms[0]?.from ?? tip, ...arms.map(c => c.to)])} stroke="text" strokeW={1.8} />
        <Circle cx={+P(tip).split(' ')[0]} cy={+P(tip).split(' ')[1]} r={6} fill="text" />
      </>
    )
  }
  return (
    <Stack w="fill">
      <Draw w="fill" h={high} label="Board: draw a closed shape in one stroke" cursor="crosshair" onDrag={pen}>{board}</Draw>
      <Col x={n ? 18 : 48} y={n ? high + 6 : 44} w={n ? screen.width - 36 : 310} gap={n ? 16 : 24}>
        <Col gap={0}><Text size={n ? 76 : 128} weight={700} leading={0.86} track={-4}>{count}</Text><Text size="xl" color="muted">{count === 1 ? 'circle' : 'circles'}, end to end</Text></Col>
        <Slider label="Circles" min={1} max={100} value={count} onChange={setCount} />
        <Text size="lg" leading={1.45}>{off < 0.01 ? 'Hard to tell from the real thing.' : `The copy strays by ${(off * 50).toFixed(1)} % of the width.`} Draw your own shape in one stroke.</Text>
        <Row gap={8} wrap>{Object.keys(SHAPES).map(k => <Button key={k} kind={JSON.stringify(shape) === JSON.stringify(SHAPES[k]) ? 'primary' : 'outline'} onPress={() => setShape(SHAPES[k])}>{k}</Button>)}<Button kind="quiet" icon={run ? 'pause' : 'play'} label={run ? 'Hold' : 'Go'} onPress={() => setRun(!run)} /></Row>
      </Col>
      <Col x={n ? 18 : 48} y={n ? high + 330 : screen.height - 178} w={n ? screen.width - 36 : 310} gap={6}>
        <Draw w="fill" h={110} label="Size of each circle, by how fast it turns">{({ w, h }) => <>{all.filter(c => c.f && Math.abs(c.f) <= 20).map(c => <Rect key={c.f} x={w / 2 + c.f * w / 42 - 2.5} y={h - 4 - Math.min(1, Math.sqrt(c.r)) * (h - 10)} w={5} h={4 + Math.min(1, Math.sqrt(c.r)) * (h - 10)} r={2} fill={used.includes(c) ? 'accent' : 'line'} />)}</>}</Draw>
        <Row w="fill"><Text size="sm" color="muted" grow>turning left</Text><Text size="sm" color="muted">turning right</Text></Row>
      </Col>
      {n && <Space h={high + 480} />}
    </Stack>
  )
}
