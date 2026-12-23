export const page = { title: 'Ink brush', icon: 'brush', about: 'A slow hand is thick, a quick one runs dry', style: {
  dark: true, colors: { bg: '#2c2a26', surface: '#f3ecdb', raised: '#3a3832', line: '#54514a', text: '#ece5d4', muted: '#a8a08f', accent: '#b8321f', onAccent: '#fff6e8' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 2, card: 0 } } }

// The sheet is 100 by 140. A stroke is a list of x, y and half its width there, with its ink.
const SOFT = { Fine: 1.1, Middle: 2.6, Broad: 5 }, WASH = { Black: 0.95, Grey: 0.42, Pale: 0.17 }
const bend = (ink, seed, ...k) => { const pts = []; for (let i = 0; i < k.length - 1; i++) for (let j = 0; j < 7; j++) { const t = j / 7, p0 = k[Math.max(0, i - 1)], p1 = k[i], p2 = k[i + 1], p3 = k[Math.min(k.length - 1, i + 2)]; pts.push([0, 1, 2].map(q => { const v = 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t * t + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * t * t * t); return Math.round((q === 2 ? Math.max(0.12, v) : v) * 100) / 100 })) } return { ink, seed, pts: [...pts, k.at(-1)] } }
// Bamboo: three stems in sections, then leaves that hang from the joints.
const stem = (ink, w, ...j) => j.slice(1).map((p, i) => { const q = j[i], u = i / 5; return bend(ink, i, [q[0], q[1] - 0.7, w * 1.2], [q[0] + (p[0] - q[0]) * 0.2, q[1] + (p[1] - q[1]) * 0.2, w * (0.86 - u * 0.2)], [q[0] + (p[0] - q[0]) * 0.8, q[1] + (p[1] - q[1]) * 0.8, w * (0.84 - u * 0.2)], [p[0], p[1] + 0.9, w * 1.12]) })
const leaf = (x, y, dx, dy, w = 2, ink = 0.92) => bend(ink, x, [x, y, 0.2], [x + dx * 0.32, y + dy * 0.24, w], [x + dx * 0.7, y + dy * 0.64, w * 0.7], [x + dx, y + dy, 0.12])
const BAMBOO = [...stem(0.17, 2.2, [72, 140], [70, 108], [69, 74], [70, 42], [73, 14]), ...stem(0.82, 2.9, [38, 140], [40, 112], [43, 82], [47, 52], [52, 25], [57, 4]), ...stem(0.42, 1.2, [56, 140], [55, 118], [56, 94], [59, 72]),
  bend(0.8, 1, [47, 52, 0.5], [57, 45, 0.4], [66, 43, 0.25]), bend(0.8, 1, [43, 82, 0.5], [33, 74, 0.4], [25, 72, 0.25]), leaf(66, 43, 17, 15, 2.5), leaf(65, 43, 6, 21, 2.3), leaf(63, 43, 22, 4, 1.9), leaf(60, 44, -4, 18, 1.8, 0.6), leaf(25, 72, -16, 14, 2.4), leaf(26, 72, -6, 21, 2.5), leaf(28, 72, 3, 17, 1.8, 0.6), leaf(26, 71, -19, 3, 1.7), leaf(57, 5, 18, 10, 2.1), leaf(57, 6, 8, 18, 2.2), leaf(70, 42, 16, 12, 1.8, 0.2), leaf(70, 42, -13, 13, 1.8, 0.2), leaf(59, 72, 13, 13, 1.6, 0.4), leaf(59, 72, 2, 17, 1.5, 0.4)]
export const samples = { './sheets': [{ name: 'Bamboo after rain', strokes: BAMBOO, seal: [15, 121] }, { name: 'One circle', strokes: [bend(0.9, 3, [44, 34, 3.4], [22, 52, 5.6], [21, 84, 5], [44, 103, 4.2], [73, 94, 3.2], [82, 66, 2.4], [70, 41, 1.6], [53, 33, 0.7])], seal: [76, 118] }] }
const f = n => n.toFixed(2)
function outline(pts) {
  if (pts.length < 2) { const [x, y, w] = pts[0]; return `M${f(x - w)} ${f(y)}A${w} ${w} 0 1 1 ${f(x + w)} ${f(y)}A${w} ${w} 0 1 1 ${f(x - w)} ${f(y)}Z` }
  const a = [], b = []
  pts.forEach(([x, y, w], i) => { const p = pts[Math.max(0, i - 1)], n = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, u = -(n[1] - p[1]) / d * w, v = (n[0] - p[0]) / d * w; a.push(`${f(x + u)} ${f(y + v)}`); b.unshift(`${f(x - u)} ${f(y - v)}`) })
  const s = pts[0][2], e = pts.at(-1)[2]
  return `M${a.join('L')}A${f(e)} ${f(e)} 0 0 0 ${b.join('L')}A${f(s)} ${f(s)} 0 0 0 ${a[0]}Z`
}
// Where a wide stroke moves fast the hairs part and the paper shows between them.
const dry = s => [-0.55, -0.1, 0.35, 0.66].map((o, k) => { let d = '', on = false; s.pts.forEach(([x, y, w, v], i) => { const n = s.pts[i + 1]; if (!n) return; const l = Math.hypot(n[0] - x, n[1] - y) || 1, bare = (v ?? i / s.pts.length * 3.4) > 2.2 + k % 2 * 0.5 && w > 0.9; if (bare) { d += `${on ? 'L' : 'M'}${f(x - (n[1] - y) / l * w * o)} ${f(y + (n[0] - x) / l * w * o)}` } on = bare }); return d }).join('')
const Stroke = ({ s }) => <><Path d={outline(s.pts)} fill="#16140f" opacity={s.ink} />{s.ink > 0.7 && <Path d={dry(s)} stroke="surface" strokeW={0.34} opacity={0.75} />}</>
const Seal = ({ at: [x, y] }) => <><Rect x={x} y={y} w={9} h={9} r={0.8} fill="accent" /><Path d={`M${x + 2} ${y + 2}V${y + 7}M${x + 4.5} ${y + 2}V${y + 7}M${x + 7} ${y + 2}V${y + 7}M${x + 2} ${y + 4.5}H${x + 7}`} stroke="surface" strokeW={0.8} /></>
const Sheet = ({ q, w, live, ...rest }) => <Draw w={w} h={w * 1.4} view={[100, 140]} bg="surface" label={q.name} {...rest}>{q.strokes.map((s, i) => <Stroke key={i} s={s} />)}{live && <Stroke s={live} />}{q.seal && <Seal at={q.seal} />}</Draw>

export default function InkBrush() {
  const sheets = useRecords('./sheets')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [soft, setSoft] = useSaved('brush', 'Middle')
  const [wash, setWash] = useSaved('ink', 'Black')
  const [sealing, setSealing] = useState(false)
  const [live, setLive] = useState(null)
  const slim = screen.narrow, q = sheets.get(openId) ?? sheets[0], w = slim ? 280 : Math.min(500, (screen.height - 130) / 1.4)
  const add = () => { setOpenId(sheets.add({ name: 'New sheet', strokes: [], seal: null })); setSealing(false) }
  if (!q) return <Col w="fill" h={screen.height} justify="center"><Empty icon="brush" title="No paper on the wall" action={<Button kind="primary" onPress={add}>Hang a sheet</Button>} /></Col>
  const draw = e => {
    const x = e.x / e.w * 100, y = e.y / e.h * 140, big = SOFT[soft]
    if (sealing) { if (e.phase !== 'move') { sheets.put(q.id, { seal: [Math.max(1, Math.min(90, x - 4.5)), Math.max(1, Math.min(130, y - 4.5))] }); if (e.phase === 'end') setSealing(false) } return }
    if (e.phase === 'start') setLive({ ink: WASH[wash], seed: 1, pts: [[x, y, big * 0.7, 0]] })
    else if (e.phase === 'move') setLive(s => { if (!s) return s; const p = s.pts.at(-1), v = Math.hypot(x - p[0], y - p[1]); if (v < 0.5) return s; const goal = big * Math.max(0.22, 1.25 - v * 0.16), wide = p[2] + (goal - p[2]) * 0.34; return { ...s, pts: [...s.pts, [x, y, wide, v]].map(o => o.map(n => Math.round(n * 100) / 100)) } })
    else { if (live) { const pts = live.pts.length > 3 ? live.pts.map((p, i, all) => (i > all.length - 4 ? [p[0], p[1], p[2] * [0.75, 0.45, 0.15][i - all.length + 3], p[3]] : p)) : live.pts; sheets.put(q.id, { strokes: [...q.strokes, { ...live, pts }] }) } setLive(null) }
  }
  const rod = <Row w={w + 74} h={slim ? 12 : 17} gap={0} bg={{ from: '#7a5a3a', to: '#4a3422' }} justify="between"><Col w={14} h="fill" bg="#15130f" /><Col w={14} h="fill" bg="#15130f" /></Row>
  const scroll = <Col w="hug" align="center" gap={0}>{rod}<Col w={w + 36} pad={[18, slim ? 16 : 24]} bg="#8a9384" shadow={{ y: 14, blur: 34, color: '#00000088' }}><Sheet q={q} w={w} live={live} cursor="crosshair" onDrag={draw} /></Col>{rod}</Col>
  const tools = (
    <Col w={slim ? 'fill' : 330} gap={slim ? 20 : 32}>
      <Entry value={q.name} label="Name" font="title" size={slim ? 30 : 34} onChange={name => sheets.put(q.id, { name })} />
      <Row w="fill" gap={22} align="end">{Object.entries(SOFT).map(([n, v]) => <Col key={n} grow gap={8} align="center" label={`${n} brush`} onPress={() => setSoft(n)}><Draw w={70} h={62} view={[70, 62]}><Path d={`M35 58C${35 - v * 3.4} 40 ${35 - v * 2.6} 26 ${35 - v * 1.7} 20H${35 + v * 1.7}C${35 + v * 2.6} 26 ${35 + v * 3.4} 40 35 58Z`} fill={soft === n ? 'surface' : 'line'} /><Rect x={35 - v * 1.8} y={0} w={v * 3.6} h={20} fill="#8a6a45" /></Draw><Text color={soft === n ? 'text' : 'muted'}>{n}</Text></Col>)}</Row>
      <Row w="fill" gap={22}>{Object.entries(WASH).map(([n, v]) => <Col key={n} grow gap={8} align="center" label={`${n} ink`} onPress={() => setWash(n)}><Stack w={54} h={54} radius={27} bg="surface" border={wash === n ? 'accent' : 'line'} borderW={3} align="center" justify="center"><Col w={34} h={34} radius={17} bg="#16140f" opacity={v} /></Stack><Text color={wash === n ? 'text' : 'muted'}>{n}</Text></Col>)}</Row>
      <Row w="fill" gap={8} wrap><Button kind={sealing ? 'primary' : 'outline'} onPress={() => setSealing(!sealing)}>{sealing ? 'Press on the paper' : 'Seal'}</Button><Button kind="outline" icon="undo" label="Lift the last stroke" off={!q.strokes.length} onPress={() => sheets.put(q.id, { strokes: q.strokes.slice(0, -1) })} /><Button kind="outline" icon="trash" label="Take this sheet down" onPress={() => sheets.remove(q.id)} /></Row>
      <Row w="fill" gap={12} wrap align="end"><Col w={62} h={87} border="line" align="center" justify="center" label="New sheet" onPress={add}><Icon name="plus" color="muted" /></Col>{sheets.slice(0, slim ? 4 : 7).map(s => <Col key={s.id} border={s.id === q.id ? 'accent' : 'bg'} borderW={2}><Sheet q={s} w={60} onPress={() => setOpenId(s.id)} /></Col>)}</Row>
    </Col>
  )
  return slim ? <Col w="fill" gap={22} pad={[18, 16]} align="center">{scroll}{tools}</Col> : <Row w="fill" minH={screen.height} pad={[90, 24]} justify="center" gap={110}>{scroll}{tools}</Row>
}
