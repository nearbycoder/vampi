export const page = { title: 'Descent Stage', icon: 'rocket', about: 'Set a lander down by throttle and tilt', style: {
  dark: true, colors: { bg: '#1b4b85', surface: '#205394', raised: '#2a60a4', line: '#7fa6d4', text: '#f1f6ff', muted: '#b9cfec', accent: '#ffd166', onAccent: '#1a3050' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 0, card: 0 } } }
export const samples = { './log': [
  { id: 'l1', site: 'Luna', v: 1.4, fuel: 38, points: 238 }, { id: 'l2', site: 'Mars', v: 2.3, fuel: 12, points: 262 }, { id: 'l3', site: 'Luna', v: 0.8, fuel: 21, points: 321 } ] }

const SITES = [{ name: 'Luna', g: 1.62, fuel: 100, vx: 11 }, { name: 'Mars', g: 3.71, fuel: 130, vx: 14 }, { name: 'Callisto', g: 1.24, fuel: 80, vx: 18 }, { name: 'Io', g: 1.8, fuel: 80, vx: -20 }]
const DT = 0.033, PUSH = 7.2, HIGH = 200, RAD = Math.PI / 180
const world = () => (screen.narrow ? { W: 170, H: 250 } : { W: 340, H: 200 })

// Ground in steps of ten metres, with three level pads: the narrower, the more it is worth.
function ground(site) {
  const { W } = world(), n = W / 10, seed = site * 5.3 + Math.floor(Math.random() * 90), y = Array.from({ length: n + 1 }, (_, i) => 24 + Math.sin(i * 0.55 + seed) * 11 + Math.sin(i * 1.7 + seed * 2) * 6 + (i % 2 ? 3.5 : 0))
  const pads = [[0.12, 3, 1], [0.5, 2, 2], [0.8, 1, 5]].map(([at, wide, worth]) => { const i = Math.round(at * n); for (let k = 1; k <= wide; k++) y[i + k] = y[i]; return { x: i * 10, w: wide * 10, y: y[i], worth } })
  return { y, pads }
}
const fresh = (site = 0) => { const { W } = world(), s = SITES[site], left = s.vx > 0; return { site, ...ground(site), x: left ? 22 : W - 22, h: world().H - (screen.narrow ? 52 : 42), vx: s.vx * (screen.narrow ? 0.45 : 1), vy: -2, tilt: left ? -20 : 20, gas: 0, fuel: s.fuel, state: 'ready', said: '', trail: [] } }
const heightAt = (n, x) => { const i = Math.max(0, Math.min(n.y.length - 2, Math.floor(x / 10))), f = x / 10 - i; return n.y[i] + (n.y[i + 1] - n.y[i]) * f }

function tick(n) {
  const s = SITES[n.site], gas = n.fuel > 0 ? n.gas : 0, a = n.tilt * RAD
  n.vx += Math.sin(a) * PUSH * gas * DT; n.vy += (Math.cos(a) * PUSH * gas - s.g) * DT
  n.x += n.vx * DT; n.h += n.vy * DT; n.fuel = Math.max(0, n.fuel - gas * DT * 6.5)
  const { W } = world()
  if (n.x < 4 || n.x > W - 4) { n.x = Math.max(4, Math.min(W - 4, n.x)); n.vx = -n.vx * 0.3 }
  if ((n.t = (n.t ?? 0) + 1) % 7 === 0) n.trail = [...n.trail, [n.x, n.h]].slice(-60)
  const low = Math.max(heightAt(n, n.x - 4), heightAt(n, n.x + 4), heightAt(n, n.x))
  if (n.h - 5 > low) return
  n.h = low + 5
  const pad = n.pads.find(p => n.x - 3.5 >= p.x && n.x + 3.5 <= p.x + p.w), v = Math.hypot(n.vx, n.vy)
  const wrong = !pad ? 'Missed the pads' : -n.vy > 3 ? `Hit at ${(-n.vy).toFixed(1)} m/s` : Math.abs(n.vx) > 1.6 ? `Slid at ${Math.abs(n.vx).toFixed(1)} m/s` : Math.abs(n.tilt) > 12 ? `Tipped at ${Math.abs(n.tilt)}°` : ''
  n.state = wrong ? 'lost' : 'down'; n.said = wrong || `Down at ${v.toFixed(1)} m/s on pad ×${pad.worth}`; n.gas = 0; n.v = v
  n.points = wrong ? 0 : Math.round((100 + n.fuel + (3 - v) * 30) * pad.worth)
}

export default function DescentStage() {
  const [g, setG] = useState(() => fresh())
  const log = useRecords('./log', { sort: '-points', limit: 3 })
  const { W, H } = world(), small = screen.narrow, s = SITES[g.site]
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const fly = f => act(n => { if (n.state === 'ready') n.state = 'fly'; if (n.state === 'fly') f(n) })
  const gas = d => fly(n => { n.gas = Math.max(0, Math.min(1, Math.round((n.gas + d) * 10) / 10)) })
  const tilt = d => fly(n => { n.tilt = Math.max(-60, Math.min(60, n.tilt + d)) })
  const again = (site = g.site) => setG(fresh(site))
  useInterval(() => act(tick), g.state === 'fly' ? 33 : null)
  useEffect(() => { if (g.state === 'down') log.add({ site: s.name, v: +g.v.toFixed(1), fuel: Math.round(g.fuel), points: g.points }) }, [g.state])
  useKey('up', () => gas(0.1)); useKey('down', () => gas(-0.1)); useKey('left', () => tilt(-5)); useKey('right', () => tilt(5))
  useKey(['space', 'enter'], () => (g.state === 'down' || g.state === 'lost' ? again(g.state === 'down' ? (g.site + 1) % SITES.length : g.site) : gas(g.gas ? -1 : 0.4)))

  const w = small ? screen.width : Math.min(screen.width, screen.height * W / H), k = w / W, h = small ? Math.min(H * k, screen.height - 284) : screen.height
  const VH = h / k, up = y => VH - y, a = g.tilt * RAD, put = (x, y) => [g.x + x * Math.cos(a) + y * Math.sin(a), up(g.h) + x * Math.sin(a) - y * Math.cos(a)]
  const land = heightAt(g, g.x), alt = Math.max(0, g.h - 5 - land), side = g.x > W * 0.62 ? -1 : 1, out = small ? 15 : 17, f = small ? 6.4 : 5
  const flame = g.gas && g.fuel > 0 ? 3 + g.gas * 12 + (g.t % 2) * 1.6 : 0
  const table = [['Site', s.name], ['Gravity', `${s.g.toFixed(2)} m/s²`], ['Down', `${Math.max(0, -g.vy).toFixed(1)} of 3.0`], ['Across', `${Math.abs(g.vx).toFixed(1)} of 1.6`], ['Tilt', `${g.tilt}°`]]
  const bad = i => g.state === 'fly' && alt < 60 && ((i === 2 && -g.vy > 3) || (i === 3 && Math.abs(g.vx) > 1.6) || (i === 4 && Math.abs(g.tilt) > 12))
  const Lever = ({ name, value, from, to, onMove }) => (
    <Col w="fill" gap={4}>
      <Row w="fill" justify="between"><Text size={12} color="muted">{name}</Text><Text size={12}>{value}</Text></Row>
      <Draw w="fill" h={small ? 40 : 30} onDrag={onMove} onPress={onMove} label={name} cursor="pointer">
        {({ w: a, h: b }) => <><Path d={Array.from({ length: 11 }, (_, i) => `M${8 + i * (a - 16) / 10} ${b / 2 - 5}v10`).join('') + `M8 ${b / 2}H${a - 8}`} stroke="line" strokeW={1} /><Rect x={8 + Math.min(from, to) * (a - 16)} y={b / 2 - 2.5} w={Math.abs(to - from) * (a - 16)} h={5} fill="accent" /><Rect x={2 + to * (a - 16)} y={3} w={12} h={b - 6} fill="bg" stroke="accent" strokeW={2} /></>}
      </Draw>
    </Col>
  )
  const over = g.state === 'down' || g.state === 'lost'
  const plate = (
    <Col w={small ? 'fill' : 296} border="text" bg="bg" {...(small ? { borders: 't' } : { x: screen.width - 320, y: 24 })}>
      <Row w="fill" pad={[12, 9]} border="line" borders="b" justify="between"><Text weight={700} size={15}>{over ? (g.state === 'down' ? `${g.points} points` : 'Lost') : 'Descent stage'}</Text><Text size={12} color="muted">{`Sheet ${g.site + 1}/${SITES.length}`}</Text></Row>
      <Grid w="fill" cols={small ? 3 : 2} gap={[10, 5]} pad={[12, 9]}>{table.slice(small ? 2 : 0).flatMap(([n, v], i) => small ? [<Col key={n}><Text size={11} color="muted">{n}</Text><Text size={13} color={bad(i + 2) ? 'accent' : 'text'}>{v}</Text></Col>] : [<Text key={n} size={12} color="muted">{n}</Text>, <Text key={n + 'v'} size={12} weight={bad(i) ? 700 : 400} color={bad(i) ? 'accent' : 'text'}>{v}</Text>])}</Grid>
      <Col w="fill" pad={[12, 8]} gap={8} border="line" borders="t">
        <Lever name="Throttle" value={`${Math.round(g.gas * 100)}%, fuel ${Math.round(g.fuel)}`} from={0} to={g.gas} onMove={e => fly(n => { n.gas = Math.max(0, Math.min(1, Math.round((e.x - 8) / (e.w - 16) * 20) / 20)) })} />
        <Lever name="Tilt" value={`${g.tilt}°`} from={0.5} to={g.tilt / 120 + 0.5} onMove={e => fly(n => { n.tilt = Math.max(-60, Math.min(60, Math.round((e.x / e.w - 0.5) * 24) * 5)) })} />
      </Col>
      {!small && <Col w="fill" pad={[12, 9]} gap={3} border="line" borders="t"><Text size={12} color="muted">Best landings</Text>{log.map(l => <Row key={l.id} w="fill"><Text size={12} grow>{l.site}</Text><Text size={12} w={74}>{`${l.v} m/s`}</Text><Text size={12} w={40} align="right">{l.points}</Text></Row>)}</Col>}
      <Row w="fill" border="line" borders="t">{SITES.map((q, i) => <Row key={q.name} grow={q.name.length + 2} h={small ? 44 : 34} justify="center" bg={i === g.site ? 'text' : undefined} onPress={() => again(i)}><Text size={12} color={i === g.site ? 'bg' : 'text'}>{q.name}</Text></Row>)}</Row>
    </Col>
  )
  const sheet = (
    <Draw w={small ? w : screen.width} h={h} view={[small ? W : screen.width / k, VH]} onPress={() => over && again(g.state === 'down' ? (g.site + 1) % SITES.length : g.site)} label="Sheet">
      <Path d={Array.from({ length: Math.ceil(screen.width / k / 10) }, (_, i) => `M${i * 10} 0V${VH}`).join('') + Array.from({ length: Math.ceil(VH / 10) }, (_, i) => `M0 ${VH - i * 10}H${screen.width / k}`).join('')} stroke="#ffffff" strokeW={0.15} opacity={0.35} />
      <Poly points={[[0, VH + 2], ...g.y.map((y, i) => [i * 10, up(y)]), [screen.width / k + 2, up(g.y.at(-1))], [screen.width / k + 2, VH + 2]]} closed fill="#16406f" stroke="text" strokeW={0.7} />
      {g.pads.map(p => <Fragment key={p.worth}><Line x1={p.x} x2={p.x + p.w} y1={up(p.y)} y2={up(p.y)} stroke="accent" strokeW={1.8} cap="butt" /><Label x={p.x + p.w / 2} y={up(p.y) + f + 3} anchor="center" size={f} color="accent">{`×${p.worth}`}</Label></Fragment>)}
      <Poly points={[...g.trail, [g.x, g.h]].map(p => [p[0], up(p[1])])} stroke="muted" strokeW={0.4} dash={[1.6, 1.6]} />
      <Path d={`M${g.x + side * out} ${up(land)}V${up(g.h - 5)}M${g.x + side * 7} ${up(g.h - 5)}h${side * (out - 4)}M${g.x + side * (out - 3)} ${up(land)}h${side * 6}`} stroke="text" strokeW={0.45} />
      <Label x={g.x + side * (out + 3)} y={up(land + alt / 2)} anchor={side > 0 ? 'start' : 'end'} base="middle" size={f}>{`${alt.toFixed(0)} m`}</Label>
      <Path d={`M${g.x} ${up(g.h + 9)}h${g.vx * 1.6}M${g.x - side * 9} ${up(g.h)}v${-g.vy * 1.6}`} stroke="accent" strokeW={0.8} />
      <Poly closed points={[put(-4, 3), put(-2.4, 6), put(2.4, 6), put(4, 3), put(4, -1), put(-4, -1)]} fill="bg" stroke="text" strokeW={0.7} />
      <Path d={[[-4, -1, -5.6, -5], [4, -1, 5.6, -5], [-7, -5, -4.2, -5], [7, -5, 4.2, -5], [-1.6, -1, -2.4, -3.4], [1.6, -1, 2.4, -3.4], [-4, 1.4, 4, 1.4]].map(([p, q, r, t]) => `M${put(p, q).join(' ')}L${put(r, t).join(' ')}`).join('')} stroke="text" strokeW={0.7} />
      {flame > 0 && <Poly points={[put(-2, -3.6), put(0, -3.6 - flame), put(2, -3.6)]} stroke="accent" strokeW={0.8} />}
      {over && <Label x={(small ? W : (screen.width - 320) / k) / 2} y={VH * 0.36} anchor="center" size={small ? 9 : 10} weight={700} color={g.state === 'down' ? 'accent' : 'text'}>{g.said}</Label>}
      {(over || g.state === 'ready') && <Label x={(small ? W : (screen.width - 320) / k) / 2} y={VH * 0.36 + 12} anchor="center" size={small ? 5.6 : 5} color="muted">{over ? (g.state === 'down' ? 'Next site: tap or space' : 'Try again: tap or space') : small ? 'Move the throttle to begin' : 'Up and down throttle, left and right tilt'}</Label>}
    </Draw>
  )
  return small ? <Col w="fill" minH={screen.height} justify="between">{sheet}{plate}</Col> : <Stack w="fill" h={screen.height} clip>{sheet}{plate}</Stack>
}
