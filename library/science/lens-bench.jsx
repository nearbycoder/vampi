export const page = { title: 'Lens bench', icon: 'eye', about: 'Move the object, find the image', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f0f0ee', line: '#d4d4d0', text: '#111111', muted: '#63635f', accent: '#e2001a', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 0, card: 0 } } }

const fix = v => Math.abs(v) >= 1000 ? 'far away' : v.toFixed(1)

function Bench({ a, f, tall, high, onDrag }) {
  return (
    <Draw w="fill" h={high} label="Drag the arrow or a focal point" cursor="grab" onDrag={onDrag}>
      {({ w, h }) => {
        const cx = w / 2, cy = h * 0.5, u = w / (screen.narrow ? 108 : 120), X = v => cx + v * u, Y = v => cy - v * u
        const b = Math.abs(a - f) < 0.05 ? Infinity : a * f / (a - f), m = -b / a, open = Math.min(h * 0.4, 25 * u)
        const real = isFinite(b), image = m * tall
        // Every ray leaves the tip and is bent at the lens by the same rule: slope falls by height over focal length.
        const ray = (y, i) => {
          const out = (y - tall) / a - y / f, end = 62, far = y + out * end
          return (
            <Fragment key={i}>
              <Path d={`M${X(-a)} ${Y(tall)}L${X(0)} ${Y(y)}L${X(end)} ${Y(far)}`} stroke="accent" strokeW={1.6} />
              {real && b < 0 && <Line x1={X(0)} y1={Y(y)} x2={X(b)} y2={Y(image)} stroke="accent" strokeW={1.1} dash={[4, 5]} />}
            </Fragment>
          )
        }
        const through = a === f ? 0 : -tall * f / (a - f), rays = [tall, 0, through].filter(y => Math.abs(y * u) < open * 2.2)
        const arrow = (x, y, ink, wide, dash) => { const s = Math.sign(y) || 1, q = Math.min(9, Math.abs(y * u) * 0.6); return (
          <>
            <Line x1={X(x)} y1={cy} x2={X(x)} y2={Y(y) + s * q * 0.7} stroke={ink} strokeW={wide} dash={dash} cap="butt" />
            <Poly closed points={[[X(x), Y(y)], [X(x) - q * 0.7, Y(y) + s * q], [X(x) + q * 0.7, Y(y) + s * q]]} fill={ink} />
          </>) }
        const bow = f > 0 ? open * 0.17 : -open * 0.1, edge = f > 0 ? 0 : open * 0.17
        return (
          <>
            <Path d={Array.from({ length: 13 }, (_, i) => `M${X(i * 10 - 60)} ${cy - 4}v8`).join('')} stroke="text" strokeW={1} />
            <Line x1={0} y1={cy} x2={w} y2={cy} stroke="text" strokeW={1} />
            <Path d={`M${cx - edge} ${cy - open}Q${cx - edge - bow * 2} ${cy} ${cx - edge} ${cy + open}H${cx + edge}Q${cx + edge + bow * 2} ${cy} ${cx + edge} ${cy - open}Z`} fill="#dfe6ea" stroke="text" strokeW={1.5} />
            {rays.map(ray)}
            {arrow(-a, tall, 'text', 5)}
            {real && Math.abs(b) < 70 && arrow(b, image, b > 0 ? 'text' : 'muted', b > 0 ? 5 : 3, b > 0 ? undefined : [6, 4])}
            {[-1, 1].map(s => <Fragment key={s}><Circle cx={X(s * f)} cy={cy} r={6} fill="bg" stroke="text" strokeW={2} /><Label x={X(s * f)} y={cy + 26} anchor="center" size={14} weight={600}>F</Label></Fragment>)}
            <Label x={X(-a)} y={cy + 26} anchor="center" size={12} color="muted">object</Label>
            {real && Math.abs(b) < 60 && <Label x={X(b)} y={cy + (image < 0 ? -14 : 26)} anchor="center" size={12} color="muted">image</Label>}
          </>
        )
      }}
    </Draw>
  )
}

const Figure = ({ name, value, unit, red }) => (
  <Col gap={6} pad={[12, 0, 0, 0]} border="text" borders="t">
    <Text size="sm" color="muted">{name}</Text>
    <Text size={screen.narrow ? 30 : 46} weight={700} leading={1} track={-1} color={red ? 'accent' : 'text'} lines={1}>{value}</Text>
    <Text size="sm" color="muted">{unit}</Text>
  </Col>
)

export default function LensBench() {
  const [a, setA] = useSaved('object', 42)
  const [f, setF] = useSaved('focus', 18)
  const [tall, setTall] = useSaved('tall', 9)
  const grip = useRef(null)
  const n = screen.narrow, hits = Math.abs(a - f) < 0.05, b = hits ? Infinity : a * f / (a - f), m = hits ? Infinity : -b / a
  const drag = e => {
    const x = (e.x / e.w - 0.5) * (n ? 108 : 120)
    if (e.phase === 'start') grip.current = Math.abs(x + a) < Math.abs(Math.abs(x) - Math.abs(f)) ? 'object' : 'focus'
    if (grip.current === 'object') { setA(Math.max(3, Math.min(n ? 48 : 58, Math.round(-x * 2) / 2))); if (!n) setTall(Math.max(2, Math.min(15, Math.round((e.h * 0.5 - e.y) / e.w * 240) / 2))) }
    else setF(Math.sign(f) * Math.max(5, Math.min(40, Math.round(Math.abs(x) * 2) / 2)))
  }
  const kind = hits ? 'No image: the rays leave parallel.' : `${b > 0 ? 'Real' : 'Virtual'}, ${m < 0 ? 'upside down' : 'upright'}, ${Math.abs(Math.abs(m) - 1) < 0.01 ? 'the same size' : Math.abs(m) > 1 ? 'enlarged' : 'reduced'}.`
  return (
    <Col w="fill" minH={screen.height} pad={n ? [18, 24] : [48, 40]} gap={n ? 22 : 30}>
      <Row w="fill" align="start" gap={24} wrap={n}>
        <Text size={n ? 34 : 54} weight={700} leading={1.02} track={-1.5} grow minW={260}>{kind}</Text>
        <Choice value={f > 0 ? 1 : -1} options={[{ value: 1, label: 'Converging' }, { value: -1, label: 'Diverging' }]} onChange={s => setF(s * Math.abs(f))} />
      </Row>
      <Bench a={a} f={f} tall={tall} high={n ? 300 : 400} onDrag={drag} />
      <Grid cols={n ? 2 : 4} gap={n ? 18 : 24}>
        <Figure name="Object distance" value={fix(a)} unit="cm before the lens" />
        <Figure name="Focal length" value={fix(f)} unit={`${(100 / f).toFixed(1)} dioptres`} />
        <Figure name="Image distance" value={hits ? 'none' : fix(Math.abs(b))} unit={b > 0 ? 'cm behind the lens' : 'cm before the lens'} red />
        <Figure name="Magnification" value={hits ? 'none' : `${m < 0 ? '−' : ''}${Math.abs(m).toFixed(2)}`} unit={hits ? 'object at the focus' : `${tall} cm becomes ${Math.abs(m * tall).toFixed(1)} cm`} red />
      </Grid>
    </Col>
  )
}
