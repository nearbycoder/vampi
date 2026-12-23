export const page = { title: 'Paint Counter', icon: 'brush', about: 'A colour, a wall, and how much of each tint goes in the tin', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#efefec', line: '#d5d5d0', text: '#1b1b1a', muted: '#6a6a66', accent: '#1b1b1a', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 0, card: 0 }, control: { h: 44, touch: 50, pad: 20 } } }
export const samples = { './mixes': [{ name: 'Kitchen, long wall', h: 158, s: 24, l: 52, area: 18, coats: 2, who: 'Ingrid' }, { name: 'Front door', h: 8, s: 62, l: 38, area: 4, coats: 3, who: 'Mr Adeyemi' }, { name: 'Nursery', h: 42, s: 58, l: 84, area: 26, coats: 2, who: 'Paz' }] }
const f = (h, s, l) => { const a = s * Math.min(l, 1 - l), k = n => (n + h / 30) % 12, c = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [c(0), c(8), c(4)] }
const hex = m => '#' + f(m.h, m.s / 100, m.l / 100).map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''), HUES = ['Red', 'Rust', 'Ochre', 'Moss', 'Leaf', 'Fern', 'Lagoon', 'Sky', 'Ink', 'Violet', 'Plum', 'Rose']
const called = m => `${m.l > 82 ? 'Pale' : m.l > 62 ? 'Light' : m.l > 40 ? 'Mid' : m.l > 22 ? 'Deep' : 'Darkest'} ${m.s < 8 ? 'Grey' : HUES[Math.round(m.h / 30) % 12]}`
const TINTS = [['Red oxide', '#8e3b26', 8], ['Yellow oxide', '#c98f2b', 42], ['Green', '#23694a', 155], ['Blue', '#1f4a94', 218], ['Magenta', '#a12463', 325]], TINS = [10, 5, 2.5, 1], COVER = 11
// The two tints either side of the hue share the colour; black takes care of the depth.
const recipe = m => { const near = TINTS.map(t => ({ t, d: Math.min(Math.abs(m.h - t[2]), 360 - Math.abs(m.h - t[2])) })).sort((a, b) => a.d - b.d).slice(0, 2), all = near[0].d + near[1].d || 1, depth = (100 - m.l) / 100, tint = m.s / 100 * depth * 58; return [...near.map(({ t, d }) => [t[0], t[1], tint * (1 - d / all)]), ['Black', '#1b1b1a', (1 - m.s / 100) * depth ** 1.6 * 44]].filter(r => r[2] >= 0.1) }
// Fewest euros for at least that many litres.
const tins = need => { let best = null; for (let a = 0; a <= Math.ceil(need / 10); a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) for (let d = 0; d < 4; d++) { const v = a * 10 + b * 5 + c * 2.5 + d, sum = a * 118 + b * 68 + c * 39 + d * 19; if (v >= need && v > 0 && (!best || sum < best.sum)) best = { v, sum, n: [a, b, c, d] } } return best }

export default function PaintCounter() {
  const mixes = useRecords('./mixes')
  const [at, setAt] = useSaved('at', null)
  const narrow = screen.narrow, m = mixes.get(at) ?? mixes[0], fresh = () => setAt(mixes.add({ name: 'New wall', h: 205, s: 30, l: 64, area: 12, coats: 2, who: '' }))
  if (!m) return <Col w="fill" minH={screen.height} align="center" justify="center"><Button kind="primary" size="lg" onPress={fresh}>Mix the first colour</Button></Col>
  const put = o => mixes.put(m.id, o), c = hex(m), on = m.l > 58 ? '#1b1b1a' : '#ffffff', need = m.area * m.coats / COVER, buy = tins(need), W = narrow ? screen.width : Math.round(screen.width * 0.54), cols = narrow ? 12 : 18, rows = narrow ? 5 : 8, fh = narrow ? 190 : 330, fw = W / cols, fr = fh / rows
  const pickAt = e => { const x = Math.max(0, Math.min(cols - 1, Math.floor(e.x / fw))), y = Math.max(0, Math.min(rows - 1, Math.floor(e.y / fr))); put({ h: Math.round(x * 360 / cols), l: Math.round(92 - y * (74 / (rows - 1))) }) }
  const cx = Math.round(m.h * cols / 360) % cols, cy = Math.max(0, Math.min(rows - 1, Math.round((92 - m.l) / (74 / (rows - 1)))))
  const wall = (
    <Col w={W} gap={0}>
      <Col w="fill" h={narrow ? 250 : screen.height - fh} bg={c} pad={narrow ? 18 : 44} gap={0} motion="smooth">
        <Entry w="fill" color={on} label="Which wall" size={narrow ? 18 : 22} value={m.name} onChange={v => put({ name: v })} /><Col grow />
        <Text size={narrow ? 46 : 88} leading={1} weight={500} track={-2} color={on}>{called(m)}</Text><Text color={on}>{c.toUpperCase()}</Text>
      </Col>
      <Draw w={W} h={fh} label="Colour fan, press or drag" cursor="crosshair" onPress={pickAt} onDrag={pickAt}>
        {Array.from({ length: cols * rows }, (_, i) => { const x = i % cols, y = Math.floor(i / cols); return <Rect key={i} x={x * fw} y={y * fr} w={fw + 0.6} h={fr + 0.6} fill={hex({ h: x * 360 / cols, s: m.s, l: 92 - y * (74 / (rows - 1)) })} /> })}
        <Rect x={cx * fw + 2} y={cy * fr + 2} w={fw - 4} h={fr - 4} stroke={on} strokeW={3} />
      </Draw>
    </Col>
  )
  const parts = recipe(m), most = Math.max(1, ...parts.map(p => p[2])), biggest = buy ? TINS[buy.n.findIndex(Boolean)] : 1
  const side = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} pad={narrow ? [16, 22] : [48, 40]} gap={narrow ? 24 : 28}>
      <Row w="fill" gap={16}><Text w={76}>Strength</Text><Col grow><Slider label="Strength" value={m.s} min={0} max={90} step={2} onChange={v => put({ s: v })} /></Col></Row>
      <Row w="fill" gap={16}><Text grow>Wall, square metres</Text><Stepper value={m.area} min={1} max={400} onChange={v => put({ area: v })} /></Row>
      <Row w="fill" gap={16}><Text grow>Coats</Text><Stepper value={m.coats} min={1} max={5} onChange={v => put({ coats: v })} /></Row>
      <Col w="fill" gap={4} border="text" borders="t" pad={[18, 0, 0, 0]}>
        <Row w="fill" align="end"><Text grow size={narrow ? 38 : 46} weight={500} leading={1.1}>{need.toFixed(1)} litres</Text><Text size={24} weight={500}>€{buy?.sum}</Text></Row>
        <Text color="muted">{buy && `${TINS.map((t, i) => buy.n[i] ? `${buy.n[i]} × ${t} l` : '').filter(Boolean).join(' and ')}. ${(buy.v - need).toFixed(1)} l stays for touching up.`}</Text>
      </Col>
      <Col w="fill" gap={10}>
        <Text weight={600}>Into the {biggest} litre tin{buy?.n.find(Boolean) > 1 ? 's, each' : ''}</Text>
        {parts.map(([n, col, ml]) => <Row key={n} w="fill" gap={12}><Text w={108}>{n}</Text><Col grow h={18}><Col w={`${Math.max(2, ml / most * 100)}%`} h={18} bg={col} motion="smooth" /></Col><Text w={70} align="right">{(ml * biggest).toFixed(ml * biggest < 10 ? 1 : 0)} ml</Text></Row>)}
        {!parts.length && <Text color="muted">White base, nothing to add.</Text>}
      </Col>
      <Col grow />
      <Col w="fill" gap={0}>
        {mixes.map(x => <Row key={x.id} w="fill" h={48} gap={14} border="line" borders="t" onPress={() => setAt(x.id)} label={x.name}><Col w={28} h={28} bg={hex(x)} /><Text grow lines={1} weight={x.id === m.id ? 600 : 400}>{x.name}</Text><Text color="muted">{x.who}</Text><Icon name="close" size={15} color="muted" label={`Remove ${x.name}`} onPress={() => { mixes.remove(x.id); setAt(null) }} /></Row>)}
        <Row w="fill" gap={10} border="line" borders="t" pad={[14, 0, 0, 0]}><Input grow placeholder="Whose is it" value={m.who} onChange={v => put({ who: v })} /><Button kind="primary" icon="plus" onPress={fresh}>New colour</Button></Row>
      </Col>
    </Col>
  )
  return narrow ? <Col w="fill" gap={0}>{wall}{side}</Col> : <Row w="fill" minH={screen.height} align="stretch" gap={0}>{wall}{side}</Row>
}
