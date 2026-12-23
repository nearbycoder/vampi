export const page = { title: 'Semaphore', icon: 'flag', about: 'Say it with two flags across the water', style: {
  dark: false, colors: { bg: '#f8c9a0', surface: '#fde3cb', raised: '#f3b684', line: '#d98f58', text: '#1b2a49', muted: '#6b5a5c', accent: '#1b2a49', onAccent: '#fde3cb', good: '#1b6b4a' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 3, card: 3 }, sizes: { md: 16 } } }

// The eight places of a flag as you see them, from straight down and on clockwise, and the two places of each letter.
const AT = { A: [0, 1], B: [0, 2], C: [0, 3], D: [0, 4], E: [0, 5], F: [0, 6], G: [0, 7], H: [1, 2], I: [1, 3], K: [1, 4], L: [1, 5], M: [1, 6], N: [1, 7], O: [2, 3], P: [2, 4], Q: [2, 5], R: [2, 6], S: [2, 7], T: [3, 4], U: [3, 5], Y: [3, 6], J: [4, 6], V: [4, 7], W: [5, 6], X: [5, 7], Z: [6, 7], ' ': [0, 0] }
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const way = p => { const a = (90 + p * 45) * Math.PI / 180; return [Math.cos(a), Math.sin(a)] }

function Figure({ x, y, s, at, ink = '#1b2a49' }) {
  const rest = at[0] === at[1]
  return <>
    <Path d={`M${x - 9 * s} ${y + 62 * s}L${x - 7 * s} ${y + 22 * s}Q${x - 14 * s} ${y + 16 * s} ${x - 13 * s} ${y - 4 * s}Q${x} ${y - 13 * s} ${x + 13 * s} ${y - 4 * s}Q${x + 14 * s} ${y + 16 * s} ${x + 7 * s} ${y + 22 * s}L${x + 9 * s} ${y + 62 * s}h${-7 * s}L${x} ${y + 30 * s}L${x - 2 * s} ${y + 62 * s}Z`} fill={ink} />
    <Circle cx={x} cy={y - 21 * s} r={8.4 * s} fill={ink} /><Path d={`M${x - 10 * s} ${y - 25 * s}h${20 * s}l${-2.5 * s} ${-6 * s}h${-15 * s}Z`} fill="#ffffff" stroke={ink} strokeW={1.2 * s} />
    {at.map((p, i) => {
      const [a, b] = way(p), side = i ? 1 : -1, sx = x + (p === 0 || p === 4 ? side * 10 * s : a > 0 ? 10 * s : -10 * s) + (rest ? side * 2 * s : 0), sy = y, hx = sx + a * 34 * s, hy = sy + b * 34 * s, tx = sx + a * 62 * s, ty = sy + b * 62 * s
      const turn = p === 0 || p === 4 ? (side > 0 ? -1 : 1) * (p === 0 ? 1 : -1) : a > 0 ? 1 : -1, nx = -b * 24 * s * turn, ny = a * 24 * s * turn, mx = sx + a * 38 * s, my = sy + b * 38 * s, flip = ny < 0 ? -1 : 1, fx = nx * flip, fy = ny * flip
      return <Fragment key={i}>
        <Line x1={sx} y1={sy} x2={hx} y2={hy} stroke={ink} strokeW={6 * s} />
        <Poly points={[[mx, my], [tx, ty], [mx + fx, my + fy]]} closed fill="#ffd23e" /><Poly points={[[tx, ty], [tx + fx, ty + fy], [mx + fx, my + fy]]} closed fill="#d8262c" />
        <Line x1={hx} y1={hy} x2={tx} y2={ty} stroke={ink} strokeW={2 * s} />
      </Fragment>
    })}
  </>
}

export default function Semaphore() {
  const [text, setText] = useSaved('message', 'SHIP AHOY')
  const [i, setI] = useState(0)
  const [on, setOn] = useState(false)
  const [mode, setMode] = useState('send')
  const [goal, setGoal] = useSaved('goal', 'K')
  const [arms, setArms] = useState([0, 2])
  const [hold, setHold] = useState(0)
  const [right, setRight] = useSaved('right', 5)
  const msg = text.toUpperCase().replace(/[^A-Z ]/g, '').slice(0, 40) || ' ', k = i % msg.length, w = screen.width, h = Math.max(screen.narrow ? 430 : 470, screen.height - (screen.narrow ? 330 : 270)), s = screen.narrow ? 2 : h / 188
  useInterval(() => { if (k >= msg.length - 1) setOn(false); else setI(k + 1) }, on && mode === 'send' ? 900 : null)
  const cx = w / 2, cy = h * 0.52, set = [...arms].sort((a, b) => a - b), made = ABC.split('').find(c => AT[c].join() === set.join()), ok = mode === 'learn' && made === goal
  const turn = e => {
    if (mode !== 'learn') return
    const a = Math.atan2(e.y - cy, e.x - cx) * 180 / Math.PI, p = Math.round((a - 90 + 720) / 45) % 8, gap = q => Math.min(Math.abs(q - p), 8 - Math.abs(q - p))
    let j = hold
    if (e.phase !== 'move' && e.phase !== 'end') { j = gap(arms[0]) <= gap(arms[1]) ? 0 : 1; setHold(j) }
    setArms(arms.map((q, n) => n === j ? p : q))
  }
  const next = () => { setRight(right + 1); setGoal(ABC[(ABC.indexOf(goal) * 7 + 5 + right) % 26]); setArms([0, 0]) }
  return (
    <Col w="fill" minH={screen.height} gap={0} justify="between">
      <Draw w={w} h={h} label={mode === 'send' ? `The flags say ${msg[k]}` : 'Turn the flags'} onDrag={turn} onPress={turn} cursor={mode === 'learn' ? 'grab' : undefined}>
        <Rect x={0} y={0} w={w} h={h} fill={{ from: '#f6b98a', to: '#fbe0c4', angle: 180 }} /><Circle cx={w * 0.8} cy={h * 0.7} r={h * 0.12} fill="#f0683c" />
        <Rect x={0} y={h * 0.74} w={w} h={h * 0.26} fill="#24456f" />
        {Array.from({ length: 9 }, (_, n) => <Line key={n} x1={w * 0.8 - (70 - n * 6)} x2={w * 0.8 + (70 - n * 6)} y1={h * 0.76 + n * h * 0.025} y2={h * 0.76 + n * h * 0.025} stroke="#f0a075" strokeW={2} opacity={0.75 - n * 0.07} />)}
        <Path d={`M${cx - 170 * s / 2} ${cy + 62 * s}h${170 * s}l${-14 * s} ${h}h${-142 * s}Z`} fill="#121c33" />
        {mode === 'learn' && Array.from({ length: 8 }, (_, p) => { const [a, b] = way(p); return <Circle key={p} cx={cx + a * 84 * s} cy={cy + b * 84 * s} r={4} fill={arms.includes(p) ? '#1b2a49' : '#ffffff'} opacity={0.8} /> })}
        <Figure x={cx} y={cy} s={s} at={mode === 'send' ? AT[msg[k]] : arms} />
        <Label x={screen.narrow ? 16 : 56} y={screen.narrow ? 90 : 150} size={screen.narrow ? 88 : 150} weight={700} color="#1b2a49">{mode === 'send' ? (msg[k] === ' ' ? '' : msg[k]) : goal}</Label>
        {mode === 'learn' && <Label x={screen.narrow ? 18 : 60} y={screen.narrow ? 114 : 184} size={17}>{ok ? 'That is it' : made ? `Your flags say ${made}` : 'Not a letter yet'}</Label>}
      </Draw>
      <Col w="fill" gap={14} pad={screen.narrow ? [16, 16] : [56, 20]}>
        {mode === 'send' && <Scroll dir="x" w="fill" gap={2} h={74}>{[...msg].map((c, n) => <Col key={n} w={50} h={74} align="center" gap={0} bg={n === k ? 'raised' : undefined} radius={3} onPress={() => { setI(n); setOn(false) }} label={`Letter ${n + 1}`}><Draw w={50} h={52}><Figure x={25} y={25} s={0.36} at={AT[c]} /></Draw><Text size="sm" weight={700}>{c}</Text></Col>)}</Scroll>}
        <Row w="fill" gap={10} wrap>
          <Choice value={mode} options={[{ value: 'send', label: 'Send' }, { value: 'learn', label: 'Learn' }]} onChange={m => { setMode(m); setOn(false) }} />
          {mode === 'send' ? <>
            <Input w={screen.narrow ? 200 : 420} value={text} onChange={t => { setText(t); setI(0) }} placeholder="Your message" />
            <Button kind="primary" icon={on ? 'pause' : 'play'} onPress={() => { if (k >= msg.length - 1) setI(0); setOn(!on) }}>{on ? 'Hold' : 'Signal'}</Button>
          </> : <>
            {ok ? <Button kind="primary" onPress={next}>Next letter</Button> : <Button onPress={() => setArms(AT[goal])}>Show me</Button>}
            <Text grow color="muted" minW={150}>Drag the flags to signal {goal}. {right} letters signalled right.</Text>
          </>}
        </Row>
      </Col>
    </Col>
  )
}
