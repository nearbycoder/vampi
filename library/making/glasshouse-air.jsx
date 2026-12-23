export const page = { title: 'Glasshouse air', icon: 'leaf', about: 'Warmth and damp together: how thirsty the air is', style: {
  dark: false, colors: { bg: '#e9f1dd', surface: '#f8fbf1', raised: '#d3e0bf', line: '#a9bd8d', text: '#14301f', muted: '#4c6650', accent: '#14301f', onAccent: '#f8fbf1' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 20, card: 14 } } }
export const samples = { './readings': [{ at: 6, t: 14, h: 94 }, { at: 9, t: 19, h: 82 }, { at: 12, t: 27, h: 58 }, { at: 15, t: 31, h: 44 }, { at: 18, t: 24, h: 63 }] }
// Pressure of water vapour in full air, in kPa. A leaf in light stands about two degrees below the air.
const full = t => .6108 * Math.exp(17.27 * t / (t + 237.3)),
  lack = (t, h, leaf) => full(t - leaf) - full(t) * h / 100
const ZONES = [[-9, .4, 'Too wet', '#6fa8b8', 'Mould weather. Warm it a little and open a vent.'], [.4, .8, 'Cuttings', '#a6d1b5', 'Soft air, right for seedlings and cuttings.'], [.8, 1.2, 'Growing', '#cfe39a', 'Leaves drink steadily. Leave it so.'], [1.2, 1.6, 'Fruiting', '#f3dc84', 'Good for plants in flower and fruit, with water at the root.'], [1.6, 99, 'Too dry', '#eb9b69', 'Leaves shut and growth stops. Shade, vent and wet the floor.']]
const T0 = 8, T1 = 40, H0 = 25, H1 = 100

export default function GlasshouseAir() {
  const n = screen.narrow, log = useRecords('./readings'), [t, setT] = useSaved('t', 27),
    [h, setH] = useSaved('h', 58),
    [leaf, setLeaf] = useSaved('leaf', 2), [want, setWant] = useSaved('want', 2)
  const v = lack(t, h, leaf), z = ZONES.find(q => v < q[1]) ?? ZONES[4],
    g = Math.log(h / 100) + 17.62 * t / (243.12 + t),
    dew = 243.12 * g / (17.62 - g), goal = ZONES[want] ?? ZONES[2], mid = (goal[0] + goal[1]) / 2,
    damp = Math.max(H0, Math.min(98, (full(t - leaf) - mid) / full(t) * 100)),
    hot = Array.from({ length: 60 }, (_, i) => 10 + i / 2).find(x => lack(x, h * full(t) / full(x), leaf) >= mid),
    day = [...log].sort((a, b) => a.at - b.at)
  const W = screen.width, H = n ? 460 : screen.height, L = n ? 30 : 48, B = n ? 34 : 44,
    X = q => L + (q - T0) / (T1 - T0) * (W - L),
    Y = q => (H1 - q) / (H1 - H0) * (H - B)
  const drag = e => { setT(Math.max(T0 + 1, Math.min(T1 - 1, Math.round((T0 + (e.x - L) / (W - L) * (T1 - T0)) * 2) / 2))); setH(Math.max(H0 + 1, Math.min(99, Math.round(H1 - e.y / (H - B) * (H1 - H0))))) }
  const edge = k => Array.from({ length: 33 }, (_, i) => { const q = T0 + i, y = (full(q - leaf) - k) / full(q) * 100; return [X(q), Y(Math.max(H0, Math.min(H1, y)))] })
  const words = <Col w={n ? 'fill' : 390} gap={12}>
    <Row align="baseline" gap={10} w="hug"><Text font="serif" weight={600} size={n ? 72 : 112} leading={.92} track={-3}>{Math.max(0, v).toFixed(2)}</Text>
      <Text size={20}>kPa</Text></Row>
    <Text font="serif" size={n ? 24 : 28} weight={600} leading={1.15}>{z[2]} at {t}° and {h}%</Text>
      <Text size={16} leading={1.5}>{z[4]} Water settles on anything colder than {dew.toFixed(1)}°.</Text>
  </Col>
  const panel = <Col w="fill" gap={14}>
    <Row w="fill" wrap gap={6}>{ZONES.slice(1, 4).map((q, i) => <Row key={q[2]} h={38} pad={[14, 0]} radius={19} bg={want === i + 1 ? 'text' : 'surface'} onPress={() => setWant(i + 1)} label={`Aim for ${q[2]}`}><Text weight={600} color={want === i + 1 ? 'surface' : 'text'}>{q[2]}</Text></Row>)}</Row>
    <Text size={16} leading={1.5}>{z === goal ? `You are there. Keep between ${goal[0]} and ${goal[1]}.` : `At this warmth, bring the air to ${Math.round(damp)}%.${hot && v < mid ? ` Or warm it to ${hot.toFixed(0)}° and add no water.` : ''}`}</Text>
    <Row w="fill"><Text grow>Leaf below the air, °C</Text>
      <Stepper value={leaf} max={4} onChange={setLeaf} /></Row>
    <Col gap={0}>{day.map(r => <Row key={r.id} w="fill" h={36} gap={10} border="text/25" borders="t" onPress={() => { setT(r.t); setH(r.h) }} label={`Show ${r.at}:00`}><Text w={52} weight={600}>{String(r.at).padStart(2, '0')}:00</Text>
      <Text grow>{r.t}°, {r.h}%</Text>
        <Text>{Math.max(0, lack(r.t, r.h, leaf)).toFixed(2)}</Text>
      <Icon name="close" size={13} color="muted" label={`Remove ${r.at}:00`} onPress={() => log.remove(r.id)} /></Row>)}</Col>
    <Row gap={8}><Button kind="primary" icon="plus" onPress={() => { const at = new Date(now()).getHours(), old = log.find(r => r.at === at); old ? log.put(old.id, { t, h }) : log.add({ at, t, h }) }}>Note this for now</Button></Row>
  </Col>
  const map = (
    <Draw x={n ? undefined : 0} y={n ? undefined : 0} w={W} h={H} label="Warmth across, damp upwards. Drag the point" cursor="crosshair" onDrag={drag} onPress={drag}>
      <Rect x={0} y={0} w={W} h={H} fill={ZONES[0][3]} />
      {ZONES.slice(1).map(q => <Poly key={q[2]} closed points={[...edge(q[0]), [W, H], [L, H]]} fill={q[3]} />)}
      <Rect x={0} y={H - B} w={W} h={B} fill="bg" />
        <Rect x={0} y={0} w={L} h={H} fill="bg" />
      {[10, 15, 20, 25, 30, 35].map(q => <Fragment key={q}><Line x1={X(q)} y1={0} x2={X(q)} y2={H - B} stroke="#14301f" strokeW={1} opacity={.13} />
        <Label x={X(q)} y={H - B + 22} anchor="center" size={14}>{`${q}°`}</Label></Fragment>)}
      {[40, 60, 80].map(q => <Fragment key={q}><Line x1={L} y1={Y(q)} x2={W} y2={Y(q)} stroke="#14301f" strokeW={1} opacity={.13} />
        <Label x={L - 7} y={Y(q)} anchor="end" base="middle" size={n ? 12 : 14}>{q}</Label></Fragment>)}
      {day.length > 1 && <Poly points={day.map(r => [X(r.t), Y(r.h)])} stroke="#14301f" strokeW={2} dash={[2, 7]} />}
      {day.map(r => <Fragment key={r.id}><Circle cx={X(r.t)} cy={Y(r.h)} r={5} fill="#14301f" />{Math.hypot(r.t - t, (r.h - h) / 2) > 1.5 && <Label x={X(r.t) + 10} y={Y(r.h) + 5} size={14} weight={600}>{r.at}</Label>}</Fragment>)}
      <Circle cx={X(t)} cy={Y(h)} r={17} fill="#f8fbf1" stroke="#14301f" strokeW={4} />
        <Circle cx={X(t)} cy={Y(h)} r={5} fill="#14301f" />
    </Draw>)
  return n ? <Col w="fill" minH={screen.height} gap={0}>{map}<Col w="fill" pad={[16, 20]} gap={20}>{words}{panel}</Col></Col> : (
    <Stack w="fill" h={Math.max(800, screen.height)}>{map}<Col x={84} y={H - 128 - 330} w={400}>{words}</Col>
      <Col x={W - 372} y={28} w={344} pad={18} bg="surface" radius="card">{panel}</Col></Stack>)
}
