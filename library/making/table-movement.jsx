export const page = { title: 'Table movement', icon: 'move', about: 'How far a wooden top grows from winter to summer', style: {
  dark: false, colors: { bg: '#efeae2', surface: '#ffffff', raised: '#ddd5c8', line: '#c3b8a6', text: '#241d17', muted: '#6d6155', accent: '#a2461f', onAccent: '#fff6ef' },
  fonts: { body: 'sans', title: 'slab' }, radius: { control: 6, card: 6 } } }
// Change in width for each percent of moisture, flat-sawn and quarter-sawn, as the US Wood Handbook gives it.
const WOODS = [['White oak', .00365, .0018, '#c39a63', '#a67c45'], ['Red oak', .00369, .00158, '#cf9f74', '#b07b50'], ['Black walnut', .00274, .0019, '#6f4a33', '#533323'], ['Cherry', .00248, .00126, '#b9704a', '#9a5534'], ['Hard maple', .00353, .00165, '#e6cda4', '#cdae7d'], ['White ash', .00274, .00169, '#dcc49b', '#bda172'], ['Beech', .00431, .0019, '#d7a980', '#ba8a60'], ['Douglas fir', .00267, .00165, '#d99f6a', '#b97843'], ['Teak', .00186, .00101, '#a3713f', '#845528']]
// The moisture wood comes to rest at, from the heat and dampness of the air (Hailwood and Horrobin).
const rest = (rh, T) => { const h = rh / 100, W = 349 + 1.29 * T + .0135 * T * T, K = .805 + .000736 * T - .00000273 * T * T, a = 6.27 - .00938 * T - .000303 * T * T, b = 1.91 + .0407 * T - .000293 * T * T, k = K * h; return 1800 / W * (k / (1 - k) + (a * k + 2 * a * b * k * k) / (1 + a * k + a * b * k * k)) }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const HOMES = { heated: ['Heated house', [32, 33, 38, 44, 52, 58, 61, 62, 57, 50, 41, 34]], porch: ['Unheated porch', [82, 79, 74, 69, 67, 68, 69, 72, 76, 81, 84, 84]], air: ['Conditioned air', [42, 42, 44, 46, 49, 52, 53, 53, 51, 48, 45, 42]] }

export default function TableMovement() {
  const n = screen.narrow, [width, setWidth] = useSaved('width', 950), [wood, setWood] = useSaved('wood', 'White oak'),
    [cut, setCut] = useSaved('cut', 'flat'), [home, setHome] = useSaved('home', 'heated'), [made, setMade] = useSaved('made', 3),
    [month, setMonth] = useState(Number(today().slice(5, 7)) - 1)
  const it = WOODS.find(w => w[0] === wood) ?? WOODS[0], c = cut === 'flat' ? it[1] : it[2],
    air = (HOMES[home] ?? HOMES.heated)[1],
    wet = air.map(h => rest(h, home === 'porch' ? 10 : 20))
  const grow = wet.map(m => width * c * (m - wet[made])), top = Math.max(...grow), low = Math.min(...grow),
    at = grow[month],
    slot = Math.ceil((top - low) / 2) + 6
  const H = n ? 300 : 450
  return (
    <Col w="fill" minH={screen.height} pad={n ? [0, 0, 24, 0] : 0} gap={n ? 18 : 28}>
      <Draw w="fill" h={H} label="The table from above. Drag the lower edge for its width" cursor="grab" onDrag={e => setWidth(Math.max(300, Math.min(1400, Math.round((e.y - 34) / ((e.h - 90) / 1100) / 10) * 10)))}>
        {({ w, h }) => {
          const u = (h - 90) / 1100, mag = n ? 2.4 : 3, y0 = 34, x0 = n ? 16 : 48, x1 = w - (n ? 16 : 48),
            mid = y0 + width * u / 2,
            half = width * u / 2 + at * mag / 2, a = mid - half, b = mid + half, boards = Math.max(3, Math.round(width / 160)), s = (b - a) / boards
          return <>
            <Rect x={x0} y={a + 5} w={x1 - x0} h={b - a + 5} r={5} fill="#241d17" opacity={.16} />
            <Rect x={x0} y={a} w={x1 - x0} h={b - a} r={5} fill={it[3]} />
            {Array.from({ length: boards }, (_, i) => { const X = v => Math.max(x0, Math.min(x1, v)), y = a + i * s, W = x1 - x0, k = (i * 37 % 10) / 10, p = x0 + W * (.2 + k * .55)
              return <Fragment key={i}><Path d={cut === 'flat' ? [.12, .24, .36].map((q, j) => `M${x0} ${y + s * q}C${X(p - W * .1 * (3 - j))} ${y + s * q} ${X(p)} ${y + s * (.44 - j * .02)} ${X(p + 40 * (3 - j))} ${y + s * .5}C${p} ${y + s * (.56 + j * .02)} ${X(p - W * .1 * (3 - j))} ${y + s * (1 - q)} ${x0} ${y + s * (1 - q)}`).join('') + `M${X(p + 160)} ${y + s * .2}Q${X(p + 240)} ${y + s * .3} ${x1} ${y + s * .24}M${X(p + 160)} ${y + s * .8}Q${X(p + 240)} ${y + s * .7} ${x1} ${y + s * .78}` : [.12, .24, .37, .5, .62, .75, .88].map(q => `M${x0} ${y + s * q}H${x1}`).join('')} stroke={it[4]} strokeW={1.1} opacity={.7} />{i > 0 && <Line x1={x0} y1={y} x2={x1} y2={y} stroke={it[4]} strokeW={1.6} />}</Fragment> })}
            {[mid - width * u / 2, mid + width * u / 2].map(y => <Line key={y} x1={x0 - 14} y1={y} x2={x1 + 14} y2={y} stroke="accent" strokeW={1.5} dash={[6, 5]} />)}
            <Label x={x1} y={h - 14} anchor="end" size={13} color="muted">{`Red line: ${width} mm, as made in ${MONTHS[made]}. Movement drawn large.`}</Label>
          </>
        }}
      </Draw>
      <Row w="fill" wrap={n} align="start" gap={n ? 22 : 56} pad={n ? [18, 0] : [48, 0]}>
        <Col w={n ? 'fill' : 380} minW={280} gap={4}>
          <Text font="slab" weight={700} size={n ? 60 : 78} leading={.95}>{Math.abs(at) < .05 ? 'As made' : `${at > 0 ? '+' : '−'}${Math.abs(at).toFixed(1)} mm`}</Text>
          <Text size={17} color="muted">in {MONTHS[month]}, at {wet[month].toFixed(1)}% moisture in the wood</Text>
          <Text size={17} leading={1.5}>Over a year it travels {(top - low).toFixed(1)} mm. Fix the middle; give each edge screw a slot {slot} mm long.</Text>
        </Col>
        <Col grow minW={280} gap={6}>
          <Draw w="fill" h={150} label="The year. Tap a month" onPress={e => setMonth(Math.max(0, Math.min(11, Math.floor(e.x / e.w * 12))))} onDrag={e => setMonth(Math.max(0, Math.min(11, Math.floor(e.x / e.w * 12))))} cursor="pointer">
            {({ w }) => { const s = w / 12, y = v => 14 + (top - v) / Math.max(.1, top - low) * 92; return <>
              <Line x1={0} y1={y(0)} x2={w} y2={y(0)} stroke="accent" strokeW={1.5} dash={[6, 5]} />
              {grow.map((g, i) => <Fragment key={i}><Rect x={i * s + 2} y={Math.min(y(0), y(g))} w={s - 4} h={Math.max(3, Math.abs(y(g) - y(0)))} fill={i === month ? 'text' : it[3]} r={2} /><Label x={(i + .5) * s} y={142} anchor="center" size={12} weight={i === month ? 700 : 400} color={i === month ? 'text' : 'muted'}>{MONTHS[i]}</Label></Fragment>)}</> }}
          </Draw>
          <Row w="fill" gap={10} wrap><Select value={home} options={Object.entries(HOMES).map(([value, h]) => ({ value, label: h[0] }))} onChange={setHome} label="Where it stands" /><Button icon="hammer" onPress={() => setMade(month)}>Made in {MONTHS[month]}</Button></Row>
          <Row w="fill" gap={12} pad={[0, 4]}><Text>Width</Text><Slider label="Width of the top" value={width} min={300} max={1400} step={10} onChange={setWidth} /><Text weight={600} w={60} align="end">{width} mm</Text></Row>
        </Col>
        <Col w={n ? 'fill' : 236} minW={220} gap={12}>
          <Choice wide value={cut} options={[{ value: 'flat', label: 'Flat-sawn' }, { value: 'quarter', label: 'Quarter' }]} onChange={setCut} />
          <Grid cols={3} gap={8}>{WOODS.map(w => <Col key={w[0]} gap={3} onPress={() => setWood(w[0])} label={w[0]}><Col w="fill" h={n ? 34 : 26} radius={3} bg={w[3]} border={w[0] === wood ? 'text' : w[3]} borderW={2.5} /><Text size={12} weight={w[0] === wood ? 700 : 400} lines={1}>{w[0]}</Text></Col>)}</Grid>
        </Col>
      </Row>
    </Col>
  )
}
