export const page = { title: 'Skirt block', icon: 'scissors', about: 'A skirt pattern drafted to your waist and hip', style: {
  dark: false, colors: { bg: '#e8d9bd', surface: '#f4ebd7', raised: '#dac7a2', line: '#b89f74', text: '#33291c', muted: '#71603f', accent: '#cf2f4a', onAccent: '#fff6f0' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 18, card: 8 } } }
// European sizes: waist and hip in centimetres.
const SIZES = [[36, 66, 90], [38, 70, 94], [40, 74, 98], [42, 78, 102], [44, 82, 106], [46, 87, 111], [48, 92, 116]]
const HIP = 20
// A quarter skirt. The gap between waist and hip goes into the side seam and one or two darts; the back takes a little more.
const draft = (waist, hip, long, flare, back) => {
  const w = waist / 4 + (back ? -.5 : .5) + .25, h = hip / 4 + (back ? -.25 : .25) + .5,
    gap = h - w,
    side = Math.min(gap * (back ? .4 : .5), 4.5),
    dart = Math.max(0, gap - side), darts = dart < .5 ? [] : dart > 3 ? [dart / 2, dart / 2] : [dart], drop = back ? 1 : .6
  return { w, h, hem: h + flare, side, darts, long, drop, back }
}
const outline = (d, X, Y) => { const top = d.h - d.side; return `M${X(0)} ${Y(d.drop)}Q${X(top * .6)} ${Y(d.drop * .9)} ${X(top)} ${Y(-.7)}Q${X(d.h)} ${Y(HIP * .42)} ${X(d.h)} ${Y(HIP)}L${X(d.hem)} ${Y(d.long - (d.hem - d.h) * .12)}Q${X(d.hem * .5)} ${Y(d.long + .1)} ${X(0)} ${Y(d.long)}Z` }

function Piece({ d, nest, w, h, u, flip }) {
  const pad = 26, X = v => (flip ? w - pad - v * u : pad + v * u), Y = v => 34 + v * u,
    top = d.h - d.side
  return (
    <Draw w={w} h={h} label={d.back ? 'Back, half of it' : 'Front, half of it'}>
      {nest.map(({ size, d: q }, i) => <Fragment key={size}><Path d={outline(q, X, Y)} stroke="line" strokeW={1.3} dash={[[2, 5], [9, 5], [14, 4, 2, 4], [], [6, 6], [1, 6], [18, 6]][i]} /></Fragment>)}
      <Path d={outline(d, X, Y)} fill="#fffaf0/60" stroke="accent" strokeW={2.6} />
      {d.darts.map((k, i) => { const c = top * (d.darts.length === 1 ? .5 : [.36, .68][i]), len = (d.back ? 13 : 9.5) - i * 1.5, y = d.drop * .5; return <Path key={i} d={`M${X(c - k / 2)} ${Y(y)}L${X(c)} ${Y(len)}L${X(c + k / 2)} ${Y(y)}`} stroke="accent" strokeW={2} /> })}
      <Line x1={X(0)} y1={Y(HIP)} x2={X(d.h)} y2={Y(HIP)} stroke="text" strokeW={1} dash={[5, 5]} /><Label x={X(d.h * .5)} y={Y(HIP) - 7} anchor="center" size={13} color="muted">{`hip ${d.h.toFixed(1)}`}</Label>
      <Path d={`M${X(d.h * .5)} ${Y(d.long * .5)}V${Y(d.long * .84)}m-5 -9l5 9l5 -9M${X(d.h * .5)} ${Y(d.long * .5)}m-5 9l5 -9l5 9`} stroke="text" strokeW={1.6} />
      <Label x={X(d.h * .5) + (w > 260 ? 14 : 0)} y={Y(d.long * (w > 260 ? .66 : .91))} anchor={w > 260 ? 'start' : 'center'} size={n_(w)} font="didone" weight={700}>{d.back ? 'Back' : 'Front'}</Label><Label x={X(d.h * .5) + (w > 260 ? 14 : 0)} y={Y(d.long * (w > 260 ? .66 : .91)) + (w > 260 ? 20 : 14)} anchor={w > 260 ? 'start' : 'center'} size={13} color="muted">{d.back ? 'cut 2' : 'cut 1 on fold'}</Label>
      <Label x={X(d.hem * .5)} y={Y(d.long) + 19} anchor="center" size={13} color="muted">{`hem ${d.hem.toFixed(1)}`}</Label><Label x={X(top * .5)} y={18} anchor="center" size={13} color="muted">{`waist ${d.w.toFixed(1)} and darts`}</Label>
    </Draw>
  )
}
const n_ = w => (w > 260 ? 30 : 22)
export default function SkirtBlock() {
  const n = screen.narrow, [waist, setWaist] = useSaved('waist', 76),
    [hip, setHip] = useSaved('hip', 101),
    [long, setLong] = useSaved('length', 62),
    [flare, setFlare] = useSaved('flare', 4), [cloth, setCloth] = useSaved('cloth', 140)
  const hipOk = Math.max(hip, waist + 4), front = draft(waist, hipOk, long, flare, false),
    back = draft(waist, hipOk, long, flare, true),
    nest = b => SIZES.map(([size, w, h]) => ({ size, d: draft(w, h, long, flare, b) }))
  const byWaist = SIZES.reduce((a, b) => (Math.abs(b[1] - waist) < Math.abs(a[1] - waist) ? b : a))[0],
    byHip = SIZES.reduce((a, b) => (Math.abs(b[2] - hip) < Math.abs(a[2] - hip) ? b : a))[0]
  const h = n ? 400 : screen.height - 60,
    wide = n ? (screen.width - 24) / 2 : (screen.width - 440) / 2,
    u = Math.min((h - 70) / (long + 1), (wide - 34) / (30 + flare)), across = (front.hem + back.hem + 6) * 2,
    need = across <= cloth ? long + 14 : (long + 14) * 2 + 10
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch">
      <Row w={n ? 'fill' : screen.width - 390} minW={n ? screen.width : 0} gap={n ? 0 : 10} pad={n ? [12, 10] : [20, 26]} align="start"><Piece d={front} nest={nest(false)} w={wide} h={h} u={u} /><Piece d={back} nest={nest(true)} w={wide} h={h} u={u} flip /></Row>
      <Col grow minW={n ? screen.width : 280} bg="surface" pad={n ? [20, 24] : [32, 40]} gap={n ? 18 : 24}>
        <Text font="didone" weight={700} size={n ? 40 : 50} leading={1.02}>{byWaist === byHip ? `You are a ${byHip}` : `${byWaist} at the waist, ${byHip} at the hip`}</Text>
        <Text color="muted" size={16} leading={1.5}>{byWaist === byHip ? 'The red line is yours; the dotted ones are the shop sizes 36 to 48.' : 'So no shop pattern fits. The red line is yours; the dotted ones are sizes 36 to 48.'}</Text>
        <Col gap={14}>{[['Waist', waist, setWaist, 56, 110, 1], ['Hip', hip, setHip, 80, 130, 1], ['Length', long, setLong, 35, 95, 1], ['Flare at each seam', flare, setFlare, 0, 14, .5]].map(([l, v, set, a, b, s]) => <Col key={l} gap={4}><Row w="fill"><Text grow size={16}>{l}</Text><Text weight={600} size={16}>{v} cm</Text></Row><Slider label={l} value={v} min={a} max={b} step={s} onChange={set} color="text" /></Col>)}</Col>
        <Row w="fill"><Text grow size={16}>Cloth is wide</Text><Choice value={cloth} options={[{ value: 110, label: '110' }, { value: 140, label: '140' }, { value: 150, label: '150' }]} onChange={setCloth} /></Row>
        <Col gap={0} border="line" borders="t">{[['Buy', `${(Math.ceil(need / 5) * 5 / 100).toFixed(2)} m`], ['Darts, front', front.darts.map(d => d.toFixed(1)).join(' + ') || 'none'], ['Darts, back', back.darts.map(d => d.toFixed(1)).join(' + ') || 'none'], ['All the way round the hem', `${Math.round((front.hem + back.hem) * 2)} cm`]].map(([a, b]) => <Row key={a} w="fill" h={38} border="line" borders="b"><Text grow color="muted">{a}</Text><Text weight={600} size={16}>{b}</Text></Row>)}</Col>
        <Text size={14} color="muted" leading={1.5}>All in centimetres, with 3 cm of ease at the hip and 1 at the waist. Add 1.5 for seams and 4 for the hem, then sew it once in cheap cotton.</Text>
      </Col>
    </Row>
  )
}
