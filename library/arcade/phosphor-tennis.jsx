export const page = { title: 'Channel Two', icon: 'activity', about: 'Table tennis on an oscilloscope', style: {
  dark: false, colors: { bg: '#d8d4c6', surface: '#e4e0d4', raised: '#c9c4b3', line: '#a8a28f', text: '#26282a', muted: '#5f5d53', accent: '#c4472b', onAccent: '#fff4ec', beam: '#7dffb0' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 4, card: 6 } } }

const W = 160, H = 128, TO = 11, SIDES = [8, 152]
// Which of the seven strokes each digit has, and where the strokes run in a box of 1 by 2.
const DIGITS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgcde', 'abc', 'abcdefg', 'abcdfg']
const STROKES = { a: 'M0 0H1', b: 'M1 0V1', c: 'M1 1V2', d: 'M0 2H1', e: 'M0 1V2', f: 'M0 0V1', g: 'M0 1H1' }
const digits = (n, x, y, s) => [...String(n)].map((c, i) => [...DIGITS[+c]].map(k => STROKES[k].replace(/M(\d) (\d)(H|V)(\d)/, (_, a, b, d, e) => `M${x + (+a + i * 1.6) * s} ${y + b * s}${d}${d === 'H' ? x + (+e + i * 1.6) * s : y + e * s}`)).join('')).join('')

const serve = (to, speed) => ({ x: W / 2, y: 30 + Math.random() * 68, vx: to * (0.95 + speed * 0.16), vy: (Math.random() - 0.5) * 1.2 })
const fresh = () => ({ me: 64, to: 64, foe: 64, score: [0, 0], ball: { x: 96, y: 46, vx: -1.2, vy: 0.4 }, trail: Array.from({ length: 12 }, (_, i) => [98.4 + i * 2.6, 45.2 - i * 0.9]), wave: Array.from({ length: 60 }, (_, i) => 64 + Math.sin(i / 5) * 30), wait: 0, rally: 0, on: false, over: false, aim: 0 })

function tick(n, set) {
  const size = 6 + set.paddle * 2.4
  n.me += (n.to - n.me) * 0.4
  if (n.wait > 0) { n.wait -= 1; n.trail = n.trail.slice(0, -1); return }
  const b = { ...n.ball }
  b.x += b.vx; b.y += b.vy
  if (b.y < 3 || b.y > H - 3) { b.vy = -b.vy; b.y = Math.max(3, Math.min(H - 3, b.y)) }
  // The other side follows the beam with a limited hand and an eye that is off by a little.
  const reach = b.vx > 0 ? b.y + n.aim : 64, most = 0.45 + set.rival * 0.24
  n.foe += Math.max(-most, Math.min(most, reach - n.foe))
  const strike = (y, x, way) => {
    if (b.vx * way > 0 || Math.abs(b.y - y) > size + 2) return
    const off = (b.y - y) / size, fast = Math.min(3.4, Math.hypot(b.vx, b.vy) * 1.045)
    b.x = x; b.vx = way * fast * Math.cos(off * 0.95); b.vy = fast * Math.sin(off * 0.95)
    n.rally += 1; n.aim = (Math.random() - 0.5) * (size * 2.5 - set.rival * 2)
  }
  if (b.x < SIDES[0] + 2 && b.x > SIDES[0] - 3) strike(n.me, SIDES[0] + 2, 1)
  if (b.x > SIDES[1] - 2 && b.x < SIDES[1] + 3) strike(n.foe, SIDES[1] - 2, -1)
  n.trail = [[b.x, b.y], ...n.trail].slice(0, 16)
  n.wave = [...n.wave.slice(1), b.y]
  if (b.x < -2 || b.x > W + 2) {
    const won = b.x > W ? 0 : 1
    n.score = n.score.map((v, i) => v + (i === won ? 1 : 0)); n.wait = 45; n.rally = 0
    n.ball = serve(won ? -1 : 1, set.speed)
    if (n.score[won] >= TO && n.score[won] - n.score[1 - won] > 1) { n.over = true; n.on = false }
    return
  }
  n.ball = b
}

function Knob({ name, value, onChange, size = 84 }) {
  const c = size / 2, at = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], deg = 150 + (value - 1) * 60
  const turn = e => {
    const a = (Math.atan2(e.y - e.h / 2, e.x - e.w / 2) * 180 / Math.PI - 150 + 720) % 360
    if (e.phase !== 'end') onChange(Math.max(1, Math.min(5, a > 300 ? 1 : Math.round(a / 60) + 1)))
  }
  return (
    <Col w="hug" align="center" gap={4}>
      <Draw w={size} h={size} onDrag={turn} onPress={() => onChange(value % 5 + 1)} label={`${name} ${value}`} cursor="pointer">
        {[1, 2, 3, 4, 5].map(i => { const [x, y] = at(150 + (i - 1) * 60); return <Line key={i} x1={c + x * c * 0.84} y1={c + y * c * 0.84} x2={c + x * c * 0.97} y2={c + y * c * 0.97} stroke={i <= value ? 'accent' : 'line'} strokeW={2.5} /> })}
        <Circle cx={c} cy={c + 2} r={c * 0.72} fill="#00000022" />
        <Circle cx={c} cy={c} r={c * 0.7} fill="#2b2d2f" />
        <Circle cx={c} cy={c} r={c * 0.5} fill="#3c3f41" />
        <Line x1={c + at(deg)[0] * c * 0.22} y1={c + at(deg)[1] * c * 0.22} x2={c + at(deg)[0] * c * 0.64} y2={c + at(deg)[1] * c * 0.64} stroke="#f3efe2" strokeW={3} />
      </Draw>
      <Text size={13} weight={600} upper track={1}>{name}</Text>
    </Col>
  )
}

export default function ChannelTwo() {
  const [g, setG] = useState(fresh)
  const [set, setSet] = useSaved('knobs', { rival: 2, speed: 2, paddle: 3 })
  const [won, setWon] = useSaved('won', 0)
  const act = f => setG(o => { const n = { ...o }; f(n, set); return n })
  const go = () => setG(o => (o.over ? { ...fresh(), on: true } : { ...o, on: !o.on }))
  const nudge = d => act(n => { n.to = Math.max(8, Math.min(H - 8, n.to + d)) })
  useInterval(() => act(tick), g.on ? 16 : null)
  useEffect(() => { if (g.over && g.score[0] > g.score[1]) setWon(won + 1) }, [g.over])
  useKey('up', () => nudge(-13)); useKey('down', () => nudge(13)); useKey(['space', 'enter'], go)
  const small = screen.narrow, w = small ? screen.width - 24 : Math.min(screen.width - 330, (screen.height - 110) * W / H), h = w * H / W, size = 6 + set.paddle * 2.4
  const lines = `M${SIDES[0]} ${g.me - size}V${g.me + size}M${SIDES[1]} ${g.foe - size}V${g.foe + size}` + digits(g.score[0], 58 - (g.score[0] > 9 ? 12 : 0), 10, 7) + digits(g.score[1], 95, 10, 7)
  const say = g.over ? (g.score[0] > g.score[1] ? 'Match to you' : 'Match to channel B') : g.on ? `Rally ${g.rally}` : 'Beam held'
  const knobs = <Row gap={small ? 26 : 12} justify="between">{[['Rival', 'rival'], ['Speed', 'speed'], ['Paddle', 'paddle']].map(([name, k]) => <Knob key={k} name={name} value={set[k]} size={small ? 92 : 76} onChange={v => setSet({ ...set, [k]: v })} />)}</Row>
  const tube = (
    <Col w={w + 16} h={h + 16} pad={8} radius={22} bg="#1d1f1f" shadow={{ y: 1, blur: 0, color: '#ffffff88' }}>
      <Draw w={w} h={h} view={[W, H]} bg="#06150d" radius={16} onDrag={e => act(n => { n.to = Math.max(8, Math.min(H - 8, e.y / e.h * H)) })} onPress={() => !g.on && go()} label="Tube">
        <Path d={Array.from({ length: 9 }, (_, i) => `M${(i + 1) * 16} 0V128`).join('') + Array.from({ length: 7 }, (_, i) => `M0 ${(i + 1) * 16}H160`).join('')} stroke="#7dffb0" strokeW={0.25} opacity={0.22} />
        <Path d={Array.from({ length: 49 }, (_, i) => `M${i * 3.2 + 3.2} 63v2`).join('') + Array.from({ length: 39 }, (_, i) => `M79 ${i * 3.2 + 3.2}h2`).join('')} stroke="#7dffb0" strokeW={0.3} opacity={0.35} />
        <Path d={lines} stroke="beam" strokeW={4} opacity={0.16} />
        <Path d={lines} stroke="beam" strokeW={1.2} />
        {g.trail.slice(1).map((p, i) => <Line key={i} x1={p[0]} y1={p[1]} x2={g.trail[i][0]} y2={g.trail[i][1]} stroke="beam" strokeW={2.4 - i * 0.12} opacity={0.62 * (1 - i / 16) ** 2} />)}
        <Circle cx={g.ball.x} cy={g.ball.y} r={4.6} fill="beam" opacity={0.18} />
        <Circle cx={g.ball.x} cy={g.ball.y} r={1.7} fill="#eafff2" />
        {!g.on && <Label x={80} y={108} anchor="center" size={6} font="condensed" weight={600} color="beam" track={0.6}>{g.over ? 'PRESS FOR A NEW MATCH' : small ? 'TOUCH TO START' : 'SPACE STARTS THE SWEEP'}</Label>}
      </Draw>
    </Col>
  )
  const wave = (
    <Draw w="fill" h={small ? 104 : 96} bg="#06150d" radius={8} label="Height of the ball over time">
      {({ w: a, h: b }) => <><Line x1={0} y1={b / 2} x2={a} y2={b / 2} stroke="beam" strokeW={0.6} opacity={0.3} /><Poly points={g.wave.map((v, i) => [i * a / 59, 6 + v / H * (b - 12)])} stroke="beam" strokeW={1.6} /></>}
    </Draw>
  )
  return (
    <Row w="fill" minH={screen.height} justify="center" pad={small ? [0, 14] : [28, 24]} align={small ? 'start' : 'center'}>
      <Grid w={small ? w + 16 : w + 16 + 260} cols={small ? 1 : [w + 16, 'fill']} gap={small ? 22 : 30}>
        {tube}
        <Col h={small ? screen.height - h - 66 : h + 16} justify="between" gap={small ? 18 : 0}>
          <Col gap={2}><Text size={small ? 26 : 34} weight={600} leading={1}>Channel Two</Text><Text size={15} color="muted">{`First to ${TO}, two clear. ${won} ${won === 1 ? 'match' : 'matches'} won`}</Text></Col>
          <Col gap={8}><Row w="fill" justify="between"><Text size={13} weight={600} upper track={1}>Ball height</Text><Text size={13} color="muted">{say}</Text></Row>{wave}</Col>
          {knobs}
          <Row w="fill" h={52} radius={4} bg={g.on ? 'raised' : 'accent'} justify="center" gap={10} onPress={go} color={g.on ? 'text' : 'onAccent'}><Icon name={g.on ? 'pause' : 'play'} size={17} /><Text size={17} weight={600}>{g.on ? 'Hold' : g.over ? 'New match' : 'Sweep'}</Text></Row>
        </Col>
      </Grid>
    </Row>
  )
}
