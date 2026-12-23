export const page = { title: 'Patch notebook', icon: 'wave', about: 'Draw the wave, the filter and the envelope of a sound', style: {
  dark: true, colors: { bg: '#3b0f1a', surface: '#4a1622', raised: '#5c2230', line: '#7a3a47', text: '#fbe9dc', muted: '#d0a3a0', accent: '#ff8f5e', onAccent: '#3b0f1a' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { md: 15 }, radius: { control: 20, card: 0 } } }
export const samples = { './patches': [
  { name: 'Brass swell', shape: 0.66, cut: 0.55, peak: 0.25, a: 180, d: 420, s: 0.7, r: 380 }, { name: 'Glass bell', shape: 0.04, cut: 0.86, peak: 0.1, a: 4, d: 900, s: 0.08, r: 1400 },
  { name: 'Rubber bass', shape: 0.98, cut: 0.3, peak: 0.72, a: 3, d: 210, s: 0.35, r: 90 }, { name: 'Attic organ', shape: 0.3, cut: 0.72, peak: 0.05, a: 12, d: 40, s: 0.95, r: 60 } ] }
const START = { name: 'New patch', shape: 0.33, cut: 0.6, peak: 0.2, a: 30, d: 300, s: 0.6, r: 300 }, clamp = (v, a, b) => Math.max(a, Math.min(b, v))
// Four waves in a row, each melting into the next: sine, triangle, saw, square.
const WAVES = [p => Math.sin(p * 2 * Math.PI), p => p < 0.25 ? p * 4 : p < 0.75 ? 2 - p * 4 : p * 4 - 4, p => 2 * ((p + 0.5) % 1) - 1, p => p < 0.5 ? 0.9 : -0.9]
const wave = (shape, p) => { const x = shape * 3, i = Math.min(2, Math.floor(x)), k = x - i; return WAVES[i](p) * (1 - k) + WAVES[i + 1](p) * k }
const waveName = s => ['Sine', 'Triangle', 'Saw', 'Square'][Math.round(s * 3)], hz = c => { const f = 40 * 2 ** (c * 9); return f >= 1000 ? `${(f / 1000).toFixed(1)} kHz` : `${Math.round(f)} Hz` }, ms = v => v >= 1000 ? `${(v / 1000).toFixed(1)} s` : `${v} ms`
// Times are laid out so that short ones, where the ear is sharp, get more room.
const room = v => Math.sqrt(v / 3000), back = x => Math.round(3000 * clamp(x, 0, 1) ** 2)

function Band({ name, say, h, onDrag, children }) {
  return (
    <Stack w="fill" h={h} border="line" borders="t">
      <Draw x={0} y={0} w="fill" h={h} cursor="pointer" label={name} onDrag={onDrag} onPress={e => onDrag({ ...e, phase: 'start' })}>{children}</Draw>
      <Row w="fill" pad={screen.narrow ? [16, 10] : [48, 14]} gap={14}><Text size="lg" weight={600} minW={76}>{name}</Text><Text grow color="muted" lines={1}>{say}</Text></Row>
    </Stack>
  )
}
export default function PatchNotebook() {
  const patches = useRecords('./patches'), n = screen.narrow
  const [open, setOpen] = useSaved('open', 's1')
  const hold = useRef(null), p = patches.get(open) ?? patches[0] ?? { ...START, name: '' }, set = f => p.id && patches.put(p.id, f)
  const h = n ? 210 : Math.max(196, Math.floor((screen.height - 176) / 3)), side = n ? 16 : 48
  const line = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
  const env = w => { const each = (w - side * 2) / 4, top = 52, low = h - 22, x1 = side + room(p.a) * each, x2 = x1 + room(p.d) * each, x3 = side + each * 3, x4 = x3 + room(p.r) * each, ys = low - p.s * (low - top); return { each, top, low, x1, x2, x3, x4, ys } }
  const shape = e => {
    const v = env(e.w); if (e.phase === 'start') hold.current = [['a', v.x1, v.top], ['d', v.x2, v.ys], ['s', v.x3, v.ys], ['r', v.x4, v.low]].sort((a, b) => Math.hypot(a[1] - e.x, a[2] - e.y) - Math.hypot(b[1] - e.x, b[2] - e.y))[0][0]
    if (e.phase !== 'move') return
    const level = clamp((v.low - e.y) / (v.low - v.top), 0, 1)
    if (hold.current === 'a') set({ a: Math.max(1, back((e.x - side) / v.each)) }); else if (hold.current === 'd') set({ d: Math.max(1, back((e.x - v.x1) / v.each)), s: level }); else if (hold.current === 's') set({ s: level }); else set({ r: Math.max(1, back((e.x - v.x3) / v.each)) })
  }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" h={n ? 72 : 108} pad={[side, 0]} gap={12}>
        {p.id ? <Entry grow value={p.name} label="Name of the patch" onChange={name => set({ name })} size={n ? 30 : 52} weight={300} /> : <Text grow size={n ? 30 : 52} weight={300}>An empty notebook</Text>}
        {p.id && <Button kind="quiet" icon="trash" label="Remove patch" onPress={() => patches.remove(p.id)} />}<Button kind="primary" icon="plus" onPress={() => setOpen(patches.add(START))}>New</Button>
      </Row>
      <Band name="Wave" say={waveName(p.shape)} h={h} onDrag={e => set({ shape: clamp((e.x - side) / (e.w - side * 2), 0, 1) })}>
        {({ w }) => { const mid = h / 2 + 12, amp = h / 2 - 40; return <>
          <Line x1={0} x2={w} y1={mid} y2={mid} stroke="line" strokeW={1} />
          <Path d={line(Array.from({ length: 241 }, (_, i) => [i / 240 * w, mid - amp * wave(p.shape, (i / 240 * (n ? 2 : 4)) % 1)]))} stroke="accent" strokeW={3} />
          {[0, 1, 2, 3].map(i => <Circle key={i} cx={side + i / 3 * (w - side * 2)} cy={h - 14} r={2.5} fill="muted" />)}<Circle cx={side + p.shape * (w - side * 2)} cy={h - 14} r={7} fill="text" />
        </> }}
      </Band>
      <Band name="Filter" say={`${hz(p.cut)}, ${p.peak < 0.15 ? 'no peak' : p.peak < 0.5 ? 'some peak' : 'sharp peak'}`} h={h} onDrag={e => set({ cut: clamp((e.x - side) / (e.w - side * 2), 0.02, 1), peak: clamp(1 - (e.y - 46) / (h - 100), 0, 1) })}>
        {({ w }) => { const x0 = side + p.cut * (w - side * 2), flat = h - 74, py = flat - 6 - p.peak * (h - 122), f = x => { const d = (x - x0) / (w * 0.05); return flat - p.peak * (h - 116) * Math.exp(-d * d * (d < 0 ? 0.5 : 2)) + (d > 0 ? 34 * d * 0.55 : 0) }, pts = Array.from({ length: 200 }, (_, i) => [i / 199 * w, Math.min(h, f(i / 199 * w))]); return <>
          <Path d={`${line(pts)}L${w} ${h}L0 ${h}Z`} fill={{ from: 'accent/30', to: 'accent/0' }} strokeW={0} /><Path d={line(pts)} stroke="accent" strokeW={3} />
          <Line x1={x0} x2={x0} y1={py} y2={h} stroke="muted" strokeW={1} dash={[3, 5]} /><Circle cx={x0} cy={py + 4} r={8} fill="text" />
        </> }}
      </Band>
      <Band name="Envelope" say={n ? `${ms(p.a)}, ${ms(p.d)}, ${Math.round(p.s * 100)}%, ${ms(p.r)}` : `${ms(p.a)} up, ${ms(p.d)} down, ${Math.round(p.s * 100)}% held, ${ms(p.r)} to fade`} h={h} onDrag={shape}>
        {({ w }) => { const v = env(w); return <>
          <Path d={`M${side} ${v.low}Q${(side + v.x1) / 2} ${v.top} ${v.x1} ${v.top}Q${v.x1 + (v.x2 - v.x1) * 0.25} ${v.ys} ${v.x2} ${v.ys}L${v.x3} ${v.ys}Q${v.x3 + (v.x4 - v.x3) * 0.25} ${v.low} ${v.x4} ${v.low}Z`} fill={{ from: 'accent/45', to: 'accent/5' }} stroke="accent" strokeW={3} />
          <Line x1={0} x2={w} y1={v.low} y2={v.low} stroke="line" strokeW={1} />{[[v.x1, v.top], [v.x2, v.ys], [v.x3, v.ys], [v.x4, v.low]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={8} fill="text" />)}
        </> }}
      </Band>
      <Row w="fill" gap={8} wrap pad={[side, 16]} border="line" borders="t">
        {patches.map(x => <Row key={x.id} h={36} pad={[16, 0]} radius={18} bg={x.id === p.id ? 'text' : 'surface'} onPress={() => setOpen(x.id)}><Text weight={600} color={x.id === p.id ? 'bg' : 'text'}>{x.name || 'Untitled'}</Text></Row>)}
        {!patches.length && <Text color="muted">Press New to write down the first sound.</Text>}
      </Row>
    </Col>
  )
}
