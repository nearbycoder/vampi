export const page = { title: 'Letter drawing', icon: 'pen', about: 'Outlines with points and handles', style: {
  dark: false, colors: { bg: '#d9dadb', surface: '#f3f3f2', raised: '#e6e6e5', line: '#b4b6b8', text: '#18191b', muted: '#5b5e62', accent: '#e0322b', onAccent: '#ffffff' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 2, card: 2 } } }

// Units: 1000 high, the baseline at 760, small letters reach 300, tall ones 80. A point is [x, y, hx, hy]: its handle goes both ways.
const round = (x, y, rx, ry) => [[x, y - ry, rx * 0.56, 0], [x + rx, y, 0, ry * 0.56], [x, y + ry, -rx * 0.56, 0], [x - rx, y, 0, -ry * 0.56]]
const FIRST = [
  { id: 'n', wide: 560, lines: [[[70, 300, 0, 0], [180, 300, 0, 0], [180, 370, 0, 0], [330, 288, 90, 0], [490, 460, 0, 90], [490, 760, 0, 0], [376, 760, 0, 0], [376, 480, 0, -50], [290, 384, -46, 0], [184, 500, 0, 60], [184, 760, 0, 0], [70, 760, 0, 0]]] },
  { id: 'o', wide: 560, lines: [round(280, 530, 230, 242), round(280, 530, 118, 146)] },
  { id: 'l', wide: 260, lines: [[[70, 80, 0, 0], [184, 80, 0, 0], [184, 760, 0, 0], [70, 760, 0, 0]]] },
  { id: 'v', wide: 500, lines: [[[16, 300, 0, 0], [138, 300, 0, 0], [250, 620, 0, 0], [362, 300, 0, 0], [484, 300, 0, 0], [304, 760, 0, 0], [196, 760, 0, 0]]] },
  { id: 'e', wide: 540, lines: [[[500, 570, 0, 0], [164, 570, 0, 0], [290, 676, 60, 0], [410, 640, 24, -14], [470, 712, 0, 0], [280, 772, -110, 0], [44, 530, 0, -150], [276, 288, 130, 0], [504, 526, 0, 40]], [[166, 486, 0, 0], [390, 486, 0, 0], [276, 382, -60, 0]]] },
]
export const samples = { './letters': FIRST }
const pathOf = (lines, dx = 0) => lines.map(l => l.map((p, i) => { const a = l[(i || l.length) - 1]; return i ? `C${a[0] + a[2] + dx} ${a[1] + a[3]} ${p[0] - p[2] + dx} ${p[1] - p[3]} ${p[0] + dx} ${p[1]}` : `M${p[0] + dx} ${p[1]}` }).join('') + (() => { const a = l.at(-1), b = l[0]; return `C${a[0] + a[2] + dx} ${a[1] + a[3]} ${b[0] - b[2] + dx} ${b[1] - b[3]} ${b[0] + dx} ${b[1]}Z` })()).join('')
// Holes are painted with the paper's colour, so an inner outline cuts the outer one.
const Glyph = ({ lines, dx, ink, paper }) => lines.map((l, i) => <Path key={i} d={pathOf([l], dx)} fill={i ? paper : ink} />)

export default function LetterDrawing() {
  const letters = useRecords('./letters')
  const [openId, setOpenId] = useSaved('open', 'n')
  const [word, setWord] = useSaved('word', 'novel')
  const [on, setOn] = useState([0, 3])
  const [past, setPast] = useState([])
  const grip = useRef(null)
  const slim = screen.narrow, g = letters.get(openId) ?? letters[0] ?? { id: '', wide: 500, lines: [] }, high = slim ? 440 : 620, wide = slim ? screen.width : 700, k = high / 1000, left = (wide / k - g.wide) / 2
  const save = lines => letters.put(g.id, { lines })
  const p = g.lines[on[0]]?.[on[1]], change = f => g.lines.map((l, i) => l.map((q, j) => (i === on[0] && j === on[1] ? f(q) : q)))
  const drag = e => {
    const x = e.x / e.w * wide / k - left, y = e.y / e.h * high / k
    if (!e.phase || e.phase === 'start') {
      const all = g.lines.flatMap((l, i) => l.map((q, j) => ({ at: [i, j], part: 'point', d: Math.hypot(q[0] - x, q[1] - y) })))
      if (p && (p[2] || p[3])) all.push({ at: on, part: 'out', d: Math.hypot(p[0] + p[2] - x, p[1] + p[3] - y) - 6 }, { at: on, part: 'in', d: Math.hypot(p[0] - p[2] - x, p[1] - p[3] - y) - 6 })
      const near = all.sort((a, b) => a.d - b.d)[0]
      grip.current = near && near.d < (slim ? 70 : 45) ? near : null
      if (grip.current) { setOn(near.at); if (e.phase) setPast(v => [...v.slice(-40), { id: g.id, lines: g.lines }]) }
      return
    }
    const q = grip.current; if (!q) return
    const s = v => Math.round(v / 2) * 2
    save(change(([a, b, c, d]) => (q.part === 'point' ? [s(x), s(y), c, d] : q.part === 'out' ? [a, b, s(x - a), s(y - b)] : [a, b, s(a - x), s(b - y)])))
    if (e.phase === 'end') grip.current = null
  }
  const curve = () => save(change(q => { if (q[2] || q[3]) return [q[0], q[1], 0, 0]; const l = g.lines[on[0]], a = l.at(on[1] - 1), b = l[(on[1] + 1) % l.length]; return [q[0], q[1], Math.round((b[0] - a[0]) / 5), Math.round((b[1] - a[1]) / 5)] }))
  const split = () => { const l = g.lines[on[0]], b = l[(on[1] + 1) % l.length], m = [(p[0] + b[0]) / 2 + (p[2] - b[2]) * 0.375, (p[1] + b[1]) / 2 + (p[3] - b[3]) * 0.375, Math.round((b[0] - p[0]) / 5), Math.round((b[1] - p[1]) / 5)]; save(g.lines.map((q, i) => (i === on[0] ? q.toSpliced(on[1] + 1, 0, m) : q))); setOn([on[0], on[1] + 1]) }
  const cut = () => { if (g.lines[on[0]].length > 3) { save(g.lines.map((q, i) => (i === on[0] ? q.toSpliced(on[1], 1) : q))); setOn([on[0], 0]) } }
  const undo = () => { const l = past.at(-1); if (l) { letters.put(l.id, { lines: l.lines }); setOpenId(l.id); setPast(past.slice(0, -1)) } }
  useKey('mod+z', undo)
  const canvas = (
    <Draw w={wide} h={high} label="Letter. Drag points and handles" cursor="crosshair" onPress={drag} onDrag={drag} view={[wide / k, 1000]}>
      <Rect x={left} y={0} w={g.wide} h={1000} fill="surface" />
      {[[80, 'tall'], [300, 'small'], [760, 'base'], [930, 'below']].map(([y, n]) => <Fragment key={n}><Line x1={0} x2={wide / k} y1={y} y2={y} stroke={n === 'base' ? 'accent' : 'line'} strokeW={2} /><Label x={14} y={y - 10} size={11.5 / k} color="muted">{n}</Label></Fragment>)}
      <Path d={pathOf(g.lines, left)} fill="#18191b22" stroke="text" strokeW={3} />
      {g.lines.slice(1).map((l, i) => <Path key={i} d={pathOf([l], left)} fill="surface" stroke="text" strokeW={3} />)}
      {p && (p[2] || p[3]) ? <><Line x1={left + p[0] - p[2]} y1={p[1] - p[3]} x2={left + p[0] + p[2]} y2={p[1] + p[3]} stroke="accent" strokeW={2.5} /><Circle cx={left + p[0] + p[2]} cy={p[1] + p[3]} r={9} fill="accent" /><Circle cx={left + p[0] - p[2]} cy={p[1] - p[3]} r={9} fill="accent" /></> : null}
      {g.lines.flatMap((l, i) => l.map((q, j) => { const me = i === on[0] && j === on[1]; return q[2] || q[3] ? <Circle key={`${i} ${j}`} cx={left + q[0]} cy={q[1]} r={11} fill={me ? 'accent' : 'surface'} stroke={me ? 'accent' : 'text'} strokeW={3} /> : <Rect key={`${i} ${j}`} x={left + q[0] - 10} y={q[1] - 10} w={20} h={20} fill={me ? 'accent' : 'surface'} stroke={me ? 'accent' : 'text'} strokeW={3} /> }))}
    </Draw>
  )
  const set = (w, size, ink, paper) => { const l = [...w].map(c => letters.get(c)).filter(Boolean), sum = l.reduce((a, q) => a + q.wide, 0) || 1; let x = 0; return <Draw w={Math.round(sum * size / 1000)} h={size} view={[sum, 1000]}>{l.map((q, i) => { const at = x; x += q.wide; return <Glyph key={i} lines={q.lines} dx={at} ink={ink} paper={paper} /> })}</Draw> }
  const text = word.toLowerCase(), have = [...text].filter(c => letters.get(c)).join('')
  const panel = (
    <Col grow={!slim} w={slim ? 'fill' : undefined} h={slim ? undefined : high} justify="between" gap={20}>
      <Row w="fill" gap={8} wrap>{letters.map(q => <Stack key={q.id} w={slim ? 60 : 66} h={slim ? 72 : 78} bg="surface" align="center" justify="center" border={q.id === g.id ? 'accent' : 'line'} borderW={q.id === g.id ? 2 : 1} label={`Draw ${q.id}`} onPress={() => { setOpenId(q.id); setOn([0, 0]) }}>{set(q.id, 58, '#18191b', '#f3f3f2')}</Stack>)}</Row>
      <Col w="fill" gap={8} bg="surface" pad={18}><Stack w="fill" h={slim ? 110 : 150} clip justify="center">{set(have, slim ? 110 : 150, '#18191b', '#f3f3f2')}</Stack><Row gap={18} align="end">{set(have, 48, '#18191b', '#f3f3f2')}{set(have, 24, '#18191b', '#f3f3f2')}{set(have, 16, '#18191b', '#f3f3f2')}</Row>
        <Entry value={word} label="Word to test" placeholder="Word to test" onChange={setWord} border="line" borderW={1} pad={[10, 8]} /><Text size="xs" color="muted">{have.length < text.length ? `Only ${letters.map(l => l.id).join(' ')} are drawn so far` : 'Set in your letters at 150, 48, 24 and 16'}</Text></Col>
      <Row w="fill" gap={6} wrap><Button onPress={curve} off={!p}>{p && (p[2] || p[3]) ? 'Make corner' : 'Make curve'}</Button><Button icon="plus" off={!p} onPress={split}>Point</Button><Button icon="minus" off={!p} onPress={cut}>Point</Button><Button icon="undo" label="Undo" kind="quiet" off={!past.length} onPress={undo} /></Row>
      <Row w="fill" gap={12}><Text size="sm" color="muted">Width</Text><Col grow><Slider label="Width of the letter" min={200} max={900} step={10} value={g.wide} onChange={w => g.id && letters.put(g.id, { wide: w })} /></Col><Text size="sm">{g.wide}</Text></Row>
      <Text size="sm" color="muted">{p ? `x ${Math.round(p[0])}   y ${Math.round(760 - p[1])}` : 'Press a point to move it'}</Text>
    </Col>
  )
  return slim ? <Col w="fill" gap={16}>{canvas}<Col pad={[16, 0, 24, 16]}>{panel}</Col></Col> : <Row w="fill" minH={screen.height} gap={36} pad={[40, 30]}>{canvas}{panel}</Row>
}
