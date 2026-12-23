export const page = { title: 'Shelf heights', icon: 'layers', about: 'Slide the shelves until everything fits', style: {
  dark: false, colors: { bg: '#f4f2ee', surface: '#ffffff', raised: '#e9e5de', line: '#d8d2c7', text: '#2f2c28', muted: '#6e675c', accent: '#2f2c28', onAccent: '#f4f2ee', bad: '#b8442a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 8, card: 0 }, sizes: { sm: 14, md: 16, lg: 19 } } }
// Height and thickness in centimetres, and how the thing is drawn.
const THINGS = { Paperbacks: [18, 2.4, 'book'], Hardbacks: [24, 3.4, 'book'], 'Art books': [32, 2.6, 'book'], Records: [32, 0.8, 'thin'], 'Box files': [33, 8, 'file'], Jars: [16, 10, 'jar'], Plates: [9, 27, 'plates'], Wine: [31, 8, 'wine'], Vases: [28, 17, 'vase'], Nothing: [0, 1, 'none'] }
const INKS = ['#c96f4a', '#e3c07a', '#6f8a7b', '#39495a', '#ece3d2', '#a9b7b4', '#8a4a3c', '#d9a08a'], T = 2 // boards are two centimetres thick

function Goods({ kind, x, foot, w, s, n0 }) {
  const [h, d, look] = THINGS[kind], out = []; if (look === 'none') return null
  for (let i = 0, at = 1.5; i < 60; i++) {
    const r = (i * 37 + n0 * 17) % 11, dw = look === 'book' ? d * (0.7 + r / 14) : d, dh = look === 'book' ? h * (0.84 + (r % 5) / 25) : h, c = INKS[(i * 5 + n0 * 3 + r) % 8]
    if (at + dw > w - 1.5 || (look === 'book' && at > w * 0.86)) break
    const X = x + at * s, W = dw * s, H = dh * s, y = foot - H
    if (look === 'book') out.push(<Fragment key={i}><Rect x={X} y={y} w={W - 1} h={H} r={1} fill={c} />{W > 8 && <Rect x={X + W * 0.2} y={y + H * 0.14} w={W * 0.6 - 1} h={H * 0.05} fill="#ffffff66" />}</Fragment>)
    if (look === 'thin') out.push(<Rect key={i} x={X} y={y} w={Math.max(1, W - 0.6)} h={H} fill={c} />)
    if (look === 'file') out.push(<Fragment key={i}><Rect x={X} y={y} w={W - 2} h={H} fill={i % 3 ? '#39495a' : '#6f8a7b'} /><Rect x={X + W * 0.2} y={y + H * 0.15} w={W * 0.5} h={H * 0.28} fill="#f4f2ee" /><Circle cx={X + W * 0.45} cy={y + H * 0.78} r={W * 0.13} fill="#f4f2ee" /></Fragment>)
    if (look === 'jar') out.push(<Fragment key={i}><Rect x={X + W * 0.06} y={y + H * 0.16} w={W * 0.86} h={H * 0.84} r={W * 0.14} fill="#dfe6e2" /><Rect x={X + W * 0.06} y={y + H * (0.35 + r / 40)} w={W * 0.86} h={H * (0.65 - r / 40)} r={W * 0.12} fill={INKS[(i * 3 + n0) % 8]} /><Rect x={X + W * 0.12} y={y} w={W * 0.74} h={H * 0.17} r={2} fill="#39495a" /></Fragment>)
    if (look === 'plates') out.push(...Array.from({ length: 6 }, (_, k) => <Path key={i + '-' + k} d={`M${X + 2} ${foot - (k + 1) * H / 6}h${W - 6}l${-W * 0.14} ${H / 8}h${-W * 0.68}Z`} fill={k % 2 ? '#ffffff' : '#d5dcda'} stroke="#a9b7b4" strokeW={0.7} />))
    if (look === 'wine') out.push(<Path key={i} d={`M${X + W * 0.36} ${y}h${W * 0.24}v${H * 0.28}q${W * 0.24} ${H * 0.06} ${W * 0.24} ${H * 0.16}V${foot}H${X + W * 0.12}v${-H * 0.56}q0 ${-H * 0.1} ${W * 0.24} ${-H * 0.16}Z`} fill={i % 3 === 1 ? '#8a4a3c' : '#2e4438'} />)
    if (look === 'vase') out.push(<Path key={i} d={`M${X + W * 0.34} ${y}h${W * 0.26}q${-W * 0.04} ${H * 0.2} ${W * 0.2} ${H * 0.42}T${X + W * 0.66} ${foot}H${X + W * 0.28}Q${X - W * 0.06} ${foot - H * 0.36} ${X + W * 0.14} ${y + H * 0.42}T${X + W * 0.34} ${y}Z`} fill={INKS[(i * 3 + n0 + 1) % 8]} />)
    at += dw + (look === 'vase' ? 5 : look === 'plates' ? 3 : look === 'jar' || look === 'wine' ? 1.5 : 0)
  }
  return out
}

export default function ShelfHeights() {
  const [box, setBox] = useSaved('box', { w: 92, h: 202 })
  const [shelves, setShelves] = useSaved('shelves', [36, 74, 110, 140, 172]) // heights of the boards, from the floor of the case
  const [goods, setGoods] = useSaved('goods', ['Box files', 'Art books', 'Vases', 'Hardbacks', 'Paperbacks', 'Paperbacks'])
  const [pick, setPick] = useState(1)
  const [held, setHeld] = useState(null)
  const levels = [0, ...shelves, box.h - T], gap = i => levels[i + 1] - levels[i] - (i ? T : 0), floor = i => levels[i] + (i ? T : 0), tight = i => THINGS[goods[i] ?? 'Nothing'][0] > gap(i)
  const s = screen.narrow ? Math.min((screen.width - 70) / box.w, 560 / box.h) : Math.min((screen.height - 90) / box.h, 520 / box.w), W = box.w * s, H = box.h * s, up = y => (H - y) / s
  const drag = e => {
    const z = up(e.y)
    if (e.phase === 'start') { const i = shelves.map((h, k) => [Math.abs(h + 1 - z), k]).sort((a, b) => a[0] - b[0])[0]; return setHeld(i && i[0] < 7 ? i[1] : null) }
    if (e.phase === 'end') return setHeld(null)
    if (held !== null) setShelves(shelves.map((h, k) => k === held ? Math.round(Math.max((shelves[k - 1] ?? -2) + 8, Math.min((shelves[k + 1] ?? box.h - 2) - 8, z - 1))) : h))
  }
  const count = shelves.length + 1, at = Math.min(pick, count - 1), bad = Array.from({ length: count }, (_, i) => i).filter(tight)
  // Shares out the spare height evenly over what stands on each shelf.
  const fit = () => { const need = Array.from({ length: count }, (_, i) => THINGS[goods[i] ?? 'Nothing'][0] || 12), spare = (box.h - T * count - need.reduce((a, b) => a + b, 0)) / count; let z = 0; setShelves(need.slice(0, -1).map((n, i) => { z += n + spare + (i ? T : 0); return Math.round(z) })) }
  const more = () => { const i = [...Array(count).keys()].sort((a, b) => gap(b) - gap(a))[0]; if (gap(i) < 20) return; setShelves([...shelves, Math.round(floor(i) + gap(i) / 2)].sort((a, b) => a - b)); setGoods([...goods.slice(0, i + 1), 'Paperbacks', ...goods.slice(i + 1)]) }
  const less = () => { if (!shelves.length) return; const i = Math.min(at, shelves.length - 1); setShelves(shelves.filter((_, k) => k !== i)); setGoods(goods.filter((_, k) => k !== i)) }
  const tall = h => { setBox({ ...box, h }); setShelves(shelves.filter(x => x < h - 10)) }, Flow = screen.narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 24 : 90} pad={screen.narrow ? [12, 22] : [40, 30]}>
      <Row gap={10} align="stretch">
        <Draw w={W} h={H} label="The bookcase" cursor="ns-resize" onDrag={drag} onPress={e => { const z = up(e.y); setPick(Math.max(0, levels.slice(0, -1).findLastIndex(l => z >= l))) }}>
          <Rect x={0} y={0} w={W} h={H} fill="#e7d3b1" /><Rect x={T * s} y={T * s} w={W - T * 2 * s} h={H - T * 2 * s} fill="#f3e6cd" />
          {Array.from({ length: count }, (_, i) => <Fragment key={i}>{i === at && <Rect x={T * s} y={H - levels[i + 1] * s} w={W - T * 2 * s} h={(levels[i + 1] - floor(i)) * s} fill="#ffffff" opacity={0.7} />}<Goods kind={goods[i] ?? 'Nothing'} x={T * s} foot={H - (i ? floor(i) : T) * s} w={box.w - T * 2} s={s} n0={i} /></Fragment>)}
          {shelves.map((z, k) => <Fragment key={k}><Rect x={T * s} y={H - (z + T) * s} w={W - T * 2 * s} h={T * s} fill={k === held ? '#b98d52' : tight(k) ? 'bad' : '#dcc296'} /><Rect x={T * s} y={H - z * s} w={W - T * 2 * s} h={3} fill="#0000001a" /></Fragment>)}
          <Rect x={T * s} y={H - T * s} w={W - T * 2 * s} h={T * s} fill="#dcc296" />
        </Draw>
        <Stack w={48} h={H}>{Array.from({ length: count }, (_, i) => <Text key={i} x={0} y={H - (floor(i) + gap(i) / 2) * s - 11} weight={i === at ? 700 : 400} color={tight(i) ? 'bad' : 'text'}>{gap(i)}</Text>)}</Stack>
      </Row>
      <Col w={screen.narrow ? 'fill' : 380} gap={24}>
        <Text size={screen.narrow ? 27 : 40} weight={500} leading={1.12} track={-0.6}>{bad.length ? `${goods[bad[0]]} need ${THINGS[goods[bad[0]]][0] - gap(bad[0])} cm more` : 'Everything fits'}</Text>
        <Col gap={10}><Text color="muted">Shelf {at + 1} from below, {gap(at)} cm of room</Text>
          <Row wrap gap={8}>{Object.entries(THINGS).map(([k, [h]]) => { const on = (goods[at] ?? 'Nothing') === k; return <Row key={k} h={screen.narrow ? 40 : 36} pad={[12, 0]} gap={7} radius={8} bg={on ? 'text' : 'surface'} onPress={() => setGoods(Array.from({ length: count }, (_, i) => i === at ? k : goods[i] ?? 'Nothing'))}><Text color={on ? 'bg' : 'text'}>{k}</Text>{h > 0 && <Text size="sm" color={on ? '#d8d2c7' : h > gap(at) ? 'bad' : '#6e675c'}>{h}</Text>}</Row> })}</Row></Col>
        <Row gap={8} wrap><Button kind="primary" onPress={fit}>Share out the height</Button><Button icon="plus" onPress={more}>Shelf</Button><Button icon="minus" off={!shelves.length} onPress={less}>Shelf</Button></Row>
        <Col w="fill" gap={10}><Row w="fill"><Text grow>Case, cm wide</Text><Stepper value={box.w} min={40} max={140} step={2} onChange={w => setBox({ ...box, w })} /></Row><Row w="fill"><Text grow>Case, cm high</Text><Stepper value={box.h} min={70} max={260} step={2} onChange={tall} /></Row></Col>
        <Text size="sm" color="muted">Drag a board up or down. Tap a shelf to say what stands on it. Drill {shelves.map(z => z + T).join(', ')} cm from the foot.</Text>
      </Col>
    </Flow>
  )
}
