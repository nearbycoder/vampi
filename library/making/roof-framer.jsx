export const page = { title: 'Roof framer', icon: 'home', about: 'Pull the ridge up and down; the rafters follow', style: {
  dark: false, colors: { bg: '#b9d3e0', surface: '#d9e8ef', raised: '#a3c2d2', line: '#7fa5b8', text: '#12283a', muted: '#38556a', accent: '#c8452b', onAccent: '#fff5ee' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 20, card: 14 } } }
// The least pitch each covering is commonly laid at.
const COVERS = [['Rubber sheet', 1, '#4a5157'], ['Standing seam metal', 5, '#6f8790'], ['Interlocking tile', 22.5, '#9c5a45'], ['Slate', 25, '#4f5b6b'], ['Plain clay tile', 35, '#b4553a'], ['Thatch', 45, '#b08c4c']]

export default function RoofFramer() {
  const n = screen.narrow
  const [span, setSpan] = useSaved('span', 6200), [ridge, setRidge] = useSaved('ridge', 2600),
    [long, setLong] = useSaved('length', 8400),
    [over, setOver] = useSaved('overhang', 400), [gap, setGap] = useSaved('centres', 400), [cover, setCover] = useSaved('cover', 'Plain clay tile')
  const half = span / 2, a = Math.atan(ridge / half), deg = a * 180 / Math.PI,
    rafter = (half + over) / Math.cos(a),
    pairs = Math.ceil(long / gap) + 1,
    area = 2 * rafter * long / 1e6, it = COVERS.find(c => c[0] === cover) ?? COVERS[4], fits = deg >= it[1]
  const W = n ? screen.width : screen.width, H = n ? 400 : screen.height - 250,
    u = Math.min((W - (n ? 40 : 420)) / (span + 2 * over), (H - 90) / 7400), cx = n ? W / 2 : W * .6, eave = H - 2700 * u, X = v => cx + v * u,
    Y = v => eave - v * u
  const drag = e => { const y = (eave - e.y) / u; setRidge(Math.max(100, Math.min(Math.round(half * 1.6 / 50) * 50, Math.round(y / 50) * 50))) }
  const facts = [['Rafter, tail and all', `${Math.round(rafter)} mm`], ['Plumb cut', `${deg.toFixed(1)}°`], ['Seat cut', `${(90 - deg).toFixed(1)}°`], ['Rafters', pairs * 2], ['Roof to cover', `${area.toFixed(1)} m²`], ['Rise in 12', (Math.tan(a) * 12).toFixed(1)]]
  const t = 150 / Math.cos(a), sun = n ? W - 54 : W - 130
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Stack w="fill" h={H}>
        <Draw x={0} y={0} w={W} h={H} label="A house in section. Drag the ridge" cursor="grab" onDrag={drag} onPress={drag}>
          <Circle cx={sun} cy={n ? 60 : 90} r={n ? 24 : 44} fill="#f7e2a4" />
          <Path d={`M0 ${H - 70}Q${W * .2} ${H - 150} ${W * .45} ${H - 60}T${W} ${H - 110}V${H}H0Z`} fill="#93b39a" />
            <Rect x={0} y={H - 22} w={W} h={22} fill="#5d7d63" />
          <Rect x={X(-half)} y={eave} w={span * u} h={2700 * u - 20} fill="#f6efe2" />
          <Rect x={X(-half + 700)} y={Y(-650)} w={1100 * u} h={1050 * u} fill="#8fb4c5" stroke="#fff" strokeW={5 * u * 20} />
            <Rect x={X(half - 1700)} y={Y(-600)} w={920 * u} h={2100 * u - 18} fill={it[2]} />
          <Poly closed points={[[X(-half), eave], [X(0), Y(ridge)], [X(half), eave]]} fill="#e5d3b4" />
          <Path d={[-.5, -.25, 0, .25, .5].map(k => `M${X(half * k)} ${eave}V${Y(ridge * (1 - Math.abs(k)))}`).join('') + `M${X(-half * .5)} ${eave - 0}L${X(0)} ${Y(ridge)}M${X(half * .5)} ${eave}L${X(0)} ${Y(ridge)}`} stroke="#a77d46" strokeW={Math.max(2, 60 * u)} cap="butt" />
          <Rect x={X(-half)} y={eave - 130 * u} w={span * u} h={130 * u} fill="#a77d46" />
          {[-1, 1].map(s => <Fragment key={s}><Poly closed points={[[X(0), Y(ridge + t)], [X(s * (half + over)), Y(ridge + t - (half + over) * Math.tan(a))], [X(s * (half + over)), Y(ridge - (half + over) * Math.tan(a))], [X(0), Y(ridge)]]} fill="#8d6431" />
            <Line x1={X(0)} y1={Y(ridge + t + 70)} x2={X(s * (half + over + 60))} y2={Y(ridge + t + 70 - (half + over + 60) * Math.tan(a))} stroke={it[2]} strokeW={Math.max(5, 130 * u)} cap="butt" /></Fragment>)}
          <Arc cx={X(-half)} cy={eave} r={920 * u} from={-deg} to={0} stroke="accent" strokeW={2.5} />
          <Circle cx={X(0)} cy={Y(ridge + t)} r={13} fill="accent" stroke="#fff" strokeW={3} />
          <Path d={`M${X(half) + 26} ${eave}V${Y(ridge)}m-5 0h10M${X(half) + 21} ${eave}h10`} stroke="text" strokeW={1.5} opacity={n ? 0 : 1} />{!n && <Label x={X(half) + 38} y={Y(ridge / 2)} base="middle" size={15} weight={600}>{`${ridge}`}</Label>}
        </Draw>
        <Col x={n ? 18 : 48} y={n ? 16 : 40} w={n ? 240 : 460} gap={n ? 0 : 6}>
          <Text size={n ? 76 : 148} weight={600} leading={.92} track={-4}>{deg.toFixed(n ? 0 : 1)}°</Text>
          <Text size={n ? 14 : 18} weight={500} color={fits ? 'text' : '#8e2413'}>{fits ? `Steep enough for ${cover.toLowerCase()}` : `${cover} wants ${it[1]}° or more`}</Text>
        </Col>
      </Stack>
      <Row w="fill" wrap={n} align="start" gap={n ? 20 : 44} pad={n ? 18 : [48, 26]}>
        <Col w={n ? 'fill' : 330} minW={280} gap={6}>
          {[['Span', span, setSpan, 2400, 12000, 100], ['Length of roof', long, setLong, 2000, 20000, 100], ['Overhang', over, setOver, 0, 900, 50]].map(([l, v, set, min, max, step]) => <Row key={l} w="fill" gap={12}><Text w={104} size={14}>{l}</Text>
            <Slider label={l} value={v} min={min} max={max} step={step} onChange={set} />
              <Text w={44} align="end" weight={600}>{(v / 1000).toFixed(v < 1000 ? 2 : 1)}</Text></Row>)}
          <Row w="fill" gap={12} pad={[0, 4]}><Text grow size={14}>Rafters every</Text>
            <Choice value={gap} options={[400, 450, 600].map(v => ({ value: v, label: `${v}` }))} onChange={setGap} /></Row>
        </Col>
        <Grid grow minW={280} cols={n ? 2 : 3} gap={n ? 14 : [20, 18]}>{facts.map(([l, v]) => <Col key={l} gap={2}><Text size={n ? 24 : 27} weight={600} leading={1.1}>{v}</Text>
          <Text size={14} color="muted">{l}</Text></Col>)}</Grid>
        <Col w={n ? 'fill' : 230} minW={220} gap={2}>{COVERS.map(([l, m, c]) => <Row key={l} w="fill" h={n ? 40 : 25} gap={10} onPress={() => setCover(l)} label={l} opacity={deg >= m ? 1 : .55}><Col w={18} h={14} radius={3} bg={c} />
          <Text grow size={14} weight={l === cover ? 700 : 400}>{l}</Text><Text size={14} color="muted">{m}°</Text></Row>)}</Col>
      </Row>
    </Col>
  )
}
