export const page = { title: 'Arch stones', icon: 'building', about: 'Pull up the crown of an arch and get the stones for it', style: {
  dark: false, colors: { bg: '#f6cdb4', surface: '#fbe3d3', raised: '#eab799', line: '#c98d6b', text: '#33201c', muted: '#7a4d3e', accent: '#8a2f3c', onAccent: '#fff2ea' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 20, card: 10 }, sizes: { sm: 14, md: 16, lg: 19 } } }
const TONES = ['#e7d8b8', '#dccaa4', '#efe2c6', '#d3bf97', '#e2d0ab']

export default function ArchVoussoirs() {
  const n = screen.narrow, [span, setSpan] = useSaved('span', 1800),
    [rise, setRise] = useSaved('rise', 620),
    [ring, setRing] = useSaved('ring', 300),
    [count, setCount] = useSaved('stones', 13), [joint, setJoint] = useSaved('joint', 8), [on, setOn] = useState(null)
  // One circle goes through both springings and the crown.
  const h = Math.min(rise, span / 2), R = (span * span / 4 + h * h) / (2 * h),
    half = Math.asin(Math.min(1, span / 2 / R)), arc = 2 * half * R,
    step = 2 * half / count, foot = step * R - joint, head = step * (R + ring) - joint, tall = Math.sqrt(Math.max(0, (R + ring) ** 2)) - R,
    heavy = foot > 0 ? (foot + head) / 2 * ring * 225 * 2.3e-6 : 0
  const kind = h >= span / 2 - 1 ? 'A round arch' : h / span > .28 ? 'A segmental arch' : h / span > .12 ? 'A low arch' : 'Nearly flat',
    push = span / (8 * h) * 100, even = count % 2 === 0
  const W = n ? screen.width : screen.width, H = n ? 400 : 510,
    u = Math.min((W - (n ? 24 : 520)) / (span + 2 * ring + 500), (H - 70) / (span / 2 + ring + 700)), cx = n ? W / 2 : W * .6, spring = H - 700 * u,
    cy = spring + (R - h) * u, ink = 'text'
  const at = (a, q) => [cx + Math.sin(a) * q * u, cy - Math.cos(a) * q * u],
    stones = Array.from({ length: count }, (_, i) => { const a = -half + i * step, g = joint / 2, p = at(a + g / R, R), q = at(a + g / (R + ring), R + ring), s = at(a + step - g / (R + ring), R + ring), e = at(a + step - g / R, R); return `M${p.join(' ')}L${q.join(' ')}A${(R + ring) * u} ${(R + ring) * u} 0 0 1 ${s.join(' ')}L${e.join(' ')}A${R * u} ${R * u} 0 0 0 ${p.join(' ')}Z` })
  const drag = e => setRise(Math.max(100, Math.min(Math.round(span / 20) * 10, Math.round((spring - e.y) / u / 10) * 10)))
  const course = 210,
    wall = Array.from({ length: Math.ceil((H / u) / course) + 1 }, (_, r) => { const y = H - (r + 1) * course * u; return `M0 ${y}H${W}` + Array.from({ length: Math.ceil(W / (430 * u)) + 2 }, (_, i) => `M${(i + (r % 2 ? .5 : 0)) * 430 * u - 60} ${y}v${course * u}`).join('') }).join(''),
    pick = Math.min(count - 1, on ?? Math.floor(count / 2)), [k0, k1] = [Math.max(1, foot), Math.max(1, head)], tu = (n ? 110 : 130) / Math.max(ring, k1)
  const Row_ = ({ l, v, set, a, b, s }) => <Row w="fill" gap={12} h={n ? 40 : 32}><Text w={92}>{l}</Text><Slider label={l} value={v} min={a} max={b} step={s} onChange={set} />
    <Text w={46} align="end" weight={600}>{v}</Text></Row>
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Stack w="fill" h={H}>
        <Draw x={0} y={0} w={W} h={H} label="The arch. Drag its crown up or down" cursor="grab" onDrag={drag} onPress={e => { const i = Math.floor((Math.atan2(e.x - cx, cy - e.y) + half) / step), q = Math.hypot(e.x - cx, cy - e.y) / u; if (q > R && q < R + ring && i >= 0 && i < count) setOn(i) }}>
          <Rect x={0} y={0} w={W} h={H} fill="#e3b195" /><Path d={wall} stroke="#c98d6b" strokeW={1.4} opacity={.6} />
          <Path d={`M${at(-half, R).join(' ')}A${R * u} ${R * u} 0 0 1 ${at(half, R).join(' ')}V${H}H${at(-half, R)[0]}Z`} fill={{ from: '#5c3b45', to: '#f0a27a', angle: 180 }} />
          {stones.map((d, i) => <Path key={i} d={d} fill={i === pick ? '#8a2f3c' : TONES[(i * 7) % 5]} stroke="#8c6a4c" strokeW={1} />)}
          {[-1, 1].map(s => [0, 1, 2].map(i => <Rect key={`${s}${i}`} x={s < 0 ? cx - (span / 2 + ring) * u : cx + span / 2 * u} y={spring + (i * 233 + 6) * u} w={ring * u} h={221 * u} fill={TONES[(i + s + 2) % 5]} stroke="#8c6a4c" strokeW={1} />))}
          <Line x1={at(-half, R)[0]} y1={spring} x2={at(half, R)[0]} y2={spring} stroke="#fff2ea" strokeW={1.5} dash={[7, 6]} />
            <Label x={cx} y={spring + 24} anchor="center" size={16} color="#fff2ea" weight={600}>{`${span}`}</Label>
          <Line x1={cx} y1={spring} x2={cx} y2={spring - h * u} stroke="#fff2ea" strokeW={1.5} dash={[7, 6]} />{h * u > 50 && <Label x={cx + 10} y={spring - h * u * .45} size={16} color="#fff2ea" weight={600}>{Math.round(h)}</Label>}
          <Circle cx={cx} cy={spring - h * u} r={11} fill="#fff2ea" stroke="#8a2f3c" strokeW={4} />
        </Draw>
        {!n && <Col x={48} y={40} w={370} gap={10}><Text size={50} weight={600} leading={1} track={-1}>{kind}</Text>
          <Text size={18} leading={1.45} color={ink}>struck with a radius of {Math.round(R)} mm, in {count} stones of one shape.</Text></Col>}
      </Stack>
      <Row w="fill" wrap={n} align="center" gap={n ? 18 : 52} pad={n ? [16, 18] : [48, 28]}>
        {n && <Text size={36} weight={600} leading={1} minW={280} grow>{kind}, radius {Math.round(R)}</Text>}
        <Row w={n ? 'fill' : 330} minW={280} gap={18}>
          <Draw w={150} h={176} label="One stone, as a template"><Path d={`M${75 - k1 * tu / 2} 22H${75 + k1 * tu / 2}L${75 + k0 * tu / 2} ${22 + ring * tu}H${75 - k0 * tu / 2}Z`} fill="#8a2f3c" />
            <Label x={75} y={15} anchor="center" size={15} weight={600}>{head.toFixed(0)}</Label><Label x={75} y={22 + ring * tu + 19} anchor="center" size={15} weight={600}>{foot.toFixed(0)}</Label>
            <Label x={75} y={22 + ring * tu / 2} anchor="center" base="middle" size={15} weight={600} color="#fff2ea">{tall.toFixed(0)}</Label></Draw>
          <Col grow gap={4}><Text weight={600}>{pick === Math.floor(count / 2) && !even ? 'The keystone' : `Stone ${pick + 1}`}</Text>
            <Text color="muted" leading={1.45}>{foot < 20 ? 'Too thin at the foot. Use fewer stones.' : `${Math.round(heavy)} kg at 225 deep. Bevel each side by ${(step / 2 * 180 / Math.PI).toFixed(1)}°.`}</Text></Col>
        </Row>
        <Col grow minW={280} gap={0}><Row_ l="Span" v={span} set={setSpan} a={600} b={4000} s={50} /><Row_ l="Rise" v={Math.round(h)} set={setRise} a={100} b={Math.round(span / 20) * 10} s={10} />
          <Row_ l="Ring" v={ring} set={setRing} a={100} b={600} s={10} /><Row_ l="Joint" v={joint} set={setJoint} a={3} b={15} s={1} /></Col>
        <Col w={n ? 'fill' : 300} minW={270} gap={12}><Row w="fill"><Text grow>Stones</Text><Stepper value={count} min={5} max={41} step={2} onChange={v => { setCount(v); setOn(null) }} /></Row>
          <Text color={push > 90 ? 'accent' : 'text'} leading={1.45}>It pushes outwards with {Math.round(push)}% of the weight on it. {push > 90 ? 'It needs heavy walls or a tie.' : 'Give it solid wall on both sides.'}</Text>
          <Text size={14} color="muted" leading={1.4}>Formwork along the curve: {Math.round(arc)} mm. A rule of thumb, no engineer’s sum.</Text></Col>
      </Row>
    </Col>
  )
}
