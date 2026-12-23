export const page = { title: 'Log lens', icon: 'search', about: 'A log on a time line, narrowed to the cause', style: {
  colors: { bg: '#0a1220', surface: '#101b2d', raised: '#1a2940', line: '#25364f', text: '#d6e1f0', muted: '#8397b3', accent: '#4cc3ff', onAccent: '#04121c', good: '#5b7ca6', warn: '#f2b84b', bad: '#ff5f6d' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 11, sm: 12, md: 13 }, radius: { control: 4, card: 4 }, control: { h: 30, touch: 42, pad: 11 } } }
const FIRST = Array.from({ length: 170 }, (_, i) => {
  const s = Math.floor(i * 17.6 + (i * i) % 13), t = `09:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, bad = i > 92 && i < 124, k = (i * 7 + (i >> 3)) % 9, ms = bad ? 900 + (i * 137) % 4100 : 12 + (i * 31) % 160
  const l = bad && k < 4 ? ['ERROR', 'api', `pool full after ${ms} ms, 0 of 20 free, order=${8800 + i}`] : bad && k < 6 ? ['WARN', 'api', `slow GET /orders ${ms} ms`] : i === 91 ? ['INFO', 'deploy', 'release 4.2.0 is live'] : i === 126 ? ['INFO', 'deploy', 'rolled back to 4.1.7'] : k === 2 ? ['INFO', 'jobs', `mail to customer=${200 + i % 23} in ${ms} ms`] : k === 5 ? ['DEBUG', 'cache', `hit order ${i}`] : k === 7 && i % 4 === 0 ? ['WARN', 'jobs', `carrier 503 in ${ms} ms`] : ['INFO', 'api', `${k % 2 ? 'GET /orders' : 'POST /cart'} 200 in ${ms} ms`]
  return `2026-12-23 ${t} ${l.join(' ')}`
}).join('\n')
const LEVELS = ['ERROR', 'WARN', 'INFO', 'DEBUG'], INK = { ERROR: 'bad', WARN: 'warn', INFO: 'good', DEBUG: 'line' }
const clock = t => { const p = v => String(v).padStart(2, '0'), s = Math.floor(t); return `${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}` }
function read(text) {
  let last = 0; return text.split('\n').filter(l => l.trim()).map((l, i) => {
    const t = l.match(/(?:(\d{4})-(\d\d)-(\d\d)[T ])?(\d\d):(\d\d):(\d\d)/), lv = l.match(/\b(ERROR|FATAL|ERR|WARN(?:ING)?|INFO|DEBUG|TRACE)\b/i)?.[1].toUpperCase() ?? 'INFO', level = /^(ERR|FATAL)/.test(lv) ? 'ERROR' : lv.startsWith('WARN') ? 'WARN' : lv === 'TRACE' ? 'DEBUG' : lv
    if (t) last = (t[1] ? Date.UTC(+t[1], t[2] - 1, +t[3]) / 1000 : last - last % 86400) + t[4] * 3600 + t[5] * 60 + +t[6]
    const rest = l.replace(t?.[0] ?? '', '').replace(/^[.,\d]*Z?/, '').replace(new RegExp(`\\[?\\b${lv}\\b\\]?`, 'i'), '').trim(), m = rest.match(/^\[?([\w.-]+)\]?:?\s+(.*)$/)
    return { i, t: last, level, from: m ? m[1] : '', say: m ? m[2] : rest, l }
  })
}
// All words must be there, -words must not; ms>500 looks at the time a line names.
function sieve(q) {
  const parts = q.trim().split(/\s+/).filter(Boolean).map(w => { const no = w[0] === '-' && w.length > 1, x = no ? w.slice(1) : w, ms = x.match(/^ms([<>])(\d+)$/); const f = ms ? r => { const v = r.l.match(/(\d+) ?ms/); return !!v && (v[1] - ms[2]) * (ms[1] === '>' ? 1 : -1) > 0 } : r => r.l.toLowerCase().includes(x.toLowerCase()); return no ? r => !f(r) : f })
  return r => parts.every(f => f(r))
}
const shape = s => s.replace(/\d+/g, '#')

export default function LogLens() {
  const n = screen.narrow
  const [text, setText] = useSaved('log', FIRST)
  const [q, setQ] = useSaved('query', '')
  const [off, setOff] = useSaved('off', ['DEBUG'])
  const [from, setFrom] = useState(null)
  const [cut, setCut] = useState(null)
  const [drag, setDrag] = useState(0)
  const [open, setOpen] = useState(null)
  const [edit, setEdit] = useState(false)
  const all = useMemo(() => read(text), [text]), lo = all[0]?.t ?? 0, hi = Math.max(lo + 1, all.at(-1)?.t ?? 1), fits = useMemo(() => all.filter(sieve(q)), [all, q])
  const base = fits.filter(r => !off.includes(r.level) && (!from || r.from === from)), rows = base.filter(r => !cut || (r.t >= cut[0] && r.t <= cut[1])), count = k => fits.filter(r => r.level === k).length, N = n ? 40 : 100, most = n ? 90 : 150
  const bins = Array.from({ length: N }, () => ({ ERROR: 0, WARN: 0, INFO: 0, DEBUG: 0 })); base.forEach(r => { bins[Math.min(N - 1, Math.floor((r.t - lo) / (hi - lo) * N))][r.level]++ })
  const top = Math.max(1, ...bins.map(b => b.ERROR + b.WARN + b.INFO + b.DEBUG)), who = Object.entries(Object.groupBy(fits, r => r.from || 'no name')).sort((a, b) => b[1].length - a[1].length).slice(0, 6)
  const shapes = Object.entries(Object.groupBy(rows, r => `${r.level} ${shape(r.say)}`)).sort((a, b) => b[1].length - a[1].length).slice(0, 5), when = x => lo + Math.max(0, Math.min(1, x)) * (hi - lo)
  const pull = e => { if (e.phase === 'start') { setDrag(e.x); return } const a = when(Math.min(drag, e.x) / e.w), b = when(Math.max(drag, e.x) / e.w); setCut(Math.abs(e.x - drag) < 4 ? null : [a, b]) }
  return (
    <Col w="fill" h={n ? undefined : screen.height} minH={screen.height} gap={0}>
      <Row w="fill" gap={n ? 10 : 14} pad={n ? 12 : [20, 14]} wrap={n}>
        <Row w={n ? '100%' : undefined} grow={!n}><Input icon="search" placeholder="Words, -not these, ms>500" value={q} onChange={setQ} /></Row>
        {LEVELS.map(k => <Row key={k} h={n ? 40 : 32} pad={[10, 0]} gap={7} radius={4} bg={off.includes(k) ? undefined : 'raised'} opacity={off.includes(k) ? 0.55 : 1} label={k} onPress={() => setOff(off.includes(k) ? off.filter(x => x !== k) : [...off, k])}><Col w={8} h={8} radius={4} bg={k === 'DEBUG' ? 'muted' : INK[k]} /><Text size="sm">{k.toLowerCase()}</Text><Text size="sm" weight={600}>{count(k)}</Text></Row>)}
        <Button kind={edit ? 'primary' : 'quiet'} onPress={() => { setEdit(!edit); setCut(null) }}>{edit ? 'Read it' : 'Put in a log'}</Button>
      </Row>
      <Draw w="fill" h={n ? 110 : 150} bg="surface" label="Time line" cursor="pointer" onDrag={pull} onPress={() => setCut(null)}>{({ w, h }) => { const u = w / N, c = n ? 4 : 8, X = t => (t - lo) / (hi - lo) * w; return (<>
        {cut && <Rect x={X(cut[0])} y={0} w={X(cut[1]) - X(cut[0])} h={h} fill="raised" />}
        {bins.map((b, i) => { let y = h - 24; return ['DEBUG', 'INFO', 'WARN', 'ERROR'].map(k => { const H = b[k] / top * (h - 42); y -= H; return H > 0 && <Rect key={i + k} x={i * u + 0.75} y={y} w={u - 1.5} h={H} fill={INK[k]} /> }) })}
        {cut && cut.map((t, k) => <Line key={k} x1={X(t)} x2={X(t)} y1={0} y2={h} stroke="accent" strokeW={2} />)}
        {Array.from({ length: c }, (_, i) => <Label key={i} x={(i + 0.04) / c * w + 4} y={h - 7} size={11} color="muted">{clock(lo + i / c * (hi - lo))}</Label>)}
      </>) }}</Draw>
      {edit ? <Col w="fill" grow={!n} pad={20}><Entry w="fill" lines={24} font="mono" size={12} label="Log" placeholder="09:41:07 ERROR api what happened" value={text} onChange={setText} /></Col> : (
        <Row w="fill" h={n ? undefined : 'fill'} align="stretch" gap={0} wrap={n}>
          <Col w={n ? '100%' : 270} pad={n ? 14 : 20} gap={18} border="line" borders={n ? 'b' : 'r'}>
            <Row gap={8} align="end"><Text size={32} weight={600} leading={1}>{rows.length}</Text><Text color="muted">of {all.length} lines</Text></Row>
            {cut && <Row w="fill"><Text grow color="accent">{clock(cut[0])} to {clock(cut[1])}</Text><Icon name="close" size={14} color="accent" label="All of it" onPress={() => setCut(null)} /></Row>}
            <Row w="fill" gap={6} wrap>{who.map(([k, l]) => <Row key={k} h={n ? 40 : 26} pad={[9, 0]} gap={6} radius={4} border={from === k ? 'accent' : 'line'} onPress={() => setFrom(from === k ? null : k)} label={k}><Text size="sm" color={from === k ? 'accent' : 'text'}>{k}</Text><Text size="xs" color="muted">{l.length}</Text></Row>)}</Row>
            <Col w="fill" gap={10}><Text size="sm" color="muted">Same line, other numbers</Text>{shapes.map(([k, l]) => <Row key={k} w="fill" gap={10} align="start" label={k} onPress={() => setOpen(l[0].i)}><Text w={26} align="end" weight={600} color={/N|D/.test(l[0].level) && l[0].level !== 'WARN' ? 'text' : INK[l[0].level]}>{l.length}</Text><Text grow size="sm" lines={2}>{shape(l[0].say)}</Text></Row>)}</Col>
          </Col>
          <Scroll w={n ? '100%' : undefined} grow={!n} h={n ? undefined : 'fill'} maxH={n ? 520 : undefined} pad={[0, 8]} gap={0}>
            {rows.slice(0, most).map(r => (
              <Row key={r.i} w="fill" minH={n ? 34 : 23} gap={n ? 8 : 14} pad={[n ? 12 : 18, open === r.i ? 8 : 2]} align="start" bg={open === r.i ? 'raised' : undefined} label={r.l} onPress={() => setOpen(open === r.i ? null : r.i)}>
                <Col w={3} h={16} bg={INK[r.level]} /><Text w={62} mono size="sm" color="muted">{clock(r.t)}</Text>{!n && <Text w={56} mono size="sm" color="muted" lines={1}>{r.from}</Text>}
                <Text grow mono size="sm" lines={open === r.i ? undefined : 1} color={r.level === 'ERROR' ? 'bad' : r.level === 'WARN' ? 'warn' : 'text'}>{open === r.i ? r.l : r.say}</Text>{open === r.i && <Icon name="copy" size={14} color="muted" label="Copy" onPress={() => app.copy(r.l)} />}</Row>))}
            {rows.length > most && <Text color="muted">  {rows.length - most} more.</Text>}{!rows.length && <Empty icon="search" title="No line is left" />}
          </Scroll>
        </Row>)}
    </Col>
  )
}
