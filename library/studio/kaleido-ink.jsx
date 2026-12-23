export const page = { title: 'Kaleidoscope', icon: 'sparkles', about: 'One stroke, seen in every mirror', style: {
  dark: true, colors: { bg: '#050507', surface: '#101015', raised: '#1c1c24', line: '#2e2e39', text: '#f4f2ee', muted: '#9b9aa6', accent: '#f4f2ee', onAccent: '#050507' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 999, card: 20 } } }

const GLASS = ['#ff5964', '#ffb400', '#f6f1d5', '#35a7a0', '#4d7cff', '#b26bff']
const wave = (r0, r1, a0, a1, bend, c, w) => ({ c, w, p: Array.from({ length: 15 }, (_, i) => { const t = i / 14, r = r0 + (r1 - r0) * t, a = a0 + (a1 - a0) * t + Math.sin(t * Math.PI) * bend; return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)] }).flat() })
const FIRST = [wave(40, 440, 0, 0.36, 0.14, 4, 10), wave(120, 430, 0.02, 0.05, 0.22, 0, 5), wave(180, 300, 0.4, 0.02, 0.05, 1, 16), wave(330, 462, 0.38, 0.12, -0.08, 3, 8), wave(60, 150, 0.3, 0.05, 0.3, 2, 4), wave(250, 262, 0.02, 0.36, 0, 5, 5), wave(400, 408, 0.05, 0.36, 0.02, 1, 3), wave(470, 474, 0, 0.4, 0, 2, 3), wave(90, 96, 0, 0.4, 0, 1, 6)]

export default function Kaleidoscope() {
  const [strokes, setStrokes] = useSaved('strokes', FIRST)
  const [mirrors, setMirrors] = useSaved('mirrors', 8)
  const [glass, setGlass] = useSaved('glass', 0)
  const [wide, setWide] = useSaved('wide', 6)
  const [gone, setGone] = useState([])
  const [live, setLive] = useState(null)
  const [turn, setTurn] = useState(0)
  const [spin, setSpin] = useState(false)
  const kept = useRecords('./kept', { sort: '-day' })
  const slim = screen.narrow, size = slim ? screen.width : Math.min(screen.height, 800)
  useInterval(() => setTurn(t => (t + 0.006) % (Math.PI * 2)), spin ? 40 : null)
  const draw = e => {
    const x = Math.round((e.x / e.w - 0.5) * 1000), y = Math.round((e.y / e.h - 0.5) * 1000)
    if (e.phase === 'start') { setLive({ c: glass, w: wide, p: [x, y] }); return }
    const more = l => (l && Math.hypot(x - l.p.at(-2), y - l.p.at(-1)) > 6 ? { ...l, p: [...l.p, x, y] } : l)
    if (e.phase === 'move') setLive(more)
    else { const s = more(live); if (s && s.p.length > 2) { setStrokes([...strokes, s]); setGone([]) } setLive(null) }
  }
  // Every stroke is drawn once for each mirror, turned, and once more turned the other way round.
  const seen = (s, turned) => {
    let d = ''
    for (let k = 0; k < mirrors; k++) for (const side of [1, -1]) {
      const a = k * 2 * Math.PI / mirrors + turned, co = Math.cos(a), si = Math.sin(a), q = []
      for (let i = 0; i < s.p.length; i += 2) { const x = s.p[i], y = s.p[i + 1] * side; q.push([(500 + x * co - y * si).toFixed(0), (500 + x * si + y * co).toFixed(0)]) }
      d += `M${q[0].join(' ')}` + q.slice(1, -1).map((p, i) => `Q${p.join(' ')} ${(+p[0] + +q[i + 2][0]) / 2} ${(+p[1] + +q[i + 2][1]) / 2}`).join('') + `L${q.at(-1).join(' ')}`
    }
    return d
  }
  const view = (
    <Draw w={size} h={size} view={[1000, 1000]} label="Mirrors. Draw anywhere" cursor="crosshair" onDrag={draw}>
      <Circle cx={500} cy={500} r={494} fill="surface" />
      {(live || !strokes.length) && Array.from({ length: mirrors * 2 }, (_, i) => { const a = i * Math.PI / mirrors; return <Line key={i} x1={500} y1={500} x2={500 + Math.cos(a) * 494} y2={500 + Math.sin(a) * 494} stroke="line" strokeW={1.5} /> })}
      {[...strokes, ...(live ? [live] : [])].map((s, i) => <Path key={i} d={seen(s, turn * (i % 2 ? 1 : -1))} stroke={GLASS[s.c]} strokeW={s.w * 1.6} opacity={0.9} />)}
      <Circle cx={500} cy={500} r={494} stroke="line" strokeW={3} />
    </Draw>
  )
  const undo = () => { if (strokes.length) { setGone([...gone, strokes.at(-1)]); setStrokes(strokes.slice(0, -1)) } }
  const redo = () => { if (gone.length) { setStrokes([...strokes, gone.at(-1)]); setGone(gone.slice(0, -1)) } }
  useKey('mod+z', undo)
  const colours = <Styled with={{}}>{GLASS.map((c, i) => <Stack key={c} w={slim ? 46 : 52} h={slim ? 46 : 52} align="center" justify="center" label={`Glass ${i + 1}`} onPress={() => setGlass(i)}><Col w={glass === i ? 40 : 24} h={glass === i ? 40 : 24} radius={20} bg={c} motion="spring" /></Stack>)}</Styled>
  const widths = [3, 6, 12, 24].map(v => <Stack key={v} w={44} h={44} radius={22} bg={wide === v ? 'raised' : undefined} align="center" justify="center" label={`Width ${v}`} onPress={() => setWide(v)}><Col w={Math.max(4, v)} h={Math.max(4, v)} radius={12} bg="text" /></Stack>)
  const acts = <><Button kind="quiet" icon="undo" label="Undo" off={!strokes.length} onPress={undo} /><Button kind="quiet" icon="redo" label="Redo" off={!gone.length} onPress={redo} /><Button kind={spin ? 'primary' : 'quiet'} icon="refresh" label="Turn the glass" onPress={() => setSpin(!spin)} /><Button kind="quiet" icon="trash" label="Clear" onPress={() => { setGone([]); setStrokes([]) }} /></>
  const keep = <Button icon="plus" off={!strokes.length} onPress={() => kept.add({ strokes, mirrors, day: today() })}>Keep</Button>
  const count = <><Text size={slim ? 40 : 88} weight={300} leading={0.9}>{mirrors}</Text><Text color="muted" size="sm">mirrors</Text><Stepper value={mirrors} min={3} max={16} onChange={setMirrors} /></>
  const old = kept.slice(0, slim ? 4 : 5).map((k, i) => <Row key={k.id} gap={4}><Button kind="quiet" size="sm" onPress={() => { setStrokes(k.strokes); setMirrors(k.mirrors); setGone([]) }}>{`Glass ${kept.length - i}, ${k.strokes.length} strokes`}</Button><Button kind="quiet" size="sm" icon="trash" label="Delete kept glass" onPress={() => kept.remove(k.id)} /></Row>)
  if (slim) return <Col w="fill" minH={screen.height} gap={14} justify="between" pad={[0, 0, 18, 0]}>{view}<Row w="fill" justify="center" gap={6}>{colours}</Row><Row w="fill" justify="center" gap={14}>{count}</Row><Row w="fill" justify="center" gap={8}>{widths}</Row><Row w="fill" justify="center" gap={6}>{acts}{keep}</Row><Col align="center">{old}</Col></Col>
  return (
    <Row w="fill" h={screen.height} justify="between" pad={[34, 0]}>
      <Col w={150} h="fill" justify="between" pad={[0, 38]}><Col gap={10}>{count}</Col><Col gap={2}>{old}{keep}</Col></Col>
      {view}
      <Col w={150} h="fill" justify="between" align="end" pad={[0, 38]}><Col gap={4} align="end">{colours}</Col><Col gap={2} align="end">{widths}</Col><Row gap={0} wrap justify="end">{acts}</Row></Col>
    </Row>
  )
}
