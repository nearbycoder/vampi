export const page = { title: 'CSS units', icon: 'ruler', about: 'One length in every unit, and sizes that grow with the window', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f2f2f2', line: '#d9d9d9', text: '#111111', muted: '#666666', accent: '#e30613', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 32, hero: 90 }, radius: { control: 0, card: 0 } } }
const fix = (v, d = 4) => String(+v.toFixed(d)), SIZE = { root: 16, own: 20, wide: 1280, high: 800 }
const PX = { px: () => 1, rem: s => s.root, em: s => s.own, '%': s => s.own / 100, vw: s => s.wide / 100, vh: s => s.high / 100, vmin: s => Math.min(s.wide, s.high) / 100, pt: () => 4 / 3, pc: () => 16, in: () => 96, cm: () => 96 / 2.54, mm: () => 96 / 25.4 }
const WHY = { px: 'screen points', rem: 'of the root', em: 'of the parent', '%': 'of the parent', vw: 'of the width', vh: 'of the height', vmin: 'shorter side', pt: '72 to an inch', pc: '12 pt', in: '96 px', cm: 'on paper', mm: 'on paper' }
const TERM = /^([+-]?(?:\d+\.?\d*|\.\d+))(px|rem|em|%|vw|vh|vmin|pt|pc|in|cm|mm)?$/
// Reads “1.5rem”, or a sum such as “2rem + 1vw - 4px”. A bare number counts as px.
function read(t, s) { const parts = t.toLowerCase().replace(/^calc\((.*)\)$/, '$1').replace(/\s*([+-])\s+/g, ' $1').trim().split(/\s+/); let sum = 0; for (const p of parts) { const m = p.match(TERM); if (!m) return null; sum += +m[1] * PX[m[2] ?? 'px'](s) } return sum }

export default function CssUnits() {
  const n = screen.narrow
  const [text, setText] = useSaved('length', '2.25rem')
  const [set, setSet] = useSaved('sizes', SIZE)
  const [word, setWord] = useSaved('word', 'Hamburg')
  const [flow, setFlow] = useSaved('flow', { a: 18, b: 32, from: 390, to: 1280 })
  const [at, setAt] = useState(800)
  const px = read(text, set), seen = px === null ? 16 : Math.max(1, Math.min(n ? 90 : 190, px))
  // The straight line through both ends, written as rem + vw so that zoom still works.
  const { a, b, from, to } = flow, ok = to > from && set.root > 0, slope = ok ? (b - a) / (to - from) : 0, rest = a - slope * from, sizeAt = w => Math.max(Math.min(a, b), Math.min(Math.max(a, b), rest + slope * w)), r = v => `${fix(v / set.root)}rem`
  const css = ok ? `clamp(${r(Math.min(a, b))}, ${rest ? `${r(rest)} ${slope < 0 ? '-' : '+'} ` : slope < 0 ? '-' : ''}${fix(Math.abs(slope) * 100)}vw, ${r(Math.max(a, b))})` : '', x0 = 300, x1 = Math.max(1500, to * 1.1), y1 = Math.max(a, b) * 1.15, y0 = Math.min(a, b) * 0.7
  const Num = ({ label, value, on }) => <Row gap={8}><Text color="muted">{label}</Text><Row w={56} border="text" borders="b"><Entry grow align="end" label={label} weight={600} value={String(value || '')} onChange={v => on(Math.min(9999, +v.replace(/[^\d.]/g, '') || 0))} pad={[2, 3]} /></Row></Row>
  const W = n ? '100%' : '50%'
  return (
    <Row w="fill" minH={screen.height} align="stretch" gap={0} wrap={n}>
      <Col w={W} bg="accent" color="onAccent" pad={n ? 16 : 44} gap={n ? 18 : 24} justify="between">
        <Col w="fill" gap={4}><Entry w="fill" label="A length" placeholder="1.5rem" size={Math.max(24, Math.min(n ? 62 : 104, (n ? 600 : 860) / Math.max(1, text.length)))} weight={700} color="onAccent" value={text} onChange={setText} pad={0} /><Text size={n ? 17 : 21} weight={600} color="onAccent">{px === null ? 'Write a number and a unit, or a sum like 2rem + 1vw' : `${fix(px, 3)} pixels${Math.abs(px - Math.round(px)) > 0.001 ? ', not a whole one' : ''}`}</Text></Col>
        <Stack w="fill" h={n ? 120 : 250} clip justify="end"><Entry w="fill" label="Words to try it on" placeholder="Words" size={seen} weight={700} color="onAccent" value={word} onChange={setWord} pad={0} /></Stack>
        <Col w="fill" gap={8}><Draw w="fill" h={26} label="The length itself">{({ w }) => { const l = Math.max(1, Math.min(w, px ?? 0)); return <><Rect x={0} y={9} w={l} h={8} fill="#ffffff" /><Rect x={0} y={0} w={2} h={26} fill="#ffffff" />{(px ?? 0) <= w && <Rect x={l - 2} y={0} w={2} h={26} fill="#ffffff" />}</> }}</Draw><Text color="onAccent">{px > (n ? 90 : 190) ? 'The words stop growing here; the bar shows the length.' : 'The words and the bar are in their true size.'}</Text></Col>
      </Col>
      <Col w={W} pad={n ? 16 : [44, 36]} gap={n ? 22 : 26} justify="between">
        <Row w="fill" gap={[22, 8]} wrap><Num label="Root" value={set.root} on={v => setSet({ ...set, root: v })} /><Num label="Parent" value={set.own} on={v => setSet({ ...set, own: v })} /><Num label="Window" value={set.wide} on={v => setSet({ ...set, wide: v })} /><Num label="by" value={set.high} on={v => setSet({ ...set, high: v })} /></Row>
        <Grid cols={n ? 1 : 2} gap={[32, 0]}>{Object.keys(PX).map(u => { const k = PX[u](set), v = px === null || !k ? null : px / k; return <Row key={u} w="fill" minH={n ? 40 : 36} gap={8} border="line" borders="b" label={`Copy in ${u}`} onPress={v === null ? undefined : () => app.copy(fix(v) + u)}><Text w={82} align="end" size="lg" weight={700}>{v === null ? '' : fix(v)}</Text><Text w={54} size="lg" color="accent" weight={600}>{u}</Text><Text grow size="xs" color="muted" lines={1}>{WHY[u]}</Text></Row> })}</Grid>
        <Col w="fill" gap={12}>
          <Row w="fill" gap={[16, 8]} wrap><Text size="lg" weight={700}>Growing size</Text><Num label="from" value={a} on={v => setFlow({ ...flow, a: v })} /><Num label="at" value={from} on={v => setFlow({ ...flow, from: v })} /><Num label="to" value={b} on={v => setFlow({ ...flow, b: v })} /><Num label="at" value={to} on={v => setFlow({ ...flow, to: v })} /></Row>
          {ok ? <Draw w="fill" h={n ? 150 : 170} label="Size over the width of the window. Drag to read" cursor="ew-resize" onDrag={e => setAt(Math.round(x0 + Math.max(0, Math.min(1, e.x / e.w)) * (x1 - x0)))} onPress={e => setAt(Math.round(x0 + e.x / e.w * (x1 - x0)))}>{({ w, h }) => { const X = v => (v - x0) / (x1 - x0) * w, Y = v => h - 24 - (v - y0) / (y1 - y0) * (h - 40), p = Math.max(x0, Math.min(x1, at)); return <><Path d={`M0 ${h - 24}H${w}`} stroke="text" strokeW={1.5} /><Path d={`M${X(Math.min(x0, from))} ${Y(a)}L${X(from)} ${Y(a)}L${X(to)} ${Y(b)}L${w} ${Y(b)}`} stroke="accent" strokeW={5} />{[from, to].map((v, i) => <Fragment key={i}><Line x1={X(v)} x2={X(v)} y1={Y(i ? b : a)} y2={h - 24} stroke="line" /><Label x={X(v)} y={h - 9} anchor={X(v) < 24 ? 'start' : X(v) > w - 24 ? 'end' : 'center'} size={12} color="muted">{String(v)}</Label></Fragment>)}<Line x1={X(p)} x2={X(p)} y1={0} y2={h - 24} stroke="text" strokeW={1.5} /><Circle cx={X(p)} cy={Y(sizeAt(p))} r={6} fill="text" /><Label x={X(p) + (X(p) > w - 180 ? -10 : 10)} y={h - 40} anchor={X(p) > w - 180 ? 'end' : 'start'} size={14} weight={700}>{`${fix(sizeAt(p), 1)} px at ${Math.round(p)}`}</Label></> }}</Draw> : <Text color="accent">The second window must be wider than the first.</Text>}
          {ok && <Row w="fill" gap={10} bg="raised" pad={[12, 10]}><Text grow mono size={n ? 12 : 13}>{css}</Text><Icon name="copy" size={16} label="Copy the clamp" onPress={() => app.copy(css)} /></Row>}
        </Col>
      </Col>
    </Row>
  )
}
