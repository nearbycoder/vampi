export const page = { title: 'Bin width', icon: 'chart', about: 'A histogram whose bars you pull wider or narrower', style: {
  dark: false, colors: { bg: '#f3d98b', surface: '#f8e6ae', raised: '#ebcb6c', line: '#c9a544', text: '#1d2a6b', muted: '#555a80', accent: '#1f3fbf', onAccent: '#f8e6ae', bad: '#c2184f' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 19, xl: 28, title: 34, hero: 60 }, radius: { control: 0, card: 0 }, line: 2 } }
// 180 answer times to begin with: most from the cache, every fifth from the disk.
const FIRST = (() => { let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; return Array.from({ length: 180 }, (_, i) => Math.round(Math.exp((i % 5 ? 4.75 : 5.95) + Math.sqrt(-2 * Math.log(r())) * Math.cos(6.2832 * r()) * 0.24))).join(' ') })()
const nice = v => { const p = 10 ** Math.floor(Math.log10(v)), m = v / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p }
const say = v => Math.abs(v) >= 1e6 || (v && Math.abs(v) < 0.001) ? `${+(v / 10 ** Math.floor(Math.log10(Math.abs(v)))).toFixed(1)}e${Math.floor(Math.log10(Math.abs(v)))}` : String(+v.toPrecision(Math.abs(v) >= 1000 ? 6 : 3))
// The value below which a part of the sorted list lies, between two values if need be.
const quant = (l, p) => { const i = p * (l.length - 1), a = Math.floor(i); return l[a] + (l[Math.min(l.length - 1, a + 1)] - l[a]) * (i - a) }

export default function BinWidth() {
  const n = screen.narrow
  const [text, setText] = useSaved('numbers', FIRST)
  const [unit, setUnit] = useSaved('unit', 'ms')
  const [want, setWant] = useSaved('width', 20)
  const [log, setLog] = useSaved('log', false)
  const [sum, setSum] = useSaved('sum', true)
  const [at, setAt] = useState(-1)
  const all = useMemo(() => (text.match(/-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/gi) ?? []).map(Number).filter(Number.isFinite).sort((a, b) => a - b), [text])
  const many = all.length, canLog = many > 0 && all[0] > 0, lg = log && canLog, f = v => lg ? Math.log10(v) : v, g = v => lg ? 10 ** v : v, u = unit ? ` ${unit}` : ''
  const lo0 = many ? f(all[0]) : 0, hi0 = many ? f(all[many - 1]) : 1, span = hi0 - lo0 || 1
  // One bin is never so narrow that there would be more than 120 of them.
  const step = lg ? Math.max(span / 120, Math.min(span / 2, want / 200)) : nice(Math.max(span / 120, Math.min(span / 1.5, want))), lo = Math.floor(lo0 / step + 1e-9) * step, count = Math.max(1, Math.floor((hi0 - lo) / step + 1e-9) + 1), hi = lo + count * step
  const bins = Array(count).fill(0); all.forEach(v => { bins[Math.max(0, Math.min(count - 1, Math.floor((f(v) - lo) / step + 1e-9)))]++ })
  const top = Math.max(1, ...bins), mean = all.reduce((a, b) => a + b, 0) / (many || 1), dev = Math.sqrt(all.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, many - 1)), half = many ? quant(all, 0.5) : 0, H = n ? 330 : 440, edge = i => g(lo + i * step)
  const fit = () => { const w = 2 * (quant(all.map(f), 0.75) - quant(all.map(f), 0.25)) / Math.cbrt(many) || span / 10; setWant(lg ? w * 200 : w) }
  const marks = many > 3 ? [['half', 0.5], ['90 %', 0.9], ['99 %', 0.99]].map(([k, p]) => ({ k, v: quant(all, p) })) : [], lean = many > 3 && dev ? (mean - half) / dev : 0
  const pick = bins[at] !== undefined ? at : -1, below = pick < 0 ? 0 : bins.slice(0, pick + 1).reduce((a, b) => a + b, 0)
  return (
    <Col w="fill" minH={screen.height} gap={0} justify="between">
      <Row w="fill" pad={n ? 16 : [34, 44, 10, 44]} gap={n ? 18 : 48} align="start" wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n} gap={14}><Text size={n ? 25 : 34} weight={700} leading={1.15} track={-0.5}>{many ? <>Half of the {many} values lie below {say(half)}{u}. One in ten is above {say(quant(all, 0.9))}{u}.</> : 'Put in some numbers to see how they lie.'}</Text>
          <Text color="muted" leading={1.5}>{pick >= 0 ? `${bins[pick]} values from ${say(edge(pick))} up to ${say(edge(pick + 1))}${u}: ${(bins[pick] / many * 100).toFixed(1)} %. ${(below / many * 100).toFixed(1)} % are here or lower.` : many ? `Mean ${say(mean)}${u}, spread ${say(dev)}${u}, from ${say(all[0])} to ${say(all[many - 1])}${u}. ${lean > 0.15 ? 'A few high values pull the mean up.' : lean < -0.15 ? 'A few low values pull the mean down.' : 'The two sides are about alike.'}` : 'Spaces, commas and new lines all part them.'}</Text>
          <Row w="fill" gap={8} wrap><Button icon="chart" off={many < 4} onPress={fit}>Fitting width</Button><Button kind={lg ? 'primary' : 'outline'} off={!canLog} onPress={() => { setLog(!log); setAt(-1) }}>Log scale</Button><Button kind={sum ? 'primary' : 'outline'} onPress={() => setSum(!sum)}>Running total</Button></Row></Col>
        <Col w={n ? '100%' : 340} gap={8}><Entry w="fill" lines={n ? 3 : 5} font="mono" size={12} label="Numbers" placeholder="12 15.5 9 21" value={text} onChange={v => { setText(v); setAt(-1) }} bg="surface" border="line" pad={12} /><Row w="fill" gap={10}><Text size="sm" color="muted">Unit</Text><Row w={70} border="line" borders="b"><Entry grow label="Unit" placeholder="none" size="sm" value={unit} onChange={setUnit} pad={[4, 4]} /></Row><Space /><Button size="sm" kind="quiet" icon="trash" off={!text} onPress={() => { setText(''); setAt(-1) }}>Clear</Button></Row></Col>
      </Row>
      <Draw w="fill" h={H} label="Bars. Press one to read it" onPress={e => setAt(many ? Math.max(0, Math.min(count - 1, Math.floor((e.x / e.w * 1.06 - 0.03) * count))) : -1)}>{({ w, h }) => { const X = v => w * (0.03 + (v - lo) / (hi - lo) * 0.94) / 1, bw = w * 0.94 / count, base = h - 34, Y = c => base - c / top * (base - 74); let run = 0
        const line = bins.map((c, i) => { run += c; return `L${X(lo + (i + 1) * step).toFixed(1)} ${(base - run / (many || 1) * (base - 74)).toFixed(1)}` }).join(''), every = Math.ceil(count / (n ? 4 : 10))
        return (<>
          {many > 0 && bins.map((c, i) => c > 0 && <Rect key={i} x={X(lo + i * step)} y={Y(c)} w={Math.max(1, bw - (bw > 6 ? 2 : 0.5))} h={base - Y(c)} fill={i === pick ? 'bad' : 'accent'} opacity={i === pick ? 1 : 0.92} />)}
          {many > 0 && sum && <Path d={`M${X(lo)} ${base}${line}`} stroke="bad" strokeW={n ? 3 : 4} opacity={0.75} />}
          {marks.map((m, i) => <Fragment key={m.k}><Line x1={X(f(m.v))} x2={X(f(m.v))} y1={14 + i * 20} y2={base} stroke="text" strokeW={1.5} dash={[2, 4]} /><Label x={X(f(m.v)) + (X(f(m.v)) > w * 0.72 ? -7 : 7)} y={19 + i * 20} anchor={X(f(m.v)) > w * 0.72 ? 'end' : 'start'} size={13} weight={700}>{`${m.k}${n ? '' : ' below'} ${say(m.v)}`}</Label></Fragment>)}
          <Rect x={0} y={base} w={w} h={2} fill="text" />
          {many > 0 && Array.from({ length: Math.floor(count / every) + 1 }, (_, i) => <Label key={i} x={X(lo + i * every * step)} y={h - 14} anchor={n && !i ? 'start' : n && X(lo + i * every * step) > w - 24 ? 'end' : 'center'} size={12}>{say(edge(i * every))}</Label>)}</>) }}</Draw>
      <Row w="fill" bg="raised" pad={[n ? 16 : 44, 12]} gap={n ? 8 : 24} wrap={n}>
        <Draw w={n ? '100%' : undefined} grow={!n} h={44} label="Drag to set the width of a bin" cursor="ew-resize" onDrag={e => { const v = Math.max(e.x, 4) / e.w * span / 4; setWant(lg ? v * 200 : v) }}>{({ w, h }) => { const l = Math.min(w - 12, Math.max(14, step * 4 / span * w)); return <><Rect x={0} y={h / 2 - 1} w={w} h={2} fill="line" /><Rect x={0} y={h / 2 - 7} w={l} h={14} fill="accent" />{[1, 2, 3].map(k => <Rect key={k} x={l * k / 4 - 1} y={h / 2 - 7} w={2} h={14} fill="raised" />)}<Circle cx={l} cy={h / 2} r={11} fill="bad" /></> }}</Draw>
        <Text w={n ? '100%' : 330} weight={600} align={n ? 'start' : 'end'}>{lg ? `${count} bins, each ${(10 ** step).toFixed(2)} times the last` : `${count} bins, each ${say(step)}${u} wide`}. Pull the dot.</Text></Row>
    </Col>
  )
}
