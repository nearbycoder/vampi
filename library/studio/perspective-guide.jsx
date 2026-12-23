export const page = { title: 'Vanishing points', icon: 'building', about: 'Streets and rooms in true perspective', style: {
  dark: false, colors: { bg: '#e3cfa9', surface: '#ecdcbb', raised: '#d5bd92', line: '#b0946a', text: '#33261a', muted: '#6b5538', accent: '#a33b20', onAccent: '#f8eeda' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 0, card: 0 } } }

// Everything is in units of 1200 by 800. A box stands on its nearest edge: x, foot, height, and how far it runs to each side.
const FIRST = [{ x: 250, y: 590, h: 330, l: 0.34, r: 0.3 }, { x: 610, y: 660, h: 210, l: 0.26, r: 0.24 }, { x: 905, y: 575, h: 390, l: 0.3, r: 0.36 }]
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const cross = (a, b, c, d) => { const k = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]); if (Math.abs(k) < 1e-6) return b; const t = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / k; return mix(a, b, t) }
const build = (b, L, R, V) => {
  const foot = [b.x, b.y], top = V ? mix(foot, V, b.h / Math.max(200, Math.hypot(V[0] - b.x, V[1] - b.y))) : [b.x, b.y - b.h], lf = mix(foot, L, b.l), rf = mix(foot, R, b.r), up = p => (V ? V : [p[0], p[1] - 1000])
  const lt = cross(lf, up(lf), top, L), rt = cross(rf, up(rf), top, R), back = cross(lt, R, rt, L), under = cross(lf, R, rf, L)
  return { foot, top, lf, rf, lt, rt, back, under }
}
const grid = (a, b, c, d, n, m) => Array.from({ length: n - 1 }, (_, i) => [mix(a, b, (i + 1) / n), mix(d, c, (i + 1) / n)]).concat(Array.from({ length: m - 1 }, (_, i) => [mix(a, d, (i + 1) / m), mix(b, c, (i + 1) / m)]))
const seg = l => l.map(([p, q]) => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('')

export default function VanishingPoints() {
  const [boxes, setBoxes] = useSaved('boxes', FIRST)
  const [eye, setEye] = useSaved('eye', { y: 400, l: -130, r: 1330, v: -900 })
  const [three, setThree] = useSaved('three', false)
  const [show, setShow] = useSaved('show', { rays: true, floors: true, fill: true })
  const [on, setOn] = useState(1)
  const grip = useRef(null)
  const slim = screen.narrow, w = slim ? screen.width : screen.width, h = slim ? Math.round(screen.width * 1.06) : screen.height, view = slim ? [1200, 1272] : [1200, 1200 * h / w], dy = slim ? 230 : 0
  const L = [eye.l, eye.y], R = [eye.r, eye.y], V = three ? [600, eye.v] : null, box = boxes[on]
  const set = f => setBoxes(l => l.map((b, i) => (i === on ? { ...b, ...f } : b)))
  const seen = p => [Math.max(26, Math.min(1174, p[0])), p[1]]
  const drag = e => {
    const x = e.x / e.w * view[0], y = e.y / e.h * view[1] - dy, far = p => Math.hypot(p[0] - x, p[1] - y)
    if (!e.phase || e.phase === 'start') {
      const all = [{ id: 'l', d: far(seen(L)) }, { id: 'r', d: far(seen(R)) }]
      if (box) { const q = build(box, L, R, V); all.push({ id: 'top', d: far(q.top) }, { id: 'bl', d: far(q.lf) }, { id: 'br', d: far(q.rf) }, { id: 'foot', d: far(q.foot) }) }
      boxes.forEach((b, i) => all.push({ id: 'pick', i, d: Math.min(far([b.x, b.y]), far([b.x, b.y - b.h / 2])) + 14 }))
      if (Math.abs(y - eye.y) < 26) all.push({ id: 'eye', d: 38 })
      const near = all.sort((a, b) => a.d - b.d)[0]
      grip.current = near.d < (slim ? 80 : 46) ? { ...near, x, y, l: eye.l, r: eye.r } : null
      if (near.id === 'pick' && grip.current) { setOn(near.i); grip.current.id = 'foot' }
      return
    }
    const g = grip.current; if (!g) return
    if (g.id === 'l') setEye(q => ({ ...q, l: Math.round(Math.min(480, g.l + (x - g.x) * 1.6)), y: Math.round(Math.max(80, Math.min(720, y))) }))
    if (g.id === 'r') setEye(q => ({ ...q, r: Math.round(Math.max(720, g.r + (x - g.x) * 1.6)), y: Math.round(Math.max(80, Math.min(720, y))) }))
    if (g.id === 'eye') setEye(q => ({ ...q, y: Math.round(Math.max(80, Math.min(720, y))) }))
    if (g.id === 'top') set({ h: Math.round(Math.max(30, Math.min(700, (box?.y ?? 0) - y))) })
    if (g.id === 'foot') set({ x: Math.round(Math.max(60, Math.min(1140, x))), y: Math.round(Math.max(100, Math.min(780, y))) })
    if (box && g.id === 'bl') set({ l: Math.max(0.05, Math.min(0.85, (x - box.x) / (L[0] - box.x))) })
    if (box && g.id === 'br') set({ r: Math.max(0.05, Math.min(0.85, (x - box.x) / (R[0] - box.x))) })
    if (e.phase === 'end') grip.current = null
  }
  const at = p => [p[0], p[1] + dy], order = boxes.map((b, i) => ({ b, i })).sort((p, q) => p.b.y - q.b.y)
  const art = (
    <Draw w={w} h={h} view={view} label="Drawing. Drag the points and boxes" cursor="grab" onPress={drag} onDrag={drag}>
      {show.rays && <Path d={[L, R].map(p => Array.from({ length: 25 }, (_, i) => { const a = (i - 12) / 12 * Math.PI / 2.3, s = p === L ? 1 : -1, q = at(p); return `M${q[0]} ${q[1]}L${(q[0] + s * Math.cos(a) * 2600).toFixed(0)} ${(q[1] + Math.sin(a) * 2600).toFixed(0)}` }).join('')).join('')} stroke="line" strokeW={0.8} opacity={0.65} />}
      <Line x1={0} x2={1200} y1={eye.y + dy} y2={eye.y + dy} stroke="accent" strokeW={1.6} />
      {order.map(({ b, i }) => {
        const q = Object.fromEntries(Object.entries(build(b, L, R, V)).map(([k, p]) => [k, at(p)])), floors = Math.max(1, Math.round(b.h / 62)), above = q.top[1] > eye.y + dy, me = i === on
        return <Fragment key={i}>
          <Poly closed points={[q.foot, q.lf, q.lt, q.top]} fill={show.fill ? '#c9a878' : 'surface'} stroke="text" strokeW={me ? 2.4 : 1.3} /><Poly closed points={[q.foot, q.rf, q.rt, q.top]} fill={show.fill ? '#f1e4c8' : 'surface'} stroke="text" strokeW={me ? 2.4 : 1.3} />
          {above && <Poly closed points={[q.top, q.lt, q.back, q.rt]} fill={show.fill ? '#fbf3e0' : 'surface'} stroke="text" strokeW={me ? 2.4 : 1.3} />}
          {show.floors && <Path d={seg([...grid(q.foot, q.lf, q.lt, q.top, 4, floors), ...grid(q.foot, q.rf, q.rt, q.top, 4, floors)])} stroke="text" strokeW={0.7} opacity={0.6} />}
          {me && [q.foot, q.top, q.lf, q.rf].map((p, k) => <Circle key={k} cx={p[0]} cy={p[1]} r={slim ? 13 : 7} fill={k ? 'surface' : 'accent'} stroke="accent" strokeW={slim ? 4 : 2} />)}
        </Fragment>
      })}
      {[L, R].map((p, k) => { const q = at(seen(p)), off = p[0] !== seen(p)[0]; return <Fragment key={k}><Circle cx={q[0]} cy={q[1]} r={slim ? 22 : 13} fill="bg" stroke="accent" strokeW={2.5} /><Path d={`M${q[0] - 7} ${q[1]}h14M${q[0]} ${q[1] - 7}v14`} stroke="accent" strokeW={2} />{off && <Label x={q[0]} y={q[1] - (slim ? 34 : 24)} anchor={k ? 'end' : 'start'} size={slim ? 36 : 13} color="accent">{`${Math.abs(p[0] - seen(p)[0])} off the sheet`}</Label>}</Fragment> })}
    </Draw>
  )
  const Tick = ({ k, name }) => <Row h={slim ? 42 : 30} gap={8} label={name} onPress={() => setShow({ ...show, [k]: !show[k] })}><Col w={16} h={16} border="text" borderW={1.5} bg={show[k] ? 'text' : undefined} /><Text>{name}</Text></Row>
  const bar = (
    <Row w={slim ? 'fill' : screen.width - 72} gap={slim ? 14 : 22} wrap={slim} pad={slim ? [16, 14] : [20, 12]} bg="surface" border="text">
      <Tick k="rays" name="Rays" /><Tick k="floors" name="Floors" /><Tick k="fill" name="Light" />
      <Row h={slim ? 42 : 30} gap={8} label="Third point" onPress={() => setThree(!three)}><Col w={16} h={16} border="text" borderW={1.5} bg={three ? 'accent' : undefined} /><Text>Third point</Text></Row>
      {!slim && <Space />}
      <Text color="muted">{box ? `Box ${on + 1} of ${boxes.length}` : 'No box chosen'}</Text>
      <Button icon="plus" off={boxes.length > 9} onPress={() => { setBoxes([...boxes, { x: 420 + (boxes.length * 173) % 420, y: Math.min(760, eye.y + 170 + (boxes.length * 37) % 90), h: 160, l: 0.18, r: 0.18 }]); setOn(boxes.length) }}>Box</Button><Button icon="trash" label="Remove box" off={!box} onPress={() => { setBoxes(boxes.filter((_, i) => i !== on)); setOn(0) }} />
    </Row>
  )
  const title = <Col gap={2} w="hug"><Text size={slim ? 22 : 28} weight={700}>Vanishing points</Text><Text color="muted" maxW={slim ? 340 : 420}>{`Horizon ${Math.round((720 - eye.y) / 6.4)}% up, ${eye.r - eye.l < 1100 ? 'points close together: steep and dramatic' : eye.r - eye.l > 2200 ? 'points far apart: calm, almost flat' : 'as the eye sees it from across a street'}`}</Text></Col>
  return slim ? <Col w="fill" gap={0}><Col pad={[16, 16, 0, 16]}>{title}</Col>{art}{bar}</Col> : <Stack w="fill" h={h} align="center" justify="end">{art}<Col x={36} y={30} w={440}>{title}</Col><Col w="hug" pad={[0, 0, 28, 0]}>{bar}</Col></Stack>
}
