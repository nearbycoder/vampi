export const page = { title: 'Paper folds', icon: 'send', about: 'Fold a square and write down the steps', style: {
  dark: false, colors: { bg: '#c9d3cf', surface: '#eef1ec', raised: '#dbe2dd', line: '#9fb0a9', text: '#22302c', muted: '#51635d', accent: '#d4482f', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'serif' }, radius: { control: 6, card: 4 } } }

// A sheet is a pile of flat layers, the lowest first. Each fold is [ax, ay, bx, by]: the paper at a is laid on b.
const SHEET = [{ p: [[0, 0], [100, 0], [100, 100], [0, 100]], back: false }]
const side = (q, f) => (q[0] - (f[0] + f[2]) / 2) * (f[2] - f[0]) + (q[1] - (f[1] + f[3]) / 2) * (f[3] - f[1])
const over = (q, f) => { const dx = f[2] - f[0], dy = f[3] - f[1], t = 2 * side(q, f) / (dx * dx + dy * dy); return [q[0] - t * dx, q[1] - t * dy] }
const clip = (p, f, sign) => p.flatMap((a, i) => {
  const b = p[(i + 1) % p.length], s = side(a, f) * sign, t = side(b, f) * sign, out = s >= -1e-6 ? [a] : []
  if ((s > 1e-6 && t < -1e-6) || (s < -1e-6 && t > 1e-6)) out.push([a[0] + (b[0] - a[0]) * s / (s - t), a[1] + (b[1] - a[1]) * s / (s - t)])
  return out
})
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0)) / 2
const fold = (pile, f) => {
  if (Math.hypot(f[2] - f[0], f[3] - f[1]) < 1) return pile
  const stay = pile.map(l => ({ ...l, p: clip(l.p, f, 1) })), go = pile.map(l => ({ back: !l.back, p: clip(l.p, f, -1).map(q => over(q, f)) }))
  return [...stay, ...go.toReversed()].filter(l => l.p.length > 2 && area(l.p) > 0.5)
}
const after = (steps, n) => steps.slice(0, n).reduce(fold, SHEET)
const crease = f => { const x = (f[0] + f[2]) / 2, y = (f[1] + f[3]) / 2, dx = f[2] - f[0], dy = f[3] - f[1], n = Math.hypot(dx, dy) || 1; return [x - dy / n * 90, y + dx / n * 90, x + dy / n * 90, y - dx / n * 90] }
export const samples = { './models': [
  { name: 'Dart', steps: [[0, 0, 50, 50], [100, 0, 50, 50], [0, 50, 50, 70.7], [100, 50, 50, 70.7], [0, 100, 100, 100]] },
  { name: 'Letter', steps: [[0, 0, 50, 50], [100, 100, 50, 50], [100, 0, 50, 50], [0, 100, 58, 42]] },
  { name: 'Fish base', steps: [[0, 0, 70.7, 70.7], [100, 100, 29.3, 29.3]] },
  { name: 'Cup', steps: [[100, 0, 0, 100], [0, 0, 70.7, 70.7], [100, 100, 29.3, 29.3]] },
] }

function Paper({ pile, w, mark, children, ...rest }) {
  return (
    <Draw w={w} h={w} view={[140, 140]} {...rest}>
      {pile.map((l, i) => <Fragment key={i}>{l.p.length > 2 && <Poly closed points={l.p.map(q => [q[0] + 21.2, q[1] + 21.2])} fill="#22302c" opacity={0.1} />}<Poly closed points={l.p.map(q => [q[0] + 20, q[1] + 20])} fill={l.back ? '#fbf8f0' : 'accent'} stroke={l.back ? '#8d8a80' : '#8e2a18'} strokeW={w > 200 ? 0.35 : 0.9} /></Fragment>)}
      {mark && <><Path d={`M${mark[0] + 20} ${mark[1] + 20}L${mark[2] + 20} ${mark[3] + 20}`} stroke="text" strokeW={w > 200 ? 0.8 : 2} /><Circle cx={mark[2] + 20} cy={mark[3] + 20} r={w > 200 ? 1.8 : 4} fill="text" /><Circle cx={mark[0] + 20} cy={mark[1] + 20} r={w > 200 ? 1.8 : 4} fill="bg" stroke="text" strokeW={w > 200 ? 0.6 : 1.6} /></>}
      {children}
    </Draw>
  )
}

export default function PaperFolds() {
  const models = useRecords('./models')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [at, setAt] = useState(null)
  const [live, setLive] = useState(null)
  const slim = screen.narrow, m = models.get(openId) ?? models[0], steps = m?.steps ?? [], n = Math.min(at ?? steps.length, steps.length), pile = after(steps, n), w = slim ? screen.width - 16 : 600
  const add = () => { setOpenId(models.add({ name: 'New model', steps: [] })); setAt(null) }
  // Corners, middles of edges and the middle of the sheet pull the pointer to them.
  const snap = q => { const all = [[50, 50], [0, 50], [100, 50], [50, 0], [50, 100], ...pile.flatMap(l => l.p.flatMap((a, i) => { const b = l.p[(i + 1) % l.p.length]; return [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]] }))], near = all.map(a => [Math.hypot(a[0] - q[0], a[1] - q[1]), a]).sort((a, b) => a[0] - b[0])[0]; return near[0] < 7 ? near[1] : q }
  const drag = e => {
    if (!m) return
    const q = snap([e.x / e.w * 140 - 20, e.y / e.h * 140 - 20])
    if (e.phase === 'start') setLive([...q, ...q])
    else if (e.phase === 'move') setLive(l => l && [l[0], l[1], ...q])
    else { if (live && Math.hypot(q[0] - live[0], q[1] - live[1]) > 3) { models.put(m.id, { steps: [...steps.slice(0, n), [live[0], live[1], ...q].map(v => Math.round(v * 10) / 10)] }); setAt(null) } setLive(null) }
  }
  const c = live && crease(live)
  if (!m) return <Col w="fill" h={screen.height} justify="center"><Empty icon="send" title="No models yet" action={<Button kind="primary" onPress={add}>Take a sheet</Button>} /></Col>
  const sheet = <Paper pile={live ? fold(pile, live) : pile} w={w} mark={live} label="Paper. Drag a corner to where it should lie" cursor="grab" onDrag={drag}>{c && Math.hypot(live[2] - live[0], live[3] - live[1]) > 1 && <Line x1={c[0] + 20} y1={c[1] + 20} x2={c[2] + 20} y2={c[3] + 20} stroke="text" strokeW={0.5} dash={[3, 2]} />}</Paper>
  const strip = (
    <Grid cols={slim ? 3 : 2} gap={slim ? 8 : 12}>
      {[...steps, null].map((s, i) => (
        <Col key={i} gap={0} bg={n === i ? 'surface' : undefined} border={n === i ? 'text' : 'line'} radius="card" label={`Go to step ${i + 1}`} onPress={() => setAt(i)} align="center">
          <Row w="fill" pad={[10, 6, 0, 10]}><Text size={16} font="title" weight={600}>{i + 1}</Text></Row><Paper pile={after(steps, i)} w={slim ? 100 : 132} mark={s} /></Col>))}
    </Grid>
  )
  const top = pile.length, words = (
    <Col w="fill" gap={6}><Row w="fill"><Entry grow value={m.name} label="Name of the model" size={slim ? 30 : 42} font="title" onChange={name => models.put(m.id, { name })} /><Button kind="quiet" icon="trash" label="Delete model" onPress={() => { models.remove(m.id); setAt(null) }} /></Row>
      <Text color="muted">{`${steps.length} ${steps.length === 1 ? 'fold' : 'folds'}, ${top} ${top === 1 ? 'layer' : 'layers'}. Drag a corner to where it should lie.`}</Text></Col>
  )
  const tools = <Row w="fill" gap={8} wrap><Button icon="undo" off={!steps.length} onPress={() => { models.put(m.id, { steps: steps.slice(0, -1) }); setAt(null) }}>Unfold</Button>{models.map(q => <Button key={q.id} kind={q.id === m.id ? 'primary' : 'outline'} onPress={() => { setOpenId(q.id); setAt(null) }}>{q.name || 'No name'}</Button>)}<Button kind="quiet" icon="plus" label="New model" onPress={add} /></Row>
  return slim ? <Col w="fill" gap={12} pad={[8, 16]} align="center"><Col pad={[8, 0]}>{words}</Col>{sheet}<Col pad={[8, 0]} gap={18}>{tools}{strip}</Col></Col>
    : <Row w="fill" minH={screen.height} pad={[56, 32]} gap={56} align="center"><Col w={600} gap={10}>{words}{sheet}{tools}</Col><Col grow>{strip}</Col></Row>
}
