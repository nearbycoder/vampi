export const page = { title: 'Gutter gauge', icon: 'columns', about: 'A column grid that comes out in whole pixels', style: {
  dark: false, colors: { bg: '#fafafa', surface: '#ffffff', raised: '#ededed', line: '#d0d0d0', text: '#141414', muted: '#666666', accent: '#e0007a', onAccent: '#ffffff', good: '#00875a' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 14, lg: 17, xl: 22, title: 30, hero: 54 }, radius: { control: 2, card: 0 } } }
export const samples = { './grids': [{ name: 'Wide screen', g: { page: 1440, cols: 12, gutter: 24, margin: 72, max: 1296 } }, { name: 'Tablet', g: { page: 834, cols: 8, gutter: 20, margin: 37, max: 1296 } }, { name: 'Phone', g: { page: 390, cols: 4, gutter: 16, margin: 23, max: 1296 } }] }
const work = g => { const inner = Math.max(0, Math.min(g.max, g.page - 2 * g.margin)), col = (inner - (g.cols - 1) * g.gutter) / g.cols; return { inner, col, side: (g.page - inner) / 2 } }
const px = v => +v.toFixed(2)
// Tries nearby gutters and margins, and gives the closest that needs no part of a pixel.
function whole(g) {
  let best = null
  for (let d = -6; d <= 6; d++) for (let m = -12; m <= 12; m++) { const t = { ...g, gutter: g.gutter + d, margin: g.margin + m }, w = work(t); if (t.gutter < 0 || t.margin < 0 || w.col < 8 || w.col % 1 || w.side % 1) continue; const cost = Math.abs(d) * 1.5 + Math.abs(m); if (!best || cost < best.cost) best = { ...t, cost } }
  return best && { page: best.page, cols: best.cols, gutter: best.gutter, margin: best.margin, max: best.max }
}
const Dial = ({ name, value, min, max, onChange }) => <Col w="fill" gap={2}><Row w="fill" gap={8}><Text grow color="muted">{name}</Text><Entry w={66} align="end" size="lg" weight={600} label={name} type="number" value={String(value)} onChange={v => onChange(Math.max(min, Math.min(max, Math.round(+v || 0))))} pad={0} /></Row><Slider label={name} min={min} max={max} value={value} onChange={onChange} /></Col>

export default function GutterGauge() {
  const n = screen.narrow, grids = useRecords('./grids')
  const [g, setG] = useSaved('grid', { page: 1440, cols: 12, gutter: 24, margin: 68, max: 1320 })
  const [cut, setCut] = useSaved('blocks', [[0, 12], [0, 7], [7, 5], [0, 4], [4, 4], [8, 4]])
  const [grab, setGrab] = useState(null)
  const [name, setName] = useState('')
  const set = f => setG({ ...g, ...f }), { inner, col, side } = work(g), clean = col % 1 === 0 && side % 1 === 0, better = clean ? null : whole(g), span = k => k * col + (k - 1) * g.gutter, H = n ? 380 : 560
  const blocks = cut.map(([a, k]) => { const s = Math.min(a, g.cols - 1); return [s, Math.max(1, Math.min(k, g.cols - s))] }), rows = []; blocks.forEach(([a, k], i) => { const r = rows.at(-1); if (r && r.at(-1).a + r.at(-1).k <= a) r.push({ a, k, i }); else rows.push([{ a, k, i }]) })
  const flat = rows.flatMap((r, y) => r.map(b => ({ ...b, y }))), gap = 14, bh = (H - 58 - gap * (rows.length - 1)) / Math.max(1, rows.length)
  // Dragging the right edge of a block changes how many columns it takes.
  const drag = e => { const u = e.w / g.page, at = v => (side + v * (col + g.gutter)) * u; if (e.phase === 'start') { const b = flat.find(q => e.y > 44 + q.y * (bh + gap) && e.y < 44 + q.y * (bh + gap) + bh && e.x > at(q.a) && e.x < at(q.a + q.k)); setGrab(b ? { i: b.i, a: b.a, k: b.k, edge: e.x > at(b.a + b.k) - (n ? 34 : 40), next: flat.find(q => q.y === b.y && q.a >= b.a + b.k) } : null); return }
    if (!grab || col + g.gutter <= 0) return; const by = Math.round(e.dx / u / (col + g.gutter)), end = grab.next ? grab.next.a : g.cols, l = [...blocks]; l[grab.i] = grab.edge ? [grab.a, Math.max(1, Math.min(end - grab.a, grab.k + by))] : [Math.max(0, Math.min(end - grab.k, grab.a + by)), grab.k]; if (grab.edge || rows.find(r => r.some(b => b.i === grab.i))?.length === 1) setCut(l); if (e.phase === 'end') setGrab(null) }
  const css = `.page {\n  display: grid;\n  grid-template-columns: repeat(${g.cols}, minmax(0, 1fr));\n  column-gap: ${g.gutter}px;\n  max-width: ${g.max + 2 * g.margin}px;\n  margin-inline: auto;\n  padding-inline: ${g.margin}px;\n}`
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Draw w="fill" h={H} bg="surface" label="Page: drag a block, or its right edge" cursor="move" onDrag={drag}>{({ w }) => { const u = w / g.page, x = v => (side + v * (col + g.gutter)) * u; return (<>
        {col > 0 && Array.from({ length: g.cols }, (_, i) => <Fragment key={i}><Rect x={x(i)} y={0} w={col * u} h={H} fill="accent" opacity={0.12} />{(!n || g.cols < 7) && col * u > 22 && <Label x={x(i) + col * u / 2} y={24} anchor="center" size={12} color="accent">{px(col)}</Label>}</Fragment>)}
        <Path d={`M${side * u} 0V${H}M${w - side * u} 0V${H}`} stroke="accent" strokeW={1.5} />
        {col > 0 && flat.map(b => { const W = span(b.k) * u, y = 44 + b.y * (bh + gap), first = b.i === 0; return <Fragment key={b.i}><Rect x={x(b.a)} y={y} w={W} h={bh} fill={first ? 'text' : '#dadada'} motion="smooth" />{W > 70 && <Label x={x(b.a) + 14} y={y + 28} size={n ? 14 : 18} weight={600} color={first ? '#ffffff' : 'text'}>{px(span(b.k))}</Label>}{W > 150 && bh > 60 && <Label x={x(b.a) + 14} y={y + 48} size={13} color={first ? '#cfcfcf' : 'muted'}>{b.k} of {g.cols} columns</Label>}<Rect x={x(b.a) + W - 7} y={y + bh / 2 - 12} w={3} h={24} r={1.5} fill="accent" /></Fragment> })}
      </>) }}</Draw>
      <Row w="fill" gap={n ? 22 : 48} pad={n ? 16 : [36, 26]} align="start" border="text" borders="t" borderW={2} wrap={n}>
        <Col w={n ? '100%' : 250} gap={8}><Row gap={8} align="end"><Text size={n ? 48 : 60} weight={700} leading={0.95} track={-2} color={clean ? 'text' : 'accent'}>{col > 0 ? px(col) : 'none'}</Text><Text color="muted">px each</Text></Row><Text color="muted">{col <= 0 ? 'The gutters take the whole page.' : clean ? `Whole pixels. ${px(side)} are left on each side of ${px(inner)}.` : 'Columns end inside a pixel, so edges will blur.'}</Text>{better && <Button kind="primary" onPress={() => setG(better)}>Gutter {better.gutter}, margin {better.margin}</Button>}</Col>
        <Grid w={n ? '100%' : undefined} grow={!n} cols={n ? 1 : 2} gap={[36, 12]}><Dial name="Page" value={g.page} min={320} max={2560} onChange={v => set({ page: v })} /><Dial name="Columns" value={g.cols} min={1} max={16} onChange={v => set({ cols: v })} /><Dial name="Gutter" value={g.gutter} min={0} max={80} onChange={v => set({ gutter: v })} /><Dial name="Margin" value={g.margin} min={0} max={200} onChange={v => set({ margin: v })} /></Grid>
        <Col w={n ? '100%' : 260} gap={0}>{grids.map(k => <Row key={k.id} w="fill" minH={n ? 42 : 34} gap={8} border="line" borders="b"><Row grow gap={8} label={k.name} onPress={() => setG(k.g)}><Text grow lines={1} weight={JSON.stringify(k.g) === JSON.stringify(g) ? 700 : 400}>{k.name}</Text><Text size="sm" color="muted">{k.g.page} / {k.g.cols}</Text></Row><Icon name="close" size={13} color="muted" label={`Remove ${k.name}`} onPress={() => grids.remove(k.id)} /></Row>)}
          <Entry w="fill" h={38} label="Name this grid" placeholder="Name this grid to keep it" value={name} onChange={setName} onEnter={() => { if (name.trim()) grids.add({ name: name.trim(), g }); setName('') }} pad={0} /><Button size="sm" icon="copy" onPress={() => app.copy(css)}>Copy as CSS</Button></Col>
      </Row>
    </Col>
  )
}
