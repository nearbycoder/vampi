export const page = { title: 'Plumb', icon: 'layers', about: 'Set slab on slab, keep the edges true', style: {
  dark: false, colors: { bg: '#f3d9c9', surface: '#fbeee5', raised: '#ecc7b2', line: '#d8a88f', text: '#3b2836', muted: '#7b5a63', accent: '#3b2836', onAccent: '#fbeee5' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 24, card: 4 } } }

const FULL = 10, TALL = 2.3, STOPS = ['#e8845f', '#e7a05a', '#dcc06a', '#8fb98a', '#4f9c97', '#3f7396', '#5a5590', '#94557f']
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, f) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * f).toString(16).padStart(2, '0')).join('')
const tone = i => { const k = i / 7, a = Math.floor(k) % STOPS.length; return mix(STOPS[a], STOPS[(a + 1) % STOPS.length], k % 1) }
const base = () => Array.from({ length: 5 }, () => ({ x: 0, z: 0, w: FULL, d: FULL }))
const next = n => { const top = n.slabs.at(-1), alongX = n.slabs.length % 2 === 0; n.live = { ...top, x: alongX ? -14 : top.x, z: alongX ? top.z : -14, alongX }; n.t = 0 }
const fresh = () => { const n = { slabs: base(), bits: [], score: 0, row: 0, rise: 0, state: 'ready', glow: 0 }; next(n); n.live = { ...n.live, x: 3.2 }; return n }

function tick(n) {
  n.t += 1; n.glow = Math.max(0, n.glow - 1); n.rise += (n.slabs.length - 5 - n.rise) * 0.12
  n.bits = n.bits.map(b => ({ ...b, vy: b.vy + 0.02, y: b.y - b.vy })).filter(b => b.y > -26)
  if (n.state !== 'play') return
  const v = 0.2 + Math.min(0.22, n.score * 0.0045), p = -14 + v * n.t, turn = 28, s = ((p + 14) % (turn * 2) + turn * 2) % (turn * 2), at = s > turn ? turn * 2 - s - 14 : s - 14
  n.live = { ...n.live, [n.live.alongX ? 'x' : 'z']: at }
}
function drop(n) {
  const top = n.slabs.at(-1), l = n.live, [p, q] = l.alongX ? ['x', 'w'] : ['z', 'd'], off = l[p] - top[p], left = top[q] - Math.abs(off)
  if (left <= 0) { n.bits = [...n.bits, { ...l, y: n.slabs.length, vy: 0, i: n.slabs.length }]; n.state = 'over'; n.live = null; return }
  if (Math.abs(off) < 0.42) {
    n.row += 1; n.glow = 14; const grown = n.row >= 3 ? 0.7 : 0
    n.slabs = [...n.slabs, { x: top.x, z: top.z, w: Math.min(FULL, top.w + (l.alongX ? grown : 0)), d: Math.min(FULL, top.d + (l.alongX ? 0 : grown)) }]; n.score += 1
  } else {
    n.row = 0
    const keep = { ...top, [q]: left, [p]: top[p] + off / 2 }, cut = { ...top, [q]: Math.abs(off), [p]: top[p] + off / 2 + Math.sign(off) * top[q] / 2 }
    n.slabs = [...n.slabs, keep]; n.bits = [...n.bits, { ...cut, y: n.slabs.length - 1, vy: 0, i: n.slabs.length - 1 }]; n.score += 1
  }
  next(n)
}

export default function Plumb() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('best', 0)
  const small = screen.narrow, k = small ? 14.5 : 21, W = screen.width, H = screen.height
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const press = () => setG(o => { if (o.state === 'over') { const n = fresh(); next(n); return { ...n, state: 'play' } } const n = { ...o }; if (o.state === 'ready') { next(n); n.state = 'play' } else drop(n); return n })
  useInterval(() => act(tick), g.state === 'play' || g.bits.length || g.slabs.length - 5 - g.rise > 0.05 ? 16 : null)
  useEffect(() => { if (g.state === 'over' && g.score > best) setBest(g.score) }, [g.state])
  useKey(['space', 'down', 'enter'], press)
  const foot = H * (small ? 0.62 : 0.66), put = (x, y, z) => [W / 2 + (x - z) * 0.866 * k, foot + (x + z) * 0.5 * k - (y - 4 - g.rise) * TALL * k]
  const Slab = ({ s, y, i, tall = 1, edge }) => {
    const [a, b, c, d] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [s.x + u * s.w / 2, s.z + v * s.d / 2]), t = tone(i), up = 1
    return <>
      <Poly closed points={[put(d[0], y + up, d[1]), put(c[0], y + up, c[1]), put(c[0], y + 1 - tall, c[1]), put(d[0], y + 1 - tall, d[1])]} fill={mix(t, '#3b2836', 0.22)} />
      <Poly closed points={[put(c[0], y + up, c[1]), put(b[0], y + up, b[1]), put(b[0], y + 1 - tall, b[1]), put(c[0], y + 1 - tall, c[1])]} fill={mix(t, '#3b2836', 0.42)} />
      <Poly closed points={[a, b, c, d].map(p => put(p[0], y + up, p[1]))} fill={mix(t, '#ffffff', 0.12)} stroke={edge ? '#ffffff' : undefined} strokeW={edge} />
    </>
  }
  const from = Math.max(0, g.slabs.length - (small ? 14 : 12)), tint = tone(g.slabs.length + 22)
  return (
    <Stack w="fill" h={H} onPress={press} label="Set the slab" clip>
      <Draw w={W} h={H}>
        <Rect x={0} y={0} w={W} h={H} fill={{ from: mix(tint, '#ffffff', 0.72), to: mix(tone(g.slabs.length + 30), '#ffffff', 0.45), angle: 180 }} />
        {g.bits.filter(b => b.y < from).map((b, j) => <Slab key={'b' + j} s={b} y={b.y} i={b.i} />)}
        {g.slabs.slice(from).map((s, j) => <Slab key={from + j} s={s} y={from + j} i={from + j} tall={from + j === from ? 30 : 1} edge={g.glow && from + j === g.slabs.length - 1 ? g.glow / 3 : 0} />)}
        {g.live && <Slab s={g.live} y={g.slabs.length} i={g.slabs.length} />}
        {g.bits.filter(b => b.y >= from).map((b, j) => <Slab key={'c' + j} s={b} y={b.y} i={b.i} />)}
      </Draw>
      <Col w="fill" h="fill" align="center" justify="between" pad={[20, small ? 36 : 30]}>
        <Col align="center" w="hug" gap={0}><Text size={small ? 110 : 132} weight={200} leading={1} color="text">{g.score}</Text><Text size={16} color="text" opacity={0.75}>{g.state === 'over' ? (g.score > best || (g.score === best && best) ? 'Your tallest' : `Tallest ${best}`) : g.row > 1 ? `${g.row} true in a row` : best ? `Tallest ${best}` : 'Three true in a row widen the slab'}</Text></Col>
        {g.state !== 'play' && <Row w="hug" h={52} pad={[28, 0]} radius={26} bg="text"><Text color="surface" size={17} weight={500}>{g.state === 'over' ? 'Build again' : small ? 'Tap to set each slab' : 'Space sets each slab'}</Text></Row>}
      </Col>
    </Stack>
  )
}
