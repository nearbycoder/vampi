export const page = { title: 'Bundle treemap', icon: 'package', about: 'What a build ships, by weight', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f0f0ec', line: '#111111', text: '#111111', muted: '#5c5c58', accent: '#e8321f', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 11, sm: 13, md: 14, lg: 17, xl: 24, title: 32, hero: 72 }, radius: { control: 0, card: 0 }, chart: ['#1f4fd8', '#f5c400', '#e8321f', '#111111', '#b9c6d8', '#0f8a5f'] } }
const FIRST = `vendor/date-tools/locales.js 186
vendor/chart/core.js 142
vendor/chart/axes.js 58
vendor/ui/runtime.js 131
vendor/icons/all.js 97
vendor/validate/index.js 44
app/orders/page.js 63
app/orders/table.js 38
app/login/page.js 21
app/editor/toolbar.js 47
app/editor/canvas.js 88
app/shared/format.js 12
styles/main.css 54
styles/print.css 9
fonts/text.woff2 76
fonts/bold.woff2 71`
// Rectangles as near to square as they can be, for values from large to small.
function squares(items, x, y, w, h, out = []) {
  let l = items.filter(i => i.v > 0).toSorted((a, b) => b.v - a.v)
  while (l.length) {
    const sum = l.reduce((a, i) => a + i.v, 0), side = Math.min(w, h), k = w * h / sum; if (side <= 0) return out
    const worst = r => { const s = r.reduce((a, i) => a + i.v * k, 0); return Math.max(...r.map(i => Math.max(side * side * i.v * k / (s * s), s * s / (side * side * i.v * k)))) }
    let c = 1; while (c < l.length && worst(l.slice(0, c + 1)) <= worst(l.slice(0, c))) c++
    const row = l.slice(0, c), deep = row.reduce((a, i) => a + i.v * k, 0) / side; let at = 0
    for (const i of row) { const long = i.v * k / deep; out.push(w >= h ? { ...i, x, y: y + at, w: deep, h: long } : { ...i, x: x + at, y, w: long, h: deep }); at += long }
    if (w >= h) { x += deep; w -= deep } else { y += deep; h -= deep } l = l.slice(c)
  }
  return out
}
const read = t => t.split('\n').map(l => l.trim().match(/^(\S.*?)[\s:,]+(\d+(?:\.\d+)?)\s*(kb|k|mb|b)?$/i)).filter(Boolean).map(m => ({ path: m[1], v: +m[2] * ({ mb: 1024, b: 1 / 1024 }[m[3]?.toLowerCase()] ?? 1) }))
const kb = v => v >= 1024 ? `${(v / 1024).toFixed(2)} MB` : `${v < 10 && v % 1 ? v.toFixed(1) : Math.round(v)} kB`

export default function BundleTreemap() {
  const n = screen.narrow, { chart } = useStyle()
  const [text, setText] = useSaved('files', FIRST)
  const [budget, setBudget] = useSaved('budget', 900)
  const [out, setOut] = useSaved('without', [])
  const [at, setAt] = useState('vendor/date-tools/locales.js')
  const [edit, setEdit] = useState(false)
  const all = useMemo(() => read(text), [text]), files = all.filter(f => !out.includes(f.path)), total = files.reduce((a, f) => a + f.v, 0), whole = all.reduce((a, f) => a + f.v, 0)
  const groups = Object.entries(Object.groupBy(files, f => f.path.includes('/') ? f.path.split('/')[0] : 'others')).map(([name, l]) => ({ name, l, v: l.reduce((a, f) => a + f.v, 0) })).sort((a, b) => b.v - a.v)
  const names = [...new Set(all.map(f => f.path.includes('/') ? f.path.split('/')[0] : 'others'))], inkOf = g => chart[names.indexOf(g) % 6], here = all.find(f => f.path === at), H = n ? 460 : Math.max(420, screen.height - 262)
  const toggle = p => setOut(out.includes(p) ? out.filter(x => x !== p) : [...out, p]), over = total - budget
  // A slow phone line carries about 50 kB in a second.
  const wait = v => `${(v / 50).toFixed(1)} s`
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : 28} gap={n ? 14 : 18}>
      <Row w="fill" gap={n ? 12 : 40} align="end" wrap={n}>
        <Text size={n ? 60 : 92} weight={700} leading={0.9} track={-3} lines={1} color={over > 0 ? 'accent' : 'text'}>{kb(total)}</Text>
        <Col grow gap={6} minW={n ? 340 : 0} maxW={n ? undefined : 460}><Row w="fill"><Text grow size="sm" weight={600}>{over > 0 ? `${kb(over)} over the budget` : `${kb(-over)} left in the budget`}</Text><Text size="sm">{kb(budget)}</Text></Row>
          <Slider label="Budget" min={100} max={Math.max(1500, Math.ceil(whole / 100) * 100)} step={10} value={budget} onChange={setBudget} /></Col>
        {!n && <Space />}<Row gap={8}><Button kind="outline" icon={edit ? 'check' : 'edit'} onPress={() => setEdit(!edit)}>{edit ? 'Show the map' : 'File sizes'}</Button></Row>
      </Row>
      {edit ? <Col w="fill" gap={8}><Text color="muted">One file on each line: its path, then its size in kB. The first folder gives the colour.</Text><Entry w="fill" lines={20} font="mono" size="sm" label="File sizes" value={text} onChange={setText} placeholder="app/page.js 63" border="line" pad={14} /></Col> : files.length ? (
        <Draw w="fill" h={H} label="Map of the build">{({ w }) => squares(groups, 0, 0, w, H).map(g => { const c = inkOf(g.name), words = ['#f5c400', '#b9c6d8'].includes(c) ? '#111111' : '#ffffff'
          return squares(g.l, g.x, g.y, g.w, g.h).map(f => { const name = f.path.split('/').slice(-2).join('/'), room = Math.floor((f.w - 18) / 7.4), me = f.path === at, big = f.w > 200 && f.h > 110
            return <Fragment key={f.path}><Rect x={f.x + 1.5} y={f.y + 1.5} w={f.w - 3} h={f.h - 3} fill={c} onPress={() => setAt(f.path)} motion="smooth" />{me && <Rect x={f.x + 7} y={f.y + 7} w={Math.max(0, f.w - 14)} h={Math.max(0, f.h - 14)} stroke={words} strokeW={3} />}
              {room > 3 && f.h > 30 && <Label x={f.x + 14} y={f.y + 26} size={13} weight={600} color={words}>{name.length > room ? name.slice(0, room - 1) + '…' : name}</Label>}{room > 4 && f.h > 54 && <Label x={f.x + 14} y={f.y + (big ? f.h - 18 : 45)} size={big ? 34 : 13} weight={big ? 700 : 400} color={words}>{kb(f.v)}</Label>}</Fragment> }) })}</Draw>
      ) : <Empty icon="package" title="No files are left in the build">Put a file back below, or change the list of sizes.</Empty>}
      <Row w="fill" gap={n ? 14 : 28} align="start" border="line" borders="t" borderW={2} pad={[0, 14]} wrap={n}>
        <Row grow gap={n ? 14 : 24} wrap minW={n ? 340 : 0}>{groups.map(g => <Row key={g.name} gap={8}><Col w={14} h={14} bg={inkOf(g.name)} /><Text weight={600}>{g.name}</Text><Text color="muted">{kb(g.v)}, {Math.round(g.v / total * 100)} %</Text></Row>)}</Row>
        <Col w={n ? '100%' : 420} gap={8}>{here && <Row w="fill" gap={12}><Col grow><Text weight={600} lines={1}>{here.path}</Text><Text size="sm" color="muted">{kb(here.v)}, {wait(here.v)} on a slow phone</Text></Col><Button size="sm" kind={out.includes(at) ? 'plain' : 'primary'} onPress={() => toggle(at)}>{out.includes(at) ? 'Put back' : 'Build without it'}</Button></Row>}
          {out.length > 0 && <Text size="sm" color="muted">Left out: {out.map((p, i) => <Text key={p} size="sm" underline label={`Put back ${p}`} onPress={() => toggle(p)}>{p.split('/').at(-1)}{i < out.length - 1 ? ', ' : ''}</Text>)}. That saves {kb(whole - total)}.</Text>}</Col>
      </Row>
    </Col>
  )
}
