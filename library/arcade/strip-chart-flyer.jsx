export const page = { title: 'Recorder', icon: 'activity', about: 'Keep the pen between the limits', style: {
  dark: false, colors: { bg: '#b9bfb8', surface: '#f8f6e8', raised: '#a7aea6', line: '#7d857c', text: '#20262a', muted: '#4f584f', accent: '#1d3fae', onAccent: '#ffffff', bad: '#d0352b' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 3, card: 3 } } }

const H = 100, AHEAD = 0.42
const wide = () => (screen.narrow ? 62 : 150)
// The tunnel is a few slow waves; it narrows with every centimetre of paper.
const limits = (x, seed) => {
  const mid = 50 + (Math.sin(x / 31 + seed) * 15 + Math.sin(x / 13 + seed * 2) * 9 + Math.sin(x / 71) * 10) * Math.min(1, x / 60), half = Math.max(8.5, 25 - x / 95 + Math.sin(x / 19 + seed * 3) * 2.5)
  return [Math.max(5, mid - half), Math.min(95, mid + half)]
}
const marksFrom = (x, seed) => { const [a, b] = limits(x, seed), k = Math.abs(Math.sin(x * 12.9 + seed)) % 1; return { x, y: a + 4 + (b - a - 8) * k } }
const fresh = () => { const seed = Math.random() * 40; return { seed, x: 0, y: 50, dir: -1, pen: [[-20, 50], [0, 50]], marks: Array.from({ length: 6 }, (_, i) => marksFrom(40 + i * 34, seed)), hit: 0, state: 'ready', turns: 0 } }

function tick(n) {
  const v = Math.min(0.92, 0.46 + n.x / 2600)
  n.x += v; n.y += n.dir * v * 0.92
  n.pen = [...n.pen.slice(0, -1), [n.x, n.y]].filter((p, i, l) => i > l.length - 80)
  n.marks = n.marks.flatMap(m => {
    if (!m.done && Math.abs(m.x - n.x) < 2 && Math.abs(m.y - n.y) < 3.4) { n.hit += 1; return [{ ...m, done: true }] }
    return m.x < n.x - 140 ? [marksFrom(n.marks.at(-1).x + 34, n.seed)] : [m]
  }).sort((a, b) => a.x - b.x)
  const [a, b] = limits(n.x, n.seed)
  if (n.y < a || n.y > b) n.state = 'over'
}

export default function Recorder() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('best', 0)
  const W = wide(), small = screen.narrow, px = W * (1 - AHEAD), off = g.x - px, score = Math.floor(g.x) + g.hit * 20
  const flip = () => setG(o => (o.state === 'over' ? { ...fresh(), state: 'run' } : o.state === 'ready' ? { ...o, state: 'run' } : { ...o, dir: -o.dir, turns: o.turns + 1, pen: [...o.pen, [o.x, o.y]] }))
  useInterval(() => setG(o => { const n = { ...o }; tick(n); return n }), g.state === 'run' ? 16 : null)
  useEffect(() => { if (g.state === 'over' && score > best) setBest(score) }, [g.state])
  useKey(['space', 'up', 'down', 'enter'], flip)
  const chartH = small ? screen.height - 220 : screen.height - 200, k = (small ? screen.width - 24 : screen.width - 80) / W, VH = chartH / k, sy = y => y / 100 * VH
  const xs = Array.from({ length: Math.ceil(W / 2) + 2 }, (_, i) => Math.floor(off / 2) * 2 + i * 2)
  const edge = side => xs.map((x, i) => `${i ? 'L' : 'M'}${(x - off).toFixed(2)} ${sy(limits(Math.max(0, x), g.seed)[side]).toFixed(2)}`).join('')
  const grid = (step, w) => Array.from({ length: Math.ceil(W / step) + 1 }, (_, i) => `M${(i * step - (off % step + step) % step).toFixed(2)} 0V${VH}`).join('') + Array.from({ length: Math.ceil(VH / step) }, (_, i) => `M0 ${i * step}H${W}`).join('')
  const holes = [2.4, VH - 2.4].map(y => Array.from({ length: Math.ceil(W / 6) + 1 }, (_, i) => { const x = i * 6 - (off % 6 + 6) % 6; return `M${(x - 0.9).toFixed(2)} ${y}a.9.9 0 1 0 1.8 0a.9.9 0 1 0-1.8 0` }).join('')).join('')
  return (
    <Col w="fill" minH={screen.height} pad={small ? [12, 16] : [40, 28]} justify="between" onPress={flip} label="Turn the pen">
      <Row w="fill" align="end" justify="between">
        <Col gap={0}><Text size={13} color="muted" upper track={1}>Recorder 3</Text><Text size={small ? 52 : 72} weight={700} leading={1.05} track={-2}>{String(score).padStart(5, '0')}</Text></Col>
        <Col align="end" w="hug" gap={3}><Text size={14}>{`${(g.x / 100).toFixed(2)} m of paper`}</Text><Text size={14}>{`${g.hit} marks struck`}</Text><Text size={14} color="muted">{`Best ${best}`}</Text></Col>
      </Row>
      <Col w="fill" bg="#5d655d" pad={[0, 6]} radius={4}>
        <Draw w="fill" h={chartH} view={[W, VH]} bg="surface">
          <Path d={grid(2, 0.1)} stroke="#7fae8b" strokeW={0.09} opacity={0.6} />
          <Path d={grid(10, 0.2)} stroke="#5f9a70" strokeW={0.2} opacity={0.7} />
          <Path d={`${edge(0)}L${W} 0H0Z`} fill="#d0352b" opacity={0.1} /><Path d={`${edge(1)}L${W} ${VH}H0Z`} fill="#d0352b" opacity={0.1} />
          <Path d={edge(0)} stroke="bad" strokeW={0.45} /><Path d={edge(1)} stroke="bad" strokeW={0.45} />
          <Path d={holes} fill="#5d655d" />
          {Array.from({ length: Math.ceil(W / 50) + 1 }, (_, i) => (Math.floor(off / 50) + i) * 50).filter(x => x > 0).map(x => <Label key={x} x={x - off + 0.8} y={VH - 5.6} size={small ? 2.4 : 2.2} font="mono" color="#3f7a50">{`${x}`}</Label>)}
          {g.marks.filter(m => m.x > off - 2 && m.x < off + W + 2).map(m => <Fragment key={m.x}><Circle cx={m.x - off} cy={sy(m.y)} r={m.done ? 1.7 : 1.4} fill={m.done ? 'accent' : 'surface'} stroke="accent" strokeW={0.35} />{!m.done && <Path d={`M${m.x - off - 2.4} ${sy(m.y)}h4.8M${m.x - off} ${sy(m.y) - 2.4}v4.8`} stroke="accent" strokeW={0.2} />}</Fragment>)}
          <Poly points={g.pen.map(p => [p[0] - off, sy(p[1])])} stroke="accent" strokeW={0.6} />
          <Path d={`M${px} ${sy(g.y)}L${px + 9} ${sy(g.y) - 0.6}L${W + 2} ${VH / 2 - 1.4}V${VH / 2 + 1.4}L${px + 9} ${sy(g.y) + 0.6}Z`} fill="#2b3135" opacity={0.9} />
          <Circle cx={px} cy={sy(g.y)} r={0.8} fill="accent" />
          {g.state !== 'run' && <><Rect x={W * 0.08} y={VH * 0.16} w={small ? 46 : 58} h={small ? 13 : 12} fill="surface" stroke="text" strokeW={0.3} /><Label x={W * 0.08 + 2.4} y={VH * 0.16 + 5.4} size={small ? 3.6 : 3.8} weight={700} font="mono" color={g.state === 'over' ? 'bad' : 'text'}>{g.state === 'over' ? (score > best ? 'OUT, BUT A BEST' : 'OUT OF LIMITS') : 'PAPER LOADED'}</Label><Label x={W * 0.08 + 2.4} y={VH * 0.16 + 9.6} size={small ? 2.4 : 2.3} font="mono" color="muted">{small ? 'tap turns the pen' : 'space turns the pen, up or down'}</Label></>}
        </Draw>
      </Col>
      <Row w="fill" justify="between" h={small ? 56 : 44}>
        <Text size={14} color="muted">{small ? 'Tap anywhere' : 'One key. The pen never rests; it only turns.'}</Text>
        <Row gap={10}><Col w={12} h={12} radius={6} bg={g.state === 'run' ? '#2f9e58' : 'bad'} /><Text size={14}>{g.state === 'run' ? 'Running' : 'Stopped'}</Text></Row>
      </Row>
    </Col>
  )
}
