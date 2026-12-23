export const page = { title: 'Peppered moths', icon: 'bug', about: 'Hunt by eye, and watch a population change colour', style: {
  dark: false, colors: { bg: '#d8d3c4', surface: '#f2efe6', raised: '#e3dfd2', line: '#b4ad9a', text: '#25221c', muted: '#645e50', accent: '#8a4b12', onAccent: '#fff6e8' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, title: 30, hero: 60 }, radius: { control: 3, card: 0 } } }

const HERD = 24, MEAL = 12, clamp = v => Math.max(0, Math.min(1, v))
// Shade runs from 0, pale as lichen, to 1, black as soot.
const ink = s => '#' + [[232, 34], [227, 31], [213, 28]].map(([a, b]) => Math.round(a + (b - a) * s).toString(16).padStart(2, '0')).join('')
const wild = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5
const land = shades => shades.map((s, i) => ({ s, x: ((i % 6) + 0.5 + (Math.random() - 0.5) * 0.7) / 6, y: (Math.floor(i / 6) + 0.5 + (Math.random() - 0.5) * 0.6) / 4, turn: Math.random() * 6.28, big: 0.85 + Math.random() * 0.35, gone: false }))
const first = () => land(Array.from({ length: HERD }, () => clamp(0.28 + wild() * 0.3)))
const mean = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0
// Every survivor leaves two young, each a little lighter or darker than itself.
const breed = left => land(left.flatMap(m => [0, 1].map(() => clamp(m.s + wild() * 0.13))))

const outline = (x, y, r, a, pts) => pts.map(([c, ...p]) => { const out = []; for (let i = 0; i < p.length; i += 2) out.push((x + (p[i] * Math.cos(a) - p[i + 1] * Math.sin(a)) * r).toFixed(1), (y + (p[i] * Math.sin(a) + p[i + 1] * Math.cos(a)) * r).toFixed(1)); return c + out.join(' ') }).join('')
const both = half => [...half, ...half.map(([c, ...p]) => [c, ...p.map((v, i) => i % 2 ? v : -v)])]
const WINGS = both([['M', 0.02, -0.34], ['C', 0.3, -0.62, 0.95, -0.72, 1.34, -0.46], ['C', 1.3, -0.16, 0.9, 0.02, 0.5, 0.06], ['C', 0.84, 0.12, 0.94, 0.4, 0.72, 0.6], ['C', 0.44, 0.76, 0.16, 0.5, 0.02, 0.2], ['Z']])
const MARKS = both([['M', 0.52, -0.56], ['Q', 0.44, -0.4, 0.56, -0.28], ['Q', 0.42, -0.14, 0.5, 0], ['M', 0.94, -0.6], ['Q', 0.86, -0.42, 0.98, -0.32], ['Q', 0.86, -0.2, 0.9, -0.12], ['M', 0.78, 0.26], ['Q', 0.56, 0.3, 0.46, 0.56], ['M', 1.14, -0.52], ['L', 1.12, -0.36], ['M', 0.28, -0.44], ['L', 0.26, -0.28], ['M', 0.04, -0.44], ['Q', 0.12, -0.66, 0.34, -0.76]])
const BODY = [['M', 0, -0.46], ['Q', 0.15, -0.4, 0.12, -0.1], ['Q', 0.1, 0.4, 0, 0.62], ['Q', -0.1, 0.4, -0.12, -0.1], ['Q', -0.15, -0.4, 0, -0.46], ['Z']]

export default function PepperedMoths() {
  const n = screen.narrow, high = n ? 470 : screen.height - 236
  const [soot, setSoot] = useSaved('soot', 0.72)
  const [moths, setMoths] = useSaved('moths', null)
  const [past, setPast] = useSaved('past', [])
  const [kept] = useState(first)
  const herd = moths ?? kept, left = herd.filter(m => !m.gone), eaten = HERD - left.length
  const after = list => {
    const rest = list.filter(m => !m.gone)
    if (rest.length > HERD - MEAL) { setMoths(list); return }
    setPast([...past, list.map(m => +m.s.toFixed(2))].slice(-40))
    setMoths(breed(rest))
  }
  const eat = i => { if (!herd[i].gone) after(herd.map((m, k) => k === i ? { ...m, gone: true } : m)) }
  const birds = () => {
    // A bird finds what stands out: the chance grows with the square of the difference in shade.
    let list = herd
    while (list.filter(m => !m.gone).length > HERD - MEAL) {
      const w = list.map(m => m.gone ? 0 : 0.015 + (m.s - soot) ** 2); let r = Math.random() * w.reduce((a, b) => a + b, 0), k = 0
      while (k < HERD - 1 && (r -= w[k]) > 0) k++
      list = list.map((m, i) => i === k ? { ...m, gone: true } : m)
    }
    after(list)
  }
  const bark = ({ w, h }) => {
    const base = ink(clamp(soot * 0.94 + 0.03)), low = ink(clamp(soot + 0.17)), light = ink(clamp(soot - 0.13)), size = n ? 25 : 38
    const grain = (k, wave, off) => Array.from({ length: k }, (_, i) => { const x = (i + off) * w / k, a = Math.sin(i * 7.3 + off * 9) * wave, b = Math.cos(i * 4.1) * wave; return `M${x.toFixed(1)} 0C${(x + a).toFixed(1)} ${(h * 0.3).toFixed(1)} ${(x - b).toFixed(1)} ${(h * 0.6).toFixed(1)} ${(x + b * 0.6).toFixed(1)} ${h}` }).join('')
    const specks = (k, s) => Array.from({ length: k }, (_, i) => { const x = (Math.sin(i * 12.9 + s) * 43758.5 % 1 + 1) % 1 * w, y = (Math.sin(i * 78.2 + s) * 12543.1 % 1 + 1) % 1 * h, r = 2 + (i * 7 % 9); return `M${x.toFixed(0)} ${y.toFixed(0)}q${r} ${-r} ${r * 2} 0q${r * 0.5} ${r} ${-r} ${r * 1.3}q${-r * 1.2} 0 ${-r} ${-r * 1.3}Z` }).join('')
    return (
      <>
        <Rect x={0} y={0} w={w} h={h} fill={base} />
        <Path d={grain(n ? 13 : 30, 26, 0.2)} stroke={low} strokeW={6} opacity={0.5} /><Path d={grain(n ? 17 : 41, 18, 0.7)} stroke={light} strokeW={3} opacity={0.45} />
        <Path d={specks(n ? 70 : 170, 1)} fill={light} opacity={0.75} /><Path d={specks(n ? 50 : 120, 5)} fill={low} opacity={0.6} />
        {herd.map((m, i) => { const x = m.x * w, y = 18 + m.y * (h - 36), r = size * m.big; return m.gone ? <Path key={i} d={`M${x - 5} ${y - 5}l10 10m0 -10l-10 10`} stroke="accent" strokeW={2} opacity={0.8} />
          : <Fragment key={i}><Path d={outline(x, y, r, m.turn, WINGS)} fill={ink(m.s)} onPress={() => eat(i)} /><Path d={outline(x, y, r, m.turn, MARKS)} stroke={ink(m.s < 0.5 ? m.s + 0.22 : m.s - 0.16)} strokeW={1.7} /><Path d={outline(x, y, r, m.turn, BODY)} fill={ink(m.s < 0.5 ? m.s + 0.12 : m.s - 0.1)} /></Fragment> })}
      </>
    )
  }
  const rows = [...past, left.map(m => m.s)], strip = ({ w, h }) => {
    const u = Math.min(38, w / Math.max(8, rows.length)), bins = 10, v = h / bins
    return rows.map((r, i) => { const c = Array(bins).fill(0); for (const s of r) c[Math.min(bins - 1, Math.floor(s * bins))]++; return <Fragment key={i}>{c.map((k, b) => k > 0 && <Rect key={b} x={i * u + (u - 3) * (1 - Math.min(1, 0.25 + k / 9)) / 2} y={b * v + 0.5} w={(u - 3) * Math.min(1, 0.25 + k / 9)} h={v - 1} fill={ink((b + 0.5) / bins)} />)}</Fragment> })
  }
  const start = mean(rows[0]), now = mean(left.map(m => m.s))
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Draw w="fill" h={high} label="Bark: press a moth to eat it">{bark}</Draw>
      <Row w="fill" pad={n ? 18 : [44, 26]} gap={n ? 18 : 48} align="start" wrap={n} minH={n ? undefined : 236} bg="surface">
        <Col w={n ? '100%' : 330} gap={8}>
          <Text size={n ? 26 : 30} weight={600} leading={1.1}>{eaten ? `${MEAL - eaten} more to eat` : past.length ? `Generation ${past.length + 1}` : 'Eat the ones you see first'}</Text>
          <Text color="muted" leading={1.45}>You are the bird. After twelve, those left each have two young that look much like them.</Text>
        </Col>
        <Col grow minW={280} gap={6}><Draw w="fill" h={124} label="Shades in every generation">{strip}</Draw><Text size="sm" color="muted">{past.length ? `From left to right, every generation from pale to dark. The average went from ${Math.round(start * 100)} to ${Math.round(now * 100)} % black.` : 'The first generation, pale at the top. Each new one is added to the right.'}</Text></Col>
        <Col w={n ? '100%' : 270} gap={12}>
          <Row gap={8}><Button kind="primary" icon="feather" onPress={birds}>Let the birds eat</Button><Button kind="quiet" icon="refresh" label="Start over" onPress={() => { setMoths(first()); setPast([]) }} /></Row>
          <Col w="fill" gap={2}><Row w="fill"><Text grow size="sm">Clean bark</Text><Text size="sm">Sooty bark</Text></Row><Slider label="Soot" min={0.05} max={0.95} step={0.05} value={soot} onChange={setSoot} /></Col>
        </Col>
      </Row>
    </Col>
  )
}
