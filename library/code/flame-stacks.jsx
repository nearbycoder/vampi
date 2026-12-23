export const page = { title: 'Flame stacks', icon: 'flame', about: 'Paste folded stacks and see where the time went', style: {
  dark: false, colors: { bg: '#fdf6ec', surface: '#fffaf3', raised: '#f6e8d5', line: '#e6d2b8', text: '#2c1a10', muted: '#80634c', accent: '#b3261e', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 26, title: 36, hero: 72 }, radius: { control: 4, card: 4 } } }
const FIRST = `server;handle;route;auth;verifyToken 41
server;handle;route;auth;loadUser;query 62
server;handle;route;orders;query;send 38
server;handle;route;orders;query;parseRows 157
server;handle;route;orders;sum 24
server;handle;route;orders;render;template;escape 96
server;handle;route;orders;render;template;join 71
server;handle;route;orders;render;formatDate 133
server;handle;log;stringify 44
server;handle;compress;deflate 118
server;gc;mark 52
server;gc;sweep 19
server;idle 26`
const HEAT = ['#f7b04a', '#f39a3c', '#ee8338', '#f6c35f', '#e76f34', '#f2a65a', '#de5b31']
const hue = s => HEAT[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) % HEAT.length]
// Lines such as `main;draw;text 120` as a tree. Lines that are not are counted and left out.
function grow(text) {
  const root = { name: 'all', v: 0, self: 0, kids: [], path: '' }; let bad = 0
  for (const l of text.split('\n')) { if (!l.trim()) continue; const m = l.trim().match(/^(.+?)\s+(\d+(?:\.\d+)?)$/); if (!m) { bad++; continue }
    const v = +m[2]; let at = root; root.v += v
    for (const name of m[1].split(';').map(s => s.trim()).filter(Boolean)) { let k = at.kids.find(x => x.name === name); if (!k) at.kids.push(k = { name, v: 0, self: 0, kids: [], path: `${at.path};${name}` }); k.v += v; at = k }
    at.self += v }
  return { root, bad }
}
const walk = (t, f, d = 0) => { f(t, d); t.kids.forEach(k => walk(k, f, d + 1)) }

export default function FlameStacks() {
  const n = screen.narrow
  const [text, setText] = useSaved('stacks', FIRST)
  const [top, setTop] = useState('')
  const [at, setAt] = useState(';server;handle;route;orders;query;parseRows')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState(false)
  const { root, bad } = useMemo(() => grow(text), [text])
  const all = [], byName = {}; walk(root, (t, d) => { all.push({ ...t, d }); if (t.self) byName[t.name] = (byName[t.name] ?? 0) + t.self })
  const zoom = all.find(t => t.path === top) ?? all[0], here = all.find(t => t.path === at) ?? zoom, find = q.trim().toLowerCase(), pc = v => root.v ? v / root.v * 100 : 0, show = v => `${v >= 10 || v === 0 ? Math.round(v) : v.toFixed(1)} %`
  // What stands above the zoomed frame is drawn at full width.
  const bars = [], up = all.filter(t => t.path !== zoom.path && (t.path === '' || zoom.path.startsWith(t.path + ';')))
  up.forEach(t => bars.push({ t, x: 0, w: 1, d: t.d, dim: true }))
  const lay = (t, x, d) => { const w = zoom.v ? t.v / zoom.v : 1; if (w < 0.002) return; bars.push({ t, x, w, d }); let s = x; t.kids.toSorted((a, b) => b.v - a.v).forEach(k => { lay(k, s, d + 1); s += zoom.v ? k.v / zoom.v : 0 }) }
  lay(zoom, 0, zoom.d)
  const deep = Math.max(...bars.map(b => b.d)) + 1, rowH = n ? 40 : Math.max(32, Math.min(52, 430 / deep)), hot = Object.entries(byName).sort((a, b) => b[1] - a[1]).slice(0, n ? 6 : 8), found = find ? all.filter(t => t.path && t.name.toLowerCase().includes(find)) : []
  const share = found.filter(t => !found.some(o => t.path.startsWith(o.path + ';'))).reduce((a, t) => a + t.v, 0)
  return (
    <Col w="fill" minH={screen.height} gap={0} justify="between">
      <Row w="fill" pad={n ? 16 : [40, 30]} gap={n ? 14 : 40} align="start" wrap={n}>
        <Row grow gap={18} align="end" minW={n ? 340 : 0}><Text size={n ? 52 : 84} weight={600} leading={0.9} color="accent">{show(pc(here.v))}</Text><Col grow gap={2}><Text size={n ? 'lg' : 'xl'} weight={600} lines={1}>{here.name}</Text><Text color="muted" size="sm" lines={2}>{here.kids.length ? `${show(pc(here.self))} in itself, the rest in ${here.kids.length} ${here.kids.length === 1 ? 'call' : 'calls'} below` : 'All of it in itself'}</Text></Col></Row>
        <Col w={n ? '100%' : 330} gap={6}><Row w="fill" gap={8}><Input icon="search" placeholder="Find a function" value={q} onChange={setQ} /><Button icon={edit ? 'check' : 'edit'} onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Stacks'}</Button></Row><Text size="sm" color="muted">{find ? (found.length ? `${show(pc(share))} of the time goes through it` : 'No function has that name') : bad ? `${bad} ${bad === 1 ? 'line' : 'lines'} left out: end each with a number` : `${root.v} samples. Press a frame to look closer.`}</Text></Col>
      </Row>
      {edit ? <Col w="fill" pad={n ? 16 : [40, 0]} grow><Entry w="fill" lines={18} font="mono" size="sm" label="Folded stacks" placeholder="main;draw;text 120" value={text} onChange={v => { setText(v); setTop('') }} bg="surface" border="line" pad={16} /></Col> : (
        <Draw w="fill" h={deep * rowH + 8} label="Flame chart">{({ w, h }) => bars.map(({ t, x, w: part, d, dim }) => {
          const X = x * w, W = part * w, y = h - (d + 1) * rowH, no = find && !found.some(f => f.path === t.path), me = t.path === here.path, room = Math.floor((W - 14) / 8), press = () => { setAt(t.path); setTop(t.path === top && t.path ? t.path.split(';').slice(0, -1).join(';') : t.path) }
          return <Fragment key={t.path || 'all'}><Rect x={X + 1} y={y + 1} w={Math.max(1, W - 2)} h={rowH - 2} r={2} fill={me ? 'accent' : no ? 'raised' : t.path ? hue(t.name) : '#f2d9a8'} opacity={dim ? 0.55 : 1} onPress={press} motion="smooth" />{room > 2 && <Label x={X + 9} y={y + rowH / 2} base="middle" size={14} weight={500} color={me ? 'onAccent' : no ? 'muted' : 'text'}>{(s => s.length > room ? s.slice(0, room - 1) + '…' : s)(`${t.name}${room > t.name.length + 6 ? '  ' + show(pc(t.v)) : ''}`)}</Label>}</Fragment> })}</Draw>)}
      <Row w="fill" pad={n ? 16 : [40, 22]} gap={n ? 0 : 28} align="start" bg="surface" border="line" borders="t" wrap={n}>
        <Text w={n ? '100%' : 110} size="sm" color="muted">Longest in themselves</Text>
        <Grid w={n ? '100%' : undefined} grow={!n} cols={n ? 2 : 4} gap={[24, 6]}>{hot.map(([k, v]) => <Row key={k} w="fill" minH={n ? 40 : 28} gap={8} onPress={() => setQ(find === k.toLowerCase() ? '' : k)} label={k}><Col w={10} h={10} radius={2} bg={hue(k)} /><Text grow lines={1}>{k}</Text><Text weight={600}>{show(pc(v))}</Text></Row>)}</Grid>
      </Row>
    </Col>
  )
}
