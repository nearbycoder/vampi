export const page = { title: 'Build order', icon: 'git-merge', about: 'What must wait for what, and how long it all takes', style: {
  dark: true, colors: { bg: '#07272b', surface: '#0c3338', raised: '#13444a', line: '#1f5960', text: '#f1ead8', muted: '#94b3b0', accent: '#ff7b5a', onAccent: '#2b0d04', good: '#e8c46b', bad: '#ff9d8a' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 72 }, radius: { control: 4, card: 6 } } }
const FIRST = `install 40
types 22: install
lint 18: install
unit tests 65: types
assets 30: install
server 48: types
client 90: types, assets
image 35: server, client
browser tests 110: image
publish 12: image, unit tests, lint, browser tests`
// A line is `name seconds: what it needs`. The seconds may be left out.
const read = t => t.split('\n').filter(l => l.trim()).map(l => { const [a, b = ''] = l.split(':'), m = a.trim().match(/^(.*?)(?:\s+(\d+(?:\.\d+)?))?$/); return { name: m[1].trim() || a.trim(), sec: +(m[2] ?? 10), needs: b.split(',').map(s => s.trim()).filter(Boolean) } }).filter((t, i, l) => l.findIndex(x => x.name === t.name) === i)
function circle(tasks) { // Finds a ring of tasks that wait for each other.
  const by = Object.fromEntries(tasks.map(t => [t.name, t])), done = new Set()
  const go = (k, path) => { if (path.includes(k)) return [...path.slice(path.indexOf(k)), k]; if (done.has(k) || !by[k]) return null; for (const d of by[k].needs) { const r = go(d, [...path, k]); if (r) return r } done.add(k); return null }
  for (const t of tasks) { const r = go(t.name, []); if (r) return r } return null
}
function plan(tasks, hands) {
  const by = Object.fromEntries(tasks.map(t => [t.name, t])), needs = t => t.needs.filter(d => by[d]), users = k => tasks.filter(t => t.needs.includes(k)), rest = {}, out = {}
  const left = k => rest[k] ??= by[k].sec + Math.max(0, ...users(k).map(u => left(u.name)))
  tasks.forEach(t => left(t.name)); const free = Array(hands).fill(0); let wait = [...tasks], time = 0
  // Whoever is free takes the ready task with the longest road behind it.
  for (let guard = 0; wait.length && guard < 2000; guard++) {
    const ready = wait.filter(t => needs(t).every(d => out[d] && out[d].end <= time)).sort((a, b) => rest[b.name] - rest[a.name]), hand = free.findIndex(f => f <= time)
    if (ready.length && hand >= 0) { const t = ready[0]; out[t.name] = { ...t, start: time, end: time + t.sec, hand, needs: needs(t) }; free[hand] = time + t.sec; wait = wait.filter(x => x !== t) } else { const later = [...free, ...Object.values(out).map(o => o.end)].filter(x => x > time); if (!later.length) break; time = Math.min(...later) }
  }
  const all = Object.values(out), total = Math.max(0, ...all.map(t => t.end)), road = []
  // The road back from the last one: each step waited for something that ended just then.
  for (let t = all.find(x => x.end === total); t && road.length < 99;) { road.unshift(t.name); const from = t; t = all.find(x => x.end === from.start && from.start > 0 && from.needs.includes(x.name)) ?? all.find(x => x.end === from.start && from.start > 0 && x.hand === from.hand) }
  return { all, total, road }
}
const time = s => s >= 60 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${+s.toFixed(1)} s`

export default function BuildOrder() {
  const n = screen.narrow
  const [text, setText] = useSaved('tasks', FIRST)
  const [hands, setHands] = useSaved('hands', 3)
  const [at, setAt] = useState('client')
  const tasks = useMemo(() => read(text), [text]), ring = useMemo(() => circle(tasks), [tasks]), p = useMemo(() => ring ? { all: [], total: 0, road: [] } : plan(tasks, hands), [tasks, hands, ring])
  const best = useMemo(() => ring ? 0 : plan(tasks, 99).total, [tasks, ring]), alone = tasks.reduce((a, t) => a + t.sec, 0), here = p.all.find(t => t.name === at), miss = tasks.flatMap(t => t.needs.filter(d => !tasks.some(x => x.name === d)).map(d => `${t.name} needs ${d}`))
  const enough = !ring && [1, 2, 3, 4, 5, 6, 7, 8].find(h => plan(tasks, h).total <= best + 0.01), rowH = n ? 58 : 76, H = hands * rowH + 34
  const without = useMemo(() => here && !ring ? p.total - plan(tasks.map(t => t.name === at ? { ...t, sec: t.sec / 2 } : t), hands).total : 0, [at, tasks, hands, ring])
  return (
    <Col w="fill" minH={screen.height} pad={n ? 16 : [44, 34]} gap={n ? 20 : 28} justify="between">
      <Row w="fill" gap={n ? 14 : 40} align="end" wrap={n}>
        <Col grow gap={6} minW={n ? 340 : 0}><Text size={n ? 42 : 76} weight={700} leading={1} track={-2} color={ring ? 'bad' : 'text'}>{ring ? 'Goes in a circle' : time(p.total)}</Text><Text size={n ? 'md' : 'lg'} color="muted">{ring ? ring.join(' waits for ') : `One after another it would take ${time(alone)}. No number of hands gets under ${time(best)}.`}</Text></Col>
        <Row gap={14}><Text color="muted">Hands</Text><Stepper value={hands} min={1} max={8} onChange={setHands} /></Row>
      </Row>
      {!ring && <Draw w="fill" h={H} label="Plan of the build">{({ w }) => { const X = s => s / (p.total || 1) * w, step = [5, 10, 30, 60, 120, 300, 600, 1800, 3600].find(q => p.total / q < (n ? 5 : 10)) ?? 7200, mid = t => t.hand * rowH + rowH / 2 - 2; return (<>
        {Array.from({ length: Math.ceil((p.total + 0.01) / step) }, (_, i) => <Fragment key={i}><Line x1={X(i * step) + 0.5} x2={X(i * step) + 0.5} y1={0} y2={H - 24} stroke="line" strokeW={1} /><Label x={X(i * step) + 4} y={H - 7} size={12} color="muted">{i * step} s</Label></Fragment>)}
        {p.all.map(t => { const hot = p.road.includes(t.name), me = t.name === at, linked = here && (here.needs.includes(t.name) || t.needs.includes(at)), x = X(t.start), wide = X(t.sec), room = Math.floor((wide - 16) / 8.6); return (<Fragment key={t.name}><Rect x={x + 1} y={t.hand * rowH + 5} w={Math.max(2, wide - 2)} h={rowH - 14} r={4} fill={hot ? 'accent' : 'raised'} stroke={me ? 'text' : linked ? 'good' : undefined} strokeW={2.5} onPress={() => setAt(t.name)} motion="smooth" />
          {room > 1 && <Label x={x + 10} y={mid(t) - (n || room < 4 ? 0 : 9)} base="middle" size={14} weight={700} color={hot ? 'onAccent' : 'text'}>{t.name.length > room ? t.name.slice(0, Math.max(1, room - 1)) + '…' : t.name}</Label>}{!n && room > 3 && <Label x={x + 10} y={mid(t) + 12} base="middle" size={13} color={hot ? 'onAccent' : 'muted'}>{t.sec} s</Label>}</Fragment>) })}
        {here && here.needs.map(d => { const o = p.all.find(t => t.name === d), x1 = X(o.end) - 3, y1 = mid(o), x2 = X(here.start) + 3, y2 = mid(here); return y1 !== y2 && <Path key={d} d={`M${x1} ${y1}C${x1 + 26} ${y1} ${x2 - 26} ${y2} ${x2} ${y2}`} stroke="good" strokeW={2.5} /> })}
      </>) }}</Draw>}
      <Row w="fill" gap={n ? 20 : 44} align="start" wrap={n}>
        <Col w={n ? '100%' : 400} gap={8}><Text size="sm" color="muted">One task on each line: name, seconds, and after a colon what it needs</Text><Entry w="fill" lines={11} font="mono" size={14} label="Tasks" placeholder="client 90: types, assets" value={text} onChange={setText} bg="surface" radius={4} pad={14} /></Col>
        <Col w={n ? '100%' : undefined} grow={!n} gap={14}>
          {!ring && p.road.length > 0 && <Col gap={6}><Text weight={700} color="accent">The road that sets the time</Text><Text size="lg" leading={1.5}>{p.road.join('  →  ')}</Text></Col>}
          {here && <Text color="muted" leading={1.55}><Text weight={700}>{here.name}</Text> starts after {time(here.start)}{here.needs.length ? `, waits for ${here.needs.join(' and ')}` : ' and waits for nothing'}. {without > 0.05 ? `Twice as fast, it would save ${time(without)}.` : 'Making it faster would save nothing now.'}</Text>}
          {!ring && <Text color="muted">{hands < enough ? `${enough} hands would be enough for the shortest time.` : hands > enough ? `${hands - enough} of the hands could go home.` : 'One hand fewer would make it longer.'}</Text>}{miss.length > 0 && <Text color="bad">Not on the list: {miss.join('; ')}.</Text>}
        </Col>
      </Row>
    </Col>
  )
}
