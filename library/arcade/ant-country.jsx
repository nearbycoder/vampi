export const page = { title: 'Ant Country', icon: 'bug', about: 'Feed a colony through its winters', style: {
  dark: false, colors: { bg: '#f0e4d0', surface: '#f8f0e1', raised: '#e2d1b4', line: '#c7b08a', text: '#2a1c14', muted: '#7a624b', accent: '#b4481e', onAccent: '#fff5ea', leaf: '#5b7a34' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 4, card: 4 } } }

// The ground is a field of cells. Ants with food lay scent; ants without follow it outwards from the nest.
const C = 4, YEAR = 3600, dims = () => (screen.narrow ? [24, 34] : [54, 34])
const rnd = n => Math.floor(Math.random() * n)
function heap(n, far) {
  for (let i = 0; i < 40; i++) { const x = 2 + rnd(n.W - 4), y = 2 + rnd(n.H - 4), d = Math.hypot(x - n.nest[0], y - n.nest[1]); if (d > (far ? 11 : 6) && d < 34 && !n.rock[y * n.W + x]) { n.food = [...n.food, { x: x + 0.5, y: y + 0.5, left: 10 + rnd(14) }]; return } }
}
function fresh() {
  const [W, H] = dims(), n = { W, H, nest: [Math.floor(W / 2), Math.floor(H * 0.55)], scent: Array(W * H).fill(0), look: [], rock: Array(W * H).fill(0), food: [], ants: [], store: 30, t: 0, years: 0, state: 'ready', crumbs: 3, said: 'Midsummer. The store is almost empty' }
  for (let k = 0; k < (screen.narrow ? 6 : 13); k++) { const x = rnd(W - 5), y = rnd(H - 3); for (let j = 0; j < 9; j++) { const a = x + rnd(5), b = y + rnd(3); if (Math.hypot(a - n.nest[0], b - n.nest[1]) > 4) n.rock[b * W + a] = 1 } }
  for (let k = 0; k < 24; k++) n.ants.push(born(n))
  heap(n, false); heap(n, false); heap(n, true); return n
}
const born = n => ({ x: n.nest[0] + 0.5, y: n.nest[1] + 0.5, a: Math.random() * 6.28, load: false, age: rnd(400) })

function tick(n) {
  n.t += 1; const { W, H } = n, s = n.scent.slice(), [nx, ny] = [n.nest[0] + 0.5, n.nest[1] + 0.5], food = n.food.map(f => ({ ...f }))
  if (n.t % 10 === 0) n.look = s
  if (n.t % 10 === 0) for (let i = 0; i < s.length; i++) if (s[i]) s[i] = s[i] < 0.03 ? 0 : s[i] * 0.955
  const smell = (x, y) => { const a = Math.floor(x), b = Math.floor(y); return a < 0 || b < 0 || a >= W || b >= H || n.rock[b * W + a] ? -1 : s[b * W + a] }
  n.ants = n.ants.map((o, k) => {
    const a = { ...o, age: o.age + 1 }
    if (a.load) { const want = Math.atan2(ny - a.y, nx - a.x), d = Math.atan2(Math.sin(want - a.a), Math.cos(want - a.a)); a.a += d * 0.35 + (Math.random() - 0.5) * 0.5 }
    else if (a.lost > 0) { a.lost -= 1; a.a += (Math.random() - 0.5) * 0.3 }
    else {
      const seen = food.find(f => f.left > 0 && Math.hypot(f.x - a.x, f.y - a.y) < 2.6)
      if (seen) a.a = Math.atan2(seen.y - a.y, seen.x - a.x)
      else if ((k + n.t) % 3) a.a += (Math.random() - 0.5) * 0.4
      else { let best = 0, turn = 0; for (const d of [-0.7, 0, 0.7]) { const v = smell(a.x + Math.cos(a.a + d) * 1.7, a.y + Math.sin(a.a + d) * 1.7), out = Math.hypot(a.x + Math.cos(a.a + d) - nx, a.y + Math.sin(a.a + d) - ny) > Math.hypot(a.x - nx, a.y - ny) ? 1 : 0.45; if (v * out > best + 0.02) { best = v * out; turn = d } } a.a += turn + (Math.random() - 0.5) * (best > 0.15 ? 0.35 : 0.75) }
    }
    const v = a.load ? 0.2 : 0.24, x = a.x + Math.cos(a.a) * v, y = a.y + Math.sin(a.a) * v
    if (smell(x, y) < 0) { a.a += 1 + Math.random() * 1.8; a.lost = 14 } else { a.x = x; a.y = y }
    if (a.load) { const i = Math.floor(a.y) * W + Math.floor(a.x); s[i] = Math.min(1, s[i] + 0.14); if (Math.hypot(a.x - nx, a.y - ny) < 1.4) { a.load = false; a.a += Math.PI; n.store += 1 } }
    else { const f = food.find(q => q.left > 0 && Math.hypot(q.x - a.x, q.y - a.y) < 0.7); if (f) { f.left -= 1; a.load = true; a.a += Math.PI } }
    return a
  }).filter(a => a.age < 5200)
  n.food = food.filter(f => f.left > 0); n.scent = s
  if (n.t % 40 === 0 && n.store >= 3 && n.ants.length < 100) { n.store -= 2; n.ants = [...n.ants, { ...born(n), age: 0 }] }
  if (n.t % 300 === 0) { if (n.food.length < 6) heap(n, true); n.crumbs = Math.min(6, n.crumbs + 1) }
  if (n.t % 1130 === 0) { n.scent = n.scent.map(v => v * 0.12); n.said = 'Rain. The trails are washed away' }
  if (n.t % YEAR === 0) {
    const need = Math.round(n.ants.length * (1 + n.years * 0.35)), kept = Math.min(n.ants.length, Math.floor(n.store / need * n.ants.length))
    if (kept < 5) { n.state = 'over'; n.said = `The store held ${n.store}, the winter took ${need}`; return }
    n.said = kept < n.ants.length ? `A hard winter. ${n.ants.length - kept} died` : 'Everybody lived through the winter'
    n.ants = n.ants.slice(0, kept); n.store = Math.max(6, n.store - need); n.years += 1; n.crumbs += 1; heap(n, false); heap(n, true)
  }
}

export default function AntCountry() {
  const [g, setG] = useState(fresh)
  const [best, setBest] = useSaved('winters', 0)
  const small = screen.narrow, act = f => setG(o => { const n = { ...o }; f(n); return n })
  const go = () => setG(o => ({ ...(o.state === 'over' ? fresh() : o), state: o.state === 'play' ? 'held' : 'play' }))
  useInterval(() => act(tick), g.state === 'play' ? 33 : null); useKey(['space', 'enter'], go)
  useEffect(() => { if (g.years > best) setBest(g.years) }, [g.years])
  const drop = e => { if (g.state !== 'play') return go(); act(n => { const x = e.x / e.w * n.W, y = e.y / e.h * n.H; if (n.rock[Math.floor(y) * n.W + Math.floor(x)]) { n.said = 'Nothing lies on a stone'; return } if (!n.crumbs) { n.said = 'No crumbs left. One comes every ten seconds'; return } n.crumbs -= 1; n.food = [...n.food, { x, y, left: 5 }] }) }
  const { W, H } = g, s = Math.min((screen.width - (small ? 24 : 72)) / W, (screen.height - (small ? 270 : 168)) / H), left = YEAR - g.t % YEAR, need = Math.round(g.ants.length * (1 + g.years * 0.35))
  const cells = (l, f) => { let d = ''; l.forEach((v, i) => { if (f(v)) d += `M${i % W * C} ${Math.floor(i / W) * C}h${C}v${C}h${-C}z` }); return d }
  const trails = useMemo(() => [[0.06, 0.25, 0.16], [0.25, 0.6, 0.3], [0.6, 2, 0.5]].map(([a, b, o]) => [cells(g.look, v => v >= a && v < b), o]), [g.look])
  const rocks = useMemo(() => cells(g.rock, v => v), [g.rock]), [nx, ny] = g.nest.map(v => (v + 0.5) * C), sun = 1 - left / YEAR
  const ant = (a, b, c) => { const p = Math.cos(a.a), q = Math.sin(a.a); return `M${((a.x + p * b) * C).toFixed(1)} ${((a.y + q * b) * C).toFixed(1)}L${((a.x + p * c) * C).toFixed(1)} ${((a.y + q * c) * C).toFixed(1)}` }
  const land = (
    <Draw w={W * s} h={H * s} view={[W * C, H * C]} bg={g.t % 1130 < 90 && g.t > 90 ? '#dfd3c0' : 'surface'} radius={4} onPress={drop} label="Ground" cursor="pointer">
      {trails.map(([d, o]) => <Path key={o} d={d} fill="accent" opacity={o} />)}
      <Path d={rocks} fill="#a89c8b" stroke="#a89c8b" strokeW={1.6} /><Path d={rocks} fill="#bdb2a1" />
      <Path d={g.food.map(f => { const r = 1 + Math.sqrt(f.left) * 0.62, x = f.x * C, y = f.y * C; return `M${x - r} ${y}q0 ${-r * 1.1} ${r} ${-r * 1.1}q${r} 0 ${r} ${r * 1.1}q0 ${r * 0.8} ${-r} ${r * 0.8}q${-r} 0 ${-r} ${-r * 0.8}z` }).join('')} fill="leaf" />
      {[8.5, 6, 3.4].map((r, i) => <Circle key={r} cx={nx} cy={ny} r={r} fill={['#d9c19a', '#bf9d6c', '#2a1c14'][i]} />)}
      <Path d={g.ants.map(a => ant(a, -0.28, 0.24)).join('')} stroke="text" strokeW={1} /><Path d={g.ants.map(a => ant(a, -0.3, -0.18)).join('')} stroke="text" strokeW={1.6} />
      <Path d={g.ants.filter(a => a.load).map(a => ant(a, 0.42, 0.44)).join('')} stroke="leaf" strokeW={1.9} />
    </Draw>
  )
  const Fact = ({ name, v, bad }) => <Col gap={0}><Text size={small ? 28 : 40} leading={1} color={bad ? 'accent' : 'text'}>{v}</Text><Text size={14} italic color="muted">{name}</Text></Col>
  const year = <Col gap={6} w={small ? 'fill' : 300}><Row w="fill" justify="between"><Text size={15} italic>{sun < 0.3 ? 'Summer' : sun < 0.65 ? 'Early autumn' : sun < 0.88 ? 'Late autumn' : 'First frost'}</Text><Text size={15} italic color="muted">{`winter in ${Math.ceil(left / 30)} s`}</Text></Row><Row w="fill" h={5} bg="raised"><Col w={`${sun * 100}%`} h={5} bg={sun > 0.88 ? '#6f8fa3' : 'leaf'} /></Row></Col>
  const facts = <Row gap={small ? 22 : 44} align="end"><Fact name="ants" v={g.ants.length} /><Fact name="in store" v={g.store} bad={g.store < need} /><Fact name="needed" v={need} /><Fact name={g.years === 1 ? 'winter' : 'winters'} v={g.years} /></Row>
  const say = g.state === 'ready' ? (small ? 'Tap the ground to leave a crumb near the trail you want' : 'Press the ground to leave a crumb. Ants that find it lay a trail home, and others follow it') : g.said
  const button = <Row gap={14}><Text size={16} italic color="muted">{`${g.crumbs} ${g.crumbs === 1 ? 'crumb' : 'crumbs'}`}</Text><Button kind={g.state === 'play' ? 'plain' : 'primary'} icon={g.state === 'play' ? 'pause' : 'play'} onPress={go}>{{ ready: 'Begin', play: 'Pause', held: 'Go on', over: 'New nest' }[g.state]}</Button></Row>
  return small ? <Col w="fill" minH={screen.height} pad={[12, 16]} gap={10} justify="between" align="center">{facts}{year}{land}<Text size={15} align="center">{say}</Text><Row w="fill" justify="between">{button}<Text size={14} italic color="muted">{best ? `Best ${best}` : ''}</Text></Row></Col>
    : <Col w="fill" minH={screen.height} pad={[36, 24]} justify="between" align="center"><Row w="fill" justify="between" align="end">{facts}{year}</Row>{land}<Row w="fill" justify="between"><Text size={17}>{say}</Text>{button}</Row></Col>
}
