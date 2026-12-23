export const page = { title: 'Double pendulum', icon: 'shuffle', about: 'Two starts a hair apart, and how fast they part', style: {
  dark: false, colors: { bg: '#fafafa', surface: '#ffffff', raised: '#ececec', line: '#d2d2d2', text: '#0b0b0c', muted: '#6d6d72', accent: '#ff3d14', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 999, card: 0 } } }
export const samples = { './starts': [{ a: 120, b: 150, gap: 0.01 }, { a: 90, b: 0, gap: 0.01 }, { a: 150, b: -170, gap: 0.001 }] }

const G = 9.81, RAD = Math.PI / 180
// Two rods of a metre with a kilogram at each end: angles a and b from straight down, and how fast they turn.
function push(y) {
  const a = y[0], b = y[1], p = y[2], q = y[3], d = a - b, s = Math.sin(d), c = Math.cos(d), k = 2 - c * c, u = 2 * G * Math.sin(a), v = G * Math.sin(b)
  return [p, q, (v * c - u - s * (c * p * p + q * q)) / k, (s * (2 * p * p + c * q * q) + u * c - 2 * v) / k]
}
const add = (y, d, h) => [y[0] + d[0] * h, y[1] + d[1] * h, y[2] + d[2] * h, y[3] + d[3] * h]
function step(y, h) { const a = push(y), b = push(add(y, a, h / 2)), c = push(add(y, b, h / 2)), d = push(add(y, c, h)), k = h / 6, on = i => y[i] + k * (a[i] + 2 * b[i] + 2 * c[i] + d[i]); return [on(0), on(1), on(2), on(3)] }
const tip = y => [Math.sin(y[0]) + Math.sin(y[1]), Math.cos(y[0]) + Math.cos(y[1])]
const energy = ([a, b, p, q]) => p * p + q * q / 2 + p * q * Math.cos(a - b) - 2 * G * Math.cos(a) - G * Math.cos(b)
const MOST = 700, begin = ({ a, b, gap }) => { const one = [a * RAD, b * RAD, 0, 0], two = [(a + gap) * RAD, b * RAD, 0, 0]; return { one, two, t: 0, ink: [tip(one)], red: [tip(two)], apart: [] } }
const run = (s, times) => {
  let { one, two } = s
  const ink = [...s.ink], red = [...s.red], apart = [...s.apart]
  for (let k = 0; k < times; k++) {
    for (let i = 0; i < 4; i++) { one = step(one, 1 / 120); two = step(two, 1 / 120) }
    const a = tip(one), b = tip(two), x = a[0] - b[0], y = a[1] - b[1]
    ink.push(a); red.push(b); apart.push(Math.sqrt(x * x + y * y))
  }
  return { one, two, t: s.t + times / 30, ink: ink.slice(-MOST), red: red.slice(-MOST), apart: apart.slice(-900) }
}
const tick = s => run(s, 1)

export default function DoublePendulum() {
  const n = screen.narrow, starts = useRecords('./starts'), high = n ? 440 : screen.height
  const [from, setFrom] = useSaved('from', { a: 120, b: 150, gap: 0.01 })
  const [s, setS] = useState(() => run(begin({ a: 120, b: 150, gap: 0.01 }), 400))
  const [going, setGoing] = useState(false)
  const grip = useRef('b')
  useInterval(() => setS(tick), going ? 33 : null)
  const go = f => { setFrom(f); setS(begin(f)) }, size = e => Math.min(e.w * (n ? 0.23 : 0.19), e.h * 0.225), mid = e => [e.w * (n ? 0.5 : 0.62), e.h * 0.48]
  const drag = e => {
    const k = size(e), [cx, cy] = mid(e), x = (e.x - cx) / k, y = (e.y - cy) / k, hx = Math.sin(s.one[0]), hy = Math.cos(s.one[0])
    if (e.phase === 'start') { grip.current = Math.hypot(x - hx, y - hy) < Math.hypot(x - tip(s.one)[0], y - tip(s.one)[1]) ? 'a' : 'b'; setGoing(false) }
    const turn = v => Math.round(v / RAD), at = { a: turn(s.one[0]), b: turn(s.one[1]) }
    if (grip.current === 'a') go({ ...from, ...at, a: turn(Math.atan2(x, y)) }); else go({ ...from, ...at, b: turn(Math.atan2(x - hx, y - hy)) })
  }
  const sheet = ({ w, h }) => {
    const k = size({ w, h }), [cx, cy] = mid({ w, h }), P = p => `${(cx + p[0] * k).toFixed(1)} ${(cy + p[1] * k).toFixed(1)}`, line = l => l.map((p, i) => `${i ? 'L' : 'M'}${P(p)}`).join('')
    const arm = (y, ink, wide) => { const e = [Math.sin(y[0]), Math.cos(y[0])]; return <><Path d={`M${cx} ${cy}L${P(e)}L${P(tip(y))}`} stroke={ink} strokeW={wide} />{[e, tip(y)].map((p, i) => <Circle key={i} cx={cx + p[0] * k} cy={cy + p[1] * k} r={i ? 11 : 8} fill={ink} />)}</> }
    const cuts = l => [[0, 0.35, 0.18], [0.35, 0.7, 0.45], [0.7, 1, 1]].map(([a, b, o]) => [l.slice(Math.floor(l.length * a), Math.floor(l.length * b) + 1), o])
    return (
      <>
        <Circle cx={cx} cy={cy} r={k * 2} stroke="line" strokeW={1} />
        {cuts(s.red).map(([l, o], i) => l.length > 1 && <Path key={'r' + i} d={line(l)} stroke="accent" strokeW={1.7} opacity={o} />)}{cuts(s.ink).map(([l, o], i) => l.length > 1 && <Path key={'i' + i} d={line(l)} stroke="text" strokeW={1.7} opacity={o} />)}
        {arm(s.two, 'accent', 3)}{arm(s.one, 'text', 3)}<Circle cx={cx} cy={cy} r={5} fill="bg" stroke="text" strokeW={2.5} />
      </>
    )
  }
  const split = s.apart.findIndex(v => v > 1), gone = s.apart.at(-1) ?? 0, long = Math.max(300, s.apart.length)
  const gap = ({ w, h }) => { const Y = v => 8 + (Math.log10(4) - Math.log10(Math.max(1e-5, v))) / (Math.log10(4) + 5) * (h - 14); return (<>
    {[['1 m', 1], ['1 cm', 0.01], ['0.1 mm', 1e-4]].map(([t, v]) => <Fragment key={t}><Line x1={52} x2={w} y1={Y(v)} y2={Y(v)} stroke="line" strokeW={1} /><Label x={44} y={Y(v)} anchor="end" base="middle" size={11} color="muted">{t}</Label></Fragment>)}
    <Path d={s.apart.map((v, i) => `${i ? 'L' : 'M'}${(52 + i / long * (w - 52)).toFixed(1)} ${Y(v).toFixed(1)}`).join('') || 'M0 0'} stroke="accent" strokeW={1.8} /></>) }
  const same = starts.find(q => q.a === from.a && q.b === from.b && q.gap === from.gap), drift = Math.abs(energy(s.one) - energy([from.a * RAD, from.b * RAD, 0, 0]))
  return (
    <Stack w="fill">
      <Draw w="fill" h={high} label="Drag a weight to a new start" cursor="grab" onDrag={drag}>{sheet}</Draw>
      <Col x={n ? 18 : 52} y={n ? high : 48} w={n ? screen.width - 36 : 330} gap={n ? 18 : 26}>
        <Col gap={6}><Text size={n ? 34 : 44} weight={700} leading={1.03} track={-1.2}>{split >= 0 ? `Strangers after ${(split / 30 + Math.max(0, s.t - s.apart.length / 30)).toFixed(1)} seconds` : gone > 0.05 ? 'They begin to differ' : 'Still moving as one'}</Text><Text size="lg" color="muted">The red one starts {from.gap}° further out. Nothing else is different.</Text></Col>
        <Row gap={8}><Button size="lg" kind="primary" icon={going ? 'pause' : 'play'} onPress={() => setGoing(!going)}>{going ? 'Hold' : 'Swing'}</Button><Button size="lg" kind="outline" onPress={() => { setS(begin(from)); setGoing(true) }}>From the start</Button></Row>
        <Col w="fill" gap={6}><Text size="sm" color="muted">Distance between the two tips</Text><Draw w="fill" h={96} label="Distance between the tips">{gap}</Draw></Col>
        <Choice value={from.gap} options={[{ value: 1, label: '1°' }, { value: 0.1, label: '0.1°' }, { value: 0.01, label: '0.01°' }, { value: 0.001, label: '0.001°' }]} onChange={v => go({ ...from, gap: v })} />
        <Col w="fill" gap={0}>{starts.map(q => <Row key={q.id} w="fill" gap={10} minH={36} border="line" borders="t" onPress={() => { go({ a: q.a, b: q.b, gap: q.gap }); setGoing(true) }} hover={{ bg: 'raised' }}><Text grow weight={q === same ? 700 : 400}>{q.a}° and {q.b}°</Text><Text size="sm" color="muted">{q.gap}° apart</Text><Icon name="trash" size={14} color="muted" label="Remove" onPress={() => starts.remove(q.id)} /></Row>)}
          {!same && <Button kind="quiet" icon="plus" onPress={() => starts.add(from)}>Keep {from.a}° and {from.b}°</Button>}</Col>
        <Text size="sm" color="muted">Energy has drifted by {drift < 0.0001 ? 'less than 0.0001' : drift.toFixed(4)} J since the start, so the sums hold.</Text>
      </Col>
      {n && <Space h={high + 540} />}
    </Stack>
  )
}
