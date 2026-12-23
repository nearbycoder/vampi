export const page = { title: 'Bend allowance', icon: 'layers', about: 'How long to cut a sheet that will be folded', style: {
  dark: false, colors: { bg: '#f0896a', surface: '#f59d82', raised: '#e27656', line: '#b9553a', text: '#1d0f0a', muted: '#5b2616', accent: '#1d0f0a', onAccent: '#fff4ee', bad: '#4d0d00' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 0, card: 0 }, line: 1.5 } }
// Tensile strength in N/mm², and the smallest inside radius it takes cold, as a multiple of its thickness.
const METAL = { 'Mild steel': [400, .8], 'Stainless 304': [600, 1], 'Aluminium 5754': [220, 1], 'Aluminium 6082': [310, 3], 'Copper': [240, .3] }
const RAD = Math.PI / 180

export default function BendAllowance() {
  const n = screen.narrow, [a, setA] = useSaved('one', 60), [b, setB] = useSaved('two', 40),
    [t, setT] = useSaved('thick', 2),
    [r, setR] = useSaved('radius', 2.5), [deg, setDeg] = useSaved('bend', 90), [long, setLong] = useSaved('width', 300),
    [metal, setMetal] = useSaved('metal', 'Mild steel')
  // The line that keeps its length lies nearer the inside of a tight bend, and moves to the middle as the radius grows.
  const k = Math.min(.5, .33 + .17 * Math.min(1, r / t / 5)), allow = deg * RAD * (r + k * t),
    back = Math.tan(deg * RAD / 2) * (r + t),
    cut = a + b - 2 * back + allow, [uts, tight] = METAL[metal] ?? METAL['Mild steel'], V = t * 8, tons = 1.42 * uts * t * t * long / (V * 1000),
    least = V / 2 + t, line = a - back + allow / 2
  const W = n ? screen.width : screen.width, H = n ? 340 : screen.height - 330,
    s1 = Math.max(0, a - back),
    s2 = Math.max(0, b - back)
  // The sheet is drawn from its first end: along, round the bend, along again. Then it is scaled to fit and centred.
  const shape = off => { const R = r + t - off, c = [s1, r + t], arc = Array.from({ length: 19 }, (_, i) => { const q = deg * RAD * i / 18; return [c[0] + Math.sin(q) * R, c[1] - Math.cos(q) * R] }), e = arc.at(-1); return [[0, off], ...arc, [e[0] + Math.cos(deg * RAD) * s2, e[1] + Math.sin(deg * RAD) * s2]] }
  const out = shape(0), inn = shape(t), all = [...out, ...inn],
    x0 = Math.min(...all.map(p => p[0])),
    x1 = Math.max(...all.map(p => p[0])),
    y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])),
    u = Math.min((W - (n ? 90 : 520)) / (x1 - x0), (H - (n ? 90 : 130)) / (y1 - y0)),
    P = ([x, y]) => [(W + (n ? 0 : 340)) / 2 + (x - (x0 + x1) / 2) * u, H / 2 + ((y0 + y1) / 2 - y) * u - (n ? 0 : 6)]
  const end = P(out.at(-1)), start = P(out[0]), tip = P(inn.at(-1)), fw = n ? W - 32 : W - 96,
    f = fw / Math.max(1, cut),
    trouble = r < tight * t ? `${metal} may crack: bend it over ${(tight * t).toFixed(1)} mm or more.` : Math.min(a, b) < least ? `The short side will fall into the die: ${least.toFixed(0)} mm at least.` : ''
  const Row_ = ({ l, v, set, a: lo, b: hi, s = 1, u: q = 'mm' }) => <Col gap={4}><Row w="fill"><Text grow size={15}>{l}</Text><Text weight={700} size={16}>{v} {q}</Text></Row>
    <Slider label={l} value={v} min={lo} max={hi} step={s} onChange={set} /></Col>
  return (
    <Col w="fill" minH={screen.height} gap={0} justify="between">
      <Stack w="fill" h={H}>
        <Draw x={0} y={0} w={W} h={H} label="The folded sheet. Drag up or down to bend it" cursor="grab" onDrag={e => setDeg(Math.max(10, Math.min(150, Math.round((e.h - e.y) / e.h * 160 / 5) * 5)))}>
          <Path d={`M${start[0]} ${start[1] + 24}H${P([s1 + back, 0])[0]}m0 -7v14M${start[0]} ${start[1] + 17}v14`} stroke="text" strokeW={1.5} />
            <Label x={(start[0] + P([s1 + back, 0])[0]) / 2} y={start[1] + 44} anchor="center" size={n ? 16 : 20} weight={700}>{a}</Label>
          <Path d={`M${P([s1, 0]).join(' ')}L${P([s1 + back, 0]).join(' ')}L${P(out.at(-2)).join(' ')}`} stroke="text" strokeW={1.2} dash={[4, 5]} />
          <Poly closed points={[...out, ...inn.toReversed()].map(P)} fill="#fff4ee" stroke="text" strokeW={2.5} />
          <Poly points={shape(t * (1 - k)).map(P)} stroke="line" strokeW={1.5} dash={[10, 5]} />
          <Label x={(end[0] + tip[0]) / 2 + (deg < 60 ? 24 : 0)} y={Math.min(end[1], tip[1]) - 14} anchor="center" size={n ? 16 : 20} weight={700}>{b}</Label>
        </Draw>
        <Col x={n ? 16 : 48} y={n ? 14 : 36} w={n ? 240 : 420} gap={2}><Text size={n ? 58 : 112} weight={700} leading={.9} track={-4}>{cut.toFixed(1)}</Text>
          <Text size={n ? 15 : 18}>mm to cut</Text></Col>
      </Stack>
      <Col w="fill" gap={n ? 20 : 26} pad={n ? [16, 18] : [48, 30]}>
        <Draw w={fw} h={62} label="The flat sheet, with where to mark the bend"><Rect x={1} y={6} w={fw - 2} h={26} fill="#fff4ee" stroke="text" strokeW={2} />
          <Rect x={s1 * f} y={7} w={Math.max(2, allow * f)} h={24} fill="#f7c0ad" /><Line x1={line * f} y1={0} x2={line * f} y2={40} stroke="text" strokeW={2.5} />
          <Label x={Math.max(60, Math.min(fw - 60, line * f))} y={57} anchor="center" size={15} weight={700}>{`fold at ${line.toFixed(1)}`}</Label></Draw>
        <Grid cols={n ? 2 : 5} gap={n ? [18, 16] : [34, 14]}><Row_ l="First side" v={a} set={setA} a={10} b={300} /><Row_ l="Second side" v={b} set={setB} a={10} b={300} />
          <Row_ l="Thickness" v={t} set={setT} a={.5} b={8} s={.5} /><Row_ l="Inside radius" v={r} set={setR} a={.5} b={30} s={.5} /><Row_ l="Bend" v={deg} set={setDeg} a={10} b={150} s={5} u="°" /></Grid>
        <Row w="fill" wrap gap={n ? 14 : 28} align="center"><Select label="Metal" w={170} value={metal} options={Object.keys(METAL)} onChange={setMetal} /><Row gap={8}><Text>Wide, mm</Text>
          <Stepper value={long} min={50} max={3000} step={50} onChange={setLong} /></Row>
          <Text grow minW={280} leading={1.45} weight={trouble ? 700 : 400}>{trouble || `Needs about ${(tons / 9.81).toFixed(1)} tonnes in a ${V} mm die. K is ${k.toFixed(2)}. Fold one scrap first: every press has its own habits.`}</Text></Row>
      </Col>
    </Col>
  )
}
