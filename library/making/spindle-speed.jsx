export const page = { title: 'Spindle speed', icon: 'gear', about: 'Turns and feed for a cutter, on the machine you have', style: {
  dark: true, colors: { bg: '#262a28', surface: '#171a18', raised: '#343a37', line: '#6d6a58', text: '#efe6c8', muted: '#b6ad8c', accent: '#d9422b', onAccent: '#fff6e0', bad: '#ff8d78' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 3, card: 10 }, sizes: { sm: 15, md: 17, lg: 20 } } }
// Metres a minute for high-speed steel and for carbide, and how hard the metal pushes back, N/mm².
const STOCK = { 'Mild steel': [28, 110, 2000], 'Tool steel': [14, 65, 2700], 'Stainless': [14, 70, 2500], 'Cast iron': [22, 90, 1300], 'Brass': [55, 170, 800], 'Aluminium': [80, 300, 750], 'Acetal': [90, 250, 250], 'Hardwood': [180, 500, 60] }
const STEPS = [60, 95, 140, 210, 310, 460, 680, 1000, 1500, 2200, 3200]

function Dial({ v, max, min = 1, ticks, unit, size, red, onPress }) {
  const c = size / 2, r = c - 12,
    ang = x => 135 + 270 * Math.max(0, Math.min(1, Math.log(Math.max(min, x) / min) / Math.log(max / min))),
    P = (a, q) => [c + Math.cos(a * Math.PI / 180) * q, c + Math.sin(a * Math.PI / 180) * q], [hx, hy] = P(ang(v), r * .66),
    [tx, ty] = P(ang(v) + 180, r * .16)
  return (
    <Draw w={size} h={size} label={`${Math.round(v)} ${unit}`} onPress={onPress} cursor={onPress ? 'pointer' : undefined}>
      <Circle cx={c} cy={c} r={r + 10} fill={{ from: '#8f8a72', to: '#4a4739', angle: 150 }} /><Circle cx={c} cy={c} r={r + 3} fill="#efe6c8" />
      {ticks.map((x, i) => { const a = ang(x), [q, w] = P(a, r - 2), [e, f] = P(a, r - 14), [g, h] = P(a, r - 28); return <Fragment key={x}><Line x1={q} y1={w} x2={e} y2={f} stroke="#171a18" strokeW={2.4} />{(size > 180 || i % 2 === 0) && <Label x={g} y={h} anchor="center" base="middle" size={size > 220 ? 15 : 12} weight={600} color="#171a18">{x >= 10000 ? `${x / 1000}k` : x}</Label>}</Fragment> })}
      {red && <Arc cx={c} cy={c} r={r - 2} from={ang(red)} to={405} stroke="#d9422b" strokeW={6} cap="butt" />}
      <Label x={c} y={c + r * .5} anchor="center" size={size > 220 ? 34 : 24} weight={700} color="#171a18">{Math.round(v)}</Label>
        <Label x={c} y={c + r * .5 + 18} anchor="center" size={13} color="#4a4739">{unit}</Label>
      <Line x1={tx} y1={ty} x2={hx} y2={hy} stroke="#d9422b" strokeW={5} /><Circle cx={c} cy={c} r={9} fill="#171a18" />
    </Draw>
  )
}
export default function SpindleSpeed() {
  const n = screen.narrow, [stock, setStock] = useSaved('stock', 'Mild steel'),
    [tool, setTool] = useSaved('tool', 0),
    [d, setD] = useSaved('d', 10),
    [z, setZ] = useSaved('teeth', 4), [job, setJob] = useSaved('job', 'mill'), [ap, setAp] = useSaved('deep', 3), [ae, setAe] = useSaved('wide', 5),
    [stepped, setStepped] = useSaved('stepped', true)
  const m = STOCK[stock] ?? STOCK['Mild steel'], vc = m[tool],
    ideal = 1000 * vc / (Math.PI * d),
    rpm = stepped ? STEPS.filter(s => s <= ideal * 1.08).at(-1) ?? STEPS[0] : Math.min(8000, ideal), real = Math.PI * d * rpm / 1000,
    soft = m[2] < 1000 ? 1.6 : 1
  // A mill takes about a two-hundredth of its width on each tooth, a drill about a fiftieth on each turn.
  const fz = Math.max(.01, d * (tool ? .006 : .005) * soft), fn = d / 50 * Math.min(1.4, soft),
    feed = job === 'mill' ? fz * z * rpm : fn * rpm,
    wide = Math.min(ae, d), chips = job === 'mill' ? wide * ap * feed / 1000 : Math.PI * d * d / 4 * feed / 1000, kw = chips * 1000 * m[2] / 6e7 / .75,
    D = n ? (screen.width - 64) / 2 : 250
  const Plate = ({ children, ...r }) => <Col w="fill" pad={n ? 14 : 20} gap={14} bg="surface" border="line" borderW={2} radius="card" {...r}>{children}</Col>
  const Set = ({ l, v, set, a, b, s = 1 }) => <Row w="fill" h={n ? 46 : 40} gap={8}><Text grow size={18}>{l}</Text><Stepper value={v} min={a} max={b} step={s} onChange={set} /></Row>
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={n ? [10, 12] : [48, 32]} gap={n ? 12 : 18}>
      <Row w="fill" maxW={1060} align="end" gap={16} pad={[4, 0]}><Text size={n ? 28 : 40} weight={700} upper track={2} grow leading={1}>{stock}</Text>{!n && <Text size={18} color="muted">{tool ? 'carbide' : 'high-speed steel'}, {d} mm</Text>}</Row>
      <Row w="fill" maxW={1060} wrap={n} gap={n ? 12 : 18} align="stretch">
        <Plate minW={280} grow align="center" justify="center">
          <Row gap={n ? 10 : 36} justify="center" w="fill"><Dial v={rpm} min={40} max={8000} ticks={[60, 150, 400, 1000, 3000, 8000]} unit="turns a minute" size={D} red={ideal * 1.3} />
            <Dial v={feed} min={2} max={4000} ticks={[5, 20, 80, 300, 1000, 4000]} unit="mm a minute" size={D} /></Row>
          <Text align="center" size={18} leading={1.4} color={real > vc * 1.3 ? 'bad' : 'text'}>{stepped ? `The sum says ${Math.round(ideal)}; the gearbox has ${rpm}.` : `The cutter meets the work at ${Math.round(real)} m a minute.`} {real > vc * 1.3 ? 'Too fast even in the lowest gear: use a smaller cutter.' : stepped ? `That is ${Math.round(real)} m a minute at the edge.` : ''}</Text>
        </Plate>
        <Plate w={n ? 'fill' : 330} minW={280} justify="center" gap={n ? 4 : 6}>
          <Set l="Cutter, mm" v={d} set={setD} a={1} b={50} />{job === 'mill' && <><Set l="Teeth" v={z} set={setZ} a={1} b={10} /><Set l="Deep, mm" v={ap} set={setAp} a={.5} b={30} s={.5} />
            <Set l="Wide, mm" v={wide} set={setAe} a={.5} b={d} s={.5} /></>}
          <Row w="fill" h={44}><Text grow size={18}>Gearbox in steps</Text><Switch checked={stepped} onChange={setStepped} label="Gearbox in steps" /></Row>
          <Row w="fill" gap={8} pad={[0, 4]}><Choice wide value={job} options={[{ value: 'mill', label: 'Mill' }, { value: 'drill', label: 'Drill' }]} onChange={setJob} /></Row>
            <Choice wide value={tool} options={[{ value: 0, label: 'Steel' }, { value: 1, label: 'Carbide' }]} onChange={setTool} />
        </Plate>
      </Row>
      <Plate maxW={1060}><Grid cols={n ? 2 : 4} gap={n ? [12, 0] : [24, 0]}>{Object.entries(STOCK).map(([k, v]) => <Row key={k} h={n ? 44 : 38} gap={10} border="line" borders="b" onPress={() => setStock(k)} label={k}><Col w={10} h={10} radius={5} bg={k === stock ? 'accent' : 'line'} />
        <Text grow weight={k === stock ? 700 : 400}>{k}</Text><Text color="muted">{v[tool]}</Text></Row>)}</Grid></Plate>
      <Row w="fill" maxW={1060} wrap gap={n ? 14 : 36} pad={[4, 2]}>{[[job === 'mill' ? `${fz.toFixed(3)} mm` : `${fn.toFixed(2)} mm`, job === 'mill' ? 'on each tooth' : 'each turn'], [`${chips.toFixed(1)} cm³`, 'of chips a minute'], [`${kw < .1 ? kw.toFixed(2) : kw.toFixed(1)} kW`, 'at the motor']].map(([a, b]) => <Row key={b} gap={8} align="baseline"><Text size={24} weight={700}>{a}</Text>
        <Text color="muted">{b}</Text></Row>)}<Text grow minW={260} color="muted" leading={1.35}>Starting points and rules of thumb: go by the sound and the chip. Clamp it, and wear glasses.</Text></Row>
    </Col>
  )
}
