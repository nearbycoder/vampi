export const page = { title: 'Marbling bath', icon: 'drop', about: 'Drop ink on water and comb it', style: {
  dark: false, colors: { bg: '#e8dfcd', surface: '#f7f1e4', raised: '#d9cdb5', line: '#b7a88b', text: '#2b2430', muted: '#6a5f56', accent: '#2b2430', onAccent: '#f7f1e4' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 999, card: 24 } } }

const INKS = [['Indigo', '#26406e'], ['Madder', '#b5402f'], ['Ochre', '#dba63c'], ['Bone', '#f7f1e4'], ['Verdigris', '#4f9488'], ['Lamp black', '#2b2430'], ['Rose', '#dd9a94']]
const W = 100, H = 72, N = 72
// The bath is a list of what was done to it. Playing the list again gives the same paper.
const drop = (c, x, y, r) => ({ k: 'drop', c, x, y, r }), comb = (x1, y1, x2, y2, s = 9) => ({ k: 'comb', x1, y1, x2, y2, s })
const START = [[0, 24, 24, 19], [3, 24, 24, 14], [1, 24, 24, 12], [2, 24, 24, 8], [0, 76, 24, 19], [4, 76, 24, 15], [3, 76, 24, 11], [1, 76, 24, 8], [5, 50, 56, 18], [6, 50, 56, 15], [3, 50, 56, 12], [2, 50, 56, 7], [0, 10, 62, 13], [1, 10, 62, 9], [0, 90, 62, 13], [2, 90, 62, 9], [3, 50, 10, 9], [4, 50, 10, 6]].map(d => drop(...d)).concat([8, 22, 36, 50, 64, 78, 92].map((x, i) => (i % 2 ? comb(x, 70, x, 2, 4) : comb(x, 2, x, 70, 4))), [10, 23, 36, 49, 62].map((y, i) => (i % 2 ? comb(98, y, 2, y, 3) : comb(2, y, 98, y, 3))))
const play = steps => {
  let blots = []
  for (const s of steps) {
    if (s.k === 'drop') { // everything on the water is pushed outwards so that its area stays the same
      const push = ([x, y]) => { const dx = x - s.x, dy = y - s.y, d = Math.max(0.01, dx * dx + dy * dy), m = Math.sqrt(1 + s.r * s.r / d); return [s.x + dx * m, s.y + dy * m] }
      blots = [...blots.map(b => ({ c: b.c, p: b.p.map(push) })), { c: s.c, p: Array.from({ length: N }, (_, i) => [s.x + Math.cos(i / N * 2 * Math.PI) * s.r, s.y + Math.sin(i / N * 2 * Math.PI) * s.r]) }]
    } else { // a tine drags the water with it, and the drag fades with the distance from its line
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, pull = Math.min(26, l * 0.45)
      const drag = ([x, y]) => { const d = Math.abs((x - s.x1) * uy - (y - s.y1) * ux), z = pull * Math.pow(0.5, d / s.s * 2.4); return [x + ux * z, y + uy * z] }
      blots = blots.map(b => ({ c: b.c, p: b.p.map(drag) }))
    }
  }
  return blots
}
const smooth = p => { const m = (a, b) => `${((a[0] + b[0]) / 2).toFixed(2)} ${((a[1] + b[1]) / 2).toFixed(2)}`; return `M${m(p.at(-1), p[0])}` + p.map((q, i) => `Q${q[0].toFixed(2)} ${q[1].toFixed(2)} ${m(q, p[(i + 1) % p.length])}`).join('') + 'Z' }
const Paper = ({ steps, w, h, children, ...rest }) => { const blots = useMemo(() => play(steps).map(b => [INKS[b.c][1], smooth(b.p)]), [steps]); return <Draw w={w} h={h} view={[W, H]} bg="#cfd9d6" {...rest}>{blots.map(([c, d], i) => <Path key={i} d={d} fill={c} stroke={c} strokeW={0.08} />)}{children}</Draw> }

export default function MarblingBath() {
  const [steps, setSteps] = useSaved('steps', START)
  const [tool, setTool] = useSaved('tool', 'drop')
  const [ink, setInk] = useSaved('ink', 1)
  const [size, setSize] = useSaved('size', 9)
  const [line, setLine] = useState(null)
  const papers = useRecords('./papers', { sort: '-day' })
  const slim = screen.narrow, w = slim ? screen.width : 900, h = Math.round(w * H / W), full = steps.length > 59, at = e => [Math.round(e.x / e.w * W * 10) / 10, Math.round(e.y / e.h * H * 10) / 10]
  const press = e => { if (tool === 'comb' || full) return; const [x, y] = at(e); setSteps([...steps, drop(ink, x, y, size)]) }
  const drag = e => {
    if (tool !== 'comb') return
    const [x, y] = at(e)
    if (e.phase === 'start') setLine([x, y, x, y])
    else if (e.phase === 'move') setLine(l => l && [l[0], l[1], x, y])
    else { if (line && !full && Math.hypot(x - line[0], y - line[1]) > 4) setSteps([...steps, comb(line[0], line[1], x, y, size)]); setLine(null) }
  }
  // Rakes: a row of tines pulled across the whole bath at once.
  const rake = down => setSteps([...steps, ...[0, 1, 2, 3, 4].map(i => (down ? comb(10 + i * 20, i % 2 ? 70 : 2, 10 + i * 20, i % 2 ? 2 : 70, 5) : comb(i % 2 ? 98 : 2, 7 + i * 14.5, i % 2 ? 2 : 98, 7 + i * 14.5, 4)))])
  useKey('mod+z', () => setSteps(steps.slice(0, -1)))
  const bath = <Col w="hug" radius={slim ? 0 : 10} border="#8f8068" borderW={slim ? 0 : 10} clip><Paper steps={steps} w={w} h={h} label={tool === 'comb' ? 'Bath. Drag to comb' : 'Bath. Press to drop ink'} cursor="crosshair" onPress={press} onDrag={drag}>{line && <Line x1={line[0]} y1={line[1]} x2={line[2]} y2={line[3]} stroke="#ffffff" strokeW={0.5} dash={[1.4, 1.2]} />}</Paper></Col>
  const jars = <Row gap={4} w={slim ? 'fill' : 'hug'} justify="between">{INKS.map(([n, c], i) => { const on = tool === 'drop' && ink === i; return <Col key={n} w={slim ? 46 : 84} align="center" gap={4} label={`Drop ${n}`} onPress={() => { setInk(i); setTool('drop') }}><Draw w={slim ? 40 : 50} h={slim ? 46 : 58} view={[50, 58]}><Rect x={13} y={2} w={24} h={9} r={2} fill={on ? 'text' : 'line'} /><Path d="M15 11H35V16C44 18 46 24 46 30V50C46 54 44 56 40 56H10C6 56 4 54 4 50V30C4 24 6 18 15 16Z" fill={c} stroke={on ? 'text' : 'line'} strokeW={on ? 3 : 1.4} /></Draw>{!slim && <Text size="sm" color={on ? 'text' : 'muted'} lines={1}>{n}</Text>}</Col> })}</Row>
  const acts = <><Button icon="edit" kind={tool === 'comb' ? 'primary' : 'outline'} onPress={() => setTool('comb')}>Comb</Button><Button kind="outline" off={full} onPress={() => rake(true)}>Rake down</Button><Button kind="outline" off={full} onPress={() => rake(false)}>Rake across</Button><Button kind="quiet" icon="undo" label="Undo" off={!steps.length} onPress={() => setSteps(steps.slice(0, -1))} /><Button kind="quiet" onPress={() => setSteps([])}>Clean water</Button></>
  const width = <Row w={slim ? 'fill' : 210} gap={12}><Text color="muted">{tool === 'comb' ? 'Tine' : 'Drop'}</Text><Col grow><Slider label="Size" min={3} max={18} value={size} onChange={setSize} /></Col></Row>
  const lift = <Button kind="primary" icon="download" off={!steps.length} onPress={() => papers.add({ steps, day: today() })}>Lift the paper</Button>
  const dry = papers.length ? papers.map(p => <Col key={p.id} gap={5} align="center"><Paper steps={p.steps} w={slim ? 90 : 128} h={slim ? 65 : 92} label="Put this paper back on the bath" onPress={() => setSteps(p.steps)} /><Row gap={6}><Text size="sm" color="muted">{p.day.slice(5).split('-').reverse().join('.')}</Text><Icon name="close" size={13} color="muted" label="Throw this paper away" onPress={() => papers.remove(p.id)} /></Row></Col>) : <Text size="sm" italic color="muted" maxW={150}>{full ? 'The bath is full. Lift the paper and begin with clean water.' : 'Lift the paper when you like it. It dries here.'}</Text>
  if (slim) return <Col w="fill" gap={16} pad={[0, 0, 24, 0]}>{bath}<Col pad={[12, 0]} gap={18}>{jars}{width}<Row gap={8} wrap w="fill">{acts}</Row>{lift}<Row gap={12} w="fill" wrap>{dry}</Row></Col></Col>
  return <Row w="fill" minH={screen.height} pad={[36, 24]} gap={32} justify="center" align="start"><Col w="hug" gap={16}>{bath}<Row w="fill">{jars}<Space />{width}</Row></Col><Col w={150} h={668} gap={16}><Text font="title" size={32} leading={1.05}>Marbling bath</Text><Col gap={8}>{acts}{lift}</Col><Col gap={12}>{dry}</Col></Col></Row>
}
