export const page = { title: 'Harmony wheel', icon: 'palette', about: 'Five colours that belong together', style: {
  dark: false, colors: { bg: '#f1f0ed', surface: '#ffffff', raised: '#e4e2dd', line: '#cfccc5', text: '#201f1d', muted: '#66635d', accent: '#201f1d', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'condensed' }, radius: { control: 4, card: 0 } } }

const RULES = { Neighbours: [-36, -18, 0, 18, 36], Opposites: [0, 0, 180, 180, 0], Triad: [0, 120, 240, 0, 120], Split: [0, 150, 210, 0, 150], Square: [0, 90, 180, 270, 0], Shades: [0, 0, 0, 0, 0] }
const LIFT = { Neighbours: [0, 8, 0, -8, 10], Opposites: [0, 24, 0, 26, -22], Triad: [0, 0, 0, 30, 28], Split: [0, 6, -4, 32, -24], Square: [0, 0, 0, 0, 34], Shades: [-28, -14, 0, 18, 34] }
const toHex = (h, s, l) => { const a = s / 100 * Math.min(l / 100, 1 - l / 100); return '#' + [0, 8, 4].map(n => { const k = (n + ((h % 360) + 360) % 360 / 30) % 12; return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }).join('') }
const HUES = ['Red', 'Vermilion', 'Orange', 'Amber', 'Yellow', 'Lime', 'Leaf', 'Green', 'Emerald', 'Jade', 'Teal', 'Cyan', 'Sky', 'Azure', 'Blue', 'Ultramarine', 'Violet', 'Purple', 'Magenta', 'Orchid', 'Rose', 'Crimson']
const nameOf = (h, s, l) => { const n = HUES[Math.floor((((h % 360) + 360) % 360) / 360 * HUES.length)]; return s < 12 ? (l > 70 ? 'Pale grey' : 'Grey') : l > 80 ? `Pale ${n.toLowerCase()}` : l < 28 ? `Deep ${n.toLowerCase()}` : s < 42 ? `Dusty ${n.toLowerCase()}` : n }
const build = c => RULES[c.rule].map((d, i) => { const l = Math.max(8, Math.min(94, c.l + LIFT[c.rule][i])); return { h: c.h + d, s: c.s, l, hex: toHex(c.h + d, c.s, l), name: nameOf(c.h + d, c.s, l) } })
export const samples = { './palettes': [{ rule: 'Split', h: 18, s: 62, l: 52 }, { rule: 'Neighbours', h: 160, s: 34, l: 44 }, { rule: 'Shades', h: 232, s: 48, l: 46 }] }
const spin = (r, a) => [100 + r * Math.cos(a * Math.PI / 180), 100 + r * Math.sin(a * Math.PI / 180)]

export default function HarmonyWheel() {
  const kept = useRecords('./palettes')
  const [c, setC] = useSaved('colour', { rule: 'Triad', h: 12, s: 64, l: 54 })
  const slim = screen.narrow, colours = build(c), size = slim ? 300 : 430, set = f => setC(v => ({ ...v, ...f }))
  // Around is the hue, inwards is weaker.
  const turn = e => { const x = e.x / e.w * 200 - 100, y = e.y / e.h * 200 - 100, r = Math.hypot(x, y); if (r > 6) set({ h: Math.round((Math.atan2(y, x) * 180 / Math.PI + 450) % 360), s: Math.round(Math.max(10, Math.min(100, (r - 24) / 68 * 100))) }) }
  const wheel = (
    <Draw w={size} h={size} view={[200, 200]} label="Colour wheel. Drag to turn it" cursor="grab" onPress={turn} onDrag={turn}>
      {[0, 1, 2, 3, 4].flatMap(k => Array.from({ length: 36 }, (_, i) => <Arc key={k * 40 + i} cx={100} cy={100} r={32 + k * 14.6} from={i * 10 - 95 + 0.35} to={i * 10 - 85 + 0.2} cap="butt" stroke={toHex(i * 10, 15 + k * 20, c.l)} strokeW={14.2} />))}
      {[...new Set(RULES[c.rule])].map(d => { const [x, y] = spin(24 + c.s * 0.68, c.h + d - 90), main = d === 0; return <Fragment key={d}><Line x1={100} y1={100} x2={x} y2={y} stroke="#201f1d" strokeW={0.9} /><Circle cx={x} cy={y} r={main ? 7.5 : 5} fill={toHex(c.h + d, c.s, c.l)} stroke="#ffffff" strokeW={2} /><Circle cx={x} cy={y} r={main ? 8.8 : 6.2} stroke="#201f1d" strokeW={0.8} /></Fragment> })}
      <Circle cx={100} cy={100} r={2.4} fill="#201f1d" />
    </Draw>
  )
  const bars = colours.map((q, i) => { const ink = q.l > 58 || (q.h % 360 > 40 && q.h % 360 < 190 && q.l > 44) ? '#201f1d' : '#ffffff'; return (
    <Col key={i} grow={!slim} w={slim ? 'fill' : undefined} h={slim ? 66 : 'fill'} bg={q.hex} pad={slim ? [16, 10] : [18, 24]} justify={slim ? 'center' : 'end'} gap={2} motion="smooth" label={`Copy ${q.hex}`} hover={{ opacity: 0.92 }} onPress={() => { app.copy(q.hex); app.notify(`${q.hex} copied`) }}>
      <Text font="title" size={slim ? 20 : 22} weight={600} color={ink} leading={1.05}>{q.name}</Text><Text size="sm" color={ink}>{q.hex}</Text>
    </Col>) })
  const tools = (
    <Col w="fill" gap={16}>
      <Grid cols={3} gap={6}>{Object.keys(RULES).map(r => <Row key={r} h={slim ? 42 : 36} justify="center" bg={c.rule === r ? 'accent' : undefined} border={c.rule === r ? 'accent' : 'line'} radius="control" onPress={() => set({ rule: r })}><Text size="sm" weight={500} color={c.rule === r ? 'onAccent' : 'text'}>{r}</Text></Row>)}</Grid>
      <Row w="fill" gap={12}><Text size="sm" color="muted" w={60}>Lightness</Text><Col grow><Slider label="Lightness" min={20} max={82} value={c.l} onChange={l => set({ l })} /></Col></Row>
    </Col>
  )
  const shelf = (
    <Row w="fill" gap={10} wrap>
      <Button icon="plus" onPress={() => kept.add({ ...c })}>Keep these</Button>
      {kept.map(k => <Row key={k.id} h={34} gap={6} border="line" pad={[3, 3]} radius="control"><Row h={26} gap={0} label="Open kept palette" onPress={() => setC({ rule: k.rule, h: k.h, s: k.s, l: k.l })}>{build(k).map((q, i) => <Col key={i} w={15} h={26} bg={q.hex} />)}</Row><Icon name="close" size={14} color="muted" label="Remove palette" onPress={() => kept.remove(k.id)} /></Row>)}
    </Row>
  )
  const head = <Row w="fill" align="end"><Text font="title" size={slim ? 34 : 46} weight={600} leading={0.95} grow>Harmony wheel</Text><Text size="sm" color="muted">{`${c.h}°, ${c.s}%`}</Text></Row>
  if (slim) return <Col w="fill" gap={0}><Col pad={[18, 20]} gap={18} align="center">{head}{wheel}{tools}</Col>{bars}<Col pad={18}>{shelf}</Col></Col>
  return <Row w="fill" h={screen.height} gap={0}><Col w={514} h="fill" pad={[42, 34]} justify="between">{head}{wheel}{tools}{shelf}</Col>{bars}</Row>
}
