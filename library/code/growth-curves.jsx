export const page = { title: 'Growth curves', icon: 'trending-up', about: 'Time your code twice, and see how it will grow', style: {
  dark: false, colors: { bg: '#e6e4dd', surface: '#f2f0ea', raised: '#d6d3c8', line: '#bdb9ab', text: '#1f1e1a', muted: '#68655a', accent: '#1f1e1a', onAccent: '#f2f0ea' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 14, md: 17, lg: 20, xl: 28, title: 40, hero: 92 }, radius: { control: 20, card: 0 } } }
// Each shape is kept as its logarithm, so that 2ⁿ does not run out of numbers.
const lg = n => Math.log2(Math.max(2, n)), LN = Math.log, CURVES = [['1', () => 0, '#4a6fa5', 'a table lookup'], ['log n', n => LN(lg(n)), '#2f8f83', 'a binary search'], ['n', LN, '#7a9a2e', 'reading a list once'], ['n log n', n => LN(n) + LN(lg(n)), '#a8650c', 'a good sort'], ['n²', n => 2 * LN(n), '#df6f2a', 'a loop in a loop'], ['n³', n => 3 * LN(n), '#c43c3c', 'three loops, plain matrices'], ['2ⁿ', n => n * LN(2), '#7f2f6b', 'trying every choice']]
const read = t => t.split('\n').map(l => l.replaceAll(',', '').match(/([\d.]+)\D+([\d.]+)\s*(us|µs|ms|s|min)?/)).filter(Boolean).map(m => ({ n: +m[1], ms: +m[2] * ({ us: 0.001, 'µs': 0.001, s: 1000, min: 60000 }[m[3]] ?? 1) })).filter(p => p.n > 0 && p.ms > 0)
const time = ms => ms < 0.001 ? `${(ms * 1e6).toPrecision(2)} ns` : ms < 1 ? `${+(ms * 1000).toPrecision(3)} µs` : ms < 1000 ? `${+ms.toPrecision(3)} ms` : ms < 60000 ? `${+(ms / 1000).toPrecision(3)} s` : ms < 3.6e6 ? `${Math.round(ms / 60000)} min` : ms < 8.64e7 ? `${+(ms / 3.6e6).toPrecision(2)} hours` : ms < 3.15e10 ? `${Math.round(ms / 8.64e7)} days` : ms < 3.15e16 ? `${Math.round(ms / 3.15e10).toLocaleString()} years` : 'longer than there have been people'
const count = n => n >= 1e9 ? `${+(n / 1e9).toPrecision(2)} billion` : n >= 1e6 ? `${+(n / 1e6).toPrecision(2)} million` : String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',')
// For each shape, the one factor that comes nearest to all measurements, and how far off it still is.
function fit(points) {
  return CURVES.map(([name, f], i) => { const logs = points.map(p => LN(p.ms) - f(p.n)), k = logs.reduce((a, v) => a + v, 0) / (logs.length || 1), off = Math.sqrt(logs.reduce((a, v) => a + (v - k) ** 2, 0) / (logs.length || 1)); return { i, name, k, off: isFinite(off) ? off : 99 } })
}

export default function GrowthCurves() {
  const n = screen.narrow
  const [text, setText] = useSaved('times', '1000    2.1 ms\n4000    9.8 ms\n16000  46 ms\n64000  212 ms')
  const [size, setSize] = useSaved('size', 6)
  const [own, setOwn] = useState(null)
  const points = useMemo(() => read(text), [text]), fits = useMemo(() => fit(points), [points]), best = points.length > 1 ? fits.toSorted((a, b) => a.off - b.off)[0] : null, at = own ?? best?.i ?? 3, me = CURVES[at], k = points.length ? fits[at].k : LN(1e-6)
  const N = Math.round(10 ** size), will = Math.exp(k + me[1](N)), most = goal => { let lo = 0, hi = 18; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (k + me[1](10 ** m) <= LN(goal)) lo = m; else hi = m } return 10 ** lo }, H = n ? 340 : 400
  const T0 = -5, T1 = 8, NMAX = 8, same = new Set(points.map(p => p.n)).size < 2
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 16] : [44, 28]} gap={n ? 18 : 22}>
      <Row w="fill" gap={n ? 8 : 40} align="end" wrap={n}><Text size={n ? 58 : 104} weight={700} leading={0.9} color={me[2]} minW={n ? 340 : 0}>{will > 1e300 || !isFinite(will) ? 'never' : time(will)}</Text>
        <Col grow gap={2} minW={n ? 340 : 0}><Text size={n ? 'lg' : 'xl'} weight={600}>for {count(N)} of them</Text><Text color="muted">{!points.length ? 'No measurements yet, so a guess of one nanosecond for each step.' : own !== null ? `If it grew like ${me[0]}, as ${me[3]} does.` : same ? 'Measure a second size to see how it grows.' : `It grows like ${me[0]}, as ${me[3]} does${best.off > 0.35 ? ', but the times are uneven' : ''}.`}</Text></Col></Row>
      <Draw w="fill" h={H} bg="surface" label="Curves: drag to choose a size" cursor="move" onPress={e => setSize(Math.max(0, Math.min(NMAX, (e.x - 46) / (e.w - 60) * NMAX)))} onDrag={e => setSize(Math.max(0, Math.min(NMAX, (e.x - 46) / (e.w - 60) * NMAX)))}>{({ w }) => { const X = v => 46 + v / NMAX * (w - 60), Y = ms => Z(LN(ms)), Z = l => 14 + (1 - (Math.max(T0 - 1, Math.min(T1 + 2, l / LN(10))) - T0) / (T1 - T0)) * (H - 48); return (<>
        {[[1e-3, '1 µs'], [1, '1 ms'], [100, '0.1 s'], [1000, '1 s'], [60000, '1 min'], [3.6e6, '1 h'], [8.64e7, '1 day']].map(([v, s]) => <Fragment key={s}><Line x1={46} x2={w} y1={Y(v)} y2={Y(v)} stroke="line" strokeW={1} dash={v === 100 ? undefined : [2, 5]} /><Label x={40} y={Y(v)} anchor="end" base="middle" size={13} color="muted">{s}</Label></Fragment>)}
        {Array.from({ length: n ? 5 : 9 }, (_, i) => i * (n ? 2 : 1)).map(v => <Label key={v} x={X(v)} y={H - 10} anchor={v ? 'center' : 'start'} size={13} color="muted">{v < 4 ? count(10 ** v) : count(10 ** v).replace(' million', 'M').replace(',000', 'k')}</Label>)}
        {CURVES.map(([name, f, ink], i) => { const q = points.length ? fits[i].k : LN(1e-6), d = []; for (let s = 0; s <= 200; s++) { const v = s / 200 * NMAX, y = Z(q + f(10 ** v)); if (y > H - 34) { if (d.length) break; continue } d.push([X(v), Math.max(-20, y)]); if (y < -10) break } const on = i === at; return d.length > 1 && <Path key={name} d={d.map((p, j) => `${j ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('')} stroke={ink} strokeW={on ? 9 : 3} opacity={on ? 1 : 0.45} /> })}
        <Line x1={X(size)} x2={X(size)} y1={0} y2={H - 28} stroke="text" strokeW={1.5} /><Circle cx={X(size)} cy={Math.max(8, Math.min(H - 34, Y(will)))} r={9} fill="surface" stroke="text" strokeW={3} />
        {points.map((p, i) => <Circle key={i} cx={X(Math.log10(p.n))} cy={Y(p.ms)} r={5} fill="text" />)}</>) }}</Draw>
      <Row w="fill" gap={8} wrap>{CURVES.map(([name, , ink], i) => <Row key={name} h={n ? 42 : 34} pad={[14, 0]} radius={20} bg={i === at ? ink : 'surface'} label={name} onPress={() => setOwn(own === i ? null : i)}><Text weight={600} color={i === at ? '#ffffff' : ink}>{name}</Text></Row>)}{own !== null && <Button kind="quiet" onPress={() => setOwn(null)}>Back to what was measured</Button>}</Row>
      <Row w="fill" gap={n ? 18 : 48} align="start" wrap={n}>
        <Col w={n ? '100%' : 300} gap={6}><Text size="sm" color="muted">Your measurements: a size and a time on each line</Text><Entry w="fill" lines={5} font="mono" size={14} label="Measurements" placeholder="1000 2.1 ms" value={text} onChange={v => { setText(v); setOwn(null) }} bg="surface" pad={12} /></Col>
        <Grid w={n ? '100%' : undefined} grow={!n} cols={n ? 2 : 4} gap={[24, 14]}>{[[16, 'one frame'], [100, 'feels instant'], [1000, 'a second'], [60000, 'a minute']].map(([goal, say]) => { const m = most(goal); return <Col key={say} gap={0} border="text" borders="t" borderW={2} pad={[0, 8]}><Text size="sm" color="muted">In {time(goal)}, {say}</Text><Text size="xl" weight={600}>{m > 1e17 ? 'any number' : m < 2 ? 'not even two' : count(m)}</Text></Col> })}</Grid>
      </Row>
    </Col>
  )
}
