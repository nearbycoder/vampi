export const page = { title: 'Timing curve', icon: 'activity', about: 'Bend the curve, watch it move', style: {
  dark: false, colors: { bg: '#d9f26b', surface: '#e6f893', raised: '#c8e353', line: '#9fb82f', text: '#14180a', muted: '#4d5a1c', accent: '#14180a', onAccent: '#d9f26b' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 999, card: 0 } } }

const NAMED = { Linear: [0, 0, 1, 1], 'Slow start': [0.6, 0, 0.9, 0.35], 'Soft landing': [0.16, 0.84, 0.32, 1], 'Both ends': [0.7, 0, 0.3, 1], Overshoot: [0.3, 1.42, 0.55, 1], 'Wind up': [0.5, -0.4, 0.4, 1.3] }
const at = (a, b, t) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t
// How far along at a moment: finds the place on the curve that stands over that time.
const ease = (c, x) => { let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (at(c[0], c[2], m) < x) lo = m; else hi = m } return at(c[1], c[3], (lo + hi) / 2) }
export const samples = { './curves': [{ name: 'Drawer opens', c: [0.2, 0.9, 0.3, 1], ms: 320 }, { name: 'Card is dealt', c: [0.3, 1.35, 0.5, 1], ms: 480 }, { name: 'Page fades', c: [0.4, 0, 0.6, 1], ms: 180 }] }

export default function TimingCurve() {
  const curves = useRecords('./curves')
  const [c, setC] = useSaved('curve', NAMED.Overshoot)
  const [ms, setMs] = useSaved('ms', 900)
  const [t, setT] = useState(null)
  const [name, setName] = useState('')
  const slim = screen.narrow, W = slim ? screen.width - 32 : 520, H = slim ? 380 : 620, pad = slim ? 30 : 48, box = W - pad * 2, tall = H / 2, top = H / 4
  const grip = useRef(0)
  // A run, half a second of rest at each end, then again.
  useInterval(() => setT(v => ((v ?? 0) + 33) % (ms + 900)), t === null ? null : 33)
  const now1 = t === null ? 1 : Math.max(0, Math.min(1, (t - 450) / ms)), gone = ease(c, now1), px = x => pad + x * box, py = y => top + (1 - y) * tall
  const drag = e => {
    const x = (e.x / e.w * W - pad) / box, y = 1 - (e.y / e.h * H - top) / tall
    if (!e.phase || e.phase === 'start') grip.current = Math.hypot(c[0] - x, c[1] - y) < Math.hypot(c[2] - x, c[3] - y) ? 0 : 2
    const v = [Math.max(0, Math.min(1, x)), Math.max(-0.45, Math.min(1.45, y))].map(q => Math.round(q * 100) / 100), g = grip.current
    setC(q => (g ? [q[0], q[1], ...v] : [...v, q[2], q[3]]))
  }
  const css = `cubic-bezier(${c.join(', ')})`, over = Math.max(...Array.from({ length: 41 }, (_, i) => ease(c, i / 40)))
  const graph = (
    <Draw w={W} h={H} label="Curve. Drag the two handles" cursor="grab" onPress={drag} onDrag={drag}>
      <Path d={Array.from({ length: 11 }, (_, i) => `M${px(i / 10)} ${py(0)}V${py(1)}M${px(0)} ${py(i / 10)}H${px(1)}`).join('')} stroke="line" strokeW={0.7} opacity={0.6} />
      <Path d={`M${px(0)} ${py(0)}H${px(1)}M${px(0)} ${py(1)}H${px(1)}`} stroke="text" strokeW={1.2} />
      <Line x1={px(0)} y1={py(0)} x2={px(c[0])} y2={py(c[1])} stroke="text" strokeW={1.6} /><Line x1={px(1)} y1={py(1)} x2={px(c[2])} y2={py(c[3])} stroke="text" strokeW={1.6} />
      <Path d={`M${px(0)} ${py(0)}C${px(c[0])} ${py(c[1])} ${px(c[2])} ${py(c[3])} ${px(1)} ${py(1)}`} stroke="text" strokeW={slim ? 6 : 9} />
      {[[c[0], c[1]], [c[2], c[3]]].map(([x, y], i) => <Circle key={i} cx={px(x)} cy={py(y)} r={slim ? 12 : 14} fill="bg" stroke="text" strokeW={4} />)}
      <Circle cx={px(now1)} cy={py(gone)} r={slim ? 7 : 9} fill="#ff4a1c" /><Line x1={px(1) + 8} x2={px(1) + 20} y1={py(gone)} y2={py(gone)} stroke="#ff4a1c" strokeW={5} />
      <Label x={px(0)} y={py(0) + 20} size={12} color="muted">time</Label><Label x={px(1)} y={py(0) + 20} size={12} anchor="end" color="muted">{`${ms} ms`}</Label>
    </Draw>
  )
  // The same move drawn as a strobe picture: where the block stands at equal beats.
  const strobe = (
    <Draw w="fill" h={slim ? 92 : 132} label="The move, seen at equal beats">
      {({ w }) => { const b = slim ? 44 : 76, room = w - b * 1.9, x = v => b * 0.3 + v * room; return <>
        {Array.from({ length: 13 }, (_, i) => <Rect key={i} x={x(ease(c, i / 12))} y={8} w={b} h={b} r={b * 0.2} stroke="text" strokeW={1.2} opacity={0.5} />)}
        <Rect x={x(gone)} y={8} w={b} h={b} r={b * 0.2} fill="#ff4a1c" /><Line x1={x(0)} x2={x(1) + b} y1={b + 22} y2={b + 22} stroke="text" strokeW={1.2} />
        {Array.from({ length: 13 }, (_, i) => <Line key={i} x1={x(ease(c, i / 12)) + b / 2} x2={x(ease(c, i / 12)) + b / 2} y1={b + 16} y2={b + 28} stroke="text" strokeW={1.6} />)}
      </> }}
    </Draw>
  )
  const panel = (
    <Col grow={!slim} w={slim ? 'fill' : undefined} gap={slim ? 20 : 30}>
      <Text size={slim ? 32 : 54} weight={700} leading={1} track={-1.5}>{over > 1.005 ? `Goes ${Math.round((over - 1) * 100)}% too far, then settles` : c[1] < 0 ? 'Pulls back before it goes' : c[0] > 0.45 && c[2] < 0.45 ? 'Gentle at both ends' : c[1] > c[0] ? 'Leaves fast, lands softly' : 'Gathers speed to the end'}</Text>
      {strobe}
      <Row w="fill" gap={8} wrap>{Object.entries(NAMED).map(([k, v]) => <Button key={k} kind={v.join() === c.join() ? 'primary' : 'outline'} onPress={() => setC(v)}>{k}</Button>)}</Row>
      <Row w="fill" gap={14}><Button kind="primary" size="lg" icon={t === null ? 'play' : 'pause'} onPress={() => setT(t === null ? 0 : null)}>{t === null ? 'Play' : 'Pause'}</Button><Col grow><Slider label="Length" min={100} max={2000} step={20} value={ms} onChange={setMs} /></Col><Text weight={600} w={66} align="end">{`${ms} ms`}</Text></Row>
      <Row w="fill" h={48} border="text" borders="tb" gap={8} label="Copy the curve" onPress={() => { app.copy(css); app.notify('Curve copied') }}><Text mono size={slim ? 12 : 14} grow lines={1}>{css}</Text><Icon name="copy" /></Row>
      <Col w="fill" gap={4}>
        <Row w="fill" gap={8}><Entry grow value={name} label="Name for this move" placeholder="Name this move to keep it" onChange={setName} onEnter={() => { if (name.trim()) { curves.add({ name: name.trim(), c, ms }); setName('') } }} /><Button icon="plus" off={!name.trim()} onPress={() => { curves.add({ name: name.trim(), c, ms }); setName('') }}>Keep</Button></Row>
        {curves.map(q => <Row key={q.id} w="fill" minH={slim ? 44 : 36} gap={12}><Row grow gap={12} label={`Use ${q.name}`} onPress={() => { setC(q.c); setMs(q.ms) }}><Draw w={34} h={26} view={[34, 26]}><Path d={`M3 22C${3 + q.c[0] * 28} ${22 - q.c[1] * 16} ${3 + q.c[2] * 28} ${22 - q.c[3] * 16} 31 6`} stroke="text" strokeW={2.4} /></Draw><Text weight={500} grow>{q.name}</Text><Text color="muted" size="sm">{`${q.ms} ms`}</Text></Row><Icon name="close" size={15} color="muted" label={`Remove ${q.name}`} onPress={() => curves.remove(q.id)} /></Row>)}
      </Col>
    </Col>
  )
  return slim ? <Col w="fill" gap={10} pad={[16, 18]}>{graph}{panel}</Col> : <Row w="fill" minH={screen.height} gap={56} pad={[36, 28]}>{graph}{panel}</Row>
}
