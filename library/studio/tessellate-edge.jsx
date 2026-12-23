export const page = { title: 'Interlock', icon: 'puzzle', about: 'Bend one edge and every tile follows', style: {
  dark: false, colors: { bg: '#e9e2d0', surface: '#fbf7ec', raised: '#dcd3bd', line: '#b5aa90', text: '#1f2a33', muted: '#5f6660', accent: '#1f2a33', onAccent: '#fbf7ec' },
  fonts: { body: 'grotesk', title: 'didone' }, radius: { control: 999, card: 22 } } }

const TONES = [['#264653', '#e9c46a', '#e76f51'], ['#f4f1e8', '#1d3557', '#8fb8c9'], ['#2b2b2b', '#efece4', '#b8b1a0'], ['#6b8f71', '#f2e8cf', '#bc4749']]
// The top edge runs from [0, 0] to [1, 0] and the left edge from [0, 0] to [0, 1]. The other two are the same edges moved.
export const samples = { './shapes': [
  { name: 'Bird', top: [[0.16, 0.12], [0.34, -0.2], [0.52, -0.26], [0.62, -0.02], [0.84, 0.12]], left: [[-0.12, 0.2], [-0.34, 0.3], [-0.1, 0.46], [0.14, 0.62], [0.06, 0.84]], eye: [0.42, -0.06] },
  { name: 'Wave', top: [[0.25, -0.2], [0.5, 0], [0.75, 0.2]], left: [[0.14, 0.25], [0, 0.5], [-0.14, 0.75]], eye: null },
  { name: 'Lizard', top: [[0.2, 0.18], [0.3, -0.16], [0.44, 0.1], [0.62, -0.3], [0.8, -0.06]], left: [[0.2, 0.14], [-0.2, 0.3], [0.1, 0.44], [-0.24, 0.64], [0.12, 0.8]], eye: [0.62, 0.1] },
  { name: 'Brick', top: [], left: [], eye: null },
] }
const outline = s => {
  const t = [[0, 0], ...s.top, [1, 0]], l = [[0, 0], ...s.left, [0, 1]]
  return [...t, ...l.slice(1).map(p => [p[0] + 1, p[1]]), ...t.slice(0, -1).toReversed().map(p => [p[0], p[1] + 1]), ...l.slice(1, -1).toReversed()]
}
const soft = (pts, x, y, u) => { // rounded through the middles of the sides
  const q = pts.map(p => [(p[0] + x) * u, (p[1] + y) * u]), m = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`
  return `M${m(q.at(-1), q[0])}` + q.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m(p, q[(i + 1) % q.length])}`).join('') + 'Z'
}
const hard = (pts, x, y, u) => 'M' + pts.map(p => `${((p[0] + x) * u).toFixed(1)} ${((p[1] + y) * u).toFixed(1)}`).join('L') + 'Z'

function Floor({ s, u, w, h, tone, round }) {
  const pts = outline(s), draw = round ? soft : hard, by = ['', '', ''], eyes = []
  for (let y = -2; y * u < h + u; y++) for (let x = -2; x * u < w + u; x++) { by[(((x - y) % 3) + 3) % 3] += draw(pts, x, y, u); if (s.eye) eyes.push(`M${((x + s.eye[0]) * u).toFixed(1)} ${((y + s.eye[1] + 0.12) * u).toFixed(1)}h.1`) }
  return <><Rect x={0} y={0} w={w} h={h} fill={TONES[tone][0]} />{by.map((d, i) => <Path key={i} d={d} fill={TONES[tone][i]} stroke={TONES[tone][i]} strokeW={0.8} />)}{eyes.length > 0 && <><Path d={eyes.join('')} stroke="#ffffff" strokeW={u * 0.1} /><Path d={eyes.join('')} stroke="#1f2a33" strokeW={u * 0.05} /></>}</>
}

export default function Interlock() {
  const shapes = useRecords('./shapes')
  const [s, setS] = useSaved('shape', samples['./shapes'][0])
  const [tone, setTone] = useSaved('tone', 0)
  const [size, setSize] = useSaved('size', 110)
  const [round, setRound] = useSaved('round', true)
  const [past, setPast] = useState([])
  const grip = useRef(null)
  const slim = screen.narrow, H = slim ? 360 : screen.height, side = slim ? 318 : 332, k = side / 2, clean = q => ({ name: q.name, top: q.top, left: q.left, eye: q.eye })
  const clamp = v => Math.round(Math.max(-0.42, Math.min(1.42, v)) * 100) / 100
  const drag = e => {
    const x = e.x / e.w * 2 - 0.5, y = e.y / e.h * 2 - 0.5
    if (!e.phase || e.phase === 'start') {
      const near = (l, name, dx, dy) => l.map((p, i) => ({ name, i, dx, dy, d: Math.hypot(p[0] + dx - x, p[1] + dy - y) }))
      const all = [...near(s.top, 'top', 0, 0), ...near(s.top, 'top', 0, 1), ...near(s.left, 'left', 0, 0), ...near(s.left, 'left', 1, 0), ...(s.eye ? near([[s.eye[0], s.eye[1] + 0.12]], 'eye', 0, 0) : [])].sort((a, b) => a.d - b.d)
      grip.current = all[0]?.d < 0.12 ? all[0] : null
      if (e.phase && grip.current) setPast(p => [...p.slice(-40), s])
      return
    }
    const g = grip.current; if (!g) return
    if (g.name === 'eye') setS(q => ({ ...q, eye: [clamp(x), clamp(y - 0.12)] }))
    else setS(q => ({ ...q, [g.name]: q[g.name].map((p, i) => (i === g.i ? [clamp(x - g.dx), clamp(y - g.dy)] : p)) }))
    if (e.phase === 'end') grip.current = null
  }
  const more = edge => { const l = edge === 'top' ? [[0, 0], ...s.top, [1, 0]] : [[0, 0], ...s.left, [0, 1]]; let at = 0, best = 0; for (let i = 1; i < l.length; i++) { const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (d > best) { best = d; at = i } } const m = [clamp((l[at - 1][0] + l[at][0]) / 2), clamp((l[at - 1][1] + l[at][1]) / 2)]; setPast(p => [...p, s]); setS({ ...s, [edge]: s[edge].toSpliced(at - 1, 0, m) }) }
  const less = edge => { setPast(p => [...p, s]); setS({ ...s, [edge]: s[edge].slice(0, -1) }) }
  const pts = outline(s), px = p => [(p[0] + 0.5) * k, (p[1] + 0.5) * k]
  const panel = (
    <Col w={slim ? 'fill' : 380} gap={16} pad={slim ? [16, 18] : 24} bg="surface" radius={slim ? 0 : 'card'} shadow={slim ? null : { y: 16, blur: 44, color: '#1f2a3355' }}>
      <Row w="fill" align="end"><Entry grow value={s.name} label="Name" size={30} font="title" onChange={name => setS({ ...s, name })} /><Button kind="quiet" icon="undo" label="Undo" off={!past.length} onPress={() => { setS(past.at(-1)); setPast(past.slice(0, -1)) }} /></Row>
      <Draw w={side} h={side} label="Tile. Drag a point to bend the edge" cursor="grab" onPress={drag} onDrag={drag}>
        <Rect x={k / 2} y={k / 2} w={k} h={k} stroke="line" strokeW={1} dash={[4, 4]} /><Path d={(round ? soft : hard)(pts.map(p => [p[0] + 0.5, p[1] + 0.5]), 0, 0, k)} fill={TONES[tone][1] + '88'} stroke="text" strokeW={2} />
        {[...s.top.map(p => [p[0], p[1] + 1]), ...s.left.map(p => [p[0] + 1, p[1]])].map((p, i) => <Circle key={'e' + i} cx={px(p)[0]} cy={px(p)[1]} r={4} fill="line" />)}
        {[...s.top, ...s.left].map((p, i) => <Circle key={i} cx={px(p)[0]} cy={px(p)[1]} r={7} fill={i < s.top.length ? '#e76f51' : '#2a7f86'} stroke="surface" strokeW={2} />)}
        {s.eye && <Circle cx={px(s.eye)[0]} cy={px(s.eye)[1] + 0.12 * k} r={8} fill="text" stroke="surface" strokeW={5} />}
      </Draw>
      <Row w="fill" gap={8}><Text size="sm" grow>Top edge</Text><Button size="sm" icon="minus" label="Fewer points on top" off={!s.top.length} onPress={() => less('top')} /><Button size="sm" icon="plus" label="More points on top" off={s.top.length > 7} onPress={() => more('top')} /><Text size="sm">Side</Text><Button size="sm" icon="minus" label="Fewer points at the side" off={!s.left.length} onPress={() => less('left')} /><Button size="sm" icon="plus" label="More points at the side" off={s.left.length > 7} onPress={() => more('left')} /></Row>
      <Row w="fill" gap={8}>{TONES.map((t, i) => <Row key={i} grow h={34} gap={0} radius={17} clip border={tone === i ? 'text' : 'line'} borderW={tone === i ? 2.5 : 1} label={`Colours ${i + 1}`} onPress={() => setTone(i)}>{t.map(c => <Col key={c} grow h={34} bg={c} />)}</Row>)}</Row>
      <Row w="fill" gap={12}><Text size="sm">Size</Text><Col grow><Slider label="Size of a tile" min={50} max={220} step={5} value={size} onChange={setSize} /></Col><Button size="sm" kind={round ? 'primary' : 'outline'} onPress={() => setRound(!round)}>Soft</Button><Button size="sm" kind={s.eye ? 'primary' : 'outline'} onPress={() => setS({ ...s, eye: s.eye ? null : [0.45, 0.3] })}>Eye</Button></Row>
      <Row w="fill" gap={8} wrap><Button size="sm" icon="plus" onPress={() => shapes.add(clean(s))}>Keep</Button>{shapes.map(q => <Button key={q.id} size="sm" kind={q.name === s.name ? 'plain' : 'quiet'} onPress={() => { setPast(p => [...p, s]); setS(clean(q)) }}>{q.name || 'No name'}</Button>)}{shapes.length > 4 && <Button size="sm" kind="quiet" icon="trash" label="Delete the newest" onPress={() => shapes.remove(shapes.at(-1).id)} />}</Row>
    </Col>
  )
  const floor = <Draw w="fill" h={H} label="Pattern">{({ w, h }) => <Floor s={s} u={slim ? size * 0.62 : size} w={w} h={h} tone={tone} round={round} />}</Draw>
  return slim ? <Col w="fill" gap={0} bg="surface">{floor}{panel}</Col> : <Stack w="fill" h={H} justify="center">{floor}<Col w="hug" pad={[36, 0]}>{panel}</Col></Stack>
}
