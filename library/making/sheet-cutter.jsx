export const page = { title: 'Sheet cutter', icon: 'grid', about: 'Panels laid out on plywood, with the grain', style: {
  dark: true, colors: { bg: '#0f4a43', surface: '#0b3a35', raised: '#17594f', line: '#2c7568', text: '#f2f5e6', muted: '#a5c9bb', accent: '#f4c542', onAccent: '#14322d', bad: '#ffb09a' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 0, card: 0 } } }
export const samples = { './panels': [
  { name: 'Side', a: 1900, b: 380, n: 2, grain: true }, { name: 'Shelf', a: 764, b: 360, n: 5, grain: true }, { name: 'Top', a: 800, b: 400, n: 1, grain: true },
  { name: 'Door', a: 700, b: 397, n: 2, grain: true }, { name: 'Drawer base', a: 420, b: 340, n: 2, grain: false }, { name: 'Plinth', a: 764, b: 90, n: 2, grain: false }] }
const INKS = ['#ecd3a4', '#dfbb84', '#f3e3c3', '#cfa56c', '#e6c795', '#d9b27a', '#f0d8b4', '#c99b60']

// Every cut runs from edge to edge, as on a panel saw. Four orders are tried and the one that uses least is kept.
const lay = (list, W, H, kerf) => {
  const all = list.flatMap((p, i) => Array.from({ length: p.n }, () => ({ ...p, i }))).filter(p => p.a > 0 && p.b > 0).slice(0, 90)
  const orders = [(p, q) => q.a * q.b - p.a * p.b, (p, q) => q.b - p.b || q.a - p.a, (p, q) => q.a - p.a || q.b - p.b, (p, q) => q.a + q.b - p.a - p.b]
  const plans = orders.flatMap(o => [0, 1].map(way => {
    const sheets = [], lost = []
    for (const p of [...all].sort(o)) {
      const turns = p.grain ? [[p.a, p.b]] : [[p.a, p.b], [p.b, p.a]]
      const find = s => s.free.flatMap((f, k) => turns.filter(([w, h]) => w <= f.w && h <= f.h).map(([w, h]) => ({ k, w, h, s, off: Math.min(f.w - w, f.h - h) }))).sort((x, y) => x.off - y.off)[0]
      let spot; for (const s of sheets) { spot = find(s); if (spot) break }
      if (!spot) { const s = { free: [{ x: 0, y: 0, w: W, h: H }], put: [] }; spot = find(s); if (!spot) { lost.push(p); continue } sheets.push(s) }
      const { s, k, w, h } = spot, f = s.free.splice(k, 1)[0], r = f.w - w - kerf, d = f.h - h - kerf, wide = way ? r * f.h < d * f.w : r < d
      s.put.push({ ...p, x: f.x, y: f.y, w, h })
      if (r > 20) s.free.push({ x: f.x + w + kerf, y: f.y, w: r, h: wide ? h : f.h })
      if (d > 20) s.free.push({ x: f.x, y: f.y + h + kerf, w: wide ? f.w : w, h: d })
    }
    return { sheets, lost, rest: Math.max(0, ...(sheets.at(-1)?.free ?? []).map(f => f.w * f.h)) }
  }))
  return plans.sort((p, q) => p.sheets.length - q.sheets.length || q.rest - p.rest)[0]
}
function Num({ value, onChange, label, w }) {
  const [t, setT] = useState('')
  return <Entry label={label} type="number" w={w} h={34} align="end" size={13} value={t !== '' && Number(t) === value ? t : value ? String(value) : ''} onChange={v => { setT(v); onChange(Math.max(0, Math.round(Number(v) || 0))) }} />
}

export default function SheetCutter() {
  const panels = useRecords('./panels'), n = screen.narrow
  const [W, setW] = useSaved('sheet', 2440), [on, setOn] = useState(null)
  const H = { 2440: 1220, 2500: 1250, 3050: 1525 }[W], plan = useMemo(() => lay(panels, W, H, 3), [panels, W])
  const area = plan.sheets.flatMap(s => s.put).reduce((s, p) => s + p.w * p.h, 0), use = plan.sheets.length ? area / (plan.sheets.length * W * H) : 0
  const wide = n ? screen.width - 24 : Math.min(screen.width - 470, 790), u = wide / W
  return (
    <Row w="fill" minH={screen.height} align="start" wrap={n} pad={n ? 12 : [36, 34]} gap={n ? 24 : 44}>
      <Col w={wide} gap={18}>
        {plan.sheets.map((s, k) => (
          <Draw key={k} w={wide} h={Math.round(H * u) + 24} label={`Sheet ${k + 1}`}>
            <Path d={Array.from({ length: Math.floor(W / 100) + 1 }, (_, i) => `M${i * 100 * u} 0V${H * u}`).join('') + Array.from({ length: Math.floor(H / 100) + 1 }, (_, i) => `M0 ${i * 100 * u}H${W * u}`).join('')} stroke="line" strokeW={.8} />
            {s.put.map((p, i) => { const x = p.x * u, y = p.y * u, w = p.w * u, h = p.h * u, tight = w < p.name.length * 7.4 + 8 || h < 18, lit = on === null || on === p.id
              return <Fragment key={i}>
                <Rect x={x} y={y} w={w} h={h} fill={INKS[p.i % 8]} opacity={lit ? 1 : .3} onPress={() => setOn(on === p.id ? null : p.id)} />
                {p.grain && h > 24 && <Path d={[.14, .3, .72, .88].map(q => `M${x + 6} ${y + h * q}C${x + w * .4} ${y + h * (q + .05)} ${x + w * .7} ${y + h * (q - .05)} ${x + w - 6} ${y + h * q}`).join('')} stroke="#a97f45" strokeW={.8} opacity={lit ? .55 : .2} />}
                {!tight && <Label x={x + w / 2} y={y + h / 2 - (h > 44 ? 7 : 0)} anchor="center" base="middle" size={12} weight={600} color="#2b2114">{p.name}</Label>}
                {w > 74 && h > 44 && <Label x={x + w / 2} y={y + h / 2 + 10} anchor="center" base="middle" size={11} color="#5b4526">{`${p.w}×${p.h}`}</Label>}
              </Fragment> })}
            <Label x={0} y={H * u + 17} size={12} color="muted">{`Sheet ${k + 1}  ${W} × ${H}`}</Label>
          </Draw>))}
        {!plan.sheets.length && <Empty icon="grid" title="No panels yet">Add the first one and the sheet appears.</Empty>}
      </Col>
      <Col grow minW={300} gap={22}>
        <Row align="end" gap={14}><Text size={n ? 76 : 104} weight={700} leading={.9} color="accent">{plan.sheets.length}</Text><Col gap={0} w="hug"><Text size={17} weight={600}>sheet{plan.sheets.length === 1 ? '' : 's'} of ply</Text><Text color="muted">{Math.round(use * 100)}% used</Text></Col></Row>
        {plan.lost.length > 0 && <Text color="bad">{[...new Set(plan.lost.map(p => p.name))].join(', ')} will not fit a sheet this way round.</Text>}
        <Choice value={W} wide options={[{ value: 2440, label: '2440×1220' }, { value: 2500, label: '2500×1250' }, { value: 3050, label: '3050×1525' }]} onChange={setW} />
        <Col gap={0}>
          <Row w="fill" gap={6} pad={[0, 6]} border="line" borders="b"><Text size="xs" color="muted" grow>Panel</Text><Text size="xs" color="muted" w={48} align="end">Grain</Text><Text size="xs" color="muted" w={48} align="end">Across</Text><Text size="xs" color="muted" w={24} align="end">No.</Text><Space w={54} /></Row>
          {panels.map((p, i) => <Row key={p.id} w="fill" h={44} gap={6} border="line" borders="b" bg={on === p.id ? 'raised' : undefined}>
            <Col w={12} h={12} bg={INKS[i % 8]} onPress={() => setOn(on === p.id ? null : p.id)} label={`Show ${p.name}`} />
            <Entry grow label="Panel" value={p.name} size={13} onChange={v => panels.put(p.id, { name: v })} />
            <Num label={`${p.name}, along the grain`} w={44} value={p.a} onChange={a => panels.put(p.id, { a })} /><Num label={`${p.name}, across`} w={44} value={p.b} onChange={b => panels.put(p.id, { b })} /><Num label={`How many ${p.name}`} w={24} value={p.n} onChange={v => panels.put(p.id, { n: Math.min(40, v) })} />
            <Stack w={26} h={34} align="center" justify="center" onPress={() => panels.put(p.id, { grain: !p.grain })} label={p.grain ? `${p.name} keeps the grain` : `${p.name} may turn`} tip={p.grain ? 'Keeps the grain' : 'May turn'}><Icon name={p.grain ? 'arrow-right' : 'refresh'} size={15} color={p.grain ? 'accent' : 'muted'} /></Stack>
            <Icon name="close" size={14} color="muted" label={`Remove ${p.name}`} onPress={() => panels.remove(p.id)} /></Row>)}
        </Col>
        <Row w="fill" gap={8}><Button kind="primary" icon="plus" onPress={() => panels.add({ name: 'Panel', a: 600, b: 300, n: 1, grain: true })}>Add a panel</Button></Row>
        <Text size="sm" color="muted" leading={1.6}>An arrow keeps the grain along the sheet; the circle lets a panel turn. All cuts run edge to edge, with 3 mm for the blade.</Text>
      </Col>
    </Row>
  )
}
