export const page = { title: 'Wheel lacing', icon: 'bike', about: 'Spoke lengths for any rim and hub, laced on screen', style: {
  dark: false, colors: { bg: '#d9ee3f', surface: '#ecf79a', raised: '#c3d92a', line: '#92a512', text: '#121408', muted: '#4d5712', accent: '#121408', onAccent: '#d9ee3f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 20, card: 12 } } }
export const samples = { './wheels': [{ name: 'Rear, 700C touring', erd: 602, fl: 58, fr: 58, wl: 35, wr: 18, n: 36, x: 3 }, { name: 'Front, hub dynamo', erd: 602, fl: 80, fr: 80, wl: 25, wr: 25, n: 32, x: 2 }, { name: '26 inch, front disc', erd: 536, fl: 58, fr: 45, wl: 22, wr: 35, n: 32, x: 3 }] }
const RAD = Math.PI / 180
// The straight line from a hole in the hub's flange to the nipple's seat, less half the hole.
const spoke = (erd, flange, off, n, x) => { const R = erd / 2, H = flange / 2; return Math.sqrt(R * R + H * H + off * off - 2 * R * H * Math.cos(x * 720 / n * RAD)) - 1.3 }

export default function WheelLacing() {
  const n = screen.narrow, wheels = useRecords('./wheels'),
    [on, setOn] = useSaved('wheel', 's1'),
    [side, setSide] = useState('both'),
    [turn, setTurn] = useState(0), [from, setFrom] = useState(null), w = wheels.get(on) ?? wheels[0]
  const add = () => setOn(wheels.add({ name: 'New wheel', erd: 600, fl: 58, fr: 58, wl: 35, wr: 35, n: 32, x: 3 }))
  if (!w) return <Col w="fill" minH={screen.height} justify="center"><Empty icon="bike" title="No wheels" action={<Button kind="primary" onPress={add}>Build one</Button>}>Measure a rim and a hub, and get the spokes.</Empty></Col>
  const put = x => wheels.put(w.id, x), half = w.n / 2,
    most = Math.max(1, Math.floor(w.n / 9)),
    x = Math.min(w.x, most),
    L = spoke(w.erd, w.fl, w.wl, w.n, x), R = spoke(w.erd, w.fr, w.wr, w.n, x)
  const D = n ? screen.width * 1.12 : screen.height * 1.12,
    W = n ? screen.width : Math.round(screen.width * .52),
    H = n ? 330 : screen.height,
    cx = n ? W * .5 : W * .36, cy = n ? 330 - D * .14 - 20 : H / 2, r = D / 2 - 14, k = r / (w.erd / 2 + 14)
  const angle = e => Math.atan2(e.y - cy, e.x - cx) / RAD,
    at = (a, q) => [cx + Math.cos((a + turn) * RAD) * q, cy + Math.sin((a + turn) * RAD) * q]
  const lace = (s, flange) => Array.from({ length: half }, (_, j) => { const rim = (j + (s ? .5 : 0)) * 360 / half, hub = rim + (j % 2 ? 1 : -1) * x * 360 / half; return { a: at(hub, flange / 2 * k), b: at(rim, w.erd / 2 * k), pull: j % 2 } })
  const sides = [[0, lace(0, w.fl), 'left'], [1, lace(1, w.fr), 'right']],
    Row_ = ({ l, k: key, a, b, s = 1 }) => <Row w="fill" h={n ? 46 : 38}><Text grow size={16}>{l}</Text>
      <Stepper value={w[key]} min={a} max={b} step={s} onChange={v => put({ [key]: v })} /></Row>
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch">
      <Draw w={W} h={H} label="The wheel. Drag to spin it" cursor="grab" onDrag={e => { if (e.phase === 'start') setFrom(angle(e) - turn); else if (from !== null) setTurn(angle(e) - from) }}>
        <Circle cx={cx} cy={cy} r={r + 9} stroke="text" strokeW={n ? 13 : 24} />
          <Circle cx={cx} cy={cy} r={w.erd / 2 * k + 2} stroke="#a9adb0" strokeW={n ? 8 : 13} />
        {sides.map(([s, l, name]) => l.map((p, i) => <Line key={`${s}${i}`} x1={p.a[0]} y1={p.a[1]} x2={p.b[0]} y2={p.b[1]} stroke={side === 'both' || side === name ? (s ? '#e5322d' : 'text') : '#9aac20'} strokeW={side === name ? 2.8 : n ? 1.5 : 2} />))}
        {sides.map(([s, l, name]) => l.map((p, i) => <Circle key={`h${s}${i}`} cx={p.b[0]} cy={p.b[1]} r={n ? 2 : 3.5} fill={s ? '#e5322d' : 'text'} />))}
        <Circle cx={cx} cy={cy} r={Math.max(w.fl, w.fr) / 2 * k + (n ? 4 : 7)} stroke="text" strokeW={n ? 2 : 4} />
          <Circle cx={cx} cy={cy} r={Math.min(w.fl, w.fr) / 2 * k * .7} fill="text" />
          <Circle cx={cx} cy={cy} r={n ? 5 : 9} fill="bg" />
        <Line x1={at(180 / w.n, w.erd / 2 * k - 6)[0]} y1={at(180 / w.n, w.erd / 2 * k - 6)[1]} x2={at(180 / w.n, w.erd / 2 * k - (n ? 26 : 50))[0]} y2={at(180 / w.n, w.erd / 2 * k - (n ? 26 : 50))[1]} stroke="text" strokeW={n ? 4 : 7} cap="butt" />
      </Draw>
      <Col grow minW={n ? screen.width : 0} justify="center" pad={n ? [18, 20] : [20, 36]} gap={n ? 18 : 26}>
        <Row w="fill" gap={n ? 20 : 44} align="end">{[['left', L, 'text'], ['right', R, '#c4211c']].map(([s, v, c]) => <Col key={s} gap={0} grow onPress={() => setSide(side === s ? 'both' : s)} label={`Show the ${s} side`} opacity={side === 'both' || side === s ? 1 : .4}><Text size={n ? 64 : 104} weight={600} leading={.92} track={-4} color={c}>{Math.round(v)}</Text>
          <Text size={16}>mm, {half} on the {s}</Text></Col>)}</Row>
        <Text size={17} leading={1.45}>{Math.abs(L - R) < 1 ? 'Both sides take the same spoke.' : `The two sides differ by ${Math.abs(L - R).toFixed(1)} mm: do not mix them.`} Buy the length rounded down if you fall between two. {w.x > most ? `${w.n} spokes can cross ${most} at most.` : ''}</Text>
        <Grid cols={n ? 1 : 2} gap={[36, 0]}><Row_ l="Rim, ERD" k="erd" a={250} b={640} />
          <Row w="fill" h={n ? 46 : 38}><Text grow size={16}>Spokes</Text>
          <Stepper value={w.n} min={16} max={48} step={4} onChange={v => put({ n: v })} /></Row>
            <Row_ l="Left flange, across" k="fl" a={30} b={120} />
            <Row_ l="Left flange to centre" k="wl" a={10} b={60} />
          <Row_ l="Right flange, across" k="fr" a={30} b={120} />
            <Row_ l="Right flange to centre" k="wr" a={8} b={60} /></Grid>
        <Row w="fill"><Text grow size={16}>Each spoke crosses</Text>
          <Choice value={x} options={Array.from({ length: Math.min(4, most) }, (_, i) => i + 1).concat(0).sort().map(v => ({ value: v, label: v ? `${v}` : 'none' }))} onChange={v => put({ x: v })} /></Row>
        <Col gap={0}>{wheels.map(q => <Row key={q.id} w="fill" h={44} gap={10} border="line" borders="t" onPress={() => { setOn(q.id); setSide('both') }} label={`Open ${q.name}`}>{q.id === w.id ? <Entry grow label="Name of the wheel" value={q.name} weight={600} size={17} onChange={name => put({ name })} /> : <Text grow size={17}>{q.name}</Text>}<Text color="muted">{q.n} × {q.x}</Text>
          <Icon name="close" size={14} color="muted" label={`Remove ${q.name}`} onPress={() => wheels.remove(q.id)} /></Row>)}
          <Row pad={[0, 10]}><Button kind="primary" icon="plus" onPress={add}>Another wheel</Button></Row></Col>
      </Col>
    </Row>
  )
}
