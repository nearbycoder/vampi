export const page = { title: 'Stained glass', icon: 'sun', about: 'Lead lines find their own way between the panes', style: {
  dark: true, colors: { bg: '#1b1a1d', surface: '#29272b', raised: '#343136', line: '#4a464c', text: '#e9e3da', muted: '#9f978f', accent: '#e3a63a', onAccent: '#1b1a1d' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 13, sm: 15, md: 17, lg: 20 }, radius: { control: 3, card: 0 } } }

// The window is 100 by 160 with a pointed top. Each pane is the ground nearer its seed than any other.
const H = 160, GLASS = ['#b3202c', '#e0622a', '#f0b43c', '#f4e3b0', '#6fa04a', '#1f6b57', '#3f8fb5', '#1d4a94', '#3a2f7a', '#8a3a78', '#dfe7e4', '#6b4a32']
const FRAME = `M0 ${H}V62C0 34 20 12 50 0C80 12 100 34 100 62V${H}Z`, EDGE = [[0, H], [0, 62], [2.2, 49], [8, 36], [17, 24], [30, 11.5], [50, 0], [70, 11.5], [83, 24], [92, 36], [97.8, 49], [100, 62], [100, H]]
const clip = (poly, a, b) => {
  // Keep the side of the line halfway from a to b that is nearer to a.
  const nx = b[0] - a[0], ny = b[1] - a[1], far = (a[0] + b[0]) / 2 * nx + (a[1] + b[1]) / 2 * ny, out = []
  let p = poly[0], u = p[0] * nx + p[1] * ny - far
  for (let i = 1; i <= poly.length; i++) { const q = poly[i < poly.length ? i : 0], v = q[0] * nx + q[1] * ny - far; if (u <= 0) out.push(p); if (u * v < 0) { const t = u / (u - v); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } p = q; u = v }
  return out
}
// A seed more than twice as far away as the pane reaches takes nothing from it.
const cells = seeds => seeds.map((a, i) => {
  let poly = EDGE, reach = Infinity
  for (let j = 0; j < seeds.length && poly.length; j++) { const b = seeds[j], dx = b[0] - a[0], dy = b[1] - a[1]; if (j === i || dx * dx + dy * dy > reach) continue
    poly = clip(poly, a, b); reach = 0; for (const p of poly) { const u = p[0] - a[0], v = p[1] - a[1]; reach = Math.max(reach, (u * u + v * v) * 4) } }
  return poly
})
const pathOf = c => (c.length ? 'M' + c.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + 'Z' : '')
const area = c => Math.abs(c.reduce((n, p, i) => { const q = c[(i + 1) % c.length]; return n + p[0] * q[1] - q[0] * p[1] }, 0) / 2)
// A sun over hills and water: rings of seeds around the sun, then rows below it.
const RIVER = (() => {
  const out = [[50, 52, 2]], ring = (n, r, cs, turn) => { for (let i = 0; i < n; i++) { const a = (i + turn) / n * 6.283, x = 50 + Math.cos(a) * r, y = 52 + Math.sin(a) * r; if (x > 1 && x < 99 && y > 4 && y < 94) out.push([x, y, cs[i % cs.length]]) } }
  ring(10, 19, [1, 2], 0); ring(14, 33, [0, 1, 0], 0.5); ring(18, 48, [9, 8], 0)
  ;[[100, [5, 4, 5, 4, 5]], [111, [4, 5, 4, 3, 4, 5]], [122, [7, 6, 10, 6, 7]], [132, [6, 7, 7, 10, 6, 7]], [142, [7, 8, 6, 7, 8]], [153, [8, 7, 8, 7, 8, 7]]].forEach(([y, cs]) => cs.forEach((c, i) => out.push([(i + 0.5) * 100 / cs.length + Math.sin(i * 2.1 + y) * 3, y + Math.cos(i * 1.7 + y) * 3, c])))
  return out.map(q => [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10, q[2]])
})()
const ROSE = [[50, 78, 2], ...[[8, 14, [0, 9], 0], [8, 28, [7, 6], 0.5], [16, 43, [8, 7, 0, 7], 0.5], [16, 60, [5, 7], 0], [14, 76, [8, 5], 0.5]].flatMap(([n, r, cs, t]) => Array.from({ length: n }, (_, i) => { const a = (i + t) / n * 6.283; return [50 + Math.cos(a) * r, 78 + Math.sin(a) * r, cs[i % cs.length]] })).filter(q => q[0] > 1 && q[0] < 99 && q[1] > 5 && q[1] < 158)]
export const samples = { './windows': [{ name: 'River chapel', seeds: RIVER }, { name: 'North rose', seeds: ROSE }] }
function Glass({ seeds, panes, w, lead = 1.5, dots, held, children, ...rest }) {
  const made = useMemo(() => (panes ?? cells(seeds)).map(pathOf), [panes ?? seeds])
  const by = GLASS.map((_, c) => made.filter((_, i) => seeds[i][2] === c).join(''))
  return (
    <Draw w={w} h={w * 1.6} view={[100, 160]} {...rest}>
      {by.map((d, c) => !!d && <Path key={c} d={d} fill={GLASS[c]} />)}
      <Path d={FRAME} fill={{ from: '#fff6d855', to: '#00000044', angle: 160 }} /><Path d={made.join('')} stroke="#0d0c0e" strokeW={lead} /><Path d={FRAME} stroke="#0d0c0e" strokeW={5} />
      {dots && <Path d={seeds.map(([x, y]) => `M${x - 0.9} ${y}a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0Z`).join('')} fill="#ffffff" opacity={0.75} />}{held != null && seeds[held] && <Circle cx={seeds[held][0]} cy={seeds[held][1]} r={2.6} stroke="#ffffff" strokeW={0.9} />}
    </Draw>
  )
}
const HOW = { Colour: 'Press a pane to put the chosen glass in it.', Move: 'Pull a pane and its neighbours follow.', Cut: 'Press where a new pane should start.', Join: 'Press a pane to give its place to the ones around it.' }

export default function StainedGlass() {
  const windows = useRecords('./windows')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [tool, setTool] = useSaved('tool', 'Colour')
  const [ink, setInk] = useSaved('glass', 2)
  const [drag, setDrag] = useState(null)
  const slim = screen.narrow, q = windows.get(openId) ?? windows[0], w = slim ? 270 : Math.min(450, (screen.height - 50) / 1.6)
  const add = () => { setOpenId(windows.add({ name: 'New window', seeds: Array.from({ length: 24 }, (_, i) => [(i % 4 + 0.5) * 25 + (Math.random() - 0.5) * 14, Math.floor(i / 4) * 26 + 16 + (Math.random() - 0.5) * 14, [10, 3, 6][i % 3]]) })); setTool('Colour') }
  const seeds = drag?.seeds ?? q?.seeds ?? [], places = seeds.map(s => `${s[0]} ${s[1]}`).join(), panes = useMemo(() => cells(seeds), [places]), sizes = panes.map(area)
  if (!q) return <Col w="fill" h={screen.height} justify="center"><Empty icon="sun" title="No windows" action={<Button kind="primary" onPress={add}>Cut a window</Button>} /></Col>
  const near = (x, y) => { let at = 0, d = 1e9; seeds.forEach((s, i) => { const v = (s[0] - x) ** 2 + (s[1] - y) ** 2; if (v < d) { d = v; at = i } }); return at }
  const save = next => windows.put(q.id, { seeds: next })
  const touch = e => {
    const x = Math.max(1, Math.min(99, e.x / e.w * 100)), y = Math.max(2, Math.min(H - 1, e.y / e.h * H)), i = near(x, y)
    if (tool === 'Move') { if (e.phase === 'start') setDrag({ i, seeds }); else if (e.phase === 'move') setDrag(d => d && { ...d, seeds: d.seeds.map((s, k) => (k === d.i ? [Math.round(x * 10) / 10, Math.round(y * 10) / 10, s[2]] : s)) }); else { if (drag) save(drag.seeds); setDrag(null) } return }
    if (tool === 'Colour') { if (e.phase !== 'end' && seeds[i][2] !== ink) save(seeds.map((s, k) => (k === i ? [s[0], s[1], ink] : s))) }
    else if (e.phase === 'start') { if (tool === 'Cut' && seeds.length < 110) save([...seeds, [Math.round(x * 10) / 10, Math.round(y * 10) / 10, ink]]); if (tool === 'Join' && seeds.length > 2) save(seeds.filter((_, k) => k !== i)) }
  }
  const count = GLASS.map((_, c) => sizes.reduce((n, a, i) => n + (seeds[i][2] === c ? a : 0), 0)), total = count.reduce((a, b) => a + b, 1), tiny = sizes.filter(a => a < 22).length
  const pane = <Col w="hug" ><Glass seeds={seeds} panes={panes} w={w} dots={tool === 'Move' || tool === 'Join'} held={drag?.i} label={`${q.name}. ${HOW[tool]}`} cursor="crosshair" onDrag={touch} /></Col>
  const tools = (
    <Col w={slim ? 'fill' : 400} gap={slim ? 20 : 28}>
      <Row w="fill"><Entry grow value={q.name} label="Name" font="title" size={slim ? 36 : 50} onChange={name => windows.put(q.id, { name })} /><Button kind="quiet" icon="trash" label="Break this window" onPress={() => windows.remove(q.id)} /></Row>
      <Col w="fill" gap={10}><Row w="fill" gap={26} border="line" borders="b">{Object.keys(HOW).map(t => <Col key={t} pad={[0, 0, 10, 0]} border={tool === t ? 'accent' : undefined} borders="b" borderW={2} onPress={() => setTool(t)}><Text size={20} color={tool === t ? 'text' : 'muted'}>{t}</Text></Col>)}</Row><Text color="muted">{HOW[tool]}</Text></Col>
      <Grid cols={6} gap={slim ? 8 : 10}>{GLASS.map((c, i) => <Col key={c} h={slim ? 50 : 56} bg={{ from: c, to: c + 'b0', angle: 150 }} border={ink === i ? 'text' : '#0d0c0e'} borderW={ink === i ? 3 : 2} label={`Glass ${i + 1}, ${Math.round(count[i] / total * 100)} percent of the window`} tip={`${Math.round(count[i] / total * 100)}% of the window`} onPress={() => { setInk(i); if (tool === 'Move' || tool === 'Join') setTool('Colour') }} />)}</Grid>
      <Col w="fill" gap={10}><Row w="fill" h={10} gap={0}>{count.map((n, i) => (n > 0 ? <Col key={i} grow={n} h={10} bg={GLASS[i]} /> : null))}</Row><Text color={tiny > 3 ? 'accent' : 'muted'}>{`${seeds.length} panes. ${tiny ? `${tiny} ${tiny === 1 ? 'is' : 'are'} smaller than a thumb and hard to cut.` : 'All are large enough to cut.'}`}</Text></Col>
      <Row w="fill" gap={14} wrap align="end"><Col w={62} h={102} border="line" radius={[31, 31, 0, 0]} align="center" justify="center" label="New window" onPress={add}><Icon name="plus" color="muted" /></Col>{windows.slice(0, slim ? 4 : 5).map(o => <Col key={o.id} opacity={o.id === q.id ? 1 : 0.55}><Glass seeds={o.seeds} w={62} lead={1.8} label={`Open ${o.name}`} onPress={() => setOpenId(o.id)} /></Col>)}</Row>
    </Col>
  )
  return slim ? <Col w="fill" gap={24} pad={[18, 20]} align="center">{pane}{tools}</Col> : <Row w="fill" minH={screen.height} pad={[80, 20]} justify="center" gap={110}>{pane}{tools}</Row>
}
