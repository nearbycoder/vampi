export const page = { title: 'Euclid in colour', icon: 'ruler', about: 'The theorem of Pythagoras, proved by moving three triangles', style: {
  dark: false, colors: { bg: '#f5ecd7', surface: '#fbf5e6', raised: '#eadfc4', line: '#c9b98f', text: '#15130f', muted: '#6a6149', accent: '#d1331f', onAccent: '#fbf5e6' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 17, lg: 20, xl: 26, title: 40, hero: 72 }, radius: { control: 0, card: 0 } } }

const RED = '#d1331f', BLUE = '#1f4f9e', GOLD = '#efb01e', INK = '#15130f'
const ease = t => t * t * (3 - 2 * t), part = (t, i) => ease(Math.max(0, Math.min(1, t * 3 - i)))
const STEPS = [
  ['Four equal triangles', 'Lay four copies of one right-angled triangle in the corners of a square. What they leave open is a tilted square, and its side is the long side of the triangle.'],
  ['Move three of them', 'Slide the triangles, without turning them, until they pair up as two oblongs. The outer square has not changed, and neither have the triangles.'],
  ['The same room is left', 'What is open now is two squares, one on each short side. The open room was the same before and after, so the two small squares together equal the great one.'],
]
const Tri = ({ ink, size = 17 }) => <Draw w={size + 6} h={size}><Poly closed points={[[1, size - 1], [size + 5, size - 1], [1, 2]]} fill={ink} /></Draw>

export default function EuclidSquares() {
  const n = screen.narrow
  const [a, setA] = useSaved('side', 5)
  const [t, setT] = useSaved('slide', 0)
  const [goal, setGoal] = useState(null)
  const b = 12 - a, c = Math.hypot(a, b), step = t < 0.02 ? 0 : t > 0.98 ? 2 : 1, high = n ? 370 : Math.min(620, screen.height - 150)
  useInterval(() => { const d = goal - t; if (Math.abs(d) < 0.021) { setT(goal); setGoal(null) } else setT(t + Math.sign(d) * 0.02) }, goal === null ? null : 33)
  const figure = ({ w, h }) => {
    const u = Math.min(w, h - 40) / 12.6, ox = (w - 12 * u) / 2, oy = (h - 12 * u) / 2, s = 12, P = ([x, y]) => [ox + x * u, oy + y * u]
    const go = (pts, dx, dy, q) => pts.map(([x, y]) => P([x + dx * q, y + dy * q]))
    const one = go([[0, 0], [a, 0], [0, b]], 0, 0, 0), three = go([[s, s], [b, s], [s, a]], -b, -a, part(t, 0)), two = go([[s, 0], [a, 0], [s, a]], 0, b, part(t, 1)), four = go([[0, s], [b, s], [0, b]], a, 0, part(t, 2))
    const at = (x, y, text, dx = 0, dy = 0) => <Label x={P([x, y])[0] + dx} y={P([x, y])[1] + dy} anchor="center" base="middle" size={22} italic font="serif">{text}</Label>
    return (
      <>
        <Rect x={ox} y={oy} w={12 * u} h={12 * u} fill="surface" stroke={INK} strokeW={2.5} />
        {t < 0.02 && <Poly closed points={[P([a, 0]), P([s, a]), P([b, s]), P([0, b])]} fill="accent" />}
        {t > 0.98 && <><Rect x={P([a, 0])[0]} y={oy} w={b * u} h={b * u} fill="accent" /><Rect x={ox} y={P([0, b])[1]} w={a * u} h={a * u} fill="accent" /></>}
        <Poly closed points={one} fill={BLUE} stroke="surface" strokeW={1.5} /><Poly closed points={three} fill={GOLD} stroke="surface" strokeW={1.5} />
        <Poly closed points={two} fill={INK} stroke="surface" strokeW={1.5} /><Poly closed points={four} fill={GOLD} stroke="surface" strokeW={1.5} opacity={1} />
        {at(a / 2, 0, 'a', 0, -15)}{at(a + b / 2, 0, 'b', 0, -15)}{at(0, b / 2, 'b', -15)}{at(0, b + a / 2, 'a', -15)}
        {t < 0.02 && <Label x={P([6, 6])[0]} y={P([6, 6])[1]} anchor="center" base="middle" size={34} italic font="serif" color="#fbf5e6">c × c</Label>}
        {t > 0.98 && <><Label x={P([a + b / 2, b / 2])[0]} y={P([0, b / 2])[1]} anchor="center" base="middle" size={30} italic font="serif" color="#fbf5e6">b × b</Label><Label x={P([a / 2, 0])[0]} y={P([0, b + a / 2])[1]} anchor="center" base="middle" size={Math.min(30, a * 7)} italic font="serif" color="#fbf5e6">a × a</Label></>}
        <Circle cx={P([a, 0])[0]} cy={oy} r={8} fill="bg" stroke={INK} strokeW={2.5} />
      </>
    )
  }
  const drag = e => { const u = Math.min(e.w, e.h - 40) / 12.6; setA(Math.max(2, Math.min(10, Math.round((e.x - (e.w - 12 * u) / 2) / u * 2) / 2))) }
  const [title, words] = STEPS[step]
  return (
    <Row w="fill" minH={screen.height} pad={n ? 18 : [60, 44]} gap={n ? 20 : 60} align={n ? 'start' : 'center'} wrap={n}>
      <Col w={n ? '100%' : 440} gap={n ? 16 : 26}>
        <Row gap={6}>{[BLUE, GOLD, INK, GOLD].map((c, i) => <Tri key={i} ink={c} size={n ? 17 : 22} />)}</Row>
        <Text size={n ? 38 : 58} font="didone" weight={700} leading={1.02} track={-0.5}>{title}</Text>
        <Text size={n ? 'md' : 'lg'} leading={1.6}>{words}</Text>
        <Row gap={10}><Button size="lg" kind="primary" onPress={() => setGoal(t > 0.5 ? 0 : 1)}>{t > 0.5 ? 'Slide them back' : 'Slide them'}</Button></Row>
        <Slider label="Slide" min={0} max={1} step={0.01} value={t} color="text" onChange={v => { setGoal(null); setT(v) }} />
        <Row w="fill" gap={0} border="text" borders="tb" borderW={2} pad={[0, 12]}>
          {[['a × a', a * a], ['b × b', b * b], ['c × c', c * c]].map(([k, v], i) => <Col key={k} grow gap={0} pad={[i ? 14 : 0, 0]} border="line" borders={i ? 'l' : 'b'} borderW={i ? 1 : 0}><Text italic color="muted">{k}</Text><Text size="xl" font="didone" color={i === 2 ? 'accent' : 'text'}>{+v.toFixed(2)}</Text></Col>)}
        </Row>
      </Col>
      <Col w={n ? '100%' : undefined} grow={!n} gap={6} align="center"><Draw w="fill" h={high} label="Drag the ring to change the triangle" cursor="ew-resize" onDrag={drag} clip={false}>{figure}</Draw><Text italic color="muted" size="sm">Drag the ring along the top to change the triangle</Text></Col>
    </Row>
  )
}
