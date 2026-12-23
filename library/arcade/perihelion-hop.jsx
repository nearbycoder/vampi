export const page = { title: 'Perihelion', icon: 'satellite', about: 'Leap from orbit to orbit', style: {
  dark: true, colors: { bg: '#0b1430', surface: '#111c40', raised: '#1a2752', line: '#2c3b70', text: '#f4ead2', muted: '#a5a9c4', accent: '#e3b45c', onAccent: '#1a1206' },
  fonts: { body: 'didone', title: 'didone' }, radius: { control: 24, card: 2 } } }

const NAMES = 'Ione Calder Ysolde Merrin Tavish Orla Bexley Corvo Delphine Edda Farrow Gwyn Halden Isaura Jorun Kestrel Lucan Mirela Noor Osric Petra Quill Runa Sable Teodor Umbra Vesna Wren Xanthe Yarrow Zell'.split(' ')
const TINTS = ['#c96f4a', '#d9b36a', '#6f8fc0', '#8ea88a', '#b98aa8', '#cfc6b0']
const rnd = (a, b) => a + Math.random() * (b - a), along = () => !screen.narrow // the way leads right on a desk, up on a phone
const size = () => (along() ? { W: 160, H: 160 * screen.height / screen.width } : { W: 80, H: 80 * screen.height / screen.width })
function world(i, last) {
  const { W, H } = size(), r = rnd(2.6, Math.max(3.4, 6.4 - i * 0.07)), ring = r + rnd(6, Math.max(6.6, 10 - i * 0.09)), far = rnd(36, Math.min(56, 42 + i * 0.6))
  if (!last) return { i, r: 6, ring: 14, x: along() ? 34 : W / 2, y: along() ? H / 2 - 6 : H - 48, spin: 1, moon: 0.4 }
  const across = along() ? last.y : last.x, room = along() ? H - 16 : W, side = Math.max(16, Math.min(room - 16, across + rnd(-1, 1) * 26)), gone = Math.sqrt(Math.max(200, far * far - (side - across) ** 2))
  return { i, r, ring, x: along() ? last.x + gone : side, y: along() ? side : last.y - gone, spin: Math.random() < 0.5 ? 1 : -1, moon: Math.random() * 6 }
}
function fresh() { const w = [world(0)]; for (let i = 1; i < 6; i++) w.push(world(i, w.at(-1))); return { worlds: w, on: 0, a: 2.4, x: 0, y: 0, vx: 0, vy: 0, fly: false, cam: 0, left: 1, score: 0, state: 'ready', trail: [], clean: 0 } }

function tick(n) {
  const here = n.worlds.find(w => w.i === n.on), { W, H } = size()
  if (!n.fly) {
    n.a += here.spin * (0.03 + Math.min(0.022, n.on * 0.0007)); n.x = here.x + Math.cos(n.a) * here.ring; n.y = here.y + Math.sin(n.a) * here.ring
    if (n.on > 0) n.left -= 0.0021 + n.on * 0.00003
    if (n.left <= 0) n.state = 'over'
  } else {
    n.x += n.vx; n.y += n.vy
    const w = n.worlds.find(q => q.i > n.on && Math.hypot(q.x - n.x, q.y - n.y) < q.ring)
    if (w) { const a = Math.atan2(n.y - w.y, n.x - w.x), cross = (n.x - w.x) * n.vy - (n.y - w.y) * n.vx; n.fly = false; n.a = a; n.score += 1 + (w.i - n.on - 1) * 2; n.on = w.i; n.left = 1; n.worlds = n.worlds.map(q => (q === w ? { ...q, spin: cross >= 0 ? 1 : -1 } : q)) }
    const p = along() ? n.x - n.cam : n.y + n.cam
    if (n.x < -40 || (along() ? n.y < -8 || n.y > H + 8 || p > W + 8 : n.x > W + 8 || n.x < -8 || p < -8)) n.state = 'over'
  }
  n.trail = [...n.trail, [n.x, n.y]].slice(-22)
  const at = n.worlds.find(w => w.i === n.on), goal = along() ? at.x - 34 : H - 48 - at.y
  n.cam += (goal - n.cam) * 0.06
  while (n.worlds.at(-1).i < n.on + 5) n.worlds = [...n.worlds, world(n.worlds.at(-1).i + 1, n.worlds.at(-1))].filter(w => w.i >= n.on - 2)
}

export default function Perihelion() {
  const [g, setG] = useState(() => { const n = fresh(); tick(n); return n })
  const [best, setBest] = useSaved('best', 0)
  const { W, H } = size(), small = screen.narrow, sx = x => (along() ? x - g.cam : x), sy = y => (along() ? y : y + g.cam)
  const leap = () => setG(o => {
    if (o.state === 'over') return { ...fresh(), state: 'play' }
    if (o.state === 'ready') return { ...o, state: 'play' }
    if (o.fly) return o
    const w = o.worlds.find(q => q.i === o.on)
    return { ...o, fly: true, vx: -Math.sin(o.a) * w.spin * 1.05, vy: Math.cos(o.a) * w.spin * 1.05 }
  })
  useInterval(() => setG(o => { const n = { ...o }; tick(n); return n }), g.state === 'play' ? 16 : null)
  useEffect(() => { if (g.state === 'over' && g.score > best) setBest(g.score) }, [g.state])
  useKey(['space', 'enter', 'up', 'right'], leap)
  const here = g.worlds.find(w => w.i === g.on), stars = useMemo(() => Array.from({ length: 70 }, (_, i) => [(i * 61.8) % W, (i * 38.2 + i * i * 0.7) % H]), [small])
  return (
    <Stack w="fill" h={screen.height} onPress={leap} label="Leap" clip>
      <Draw w={screen.width} h={screen.height} view={[W, H]}>
        <Path d={stars.map(([x, y]) => (along() ? `M${((x - g.cam * 0.08) % W + W) % W} ${y}h.01` : `M${x} ${((y + g.cam * 0.08) % H + H) % H}h.01`)).join('')} stroke="text" strokeW={0.35} opacity={0.5} />
        <Poly points={g.worlds.map(w => [sx(w.x), sy(w.y)])} stroke="line" strokeW={0.2} dash={[0.2, 1.4]} />
        {g.worlds.map(w => { const x = sx(w.x), y = sy(w.y), a = g.cam / 16 + w.moon, on = w.i === g.on, c = TINTS[w.i % TINTS.length]; return <Fragment key={w.i}>
          <Circle cx={x} cy={y} r={w.ring} stroke={on ? 'accent' : 'muted'} strokeW={on ? 0.25 : 0.14} opacity={w.i < g.on ? 0.25 : on ? 0.55 : 0.7} />
          {on && g.on > 0 && !g.fly && <Arc cx={x} cy={y} r={w.ring} from={-90} to={-90 + Math.max(1, g.left * 359)} stroke="accent" strokeW={0.7} />}
          <Path d={Array.from({ length: 12 }, (_, i) => { const t = i / 12 * 6.283; return `M${x + Math.cos(t) * (w.ring + 0.9)} ${y + Math.sin(t) * (w.ring + 0.9)}L${x + Math.cos(t) * (w.ring + 1.8)} ${y + Math.sin(t) * (w.ring + 1.8)}` }).join('')} stroke="muted" strokeW={0.12} opacity={w.i < g.on ? 0.2 : 0.7} />
          <Circle cx={x} cy={y} r={w.r} fill={c} opacity={w.i < g.on ? 0.35 : 1} />
          <Path d={`M${x} ${y - w.r}A${w.r} ${w.r} 0 0 1 ${x} ${y + w.r}A${w.r * 1.5} ${w.r * 1.5} 0 0 0 ${x} ${y - w.r}Z`} fill="#0b1430" opacity={0.35} />
          <Circle cx={x + Math.cos(a) * (w.r + 2)} cy={y + Math.sin(a) * (w.r + 2)} r={0.55} fill="text" opacity={0.8} />
          <Label x={x} y={y + w.ring + 5} anchor="center" size={small ? 3 : 2.7} font="didone" italic color="muted" opacity={w.i < g.on ? 0.3 : 1}>{NAMES[w.i % NAMES.length]}</Label>
        </Fragment> })}
        <Poly points={g.trail.map(p => [sx(p[0]), sy(p[1])])} stroke="text" strokeW={0.3} opacity={0.6} />
        <Circle cx={sx(g.x)} cy={sy(g.y)} r={1.1} fill="text" />
      </Draw>
      <Row w="fill" pad={small ? [22, 22] : [44, 34]} align="start" justify="between">
        <Col gap={0}><Text size={small ? 76 : 104} leading={0.95}>{g.score}</Text><Text size={16} italic color="muted">{g.score === 1 ? 'world reached' : 'worlds reached'}</Text></Col>
        <Text size={16} italic color="muted">{best ? `Farthest ${best}` : ''}</Text>
      </Row>
      {g.state !== 'play' && <Col w="fill" h="fill" align="center" justify="end" gap={8} pad={[24, small ? 22 : 40]}><Text size={small ? 24 : 30} italic>{g.state === 'over' ? (g.left <= 0 ? `Pulled down to ${NAMES[here.i % NAMES.length]}` : 'Lost between orbits') : 'Perihelion'}</Text><Text size={16} color="muted" align="center">{g.state === 'over' ? 'Tap or space to set out again' : 'Tap or space lets go of an orbit. The gold ring is the time you have.'}</Text></Col>}
    </Stack>
  )
}
