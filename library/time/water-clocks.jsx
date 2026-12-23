export const page = { title: 'Water clocks', icon: 'drop', about: 'Several timers at once, each a vessel filling with water', style: {
  dark: false, colors: { bg: '#dcebee', surface: '#eef7f8', raised: '#c8dfe4', line: '#9dc1ca', text: '#0f3642', muted: '#456a75', accent: '#0f7f97', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 30 }, radius: { control: 24, card: 24 } } }
const M = 6e4
// A vessel keeps when it was opened, and how much had already run when it was last closed.
export const samples = { './vessels': [
  { name: 'Dough', min: 90, ran: 0, since: now() - 61 * M, shape: 0 }, { name: 'Laundry', min: 48, ran: 0, since: now() - 40.4 * M, shape: 1 }, { name: 'Tea', min: 4, ran: 0, since: now() - 1.3 * M, shape: 2 }, { name: 'Stock', min: 180, ran: 55 * M, since: null, shape: 3 }] }

// Half the width of each vessel, from its rim to its foot, on a scale of 0 to 1.
const SHAPES = [[0.34, 0.3, 0.44, 0.78, 0.96, 1, 0.96, 0.82, 0.58], [0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.74], [1, 0.97, 0.92, 0.85, 0.75, 0.62, 0.48, 0.36, 0.3], [0.3, 0.3, 0.3, 0.32, 0.45, 0.64, 0.8, 0.94, 1], [0.62, 0.8, 0.95, 0.8, 0.52, 0.8, 0.95, 0.8, 0.62]]
const wide = (s, f) => { const p = Math.max(0, Math.min(7.999, f * 8)), i = Math.floor(p), k = p - i, b = s[i], c = s[i + 1], a = s[i - 1] ?? b, d = s[i + 2] ?? c; return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))) }
const clock = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}` }

export default function WaterClocks() {
  const n = screen.narrow, vessels = useRecords('./vessels'), going = vessels.some(v => v.since), t = useNow(going ? 250 : 5000)
  const [text, setText] = useState('')
  const ranOf = v => Math.min(v.min * M, v.ran + (v.since ? Math.max(0, t - v.since) : 0)), leftOf = v => v.min * M - ranOf(v), full = v => leftOf(v) <= 0
  const told = useRef({}), firstLook = useRef(true)
  useEffect(() => { for (const v of vessels) { if (full(v) && !told.current[v.id] && !firstLook.current) app.notify(`${v.name} is full`); told.current[v.id] = full(v) } firstLook.current = false }, [vessels.map(v => full(v) ? 1 : 0).join('')])
  // Water rises by its volume, so a narrow neck fills fast and a wide belly slowly, as it would.
  const level = (s, part) => { const a = Array.from({ length: 60 }, (_, i) => wide(s, 1 - (i + 0.5) / 60) ** 2), all = a.reduce((x, y) => x + y, 0); let got = 0; for (let i = 0; i < 60; i++) { if (got + a[i] >= part * all) return (i + (part * all - got) / a[i]) / 60; got += a[i] } return 1 }
  const tap = v => { if (full(v)) vessels.put(v.id, { ran: 0, since: now() }); else v.since ? vessels.put(v.id, { ran: ranOf(v), since: null }) : vessels.put(v.id, { since: now() }) }
  const add = () => { const m = text.trim().match(/^(\d+(?:[.,]\d+)?)\s*(h|hours?|m|min|minutes?|s|sec|seconds?)?\s+(.+)$/i); if (!m) { if (text.trim()) app.notify('Begin with a time, like 12 min Eggs'); return } const u = (m[2] ?? 'm')[0].toLowerCase(), min = +m[1].replace(',', '.') * (u === 'h' ? 60 : u === 's' ? 1 / 60 : 1); if (min > 0 && min <= 1440) { vessels.add({ name: m[3], min, ran: 0, since: now(), shape: vessels.length % 5 }); setText('') } }
  const next = [...vessels].filter(v => v.since && !full(v)).sort((a, b) => leftOf(a) - leftOf(b))[0], ready = vessels.filter(full)
  const cols = n ? 2 : Math.min(5, Math.max(3, vessels.length)), cw = (screen.width - (n ? 32 : 96)) / cols, vh = n ? 206 : vessels.length > cols ? 260 : Math.max(300, screen.height - 340)
  const vessel = v => {
    const s = SHAPES[v.shape % 5], part = ranOf(v) / (v.min * M), up = level(s, part), W = cw - (n ? 10 : 26), R = Math.min(W * 0.44, vh * 0.36), x = W / 2, y0 = 34, h = vh - y0 - 12, xy = (f, k) => `${(x + k * wide(s, f) * R).toFixed(1)} ${(y0 + f * h).toFixed(1)}`, fs = Array.from({ length: 49 }, (_, i) => i / 48)
    const glass = `M${fs.map(f => xy(f, 1)).join('L')}L${[...fs].reverse().map(f => xy(f, -1)).join('L')}`, top = 1 - up, wet = fs.filter(f => f > top), wave = v.since && !full(v) ? Math.sin(t / 420) * 2.4 : 0, r = wide(s, top) * R, ys = y0 + top * h
    const water = up > 0.004 ? `M${(x - r).toFixed(1)} ${ys.toFixed(1)}Q${(x - r / 2).toFixed(1)} ${(ys + wave).toFixed(1)} ${x} ${ys.toFixed(1)}T${(x + r).toFixed(1)} ${ys.toFixed(1)}L${[...wet, 1].map(f => xy(f, 1)).join('L')}L${[1, ...[...wet].reverse()].map(f => xy(f, -1)).join('L')}Z` : null
    return (
      <Col key={v.id} w={cw} gap={n ? 4 : 8} align="center">
        <Draw w={W} h={vh} label={`${v.name}: ${full(v) ? 'start again' : v.since ? 'stop the water' : 'let it run'}`} cursor="pointer" onPress={() => tap(v)}>
          <Path d={glass + 'Z'} fill="#ffffff" opacity={0.55} />
          {v.since && !full(v) && <Rect x={x - 1.8} y={0} w={3.6} h={Math.max(0, ys)} fill="#3aa3bb" opacity={0.75} />}<Path d={`M${x - 20} 0h40v8h-14l-2 7h-8l-2 -7h-14Z`} fill={v.since && !full(v) ? '#0f3642' : '#8fb0b9'} />
          {water && <Path d={water} fill={{ from: full(v) ? '#0f7f97' : '#59b9cb', to: '#0c5f78', angle: 180 }} />}{up > 0.004 && <Path d={`M${x - r} ${ys}Q${x - r / 2} ${ys + wave} ${x} ${ys}T${x + r} ${ys}`} stroke="#d8f3f7" strokeW={2} />}
          <Path d={[0.25, 0.5, 0.75].map(q => { const f = 1 - level(s, q), a = wide(s, f) * R; return `M${x + a - 14} ${y0 + f * h}h14` }).join('')} stroke="text" strokeW={1.5} opacity={0.5} />
          <Path d={glass} stroke="text" strokeW={2.4} cap="round" />
        </Draw>
        <Text size={n ? 30 : 40} weight={600} leading={1.1} color={full(v) ? 'accent' : v.since ? 'text' : 'muted'}>{full(v) ? 'Full' : clock(leftOf(v))}</Text>
        <Row w="hug" gap={6}><Text>{v.name}</Text><Icon name="close" size={14} color="muted" label={`Remove ${v.name}`} onPress={() => vessels.remove(v.id)} /></Row>
      </Col>)
  }
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 18] : [48, 36]} gap={n ? 18 : 30}>
      <Row w="fill" gap={16} wrap={n}><Col grow minW={n ? 340 : undefined} gap={2}><Text size={n ? 28 : 40} weight={600} leading={1.15}>{ready.length ? `${ready[0].name} is full` : next ? `${next.name} in ${leftOf(next) < 9e4 ? `${Math.ceil(leftOf(next) / 1000)} s` : `${Math.round(leftOf(next) / M)} min`}` : 'All taps closed'}</Text><Text color="muted">{going ? 'Press a vessel to stop its water' : 'Press a vessel to let it run'}</Text></Col><Input w={n ? '100%' : 300} h={48} label="Another vessel" placeholder="12 min Eggs" value={text} onChange={setText} onEnter={add} end={<Icon name="plus" size={20} label="Add" color={text.trim() ? 'accent' : 'muted'} onPress={add} />} /></Row>
      {vessels.length ? <Row w="fill" wrap gap={[0, n ? 18 : 26]} align="end">{vessels.map(vessel)}</Row> : <Col w="fill" grow justify="center" align="center" gap={6}><Text size="xl">No vessels out</Text><Text color="muted">Write a time and a name, and the water starts.</Text></Col>}
    </Col>
  )
}
