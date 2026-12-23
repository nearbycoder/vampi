export const page = { title: 'Cut paper', icon: 'scissors', about: 'Painted shapes, cut and moved about', style: {
  dark: false, colors: { bg: '#f3ede0', surface: '#fffaf0', raised: '#e6dcc8', line: '#cbbfa6', text: '#1d1b26', muted: '#665f56', accent: '#1f4fb5', onAccent: '#fffaf0' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 999, card: 20 } } }

const PAINT = ['#1f4fb5', '#e2452f', '#f3b229', '#1f8a5b', '#e88aa8', '#1d1b26', '#f8f3e6', '#7a4fa0']
// Shapes are cut on a square from -50 to 50.
const frond = Array.from({ length: 11 }, (_, i) => { const a = -200 + i * 22, t = a * Math.PI / 180, r = 47 - Math.abs(i - 5) * 1.6; return [Math.cos(t) * r, Math.sin(t) * r * 1.05 + 6, Math.cos(t + 0.19) * 17, Math.sin(t + 0.19) * 17 + 10] })
const CUTS = {
  Frond: `M-7 48C-6 34 -8 22 -14 14` + frond.map(([x, y, u, v], i) => { const p = frond[i], b = Math.atan2(y - 6, x), n = b + 0.26, m = b - 0.2; return `C${(Math.cos(m) * 26).toFixed(1)} ${(Math.sin(m) * 26 + 8).toFixed(1)} ${(Math.cos(m) * 44).toFixed(1)} ${(Math.sin(m) * 44 + 6).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}C${(Math.cos(n - 0.1) * 46).toFixed(1)} ${(Math.sin(n - 0.1) * 46 + 6).toFixed(1)} ${(Math.cos(n) * 28).toFixed(1)} ${(Math.sin(n) * 28 + 8).toFixed(1)} ${u.toFixed(1)} ${v.toFixed(1)}` }).join('') + 'C10 24 8 36 8 48Z',
  Leaf: 'M0 50C-6 30 -34 24 -30 2C-27 -14 -16 -10 -18 -24C-20 -38 -6 -40 0 -50C6 -40 20 -38 18 -24C16 -10 27 -14 30 2C34 24 6 30 0 50Z',
  Pebble: 'M-44 4C-46 -24 -18 -40 8 -36C36 -32 50 -10 42 14C34 38 4 42 -16 36C-32 32 -43 22 -44 4Z',
  Bird: 'M-48 -2C-34 -10 -26 -6 -16 -4C-14 -22 -26 -34 -30 -46C-8 -42 8 -26 14 -8C26 -14 34 -10 40 -4L50 0L40 5C34 18 18 20 8 16C0 30 -14 40 -30 42C-22 32 -16 24 -16 14C-26 16 -38 10 -48 -2Z',
  Star: 'M-4 -48C2 -30 8 -20 14 -16C26 -18 36 -24 48 -22C40 -12 28 -4 24 4C28 16 38 26 38 40C24 36 12 24 2 22C-10 26 -20 40 -34 42C-34 28 -24 16 -24 6C-30 -4 -44 -8 -48 -20C-34 -20 -24 -14 -14 -16C-10 -24 -10 -38 -4 -48Z',
  Sheet: 'M-48 -46L47 -49L49 45L-45 49Z', Wave: 'M-50 -8C-38 -26 -26 -24 -16 -8C-8 4 0 4 8 -8C18 -24 32 -26 50 -10L48 14C34 0 24 2 16 14C4 30 -10 30 -22 14C-30 4 -38 4 -48 16Z',
}
const p = (cut, c, x, y, s, a = 0, wide = 1) => ({ cut, c, x, y, s, a, wide })
const FIRST = [p('Sheet', 0, 170, 180, 330), p('Sheet', 2, 500, 170, 310), p('Sheet', 4, 830, 185, 330), p('Sheet', 3, 190, 505, 330, 90), p('Sheet', 6, 505, 500, 330), p('Sheet', 1, 825, 510, 320, 180), p('Frond', 6, 170, 190, 250, -14), p('Leaf', 1, 455, 150, 210, 24), p('Leaf', 3, 575, 205, 170, -30), p('Bird', 0, 820, 175, 240, -8), p('Frond', 5, 200, 510, 235, 18), p('Pebble', 2, 455, 455, 160, 20), p('Star', 0, 560, 555, 170), p('Wave', 6, 825, 455, 230, 6), p('Wave', 2, 835, 560, 230, -4)].map((q, i) => ({ ...q, id: i }))
const turned = (q, k) => { // the path of a cut, turned, scaled and put in its place
  const a = q.a * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), s = q.s / 100
  return CUTS[q.cut].replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => { const X = +x * s * q.wide, Y = +y * s; return `${((q.x + X * co - Y * si) * k).toFixed(1)} ${((q.y + X * si + Y * co) * k).toFixed(1)}` })
}

export default function CutPaper() {
  const [all, setAll] = useSaved('pieces', FIRST)
  const [on, setOn] = useState(null)
  const [ink, setInk] = useSaved('ink', 1)
  const [past, setPast] = useState([])
  const walls = useRecords('./walls')
  const from = useRef(null)
  const slim = screen.narrow, k = slim ? screen.width / 1000 : Math.min((screen.width - 290) / 1000, (screen.height - 48) / 690), w = 1000 * k, h = 690 * k, me = all.find(q => q.id === on)
  const keep = () => setPast(l => [...l.slice(-40), all]), put = f => setAll(l => l.map(q => (q.id === on ? { ...q, ...f } : q)))
  const hit = (x, y) => all.findLast(q => { const a = -q.a * Math.PI / 180, dx = x - q.x, dy = y - q.y, u = (dx * Math.cos(a) - dy * Math.sin(a)) / q.wide, v = dx * Math.sin(a) + dy * Math.cos(a), r = q.s / 2; return q.cut === 'Sheet' ? Math.abs(u) < r && Math.abs(v) < r : q.cut === 'Wave' ? Math.abs(u) < r && Math.abs(v) < r * 0.5 : Math.hypot(u, v) < r * 0.82 })
  const drag = e => {
    const x = e.x / e.w * 1000, y = e.y / e.h * 690
    if (!e.phase || e.phase === 'start') { const q = hit(x, y); setOn(q?.id ?? null); from.current = q && e.phase ? { id: q.id, dx: q.x - x, dy: q.y - y } : null; if (q && e.phase) keep(); return }
    const g = from.current; if (!g) return
    setAll(l => l.map(q => (q.id === g.id ? { ...q, x: Math.round(Math.max(0, Math.min(1000, x + g.dx))), y: Math.round(Math.max(0, Math.min(690, y + g.dy))) } : q)))
    if (e.phase === 'end') from.current = null
  }
  const add = cut => { keep(); const id = Math.max(0, ...all.map(q => q.id)) + 1; setAll([...all, { ...p(cut, ink, 420 + id * 37 % 180, 280 + id * 53 % 140, cut === 'Sheet' ? 280 : 190, id * 23 % 50 - 25), id }]); setOn(id) }
  const act = (name, icon, f) => <Button key={name} size="sm" kind="quiet" icon={icon} label={name} tip={name} off={!me} onPress={() => { keep(); f() }} />
  const art = <Draw w={w} h={h} label="Sheet. Drag a shape to move it" cursor="grab" bg="surface" onPress={drag} onDrag={drag}>{all.map(q => <Path key={q.id} d={turned(q, k)} fill={PAINT[q.c]} stroke={q.id === on ? 'text' : undefined} strokeW={2} />)}</Draw>
  const cuts = Object.keys(CUTS).map(c => <Col key={c} w={slim ? 48 : 84} h={slim ? 48 : 70} align="center" justify="center" radius={12} hover={{ bg: 'raised' }} label={`Cut a ${c.toLowerCase()}`} onPress={() => add(c)}><Draw w={slim ? 40 : 56} h={slim ? 40 : 56} view={[110, 110]}><Path d={turned({ cut: c, x: 55, y: 55, s: 100, a: 0, wide: 1 }, 1)} fill={PAINT[ink]} stroke="line" strokeW={ink === 6 ? 1.5 : 0.01} /></Draw></Col>)
  const paints = PAINT.map((c, i) => <Col key={c} w={slim ? 36 : 34} h={slim ? 36 : 34} radius={slim ? 18 : 17} bg={c} border={(me ? me.c : ink) === i ? 'text' : 'line'} borderW={(me ? me.c : ink) === i ? 3 : 1} label={`Paint ${i + 1}`} onPress={() => { setInk(i); if (me) { keep(); put({ c: i }) } }} />)
  const tools = <>{act('Turn left', 'undo', () => put({ a: me.a - 15 }))}{act('Turn right', 'redo', () => put({ a: me.a + 15 }))}{act('Larger', 'plus', () => put({ s: Math.min(600, me.s * 1.12) }))}{act('Smaller', 'minus', () => put({ s: Math.max(50, me.s / 1.12) }))}{act('Mirror', 'repeat', () => put({ wide: -me.wide }))}{act('To the top', 'layers', () => setAll([...all.filter(q => q.id !== on), me]))}{act('Take away', 'trash', () => { setAll(all.filter(q => q.id !== on)); setOn(null) })}</>
  const foot = <><Button size="sm" icon="history" off={!past.length} onPress={() => { setAll(past.at(-1)); setPast(past.slice(0, -1)) }}>Undo</Button><Button size="sm" onPress={() => { keep(); setAll([]); setOn(null) }}>New sheet</Button><Button size="sm" kind="primary" off={!all.length} onPress={() => walls.add({ all })}>Hang it</Button></>
  const hung = walls.map(q => <Row key={q.id} gap={4}><Draw w={84} h={58} bg="surface" label="Take this one down to work on" onPress={() => { keep(); setAll(q.all); setOn(null) }}>{q.all.map((s, i) => <Path key={i} d={turned(s, 0.084)} fill={PAINT[s.c]} />)}</Draw><Icon name="close" size={13} color="muted" label="Throw it away" onPress={() => walls.remove(q.id)} /></Row>)
  if (slim) return <Col w="fill" gap={16} pad={[0, 0, 24, 0]}>{art}<Row w="fill" pad={[12, 0]} justify="between">{tools}</Row><Row w="fill" pad={[14, 0]} justify="between">{paints}</Row><Row w="fill" pad={[14, 0]} justify="between">{cuts}</Row><Row w="fill" gap={8} pad={[14, 0]}>{foot}</Row><Row w="fill" pad={[14, 0]} gap={12} wrap>{hung}</Row></Col>
  return <Row w="fill" h={screen.height} gap={0} pad={[24, 24]} justify="between"><Col w={84} h={h} justify="between" align="center">{cuts}</Col><Col w="hug" shadow={{ y: 8, blur: 30, color: '#1d1b2630' }}>{art}</Col><Col w={112} h={h} justify="between" align="center"><Grid cols={2} gap={8} w={80}>{paints}</Grid><Grid cols={2} gap={4} w={80}>{tools}</Grid><Col gap={8} align="center">{hung.slice(-2)}</Col><Col w="fill" gap={8}>{foot}</Col></Col></Row>
}
