export const page = { title: 'Flipbook', icon: 'layers', about: 'Draw a frame, see the last one through it', style: {
  dark: false, colors: { bg: '#a9c4d4', surface: '#fff6c9', raised: '#c3d7e2', line: '#7f9fb2', text: '#1c2a33', muted: '#3f5563', accent: '#e4472b', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'hand' }, radius: { control: 999, card: 6 } } }

// A page is 100 by 100. A stroke is [ink, width, points].
const ring = (x, y, rx, ry, a0 = 0, a1 = 6.3) => Array.from({ length: 15 }, (_, i) => { const a = a0 + (a1 - a0) * i / 14; return [Math.round((x + Math.cos(a) * rx) * 10) / 10, Math.round((y + Math.sin(a) * ry) * 10) / 10] }).flat()
// A ball that falls, flattens on the ground, and jumps back up while a small plant nods.
const FIRST = Array.from({ length: 10 }, (_, i) => {
  const t = i / 10, high = Math.pow(Math.abs(t * 2 - 1), 1.7), flat = i === 5 ? 0.62 : i === 4 || i === 6 ? 1.12 : 1, y = 78 - 11 * flat - high * 46, nod = Math.sin(t * Math.PI * 2) * 5
  return [[0, 1, [6, 80, 30, 80.6, 60, 79.6, 94, 80.2]], [1, 1.6, ring(38, y, 11 / flat, 11 * flat)], [1, 1, ring(38, y, 6.5 / flat, 6.5 * flat, 3.4, 4.6)], [0, 1, [76, 80, 76.5, 70, 77 + nod * 0.5, 62, 78 + nod, 55]], [2, 1.4, [78 + nod, 55, 70 + nod, 50, 69 + nod, 43, 77 + nod, 46, 78 + nod, 55, 85 + nod, 47, 90 + nod, 45, 87 + nod, 52, 78 + nod, 55]], ...(i > 3 && i < 7 ? [[0, 1, [20, 76, 15, 73]], [0, 1, [56, 76, 61, 73]]] : [])]
})
const INKS = ['#1c2a33', '#e4472b', '#2f8f5b', '#2d62c4']
const pathOf = p => { let d = `M${p[0]} ${p[1]}`; for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${(p[i] + p[i + 2]) / 2} ${(p[i + 1] + p[i + 3]) / 2}`; return d + `L${p.at(-2)} ${p.at(-1)}` }
const Marks = ({ marks, ghost, tint }) => marks.map(([c, w, p], i) => <Path key={i} d={pathOf(p)} stroke={tint ?? INKS[c]} strokeW={w} opacity={ghost ?? 1} />)
export const samples = { './books': [{ name: 'Ball and plant', frames: FIRST, fps: 10 }] }

export default function Flipbook() {
  const books = useRecords('./books')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [at, setAt] = useState(3)
  const [ink, setInk] = useSaved('ink', 1)
  const [wide, setWide] = useSaved('wide', 1.6)
  const [onion, setOnion] = useSaved('onion', true)
  const [live, setLive] = useState(null)
  const [play, setPlay] = useState(false)
  const slim = screen.narrow, size = slim ? 342 : 560, b = books.get(openId) ?? books[0], frames = b?.frames ?? [[]], n = Math.min(at, frames.length - 1)
  useInterval(() => setAt((n + 1) % frames.length), play ? 1000 / (b?.fps ?? 10) : null)
  useKey('left', () => setAt(Math.max(0, n - 1))); useKey('right', () => setAt(Math.min(frames.length - 1, n + 1))); useKey('space', () => setPlay(!play))
  const start = () => { setOpenId(books.add({ name: 'New book', frames: [[]], fps: 8 })); setAt(0); setPlay(false) }
  if (!b) return <Col w="fill" h={screen.height} justify="center"><Empty icon="layers" title="No flipbooks" action={<Button kind="primary" onPress={start}>Take a new pad</Button>} /></Col>
  const save = f => books.put(b.id, { frames: f }), set = m => save(frames.map((q, i) => (i === n ? m : q)))
  const draw = e => {
    const x = Math.round(e.x / e.w * 1000) / 10, y = Math.round(e.y / e.h * 1000) / 10
    if (e.phase === 'start') { setPlay(false); setLive([ink, wide, [x, y]]) }
    else if (e.phase === 'move') setLive(l => l && (Math.hypot(l[2].at(-2) - x, l[2].at(-1) - y) > 1.2 ? [l[0], l[1], [...l[2], x, y]] : l))
    else { if (live) set([...frames[n], [live[0], live[1], [...live[2], x, y]]]); setLive(null) }
  }
  const insert = copy => { save(frames.toSpliced(n + 1, 0, copy ? frames[n] : [])); setAt(n + 1) }
  const pad = (
    <Stack w={size + 12} h={size + 34}>
      {[3, 2, 1].map(i => <Col key={i} x={i * 3} y={24 + i * 3} w={size} h={size} bg={i % 2 ? '#f5e9ae' : '#fdf1bd'} border="#d8c983" />)}
      <Col x={0} y={0} w={size} h={26} bg={INKS[1]} radius={[5, 5, 0, 0]} />
      <Draw x={0} y={24} w={size} h={size} view={[100, 100]} bg="surface" label={`Page ${n + 1}. Draw here`} cursor="crosshair" onDrag={draw}>
        {onion && !play && n > 1 && <Marks marks={frames[n - 2]} ghost={0.13} tint="#5b86a0" />}{onion && !play && n > 0 && <Marks marks={frames[n - 1]} ghost={0.28} tint="#5b86a0" />}
        <Marks marks={frames[n]} />{live && <Marks marks={[live]} />}
        <Label x={95} y={95} size={4.6} anchor="end" font="title" color="muted">{String(n + 1)}</Label>
      </Draw>
    </Stack>
  )
  const strip = <Scroll dir="x" gap={8} w="fill">{frames.map((f, i) => <Draw key={i} w={slim ? 56 : 74} h={slim ? 56 : 74} view={[100, 100]} bg="surface" label={`Page ${i + 1}`} onPress={() => { setPlay(false); setAt(i) }}><Marks marks={f} />{i === n && <Rect x={3} y={3} w={94} h={94} stroke="accent" strokeW={6} />}</Draw>)}</Scroll>
  const pens = <Row gap={slim ? 8 : 12} w="hug">{INKS.map((c, i) => <Col key={c} w={slim ? 38 : 42} h={slim ? 38 : 42} radius={21} bg={c} border="surface" borderW={ink === i ? 5 : 0} shadow={ink === i ? { y: 0, blur: 0, spread: 2, color: c } : null} label={`Pen ${i + 1}`} onPress={() => setInk(i)} />)}{[1, 1.6, 3.4].map(v => <Stack key={v} w={slim ? 38 : 42} h={slim ? 38 : 42} radius={21} bg={wide === v ? 'surface' : 'raised'} align="center" justify="center" label={`Width ${v}`} onPress={() => setWide(v)}><Col w={v * 5} h={v * 5} radius={9} bg="text" /></Stack>)}</Row>
  const side = (
    <Col grow={!slim} w={slim ? 'fill' : undefined} gap={slim ? 16 : 26}>
      <Entry value={b.name} label="Name" font="title" size={slim ? 38 : 60} weight={700} onChange={name => books.put(b.id, { name })} />
      <Row w="fill" gap={10}><Button kind="primary" size="lg" icon={play ? 'pause' : 'play'} onPress={() => setPlay(!play)}>{play ? 'Hold' : 'Flip'}</Button><Button size="lg" icon="chevron-left" label="Page before" off={!n} onPress={() => setAt(n - 1)} /><Button size="lg" icon="chevron-right" label="Next page" off={n === frames.length - 1} onPress={() => setAt(n + 1)} /></Row>
      <Row w="fill" gap={14}><Col grow><Slider label="Pages in a second" min={2} max={24} value={b.fps} onChange={fps => books.put(b.id, { fps })} /></Col><Text weight={700}>{`${b.fps} a second, ${(frames.length / b.fps).toFixed(1)} s`}</Text></Row>
      {pens}
      <Row w="fill" gap={8} wrap><Button icon="plus" onPress={() => insert(false)}>Page</Button><Button icon="copy" onPress={() => insert(true)}>Same again</Button><Button icon="undo" label="Undo last stroke" off={!frames[n].length} onPress={() => set(frames[n].slice(0, -1))} /><Button icon="trash" label="Tear out this page" off={frames.length < 2} onPress={() => { save(frames.filter((_, i) => i !== n)); setAt(Math.max(0, n - 1)) }} /></Row>
      <Switch checked={onion} onChange={setOnion}>See the last two pages through</Switch>
      <Row w="fill" gap={8} wrap><Button size="sm" kind="outline" icon="plus" onPress={start}>New book</Button>{books.map(q => <Button key={q.id} size="sm" kind={q.id === b.id ? 'primary' : 'outline'} onPress={() => { setOpenId(q.id); setAt(0) }}>{q.name || 'No name'}</Button>)}<Button size="sm" kind="quiet" icon="trash" label="Delete this book" onPress={() => { books.remove(b.id); setPlay(false) }} /></Row>
    </Col>
  )
  return slim ? <Col w="fill" gap={14} pad={[18, 16]} align="center">{pad}{strip}{side}</Col> : <Col w="fill" minH={screen.height} pad={[60, 32]} gap={24} justify="between"><Row w="fill" gap={64} align="center">{pad}{side}</Row>{strip}</Col>
}
