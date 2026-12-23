export const page = { title: 'Matrix grid', icon: 'move', about: 'Drag two arrows and bend the plane', style: {
  dark: false, colors: { bg: '#f1f3ff', surface: '#2233d6', raised: '#dfe3ff', line: '#b9c1f5', text: '#141a4a', muted: '#4d5588', accent: '#2233d6', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 72 }, radius: { control: 0, card: 0 } } }
export const samples = { './kept': [{ name: 'Lean and stretch', m: [1.5, 0.5, 0.25, 1.25] }, { name: 'Fibonacci step', m: [1, 1, 1, 0] }, { name: 'Shadow on a line', m: [0.5, 0.5, 0.5, 0.5] }] }

const RED = '#ff4a26', GREEN = '#ffc91f', SIN = Math.sin(Math.PI / 12), COS = Math.cos(Math.PI / 12)
// A matrix is [a, b, c, d], read in rows. Its columns are where the two arrows end.
const times = ([a, b, c, d], [e, f, g, h]) => [a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h].map(v => Math.round(v * 1e6) / 1e6)
const THEN = [['Turn 15°', [COS, -SIN, SIN, COS]], ['Shear', [1, 0.5, 0, 1]], ['Mirror', [-1, 0, 0, 1]], ['Widen', [1.25, 0, 0, 1]], ['Half', [0.5, 0, 0, 0.5]]]
const LETTER = [[0.25, 0.25], [0.25, 1.75], [1.25, 1.75], [1.25, 1.45], [0.58, 1.45], [0.58, 1.13], [1.05, 1.13], [1.05, 0.83], [0.58, 0.83], [0.58, 0.25]]
const show = v => String(+v.toFixed(2)).replace('-', '−')
// Directions that keep their line. A turn has none; an even stretch keeps them all.
function kept([a, b, c, d]) {
  const half = (a + d) / 2, D = half * half - (a * d - b * c)
  if (D < -1e-9) return []
  if (Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9) return Math.abs(a - d) < 1e-9 ? 'all' : [{ k: a, x: 1, y: 0 }, { k: d, x: 0, y: 1 }]
  const s = Math.sqrt(Math.max(0, D))
  return (s < 1e-6 ? [half] : [half + s, half - s]).map(k => { const [x, y] = Math.abs(b) > Math.abs(c) ? [b, k - a] : [k - d, c], l = Math.hypot(x, y); return { k, x: x / l, y: y / l } })
}

export default function MatrixGrid() {
  const n = screen.narrow, saved = useRecords('./kept')
  const [m, setM] = useSaved('matrix', [1.5, 0.5, 0.25, 1.25])
  const [typing, setTyping] = useState(null)
  const [name, setName] = useState('')
  const grip = useRef(null)
  const [a, b, c, d] = m, det = a * d - b * c, lines = kept(m), high = n ? 390 : screen.height
  const put = q => { setM(q); setTyping(null) }
  const drag = e => {
    const u = Math.min(e.w, e.h) / 7, x = (e.x - e.w / 2) / u, y = (e.h / 2 - e.y) / u
    if (e.phase === 'start') { const i = Math.hypot(a - x, c - y), j = Math.hypot(b - x, d - y); grip.current = Math.min(i, j) * u > 60 ? null : i < j ? 0 : 1 }
    else if (grip.current !== null) { const g = v => Math.round(v * 20) / 20; put(grip.current ? [a, g(x), c, g(y)] : [g(x), b, g(y), d]) }
  }
  const plane = ({ w, h }) => {
    const u = Math.min(w, h) / 7, P = (x, y) => `${(w / 2 + (a * x + b * y) * u).toFixed(1)} ${(h / 2 - (c * x + d * y) * u).toFixed(1)}`, flat = (x, y) => `${(w / 2 + x * u).toFixed(1)} ${(h / 2 - y * u).toFixed(1)}`, all = Array.from({ length: 25 }, (_, i) => i - 12)
    const arrow = (x, y, ink) => { const l = Math.hypot(x, y) || 1, ux = x / l, uy = y / l, s = 17 / u, X = x - ux * s, Y = y - uy * s; return <><Path d={`M${flat(0, 0)}L${flat(X, Y)}`} stroke={ink} strokeW={6} cap="butt" /><Path d={`M${flat(x, y)}L${flat(X - uy * s * 0.6, Y + ux * s * 0.6)}L${flat(X + uy * s * 0.6, Y - ux * s * 0.6)}Z`} fill={ink} /><Circle cx={w / 2 + x * u} cy={h / 2 - y * u} r={20} fill={ink} opacity={0.18} /></> }
    return (
      <>
        <Path d={all.map(k => `M${flat(k, -12)}L${flat(k, 12)}M${flat(-12, k)}L${flat(12, k)}`).join('')} stroke="line" strokeW={1} opacity={0.75} />
        <Path d={all.filter(k => k).map(k => `M${P(k, -12)}L${P(k, 12)}M${P(-12, k)}L${P(12, k)}`).join('')} stroke="accent" strokeW={1.2} opacity={0.6} /><Path d={`M${P(0, -12)}L${P(0, 12)}M${P(-12, 0)}L${P(12, 0)}`} stroke="accent" strokeW={2.6} />
        {lines !== 'all' && lines.map((q, i) => <Path key={i} d={`M${flat(q.x * -12, q.y * -12)}L${flat(q.x * 12, q.y * 12)}`} stroke="text" strokeW={2} dash={[3, 8]} />)}
        <Path d={`M${P(0, 0)}L${P(1, 0)}L${P(1, 1)}L${P(0, 1)}Z`} fill={GREEN} opacity={0.35} />
        <Path d={`M${LETTER.map(q => flat(...q)).join('L')}Z`} stroke="muted" strokeW={1.4} dash={[4, 4]} /><Path d={`M${LETTER.map(q => P(...q)).join('L')}Z`} fill="text" />
        {arrow(b, d, GREEN)}{arrow(a, c, RED)}<Circle cx={w / 2} cy={h / 2} r={6} fill="text" />
      </>
    )
  }
  const type = (i, w) => { setTyping({ i, w }); const v = Number(w.replace(',', '.').replace('−', '-')); if (w.trim() && isFinite(v) && Math.abs(v) < 100) setM(m.map((q, k) => k === i ? v : q)) }
  const Cell = i => <Entry key={i} w={n ? 108 : 128} align="center" size={n ? 40 : 52} weight={600} color={i % 2 ? GREEN : '#ff9d85'} label={['a', 'b', 'c', 'd'][i]} value={typing?.i === i ? typing.w : show(m[i])} onChange={w => type(i, w)} />
  const size = Math.abs(det) < 0.0005 ? 'Everything lands on one line. Nothing can bring it back.' : `Areas become ${show(Math.abs(det))} time${show(Math.abs(det)) === '1' ? '' : 's'} as large${det < 0 ? ', and the letter is mirrored' : ''}.`
  const says = lines === 'all' ? 'Every direction keeps its line.' : !lines.length ? 'Every direction turns. None keeps its line.' : `${lines.length > 1 ? 'Two dotted directions keep' : 'One dotted direction keeps'} the line, stretched by ${lines.map(q => show(q.k)).join(' and ')}.`
  const keep = () => { if (name.trim()) saved.add({ name: name.trim(), m }); setName('') }
  return (
    <Row w="fill" minH={screen.height} gap={0} align="stretch" wrap={n}>
      <Draw grow={!n} w={n ? '100%' : undefined} h={high} label="Plane: drag the end of an arrow" cursor="grab" clip onDrag={drag}>{plane}</Draw>
      <Col w={n ? '100%' : 400} minH={n ? 0 : high} pad={n ? [20, 24] : [36, 40]} gap={n ? 20 : 26} bg="surface" color="#ffffff">
        <Row gap={10} align="center">
          <Draw w={12} h={n ? 112 : 140}>{({ h }) => <Path d={`M11 2H2V${h - 2}H11`} stroke="#ffffff" strokeW={3} />}</Draw>
          <Col gap={4}><Row gap={6}>{Cell(0)}{Cell(1)}</Row><Row gap={6}>{Cell(2)}{Cell(3)}</Row></Col>
          <Draw w={12} h={n ? 112 : 140}>{({ h }) => <Path d={`M1 2H10V${h - 2}H1`} stroke="#ffffff" strokeW={3} />}</Draw>
        </Row>
        <Text size="xl" weight={600} leading={1.25} color="#ffffff">{size}</Text>
        <Text size="lg" leading={1.4} color="#d3d9ff">{says}</Text>
        <Col gap={10}><Text color="#d3d9ff">And then</Text><Row gap={8} wrap>{THEN.map(([k, q]) => <Col key={k} w="hug" pad={[12, 9]} border="#ffffff" borderW={1.5} hover={{ bg: '#3b4bea' }} onPress={() => put(times(q, m))}><Text color="#ffffff">{k}</Text></Col>)}<Col w="hug" pad={[12, 9]} bg="#ffffff" onPress={() => put([1, 0, 0, 1])}><Text color="#2233d6" weight={600}>Start over</Text></Col></Row></Col>
        <Col w="fill" gap={0} border="#7f8bf5" borders="t">
          {saved.map(k => <Row key={k.id} w="fill" minH={42} gap={10} border="#7f8bf5" borders="b" onPress={() => put(k.m)}><Text grow lines={1} color="#ffffff">{k.name}</Text><Text size="sm" color="#d3d9ff">{k.m.map(show).join('  ')}</Text><Icon name="trash" size={14} color="#d3d9ff" label="Remove" onPress={() => saved.remove(k.id)} /></Row>)}
          <Row w="fill" gap={10} pad={[14, 0, 0, 0]}><Entry grow bg="#ffffff" color="text" pad={[12, 9]} placeholder="Name this one to keep it" label="Name" value={name} onChange={setName} onEnter={keep} /><Icon name="plus" size={16} color="#ffffff" label="Keep" onPress={keep} /></Row>
        </Col>
      </Col>
    </Row>
  )
}
