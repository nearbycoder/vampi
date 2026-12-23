export const page = { title: 'Parabola', icon: 'ruler', about: 'An artillery duel on squared paper', style: {
  dark: false, colors: { bg: '#fdfcf5', surface: '#fdfcf5', raised: '#f1efdf', line: '#b7cbe2', text: '#1d2f6f', muted: '#5f6b8f', accent: '#cf2e3a', onAccent: '#ffffff', ink: '#1d2f6f' },
  fonts: { body: 'hand', title: 'hand' }, radius: { control: 18, card: 0 } } }

const G = 0.035, NEED = 3
const dims = () => (screen.narrow ? { W: 80, H: 118 } : { W: 160, H: 88 })
const windOf = () => Math.round((Math.random() - 0.5) * 16)
function hills() {
  const { W } = dims(), a = Math.random() * 6, b = Math.random() * 6, y = Array.from({ length: W + 1 }, (_, x) => 16 + Math.sin(x / W * 7 + a) * 5 + Math.sin(x / W * 15 + b) * 3 + 20 * Math.exp(-(((x - W * (0.42 + (a % 0.16))) / (W * 0.11)) ** 2)))
  const spots = [Math.round(W * (0.06 + Math.random() * 0.08)), Math.round(W * (0.86 + Math.random() * 0.08))]
  for (const s of spots) for (let i = -3; i <= 3; i++) y[s + i] = y[s]
  return { y, spots }
}
const fresh = () => ({ ...hills(), wind: windOf(), turn: 0, angle: 52, power: 60, score: [0, 0], shot: null, paths: [], foe: { angle: 50, power: 62 }, said: 'You are A. Set angle and force', wait: 0, over: false })
const mouth = (n, i) => [n.spots[i], n.y[n.spots[i]] + 1.8]
function launch(n, i, angle, power) {
  const a = angle * Math.PI / 180, v = power / 100 * (screen.narrow ? 2.1 : 2.75), dir = i ? -1 : 1, [x, y] = mouth(n, i), vx = Math.cos(a) * v * dir, vy = Math.sin(a) * v
  n.shot = { x: x + Math.cos(a) * 3 * dir, y: y + Math.sin(a) * 3, vx, vy, line: [[x, y]], by: i, k: (G / (2 * vx * vx)).toFixed(3), b: Math.abs(vy / vx).toFixed(2) }
}
function hit(n, x, y) {
  n.y = n.y.map((h, i) => { const d = Math.abs(i - x); return d < 4 ? Math.max(2, Math.min(h, y - Math.sqrt(16 - d * d) * 0.8 + 0.5)) : h })
  const who = [0, 1].find(i => Math.hypot(n.spots[i] - x, n.y[n.spots[i]] + 1.5 - y) < 3.6 || Math.hypot(n.spots[i] - x, y - mouth(n, i)[1]) < 3.4)
  return who
}
function tick(n) {
  const { W, H } = dims()
  if (n.wait > 0) {
    n.wait -= 1
    if (n.wait) return
    if (n.fell != null) { const s = n.score, past = Math.max(...s) >= NEED; n.fell = null; if (past) { n.over = true; return } Object.assign(n, hills(), { wind: windOf(), paths: [], foe: { angle: 48 + Math.random() * 10, power: 55 + Math.random() * 15 } }); if (n.turn === 1) { n.wait = 30 } return }
    if (n.turn === 1) launch(n, 1, n.foe.angle, n.foe.power)
    return
  }
  if (!n.shot) return
  const s = { ...n.shot }
  for (let i = 0; i < 2; i++) {
    s.vx += n.wind * 0.00016; s.vy -= G / 2; s.x += s.vx / 2; s.y += s.vy / 2
    const ground = n.y[Math.max(0, Math.min(W, Math.round(s.x)))], out = s.x < -30 || s.x > W + 30
    if (out || s.y <= ground && s.x >= 0 && s.x <= W || s.y < -5) {
      const who = out ? undefined : hit(n, s.x, Math.max(s.y, 1)), by = s.by, name = by ? 'B' : 'A'
      n.paths = [...n.paths.slice(-3), { line: [...s.line, [s.x, s.y]], by, eq: `y = -${s.k}x² + ${s.b}x` }]; n.shot = null
      if (who !== undefined) { const to = 1 - who; n.score = n.score.with(to, n.score[to] + 1); n.fell = who; n.said = who === by ? `${name} hit itself` : `${name} finds ${by ? 'A' : 'B'}`; n.turn = who; n.wait = 70; return }
      n.said = out ? `${name} shoots off the page` : `${name} lands ${Math.abs(Math.round(s.x - n.spots[1 - by]))} squares ${(s.x - n.spots[1 - by]) * (by ? -1 : 1) < 0 ? 'short' : 'long'}`
      // The other side corrects by how far it missed, never quite exactly.
      if (by === 1) { const miss = n.spots[0] - s.x; n.foe = { angle: n.foe.angle + (Math.random() - 0.5) * 5, power: Math.max(25, Math.min(98, n.foe.power - miss * (screen.narrow ? 0.42 : 0.24) * (0.45 + Math.random() * 0.75))) } }
      n.turn = 1 - by; n.wait = n.turn === 1 ? 45 : 0; n.wind = Math.max(-9, Math.min(9, n.wind + Math.round((Math.random() - 0.5) * 4))); return
    }
  }
  s.line = [...s.line, [s.x, s.y]].slice(-160); n.shot = s
}

export default function Parabola() {
  const [g, setG] = useState(fresh)
  const [won, setWon] = useSaved('won', 0)
  const { W, H } = dims(), small = screen.narrow, k = screen.width / W, high = small ? screen.height - 196 : screen.height - 104, VH = high / k
  const act = f => setG(o => { const n = { ...o }; f(n); return n })
  const mine = g.turn === 0 && !g.shot && !g.wait && !g.over, up = y => VH - y
  const fire = () => (g.over ? setG(fresh()) : mine && act(n => { launch(n, 0, n.angle, n.power) }))
  const turn = d => act(n => { n.angle = Math.max(5, Math.min(88, n.angle + d)) }), force = d => act(n => { n.power = Math.max(10, Math.min(100, n.power + d)) })
  useInterval(() => act(tick), g.shot || g.wait ? 25 : null)
  useEffect(() => { if (g.over && g.score[0] > g.score[1]) setWon(won + 1) }, [g.over])
  useKey('left', () => turn(1)); useKey('right', () => turn(-1)); useKey('up', () => force(1)); useKey('down', () => force(-1)); useKey(['space', 'enter'], fire)
  const aim = e => mine && act(n => { const [x, y] = mouth(n, 0), dx = e.x / e.w * W - x, dy = up(e.y / e.h * VH) - y; if (e.phase !== 'end') { n.angle = Math.max(5, Math.min(88, Math.round(Math.atan2(dy, Math.max(0.1, dx)) * 180 / Math.PI))); n.power = Math.max(10, Math.min(100, Math.round(Math.hypot(dx, dy) * (small ? 2.6 : 1.7)))) } })
  const ground = g.y.map((y, x) => `${x ? 'L' : 'M'}${x} ${up(y + Math.sin(x * 2.3) * 0.12).toFixed(2)}`).join(''), fs = small ? 5.2 : 4.4
  const dirOf = i => { const a = (i ? 180 - g.foe.angle : g.angle) * Math.PI / 180, [x, y] = mouth(g, i); return [x, y, x + Math.cos(a) * 4.4, y + Math.sin(a) * 4.4] }, [ax, ay] = mouth(g, 0), rad = g.angle * Math.PI / 180, len = g.power / (small ? 2.6 : 1.7)
  const Knob = ({ name, v, unit, less, more }) => <Row gap={small ? 4 : 10}><Text size={small ? 22 : 28}>{name}</Text><Row w={40} h={40} justify="center" onPress={less} label={`Less ${name}`}><Icon name="minus" size={20} /></Row><Text size={small ? 32 : 42} weight={700} minW={small ? 46 : 68} align="center" leading={1}>{v + unit}</Text><Row w={40} h={40} justify="center" onPress={more} label={`More ${name}`}><Icon name="plus" size={20} /></Row></Row>
  return (
    <Col w="fill" minH={screen.height} justify="between">
      <Draw w={screen.width} h={high} view={[W, VH]} onDrag={aim} label="Paper">
        <Path d={Array.from({ length: Math.ceil(W / 4) + 1 }, (_, i) => `M${i * 4} 0V${VH}`).join('') + Array.from({ length: Math.ceil(VH / 4) + 1 }, (_, i) => `M0 ${VH - i * 4}H${W}`).join('')} stroke="line" strokeW={0.12} opacity={0.8} />
        <Line x1={small ? 7 : 12} x2={small ? 7 : 12} y1={0} y2={VH} stroke="accent" strokeW={0.18} opacity={0.6} />
        {g.paths.map((p, i) => <Fragment key={i}><Poly points={p.line.map(q => [q[0], up(q[1])])} stroke={p.by ? 'accent' : 'ink'} strokeW={0.3} dash={[1, 1]} opacity={0.25 + i * 0.15} />{i === g.paths.length - 1 && (() => { const top = p.line.reduce((a, b) => (b[1] > a[1] ? b : a)); return <Label x={Math.max(22, Math.min(W - 22, top[0]))} y={Math.max(14, up(top[1]) - 2)} anchor="center" size={fs} font="hand" color={p.by ? 'accent' : 'ink'}>{p.eq}</Label> })()}</Fragment>)}
        <Path d={`${ground}L${W} ${VH}L0 ${VH}Z`} fill="#fdfcf5" /><Path d={Array.from({ length: Math.ceil(W / 3) + 14 }, (_, i) => { const x = i * 3 - 6, y = g.y[Math.max(0, Math.min(W, x))]; return `M${x} ${up(y - 0.9)}L${x - Math.min(12, y)} ${up(y - 0.9 - Math.min(12, y))}` }).join('')} stroke="ink" strokeW={0.16} opacity={0.5} />
        <Path d={ground} stroke="ink" strokeW={0.55} />
        {[0, 1].map(i => { const [x, y, x2, y2] = dirOf(i), c = i ? 'accent' : 'ink'; return <Fragment key={i}><Path d={`M${x - 2.6} ${up(y - 1.8)}a2.6 2.6 0 0 1 5.2 0Z`} fill={g.fell === i ? 'surface' : c} stroke={c} strokeW={0.4} /><Line x1={x} y1={up(y)} x2={x2} y2={up(y2)} stroke={c} strokeW={1} /><Label x={x} y={up(y - 7.2)} anchor="center" size={fs + 1.4} font="hand" weight={700} color={c}>{i ? 'B' : 'A'}</Label></Fragment> })}
        {mine && <><Line x1={ax} y1={up(ay)} x2={ax + Math.cos(rad) * len} y2={up(ay + Math.sin(rad) * len)} stroke="ink" strokeW={0.25} dash={[0.8, 0.8]} /><Arc cx={ax} cy={up(ay)} r={8} from={-g.angle} to={0} stroke="ink" strokeW={0.25} /><Label x={ax + 9.5} y={up(ay + 2.6)} size={fs} font="hand">{`${g.angle}°`}</Label></>}
        {g.shot && <><Poly points={g.shot.line.map(q => [q[0], up(q[1])])} stroke={g.shot.by ? 'accent' : 'ink'} strokeW={0.4} /><Circle cx={g.shot.x} cy={up(g.shot.y)} r={0.9} fill={g.shot.by ? 'accent' : 'ink'} /></>}
        <Label x={small ? 10 : 16} y={small ? 18 : 10} size={fs + (small ? 0.6 : 1.6)} font="hand" weight={700}>{g.over ? (g.score[0] > g.score[1] ? 'You win the page' : 'B wins the page') : g.said}</Label>
        <Path d={`M${W / 2 - g.wind * 0.9} ${small ? 27 : 17}H${W / 2 + g.wind * 0.9}${g.wind ? `l${-Math.sign(g.wind) * 1.6}-1.2m${Math.sign(g.wind) * 1.6} 1.2l${-Math.sign(g.wind) * 1.6} 1.2` : ''}`} stroke="muted" strokeW={0.4} /><Label x={W / 2} y={small ? 34 : 23} anchor="center" size={fs - 0.4} font="hand" color="muted">{g.wind ? `wind ${Math.abs(g.wind)}` : 'no wind'}</Label>
        <Label x={W - 4} y={small ? 9 : 10} anchor="end" size={fs + 3} font="hand" weight={700}>{`${g.score[0]} : ${g.score[1]}`}</Label>
      </Draw>
      <Row w="fill" h={small ? 196 : 104} pad={[small ? 14 : 40, small ? 8 : 0]} border="ink" borders="t" borderW={2} gap={small ? 4 : 48} wrap={small} justify="between">
        <Knob name="angle" v={g.angle} unit="°" less={() => turn(-1)} more={() => turn(1)} /><Knob name="force" v={g.power} unit="" less={() => force(-2)} more={() => force(2)} />
        {!small && <Text size={22} color="muted" grow align="center">{`First to ${NEED}. Pages won: ${won}`}</Text>}
        <Row h={52} pad={[30, 0]} w={small ? 'fill' : undefined} justify="center" radius={26} border="ink" borderW={2.5} bg={mine || g.over ? 'ink' : undefined} onPress={fire}><Text size={28} weight={700} color={mine || g.over ? 'surface' : 'muted'}>{g.over ? 'New page' : mine ? 'Fire' : 'Wait'}</Text></Row>
      </Row>
    </Col>
  )
}
