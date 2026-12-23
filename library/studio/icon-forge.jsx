export const page = { title: 'Icon forge', icon: 'pen', about: 'Icons drawn on twenty-four units', style: {
  dark: true, colors: { bg: '#23262b', surface: '#2c3036', raised: '#383d45', line: '#4a5059', text: '#f1f2f4', muted: '#a7adb7', accent: '#ff8a3d', onAccent: '#23262b' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 8, card: 14 } } }

// A piece is a kind and its points. Lines run through their points, a round has a middle and a point on its edge.
export const samples = { './icons': [
  { name: 'Lamp', w: 2, parts: [['line', [12, 3, 12, 7]], ['line', [5, 15, 8, 7, 16, 7, 19, 15, 5, 15]], ['arc', [9, 15, 15, 15]], ['line', [8, 21, 16, 21]]] },
  { name: 'Kettle', w: 2, parts: [['line', [6, 10, 5, 20, 18, 20, 17, 10, 6, 10]], ['line', [17, 13, 21, 10]], ['arc', [15, 10, 8, 10]], ['round', [11.5, 5, 11.5, 4]], ['line', [9, 14, 9, 16]]] },
  { name: 'Tram', w: 2, parts: [['box', [5, 7, 19, 18]], ['line', [5, 13, 19, 13]], ['line', [12, 7, 12, 13]], ['line', [9, 3, 15, 3]], ['line', [12, 3, 12, 7]], ['round', [8.5, 15.5, 8.5, 15]], ['round', [15.5, 15.5, 15.5, 15]], ['line', [8, 18, 6, 21]], ['line', [16, 18, 18, 21]]] },
  { name: 'Shears', w: 2, parts: [['round', [6, 18, 6, 15]], ['round', [18, 18, 18, 15]], ['line', [8, 16, 17, 3]], ['line', [16, 16, 7, 3]]] },
] }
const n = v => +v.toFixed(2)
const pathOf = ([k, p]) => {
  if (k === 'line') return p.length < 4 ? '' : `M${p[0]} ${p[1]}` + Array.from({ length: p.length / 2 - 1 }, (_, i) => (p[i * 2 + 2] === p[0] && p[i * 2 + 3] === p[1] ? 'Z' : `L${p[i * 2 + 2]} ${p[i * 2 + 3]}`)).join('')
  if (k === 'round') { const r = Math.max(0.5, Math.hypot(p[2] - p[0], p[3] - p[1])); return `M${n(p[0] - r)} ${p[1]}A${n(r)} ${n(r)} 0 1 1 ${n(p[0] + r)} ${p[1]}A${n(r)} ${n(r)} 0 1 1 ${n(p[0] - r)} ${p[1]}Z` }
  if (k === 'arc') { const r = Math.max(0.5, Math.hypot(p[2] - p[0], p[3] - p[1]) / 2); return `M${p[0]} ${p[1]}A${n(r)} ${n(r)} 0 0 0 ${p[2]} ${p[3]}` }
  const [x, y, X, Y] = [Math.min(p[0], p[2]), Math.min(p[1], p[3]), Math.max(p[0], p[2]), Math.max(p[1], p[3])], r = Math.min(2, (X - x) / 2, (Y - y) / 2)
  return `M${n(x + r)} ${y}H${n(X - r)}A${r} ${r} 0 0 1 ${X} ${n(y + r)}V${n(Y - r)}A${r} ${r} 0 0 1 ${n(X - r)} ${Y}H${n(x + r)}A${r} ${r} 0 0 1 ${x} ${n(Y - r)}V${n(y + r)}A${r} ${r} 0 0 1 ${n(x + r)} ${y}Z`
}
const Glyph = ({ icon, size, color = 'text' }) => <Draw w={size} h={size} view={[24, 24]}><Path d={icon.parts.map(pathOf).join('')} stroke={color} strokeW={icon.w} /></Draw>
const TOOLS = [['line', 'Line'], ['box', 'Box'], ['round', 'Round'], ['arc', 'Half round']]

export default function IconForge() {
  const icons = useRecords('./icons')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [tool, setTool] = useState('line')
  const [live, setLive] = useState(null)
  const [on, setOn] = useState(null)
  const [keys, setKeys] = useSaved('keylines', true)
  const slim = screen.narrow, size = slim ? screen.width - 32 : 600, icon = icons.get(openId) ?? icons[0]
  const add = () => { setOpenId(icons.add({ name: 'New icon', w: 2, parts: [] })); setOn(null) }
  if (!icon) return <Page title="Icon forge"><Empty icon="pen" title="No icons yet" action={<Button kind="primary" onPress={add}>Forge one</Button>} /></Page>
  const save = f => icons.put(icon.id, f), snap = v => Math.max(1, Math.min(23, Math.round(v * 2) / 2))
  const draw = e => {
    const x = snap(e.x / e.w * 24), y = snap(e.y / e.h * 24)
    if (e.phase === 'start') { setLive([tool, [x, y, x, y]]); setOn(null) }
    else if (e.phase === 'move') setLive(l => l && [l[0], [l[1][0], l[1][1], x, y]])
    else {
      const p = live && [live[1][0], live[1][1], x, y], last = icon.parts.at(-1)
      if (p && (p[0] !== x || p[1] !== y)) { // A line that begins where the last one ended carries it on.
        const joins = tool === 'line' && last?.[0] === 'line' && last[1].at(-2) === p[0] && last[1].at(-1) === p[1]
        save({ parts: joins ? [...icon.parts.slice(0, -1), ['line', [...last[1], x, y]]] : [...icon.parts, [tool, p]] })
      }
      setLive(null)
    }
  }
  const nudge = (dx, dy) => { const f = p => [p[0], p[1].map((v, i) => Math.max(0, Math.min(24, v + (i % 2 ? dy : dx))))]; save({ parts: icon.parts.map((p, i) => (on === null || on === i ? f(p) : p)) }) }
  useKey('left', () => nudge(-0.5, 0)); useKey('right', () => nudge(0.5, 0)); useKey('up', () => nudge(0, -0.5)); useKey('down', () => nudge(0, 0.5))
  const svg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${icon.w}" stroke-linecap="round" stroke-linejoin="round"><path d="${icon.parts.map(pathOf).join('')}"/></svg>`
  const board = (
    <Draw w={size} h={size} view={[24, 24]} bg="surface" radius={14} label="Icon. Drag to draw" cursor="crosshair" onDrag={draw}>
      <Path d={Array.from({ length: 23 }, (_, i) => `M${i + 1} 0V24M0 ${i + 1}H24`).join('')} stroke="line" strokeW={0.02} />
      {keys && <Path d="M2 2H22V22H2ZM4 4H20V20H4ZM12 0V24M0 12H24M0 0L24 24M24 0L0 24M2 12A10 10 0 1 1 22 12A10 10 0 1 1 2 12ZM7 12A5 5 0 1 1 17 12A5 5 0 1 1 7 12Z" stroke="accent" strokeW={0.035} opacity={0.55} />}
      {icon.parts.map((p, i) => <Path key={i} d={pathOf(p)} stroke={on === i ? 'accent' : 'text'} strokeW={icon.w} opacity={0.92} />)}
      {live && <Path d={pathOf(live)} stroke="accent" strokeW={icon.w} />}
      {icon.parts.flatMap((p, i) => (on === null || on === i ? Array.from({ length: p[1].length / 2 }, (_, k) => <Circle key={`${i} ${k}`} cx={p[1][k * 2]} cy={p[1][k * 2 + 1]} r={0.16} fill="bg" stroke="accent" strokeW={0.06} />) : []))}
    </Draw>
  )
  const tools = (
    <Row w="fill" gap={6} wrap>{TOOLS.map(([k, name]) => <Row key={k} h={slim ? 44 : 38} gap={8} pad={[12, 0]} radius="control" bg={tool === k ? 'accent' : 'surface'} label={name} onPress={() => setTool(k)}><Draw w={20} h={20} view={[24, 24]}><Path d={pathOf([k, k === 'round' ? [12, 12, 12, 3] : k === 'arc' ? [3, 8, 21, 8] : [4, 5, 20, 19]])} stroke={tool === k ? 'onAccent' : 'text'} strokeW={2.4} /></Draw>{!slim && <Text size="sm" weight={500} color={tool === k ? 'onAccent' : 'text'}>{name}</Text>}</Row>)}
      <Button kind="quiet" icon="undo" label="Take the last piece off" off={!icon.parts.length} onPress={() => { save({ parts: icon.parts.slice(0, -1) }); setOn(null) }} /><Button kind={keys ? 'plain' : 'quiet'} icon="target" label="Keylines" onPress={() => setKeys(!keys)} /></Row>
  )
  const panel = (
    <Col grow={!slim} w={slim ? 'fill' : undefined} gap={slim ? 20 : 28}>
      <Row w="fill"><Entry grow value={icon.name} label="Name" size={slim ? 28 : 40} weight={600} onChange={name => save({ name })} /><Button kind="quiet" icon="trash" label="Delete icon" onPress={() => { icons.remove(icon.id); setOn(null) }} /></Row>
      <Row w="fill" gap={slim ? 20 : 28} align="end" justify="between">{[96, 48, 32, 24, 16].map(z => <Col key={z} gap={10} align="center"><Glyph icon={icon} size={z} /><Text size="xs" color="muted">{z}</Text></Col>)}</Row>
      <Row w="fill" h={64} gap={0}><Row grow h={64} bg="#ffffff" justify="center" gap={14} radius={[12, 0, 0, 12]}><Glyph icon={icon} size={22} color="#23262b" /><Text weight={600} color="#23262b" lines={1}>{icon.name}</Text></Row><Row grow h={64} bg="accent" justify="center" gap={14} radius={[0, 12, 12, 0]}><Glyph icon={icon} size={22} color="#23262b" /><Text weight={600} color="#23262b" lines={1}>{icon.name}</Text></Row></Row>
      <Row w="fill" gap={14}><Text color="muted">Stroke</Text><Col grow><Slider label="Stroke" min={1} max={3} step={0.25} value={icon.w} onChange={w => save({ w })} /></Col><Text weight={600} w={34} align="end">{icon.w}</Text></Row>
      <Row w="fill" gap={6} wrap>{icon.parts.map((p, i) => <Row key={i} h={slim ? 40 : 30} pad={[10, 0]} gap={8} radius={8} bg={on === i ? 'raised' : undefined} border="line" onPress={() => setOn(on === i ? null : i)} label={`Piece ${i + 1}`}><Text size="sm">{TOOLS.find(t => t[0] === p[0])[1]}</Text>{on === i && <Icon name="trash" size={14} color="accent" label="Remove piece" onPress={() => { save({ parts: icon.parts.filter((_, j) => j !== i) }); setOn(null) }} />}</Row>)}{!icon.parts.length && <Text size="sm" color="muted">Drag on the grid to draw.</Text>}</Row>
      <Row w="fill" gap={8} wrap><Col w={52} h={52} radius={10} border="line" align="center" justify="center" label="New icon" onPress={add}><Icon name="plus" /></Col>{icons.map(q => <Col key={q.id} w={52} h={52} radius={10} bg={q.id === icon.id ? 'raised' : 'surface'} border={q.id === icon.id ? 'accent' : 'surface'} align="center" justify="center" label={`Open ${q.name}`} onPress={() => { setOpenId(q.id); setOn(null) }}><Glyph icon={q} size={26} /></Col>)}<Space /><Button icon="copy" onPress={() => { app.copy(svg); app.notify('SVG copied') }}>Copy SVG</Button></Row>
    </Col>
  )
  return slim ? <Col w="fill" gap={16} pad={[16, 16]}>{board}{tools}{panel}</Col> : <Row w="fill" minH={screen.height} gap={60} pad={[52, 36]}><Col w={size} gap={16}>{board}{tools}</Col>{panel}</Row>
}
