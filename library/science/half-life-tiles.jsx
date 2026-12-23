export const page = { title: 'Half-life tiles', icon: 'atom', about: 'Four hundred nuclei, each on its own dice', style: {
  dark: true, colors: { bg: '#0d5c5a', surface: '#126b68', raised: '#1b7c78', line: '#3a938e', text: '#fdf0d2', muted: '#b5d6cb', accent: '#ff9a3d', onAccent: '#3a1a00' },
  fonts: { body: 'geo', title: 'black' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 80 }, radius: { control: 999, card: 0 } } }

// Half-lives in the unit people quote them in.
const KINDS = { 'Carbon-14': [5700, 'years', 'nitrogen-14', 'dates wood, bone and cloth'], 'Iodine-131': [8.02, 'days', 'xenon-131', 'treats the thyroid'], 'Technetium-99m': [6.01, 'hours', 'technetium-99', 'lights up a hospital scan'], 'Radon-222': [3.82, 'days', 'polonium-218', 'seeps into cellars'], 'Caesium-137': [30.1, 'years', 'barium-137', 'lingers after an accident'] }
const N = 400, SIDE = 20, STEP = 0.02 // one tick is a fiftieth of a half-life
const whole = () => Array(N).fill(0)
const after = halves => { const p = 1 - 2 ** -STEP; let list = whole(), past = [N]; for (let i = 0; i < Math.round(halves / STEP); i++) { list = list.map(v => v ? v + 1 : Math.random() < p ? 1 : 0); past.push(list.filter(v => !v).length) } return { list, past } }
const fine = v => v >= 1000 ? Math.round(v).toLocaleString('en-US') : v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)

export default function HalfLifeTiles() {
  const n = screen.narrow
  const [kind, setKind] = useSaved('kind', 'Carbon-14')
  const [s, setS] = useState(() => after(0.9))
  const [run, setRun] = useState(false)
  const [left, setLeft] = useSaved('left', 71)
  const [half, unit, child, use] = KINDS[kind], halves = (s.past.length - 1) * STEP, rest = s.past.at(-1), law = N * 2 ** -halves
  const tick = () => { const p = 1 - 2 ** -STEP, list = s.list.map(v => v ? v + 1 : Math.random() < p ? 1 : 0), now = list.filter(v => !v).length; setS({ list, past: [...s.past, now] }); if (!now || s.past.length > 400) setRun(false) }
  useInterval(tick, run ? 60 : null)
  const tiles = ({ w, h }) => {
    const u = Math.min(w, h) / SIDE, box = test => s.list.map((v, i) => test(v) ? `M${(i % SIDE * u + 2).toFixed(1)} ${(Math.floor(i / SIDE) * u + 2).toFixed(1)}h${(u - 4).toFixed(1)}v${(u - 4).toFixed(1)}h${(4 - u).toFixed(1)}Z` : '').join('') || 'M0 0'
    const star = s.list.map((v, i) => v > 0 && v < 4 ? [i % SIDE * u + u / 2, Math.floor(i / SIDE) * u + u / 2, v] : null).filter(Boolean)
    const dot = s.list.map((v, i) => { const r = u * 0.16, x = i % SIDE * u + u / 2, y = Math.floor(i / SIDE) * u + u / 2; return v ? `M${(x - r).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y - r).toFixed(1)}L${(x + r).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y + r).toFixed(1)}Z` : '' }).join('') || 'M0 0'
    return (<><Path d={box(v => !v)} fill="text" /><Path d={dot} fill="line" />
      <Path d={star.map(([x, y, v]) => Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4, q = u * (0.2 + v * 0.16); return `M${(x + Math.cos(a) * q * 0.4).toFixed(1)} ${(y + Math.sin(a) * q * 0.4).toFixed(1)}L${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}` }).join('')).join('') || 'M0 0'} stroke="accent" strokeW={2.4} /></>)
  }
  const curve = ({ w, h }) => {
    const most = Math.max(5, Math.ceil(halves)), X = v => 4 + v / most * (w - 8), Y = v => h - 24 - v / N * (h - 36)
    return (
      <>
        {Array.from({ length: most + 1 }, (_, i) => <Fragment key={i}><Line x1={X(i)} x2={X(i)} y1={i ? Y(N * 2 ** -i) : Y(N)} y2={h - 24} stroke="line" strokeW={1} /><Label x={X(i)} y={h - 6} anchor={i ? i === most ? 'end' : 'center' : 'start'} size={12} color="muted">{i ? `${fine(i * half)}` : '0'}</Label></Fragment>)}
        <Path d={Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${X(most * i / 60).toFixed(1)} ${Y(N * 2 ** (-most * i / 60)).toFixed(1)}`).join('')} stroke="muted" strokeW={1.6} dash={[3, 5]} />
        <Path d={s.past.map((v, i) => `${i ? 'L' : 'M'}${X(i * STEP).toFixed(1)} ${Y(v).toFixed(1)}`).join('') || 'M0 0'} stroke="accent" strokeW={3} /><Circle cx={X(halves)} cy={Y(rest)} r={6} fill="accent" />
        <Path d={`M0 ${h - 24}H${w}`} stroke="text" strokeW={1.4} />
      </>
    )
  }
  const age = -Math.log2(left / 100) * half
  return (
    <Row w="fill" minH={screen.height} pad={n ? 14 : [44, 40]} gap={n ? 20 : 56} align={n ? 'start' : 'center'} wrap={n}>
      <Col w={n ? '100%' : 640}><Draw w="fill" h={n ? 362 : 640} label="Nuclei: press to wait one tick" onPress={tick}>{tiles}</Draw></Col>
      <Col grow={!n} w={n ? '100%' : undefined} gap={n ? 18 : 24}>
        <Col gap={2}><Text size={n ? 72 : 104} font="black" leading={0.9}>{rest}</Text><Text size="lg">of 400 are left after {fine(halves * half)} {unit}. The law says {Math.round(law)}.</Text></Col>
        <Row gap={8} wrap><Button size="lg" kind="primary" icon={run ? 'pause' : 'play'} onPress={() => { if (!rest) setS({ list: whole(), past: [N] }); setRun(!run) }}>{run ? 'Hold' : 'Let time pass'}</Button><Button size="lg" kind="outline" onPress={() => { setRun(false); setS({ list: whole(), past: [N] }) }}>All whole again</Button></Row>
        <Draw w="fill" h={n ? 150 : 170} label="How many are left">{curve}</Draw>
        <Row w="fill" gap={12} wrap><Select value={kind} options={Object.keys(KINDS)} onChange={setKind} label="Isotope" /><Text grow minW={180} color="muted" size="sm">Halves every {fine(half)} {unit}, turns into {child}, {use}.</Text></Row>
        <Col w="fill" gap={6} pad={[16, 0, 0, 0]} border="text" borders="t" borderW={2}>
          <Text size="lg">With {left} % of it left, the sample is <Text weight={700} color="accent">{fine(age)} {unit}</Text> old.</Text>
          <Slider label="Percent left" min={1} max={99} value={left} onChange={setLeft} />
        </Col>
      </Col>
    </Row>
  )
}
