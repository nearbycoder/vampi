export const page = { title: 'Cable drop', icon: 'battery', about: 'How thick the copper must be so the lamp stays bright', style: {
  dark: true, colors: { bg: '#0f0d0c', surface: '#1a1614', raised: '#2a2320', line: '#43382f', text: '#f7ece0', muted: '#b39d89', accent: '#e58a4b', onAccent: '#1a0d04', good: '#9fce8b', bad: '#ff866b' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 22, card: 12 } } }
// Cross-sections in mm², and the largest fuse usually put before each when it runs in a wall or loom.
const SIZES = [[.75, 6], [1, 10], [1.5, 16], [2.5, 20], [4, 25], [6, 32], [10, 50], [16, 63], [25, 80], [35, 100], [50, 125], [70, 160]]
const USES = [['LED strip', 3], ['Water pump', 6], ['Fridge box', 8], ['Heater fan', 12], ['Inverter, 600 W', 55]]
const FUSES = [1, 2, 3, 5, 7.5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 125, 150]
const drop = (mm, I, m) => 2 * m * I * .0195 / mm

export default function CableDrop() {
  const n = screen.narrow, [V, setV] = useSaved('volts', 12), [I, setI] = useSaved('amps', 8),
    [m, setM] = useSaved('metres', 6),
    [part, setPart] = useSaved('allowed', 3), [own, setOwn] = useState(null)
  const least = SIZES.find(([a, f]) => drop(a, I, m) / V * 100 <= part && f >= I),
    size = own ?? least?.[0] ?? 70,
    max = SIZES.find(s => s[0] === size)[1], lost = drop(size, I, m), left = Math.max(0, V - lost), pc = lost / V * 100, ok = pc <= part && max >= I,
    fuse = FUSES.find(f => f >= I * 1.25 && f <= max) ?? FUSES.filter(f => f <= max).at(-1), heat = lost * I
  // Strands lie in rings about one in the middle.
  const strands = useMemo(() => { const out = [[0, 0]]; for (let r = 1; r <= 5; r++) for (let i = 0; i < r * 6; i++) { const a = i / (r * 6) * 2 * Math.PI + r * .3; out.push([Math.cos(a) * r * 2, Math.sin(a) * r * 2]) } return out }, [])
  const D = n ? 270 : 400, true_ = Math.sqrt(size * 4 / Math.PI),
    R = (n ? 58 : 84) + true_ * (n ? 6 : 9.5),
    glow = Math.max(0, Math.min(1, 1 - pc / 25))
  return (
    <Col w="fill" minH={screen.height} pad={n ? [18, 18] : [56, 40]} gap={n ? 20 : 30} justify="between">
      <Row w="fill" wrap={n} gap={n ? 10 : 56}>
        <Draw w={n ? screen.width - 36 : D} h={D} label={`${size} square millimetres of copper, cut across`}>
          {({ w }) => <><Circle cx={w / 2} cy={D / 2} r={R + (n ? 13 : 18)} fill="#8f1f1a" /><Circle cx={w / 2} cy={D / 2} r={R + 2} fill="#2b0d08" />
            {strands.map(([x, y], i) => <Circle key={i} cx={w / 2 + x * R / 11.4} cy={D / 2 + y * R / 11.4} r={R / 11.6} fill={{ from: '#f9c08d', to: '#b05a24', angle: 135 }} />)}</>}
        </Draw>
        <Col grow minW={280} gap={n ? 14 : 22}>
          <Col gap={0}><Row align="baseline" gap={12} w="hug"><Text size={n ? 88 : 148} weight={600} leading={.92} track={-4}>{size}</Text>
            <Text size={n ? 28 : 40} color="muted">mm²</Text></Row>
            <Text size={n ? 17 : 20} leading={1.4} color={ok ? 'text' : 'bad'}>{max < I ? `Too thin for ${I} A: it would run hot.` : ok ? `Loses ${lost.toFixed(2)} V, ${pc.toFixed(1)}% on the way.` : `Loses ${lost.toFixed(2)} V. That is ${pc.toFixed(1)}%, more than you allow.`} {fuse ? `Fuse it at ${fuse} A, close to the battery.` : ''}</Text></Col>
          <Row w="fill" gap={n ? 3 : 6} align="end">{SIZES.map(([a, f]) => { const fine = f >= I && drop(a, I, m) / V * 100 <= part, r = 6 + Math.sqrt(a) * (n ? 2 : 4); return <Col key={a} grow align="center" gap={7} h={n ? 62 : 90} justify="end" onPress={() => setOwn(a === own ? null : a)} label={`${a} mm²`}><Col w={r} h={r} radius={r / 2} bg={a === size ? 'accent' : fine ? '#8a5530' : 'raised'} />
            <Text size={n ? 12 : 14} weight={a === size ? 700 : 400} color={a === size ? 'accent' : fine ? 'text' : 'muted'}>{a}</Text></Col> })}</Row>
          {own && least && <Button kind="outline" onPress={() => setOwn(null)}>Back to the thinnest that will do</Button>}
        </Col>
      </Row>
      <Draw w="fill" h={n ? 120 : 150} label="The run from battery to lamp. Drag the lamp for the distance" cursor="grab" onDrag={e => setM(Math.max(1, Math.min(30, Math.round((e.x - 60) / (e.w - 130) * 58) / 2)))} onPress={e => setM(Math.max(1, Math.min(30, Math.round((e.x - 60) / (e.w - 130) * 58) / 2)))}>
        {({ w, h }) => { const x = 60 + m / 29 * (w - 130), y = h / 2; return <>
          <Path d={Array.from({ length: 7 }, (_, i) => `M${60 + i * 5 / 29 * (w - 130)} ${h - 14}v6`).join('')} stroke="line" strokeW={2} />
          {[72, 50, 30].map((r, i) => <Circle key={r} cx={x + 22} cy={y - 8} r={r} fill="#ffc46b" opacity={glow * [.08, .14, .3][i]} />)}
          <Line x1={48} y1={y - 12} x2={x} y2={y - 12} stroke="#c4392c" strokeW={2 + true_ * .8} cap="butt" />
            <Line x1={48} y1={y + 6} x2={x} y2={y + 6} stroke="#51443b" strokeW={2 + true_ * .8} cap="butt" />
          <Rect x={0} y={y - 32} w={50} h={56} r={6} fill="raised" stroke="line" />
            <Label x={25} y={y - 1} anchor="center" size={16} weight={600}>{`${V} V`}</Label>
          <Circle cx={x + 22} cy={y - 8} r={20} fill={glow > .5 ? '#ffe2ad' : '#8c6a42'} />
            <Label x={x + 22} y={y - 2} anchor="center" size={13} weight={700} color="#2a1505">{left.toFixed(1)}</Label>
            <Label x={x + 22} y={h - 6} anchor={x > w - 90 ? 'end' : 'center'} size={14} color="muted">{`${m} m`}</Label></> }}
      </Draw>
      <Grid cols={n ? 1 : 3} gap={n ? 18 : 48}>
        <Col gap={8}><Row w="fill"><Text grow color="muted">Current</Text><Text weight={600} size={18}>{I} A</Text></Row>
          <Slider label="Current" value={I} min={1} max={80} onChange={setI} />
          <Row wrap gap={14} w="fill">{USES.map(([l, a]) => <Text key={l} size={14} underline={a === I} color={a === I ? 'text' : 'muted'} onPress={() => { setI(a); setOwn(null) }}>{l}</Text>)}</Row></Col>
        <Col gap={12}><Row w="fill"><Text grow color="muted">Battery</Text>
          <Choice value={V} options={[12, 24, 48].map(v => ({ value: v, label: `${v} V` }))} onChange={setV} /></Row>
          <Row w="fill"><Text grow color="muted">May lose</Text>
            <Choice value={part} options={[3, 5, 10].map(v => ({ value: v, label: `${v}%` }))} onChange={setPart} /></Row></Col>
        <Text color="muted" leading={1.55} size={14}>{heat.toFixed(1)} W warm the cable instead of the lamp. The current goes there and back, so {m} m counts as {m * 2}. Rules of thumb for low-voltage vans and boats; mains wiring is for an electrician.</Text>
      </Grid>
    </Col>
  )
}
