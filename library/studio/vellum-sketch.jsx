export const page = { title: 'Vellum', icon: 'pen', about: 'A sketch sheet you can rewind', style: {
  dark: false, colors: { bg: '#f6f3ea', surface: '#fffdf7', raised: '#ebe6d8', line: '#d6cfbc', text: '#23262d', muted: '#6f6b60', accent: '#23262d', onAccent: '#fffdf7' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 20, card: 20 } } }

const INKS = ['#23262d', '#b8432f', '#2f6f86', '#c99a2e', '#7f9a76']
const TOOLS = [['free', 'pen', 'Pen'], ['line', 'minus', 'Line'], ['oval', 'globe', 'Oval'], ['box', 'stop', 'Box']]
// Points stand around the middle of the sheet; the shorter side is 800 units long.
const FIRST = [
  { k: 'oval', p: [-210, 232, 236, 292], c: 4, w: 2, f: 1 }, { k: 'box', p: [-150, 20, 60, 46], c: 0, w: 4, f: 0 },
  { k: 'line', p: [-138, 46, -164, 262], c: 0, w: 4 }, { k: 'line', p: [48, 46, 74, 262], c: 0, w: 4 }, { k: 'line', p: [-104, 46, -112, 226], c: 0, w: 4 }, { k: 'line', p: [16, 46, 24, 226], c: 0, w: 4 },
  { k: 'free', p: [-146, 20, -168, -90, -176, -190, -150, -236, -60, -250, 40, -236, 72, -190, 66, -90, 52, 20], c: 0, w: 4 },
  { k: 'free', p: [-132, -20, -150, -120, -146, -194, -56, -214, 34, -194, 42, -120, 34, -20], c: 1, w: 7 }, { k: 'line', p: [-84, -206, -80, 18], c: 1, w: 3 }, { k: 'line', p: [-48, -212, -46, 18], c: 1, w: 3 }, { k: 'line', p: [-12, -206, -10, 18], c: 1, w: 3 },
  { k: 'box', p: [146, 170, 222, 254], c: 1, w: 3, f: 1 }, { k: 'free', p: [184, 170, 182, 90, 190, 20, 176, -60], c: 4, w: 4 },
  { k: 'free', p: [186, 60, 226, 30, 262, -30, 266, -70, 226, -50, 196, 0, 186, 60], c: 4, w: 3, f: 1 }, { k: 'free', p: [186, 20, 140, -10, 112, -66, 116, -104, 154, -78, 180, -30, 186, 20], c: 4, w: 3, f: 1 }, { k: 'free', p: [178, -60, 160, -110, 172, -170, 192, -200, 208, -160, 204, -110, 178, -60], c: 4, w: 3, f: 1 },
  { k: 'free', p: [-300, 262, -160, 266, 40, 260, 180, 264, 310, 258], c: 0, w: 2 },
]
const pathOf = (s, m) => {
  const q = []; for (let i = 0; i < s.p.length; i += 2) q.push(m(s.p[i], s.p[i + 1]))
  const f = v => v.toFixed(1), [a, b] = [q[0], q.at(-1)]
  if (s.k === 'line') return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`
  if (s.k === 'box') return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(a[0])} ${f(b[1])}Z`
  if (s.k === 'oval') { const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, rx = Math.abs(b[0] - a[0]) / 2, ry = Math.abs(b[1] - a[1]) / 2, k = 0.5523
    return `M${f(cx - rx)} ${f(cy)}C${f(cx - rx)} ${f(cy - ry * k)} ${f(cx - rx * k)} ${f(cy - ry)} ${f(cx)} ${f(cy - ry)}C${f(cx + rx * k)} ${f(cy - ry)} ${f(cx + rx)} ${f(cy - ry * k)} ${f(cx + rx)} ${f(cy)}C${f(cx + rx)} ${f(cy + ry * k)} ${f(cx + rx * k)} ${f(cy + ry)} ${f(cx)} ${f(cy + ry)}C${f(cx - rx * k)} ${f(cy + ry)} ${f(cx - rx)} ${f(cy + ry * k)} ${f(cx - rx)} ${f(cy)}Z` }
  let d = `M${f(a[0])} ${f(a[1])}`
  for (let i = 1; i < q.length - 1; i++) d += `Q${f(q[i][0])} ${f(q[i][1])} ${f((q[i][0] + q[i + 1][0]) / 2)} ${f((q[i][1] + q[i + 1][1]) / 2)}`
  return d + `L${f(b[0])} ${f(b[1])}`
}

export default function Vellum() {
  const [marks, setMarks] = useSaved('marks', FIRST)
  const [at, setAt] = useSaved('at', FIRST.length)
  const [tool, setTool] = useSaved('tool', 'free')
  const [ink, setInk] = useSaved('ink', 0)
  const [wide, setWide] = useSaved('wide', 4)
  const [tint, setTint] = useSaved('tint', false)
  const [live, setLive] = useState(null)
  const [playing, setPlaying] = useState(false)
  const slim = screen.narrow, shown = marks.slice(0, at)
  useInterval(() => { if (at >= marks.length) setPlaying(false); else setAt(at + 1) }, playing ? 160 : null)
  useKey('mod+z', () => setAt(Math.max(0, at - 1)))
  useKey('mod+y', () => setAt(Math.min(marks.length, at + 1)))
  const draw = e => {
    const s = Math.min(e.w, e.h) / 800, x = Math.round((e.x - e.w / 2) / s), y = Math.round((e.y - e.h / 2) / s)
    if (e.phase === 'start') { setLive({ k: tool, p: [x, y, x, y], c: ink, w: wide, f: tint && tool !== 'line' ? 1 : 0 }); return }
    const now = l => { if (!l) return l; const n = l.p.length; return l.k === 'free' ? (Math.hypot(x - l.p[n - 2], y - l.p[n - 1]) < 5 ? l : { ...l, p: [...l.p, x, y] }) : { ...l, p: [l.p[0], l.p[1], x, y] } }
    if (e.phase === 'move') setLive(now)
    else { const done = now(live); if (done) { setMarks([...shown, done]); setAt(at + 1) } setLive(null) }
  }
  return (
    <Stack w="fill" h={screen.height} align="center" justify="end">
      <Draw w="fill" h={screen.height} onDrag={draw} cursor="crosshair" label="Sheet">
        {({ w, h }) => {
          const s = Math.min(w, h) / 800, m = (x, y) => [w / 2 + x * s, h / 2 + y * s], up = slim ? 60 : 44
          return <>
            <Path d={Array.from({ length: Math.ceil(w / 40) }, (_, i) => Array.from({ length: Math.ceil(h / 40) }, (_, j) => `M${i * 40 + 20} ${j * 40 + 20}h.1`).join('')).join('')} stroke="line" strokeW={2} />
            {[...shown, ...(live ? [live] : [])].map((t, i) => <Path key={i} d={pathOf(t, (x, y) => { const [a, b] = m(x, y); return [a, b - up] })} stroke={INKS[t.c]} strokeW={Math.max(1, t.w * s * 1.15)} fill={t.f ? INKS[t.c] + '3a' : 'none'} />)}
          </>
        }}
      </Draw>
      <Row w="fill" pad={slim ? 16 : 28} x={0} y={0} align="start">
        <Col grow gap={2}><Text font="title" italic size={24}>Vellum</Text><Text size="sm" color="muted">{at === marks.length ? `${at} marks` : `Mark ${at} of ${marks.length}. Draw to go on from here`}</Text></Col>
        <Button kind="quiet" icon="trash" label="Clear the sheet" onPress={() => { setMarks([]); setAt(0) }}>{slim ? undefined : 'New sheet'}</Button>
      </Row>
      <Col w="hug" pad={[0, 0, slim ? 12 : 28, 0]}><Col w={slim ? screen.width - 24 : 760} gap={10} pad={slim ? [14, 12] : [20, 14]} bg="surface" border="line" radius={24} shadow={{ y: 10, blur: 30, color: '#23262d22' }}>
        <Row w="fill" gap={12}>
          <Button kind="quiet" icon={playing ? 'pause' : 'play'} label="Replay" onPress={() => { if (at >= marks.length) setAt(0); setPlaying(!playing) }} />
          <Col grow><Slider label="Rewind" min={0} max={Math.max(1, marks.length)} value={at} onChange={v => { setPlaying(false); setAt(Math.min(marks.length, v)) }} /></Col>
          <Button kind="quiet" icon="undo" label="Undo" off={!at} onPress={() => setAt(Math.max(0, at - 1))} />
          <Button kind="quiet" icon="redo" label="Redo" off={at >= marks.length} onPress={() => setAt(Math.min(marks.length, at + 1))} />
        </Row>
        <Row w="fill" gap={slim ? 6 : 10} justify="between" wrap={slim}>
          <Row gap={2}>{TOOLS.map(([id, icon, name]) => <Button key={id} icon={icon} label={name} tip={name} kind={tool === id ? 'primary' : 'quiet'} onPress={() => setTool(id)} />)}
            <Button icon="drop" label="Wash inside" tip="Wash inside" kind={tint ? 'primary' : 'quiet'} onPress={() => setTint(!tint)} /></Row>
          <Row gap={slim ? 4 : 8}>{INKS.map((c, i) => <Col key={c} w={slim ? 32 : 28} h={slim ? 32 : 28} radius={16} bg={c} border={ink === i ? 'bg' : c} borderW={ink === i ? 5 : 0} shadow={ink === i ? { y: 0, blur: 0, spread: 2, color: c } : null} label={`Ink ${i + 1}`} onPress={() => setInk(i)} />)}</Row>
          <Row gap={2}>{[2, 4, 8, 16].map(v => <Stack key={v} w={34} h={36} align="center" justify="center" radius={17} bg={wide === v ? 'raised' : undefined} label={`Width ${v}`} onPress={() => setWide(v)}><Col w={v + 3} h={v + 3} radius={12} bg="text" /></Stack>)}</Row>
        </Row>
      </Col></Col>
    </Stack>
  )
}
