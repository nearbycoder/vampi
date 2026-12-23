export const page = { title: 'Algebra on a scale', icon: 'activity', about: 'Do the same on both sides until the box stands alone', style: {
  dark: false, colors: { bg: '#fbe6da', surface: '#fff5ee', raised: '#f3d0bd', line: '#e0b299', text: '#0f3d3e', muted: '#6d7a70', accent: '#0f3d3e', onAccent: '#fbe6da', good: '#1c7c54', bad: '#c8452e' },
  fonts: { body: 'geo', title: 'serif' }, radius: { control: 10, card: 16 }, sizes: { md: 16 } } }

// left: a boxes and b balls, right: c boxes and d balls; x is what a box hides.
const TASKS = [[1, 3, 0, 8], [2, 0, 0, 8], [2, 1, 0, 9], [3, 2, 0, 11], [2, 3, 1, 7], [4, 1, 2, 9], [3, 4, 1, 10], [5, 2, 2, 11], [4, 3, 3, 9]].map(([a, b, c, d]) => ({ a, b, c, d, x: (d - b) / (a - c) }))
const side = (x, n) => x && n ? `${x === 1 ? '' : x}x + ${n}` : x ? `${x === 1 ? '' : x}x` : String(n)
const eq = s => `${side(s.a, s.b)} = ${side(s.c, s.d)}`

export default function AlgebraScale() {
  const [at, setAt] = useSaved('task', 3)
  const [past, setPast] = useState([])
  const [s, setS] = useState(null)
  const [solved, setSolved] = useSaved('solved', [0, 1])
  const task = TASKS[at], now_ = s ?? task, { a, b, c, d } = now_, x = task.x
  const l = a * x + b, r = c * x + d, tip = Math.max(-1, Math.min(1, (r - l) / 5)), even = l === r, won = even && ((a === 1 && b === 0 && c === 0) || (c === 1 && d === 0 && a === 0))
  const go = i => { setAt(i); setS(null); setPast([]) }
  const act = n => {
    setPast([...past, now_]); setS(n)
    const L = n.a * x + n.b, R = n.c * x + n.d
    if (L === R && n.a === 1 && !n.b && !n.c && !solved.includes(at)) setSolved([...solved, at])
  }
  const parts = [2, 3, 4, 5].filter(k => even && [a, b, c, d].every(n => n % k === 0) && a + c > 0 && (a + b) && (c + d))
  const W = screen.narrow ? screen.width - 24 : Math.min(760, screen.width - 420), H = screen.narrow ? 380 : 520, arm = W * 0.29, cx = W / 2, top = H * 0.2, drop = tip * (screen.narrow ? 22 : 34), pan = W * 0.21, u = screen.narrow ? 15 : 26, bx = u * 1.75
  const Pan = ({ sx, dy, boxes, balls, onBox, onBall }) => {
    const x0 = cx + sx * arm, y = top + dy + H * 0.44, per = Math.max(2, Math.floor(pan * 2 / (bx + 4))), rows = Math.ceil(boxes / per), pb = Math.max(3, Math.floor(pan * 1.8 / (u + 2)))
    return <>
      <Path d={`M${x0} ${top + dy}L${x0 - pan} ${y}M${x0} ${top + dy}L${x0 + pan} ${y}`} stroke="text" strokeW={1.6} />
      <Path d={`M${x0 - pan - 8} ${y}h${2 * pan + 16}q${-pan * 0.4} ${24} ${-pan - 8} 24t${-pan - 8} -24Z`} fill="text" />
      {Array.from({ length: boxes }, (_, i) => { const n = Math.min(per, boxes - Math.floor(i / per) * per), X = x0 - n * (bx + 4) / 2 + (i % per) * (bx + 4) + 2, Y = y - bx - Math.floor(i / per) * (bx + 4); return <Fragment key={'x' + i}><Rect x={X} y={Y} w={bx} h={bx} r={4} fill="#e4572e" onPress={onBox} motion="smooth" /><Label x={X + bx / 2} y={Y + bx / 2} anchor="center" base="middle" font="serif" italic size={bx * 0.62} weight={600} color="#fff5ee">x</Label></Fragment> })}
      {Array.from({ length: balls }, (_, i) => { const n = Math.min(pb, balls - Math.floor(i / pb) * pb); return <Circle key={'b' + i} cx={x0 - n * (u + 2) / 2 + (i % pb + 0.5) * (u + 2)} cy={y - rows * (bx + 4) - u / 2 - 1 - Math.floor(i / pb) * (u + 1)} r={u / 2} fill="#f2b134" stroke="#c98a10" strokeW={1} onPress={onBall} motion="smooth" /> })}
    </>
  }
  const Box = screen.narrow ? Col : Row
  return (
    <Box w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 8 : 50} pad={screen.narrow ? 12 : [36, 30]}>
      <Col w={W} gap={6} align="center">
        <Text font="serif" size={screen.narrow ? 44 : 76} weight={500} leading={1.1} color={even ? 'text' : 'bad'}>{even ? eq(now_) : `${side(a, b)} ${l > r ? '>' : '<'} ${side(c, d)}`}</Text>
        <Draw w={W} h={H} label="The scale">
          <Path d={`M${cx - 8} ${top}L${cx - 5} ${H - 26}h10L${cx + 8} ${top}Z`} fill="text" /><Path d={`M${cx - W * 0.16} ${H - 8}q0 -20 ${W * 0.12} -20h${W * 0.08}q${W * 0.12} 0 ${W * 0.12} 20Z`} fill="text" />
          <Line x1={cx - arm} y1={top - drop} x2={cx + arm} y2={top + drop} stroke="text" strokeW={9} motion="smooth" /><Circle cx={cx} cy={top} r={13} fill="#e4572e" stroke="text" strokeW={4} />
          {Pan({ sx: -1, dy: -drop, boxes: a, balls: b, onBox: () => act({ a: a - 1, b, c, d }), onBall: () => act({ a, b: b - 1, c, d }) })}
          {Pan({ sx: 1, dy: drop, boxes: c, balls: d, onBox: () => act({ a, b, c: c - 1, d }), onBall: () => act({ a, b, c, d: d - 1 }) })}
        </Draw>
      </Col>
      <Col w={screen.narrow ? screen.width - 32 : 300} gap={16}>
        <Text size="lg" weight={600} color={won ? 'good' : even ? 'text' : 'bad'}>{won ? `The box holds ${x}. Try it: ${eq(task).replaceAll('x', ` × ${x}`).replace(/^ × /, '1 × ')}` : even ? 'In balance. Tap a ball or a box to take it off.' : 'Out of balance. Take the same off the other side.'}</Text>
        <Row gap={8} wrap>
          {parts.map(k => <Button key={k} kind="primary" onPress={() => act({ a: a / k, b: b / k, c: c / k, d: d / k })}>Share both by {k}</Button>)}
          <Button icon="undo" off={!past.length} onPress={() => { setS(past.at(-1)); setPast(past.slice(0, -1)) }}>Put it back</Button>
          {won && <Button kind="primary" iconEnd="arrow-right" onPress={() => go((at + 1) % TASKS.length)}>Next</Button>}
        </Row>
        {!screen.narrow && <Col w="fill" gap={2} minH={190} pad={[14, 0]} border="line" borders="tb">
          {[...past, now_].filter(p => p.a * x + p.b === p.c * x + p.d).slice(-6).map((p, i, all) => <Text key={i} font="serif" size={21} color={i === all.length - 1 ? 'text' : 'muted'}>{eq(p)}</Text>)}
        </Col>}
        <Row gap={6} wrap>{TASKS.map((_, i) => <Row key={i} w={40} h={40} radius={20} justify="center" bg={i === at ? 'text' : solved.includes(i) ? 'raised' : 'surface'} onPress={() => go(i)} label={`Task ${i + 1}`}><Text weight={600} color={i === at ? 'bg' : 'text'}>{i + 1}</Text></Row>)}</Row>
      </Col>
    </Box>
  )
}
