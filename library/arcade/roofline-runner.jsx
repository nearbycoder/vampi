export const page = { title: 'Roofline', icon: 'run', about: 'Carry the post over the roofs', style: {
  dark: false, colors: { bg: '#f7dcbc', surface: '#fbe9d2', raised: '#efc79f', line: '#d99f7a', text: '#2f2338', muted: '#75505a', accent: '#d9512f', onAccent: '#fff3e4' },
  fonts: { body: 'geo', title: 'display' }, radius: { control: 0, card: 0 } } }

const AT = 0.2, rnd = (a, b) => a + Math.random() * (b - a)
const view = () => { const W = screen.narrow ? 84 : 168; return { W, H: W * screen.height / screen.width } }
// Skylines repeat after `n` houses, so a layer is the same drawing moved by how far one has run.
const skyline = (seed, n, low, high, wide) => Array.from({ length: n }, (_, i) => { const r = Math.abs(Math.sin(seed + i * 12.9) * 437.5) % 1, q = Math.abs(Math.sin(seed * 3 + i * 7.3) * 91.7) % 1; return { w: wide * (0.6 + q * 0.8), h: low + (high - low) * r, roof: Math.floor(r * 30) % 3 } })
const FAR = skyline(1, 14, 26, 48, 15), NEAR = skyline(5, 12, 12, 34, 22)
const layer = (list, off, W, H) => {
  const all = list.reduce((a, b) => a + b.w, 0); let x = -(off % all), d = `M-5 ${H + 5}`, i = 0
  while (x < W + 5) { const b = list[i++ % list.length], y = H - b.h; if (x + b.w > -5) d += b.roof === 0 ? `L${x} ${y}L${x + b.w / 2} ${y - 6}L${x + b.w} ${y}` : b.roof === 1 ? `L${x} ${y}H${x + b.w * 0.6}V${y - 4}H${x + b.w * 0.75}V${y}H${x + b.w}` : `L${x} ${y}L${x + b.w} ${y - 4}`; x += b.w }
  return d + `L${W + 5} ${H + 5}Z`
}

function more(n, W) {
  while (n.roofs.at(-1).x + n.roofs.at(-1).w < n.far + W + 60) {
    const last = n.roofs.at(-1), v = n.v, x = last.x + last.w + rnd(9, 8 + v * 17), w = rnd(34, 74), h = Math.max(14, Math.min(42, last.h + rnd(-12, 10)))
    n.roofs = [...n.roofs, { x, w, h, stack: w > 46 && Math.random() < 0.62 ? { x: x + w * rnd(0.45, 0.7), h: rnd(5, 9) } : null }].filter(r => r.x + r.w > n.far - 60)
    if (Math.random() < 0.75) n.post = [...n.post, { x: x - rnd(2, 10), y: h + rnd(12, 20) }, { x: x + w * 0.25, y: h + 6 }].filter(p => p.x > n.far - 30)
  }
}
const fresh = () => { const n = { far: 0, v: 0.72, y: 26, vy: 0, jumps: 0, got: 0, state: 'ready', roofs: [{ x: -80, w: 190, h: 26, stack: null }], post: [{ x: 62, y: 33 }, { x: 74, y: 33 }] }; more(n, view().W); return n }

function tick(n) {
  const { W } = view(), at = n.far + W * AT
  if (n.state === 'fall') { n.vy -= 0.09; n.y += n.vy; if (n.y < -20) n.state = 'over'; return }
  n.far += n.v; n.v = Math.min(1.7, n.v + 0.00022)
  const was = n.y, x = at + n.v
  n.vy -= 0.088; n.y += n.vy
  const roof = n.roofs.find(r => x > r.x - 1 && x < r.x + r.w + 1)
  if (roof && n.y <= roof.h) {
    if (was < roof.h - 6) { n.state = 'fall'; n.vy = 0.4; return }
    n.y = roof.h; n.vy = 0; n.jumps = 0
  }
  if (roof?.stack && Math.abs(x - roof.stack.x) < 3.2 && n.y < roof.h + roof.stack.h - 0.8) { n.state = 'fall'; n.vy = 1.1; return }
  if (n.y < -20) { n.state = 'over'; return }
  const left = n.post.filter(p => Math.abs(p.x - x) > 4.5 || Math.abs(p.y - n.y - 5) > 6.5)
  n.got += n.post.length - left.length; n.post = left
  more(n, W)
}

function Runner({ x, y, air, step }) {
  const s = Math.sin(step), c = Math.cos(step), leg = air ? [[4.5, -1.5, 2.2], [-4.6, -1, 1.2]] : [[s * 3.6, -Math.max(0, c) * 1.6, 1.3], [-s * 3.6, -Math.max(0, -c) * 1.6, 1.3]]
  return <>
    {leg.map(([a, b, k], i) => <Poly key={i} points={[[x, y - 6], [x + a * 0.5 + k, y - 3.2 + b * 0.5], [x + a, y + b]]} stroke="#2f2338" strokeW={1.5} />)}
    <Poly points={[[x, y - 6], [x + 1.4, y - 11]]} stroke="#d9512f" strokeW={3.2} />
    <Poly points={[[x + 1.2, y - 10.5], [x - 1.5 - s * 1.4, y - 8.6], [x + 0.6 - s * 2.6, y - 6.8]]} stroke="#2f2338" strokeW={1.2} />
    <Circle cx={x + 2.4} cy={y - 14} r={1.75} fill="#2f2338" />
    <Rect x={x - 3.6} y={y - 11} w={3.4} h={4} r={0.4} fill="#f4f0e2" />
  </>
}

export default function Roofline() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('best', 0)
  const { W, H } = view(), small = screen.narrow
  const metres = Math.floor(g.far / 5), score = metres + g.got * 10
  const jump = () => setG(o => {
    if (o.state === 'over') return { ...fresh(), state: 'run' }
    const n = { ...o, state: o.state === 'ready' ? 'run' : o.state }
    if (n.state === 'run' && n.jumps < 2 && o.state !== 'ready') { n.vy = n.jumps ? 1.5 : 1.75; n.jumps += 1 }
    return n
  })
  useInterval(() => setG(o => { const n = { ...o }; tick(n); return n }), g.state === 'run' || g.state === 'fall' ? 16 : null)
  useEffect(() => { if (g.state === 'over' && score > best) setBest(score) }, [g.state])
  useKey(['space', 'up', 'enter'], jump)
  const up = y => H - y, sx = x => x - g.far, seen = g.roofs.filter(r => sx(r.x) < W + 4 && sx(r.x + r.w) > -4)
  const roofs = (dx, dy) => seen.map(r => `M${sx(r.x) - 1.5 + dx} ${up(r.h) + dy}h${r.w + 3}v2.4h-1.5V${H + 4}h${-r.w}V${up(r.h) + 2.4 + dy}h-1.5z` + (r.stack ? `M${sx(r.stack.x) - 1.8 + dx} ${up(r.h) + dy}v${-r.stack.h}h3.6v${r.stack.h}z` : '')).join('')
  const windows = seen.flatMap(r => Array.from({ length: Math.floor(r.w / 9) }, (_, i) => [0, 1].map(j => `M${sx(r.x) + 5 + i * 9} ${up(r.h) + 8 + j * 9}h3.4v4.6h-3.4z`))).flat().filter((_, i) => i % 5 !== 2).join('')
  const lift = g.roofs.length > 1 ? H * 0.02 : 0
  return (
    <Stack w="fill" h={screen.height} label="Jump" onPress={jump} clip>
      <Draw w={screen.width} h={screen.height} view={[W, H]}>
        <Circle cx={W * 0.68} cy={H * (small ? 0.42 : 0.4)} r={small ? 26 : 30} fill="#f0905c" />
        <Circle cx={W * 0.68} cy={H * (small ? 0.42 : 0.4)} r={small ? 20 : 23} fill="#ee7446" />
        <Path d={layer(FAR, g.far * 0.12, W, H - lift)} fill="#a5605e22" />
        <Path d={layer(FAR, g.far * 0.12 + 2, W, H - lift)} fill="#e3a07c" />
        <Path d={layer(NEAR, g.far * 0.35 - 1.4, W, H - 1)} fill="#5a2c4433" />
        <Path d={layer(NEAR, g.far * 0.35, W, H)} fill="#b4635f" />
        <Path d={roofs(-1.8, 1)} fill="#2f233844" />
        <Path d={roofs(0, 0)} fill="#43314c" />
        <Path d={windows} fill="#f3b56f" opacity={0.85} />
        {g.post.filter(p => sx(p.x) < W + 4).map((p, i) => <Fragment key={i}><Rect x={sx(p.x) - 2.6} y={up(p.y) - 1.8} w={5.2} h={3.6} fill="#fdf8ea" /><Poly points={[[sx(p.x) - 2.6, up(p.y) - 1.8], [sx(p.x), up(p.y) + 0.4], [sx(p.x) + 2.6, up(p.y) - 1.8]]} stroke="#d9512f" strokeW={0.5} /></Fragment>)}
        <Runner x={W * AT} y={up(g.y)} air={g.jumps > 0 || g.vy < -0.3} step={g.far / 3.1} />
      </Draw>
      <Col w="fill" pad={small ? [20, 22] : [40, 32]} gap={0}>
        <Text size={small ? 78 : 112} font="display" leading={1}>{score}</Text>
        <Text size={small ? 14 : 17} color="muted" weight={500}>{g.state === 'over' ? (score > best || (score === best && score > 0) ? 'Your best round' : `Best round ${best}`) : `${metres} metres, ${g.got} letters`}</Text>
        {(g.state === 'ready' || g.state === 'over') && <Row h={48} pad={[20, 0]} bg="accent" gap={10} color="onAccent" y={small ? 190 : 210} x={small ? 20 : 40}><Icon name="play" size={16} /><Text weight={600} size={16}>{g.state === 'over' ? 'Run again' : small ? 'Tap to run and jump' : 'Space to run and jump'}</Text></Row>}
      </Col>
    </Stack>
  )
}
