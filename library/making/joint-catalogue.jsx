export const page = { title: 'Joint catalogue', icon: 'book', about: 'Nine ways to join wood, in the manner of 1910', style: {
  dark: false, colors: { bg: '#f3ead6', surface: '#faf4e6', raised: '#e6d9bc', line: '#8f7e60', text: '#1f1a14', muted: '#665842', accent: '#8a2b1c', onAccent: '#faf4e6' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 0, card: 0 }, sizes: { sm: 14, md: 16, lg: 19 } } }

// Timbers are prisms standing on a floor plan: a list of corners, a foot and a height. A hole is a dark patch on the right-hand face.
const box = (x, y, z, w, d, h) => ({ p: [[x, y], [x + w, y], [x + w, y + d], [x, y + d]], z, h })
const hole = (x, y, z, d, h) => ({ hole: [[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]] })
const tails = (x, z, t, w, k) => Array.from({ length: k }, (_, i) => { const u = w / k, a = i * u + u * .24, b = (i + 1) * u - u * .24; return { p: [[x, a], [x + t, a - u * .13], [x + t, b + u * .13], [x, b]], z, h: t } })
const pins = (x, z, t, w, k) => Array.from({ length: k + 1 }, (_, i) => { const u = w / k, a = Math.max(0, i * u - u * .24), b = Math.min(w, i * u + u * .24); return { p: [[x, a], [x + t, Math.max(0, a + (i ? u * .13 : 0))], [x + t, Math.min(w, b - (i < k ? u * .13 : 0))], [x, b]], z, h: t } })
const post = [box(0, 0, -42, 22, 22, 104)]
const JOINTS = [
  { name: 'Butt', use: 'frame', hand: 1, power: 1, bears: 1, parts: [...post, box(40, 2, 8, 60, 18, 26)], say: 'Glue holds end grain poorly, so add screws or a block.', rule: 'Screw to go two and a half times the thickness it holds.' },
  { name: 'Dowelled', use: 'frame', hand: 1, power: 1, bears: 2, parts: [...post, hole(22, 9, 12, 5, 5), hole(22, 9, 26, 5, 5), box(40, 9, 12, 18, 4, 4), box(40, 9, 26, 18, 4, 4), box(58, 2, 6, 52, 18, 30)], say: 'Pegs in matched holes. Quick with a jig, and quite hidden.', rule: 'Dowel a third as thick as the wood; holes 2 mm deeper than the peg.' },
  { name: 'Mortise and tenon', use: 'frame', hand: 3, power: 2, bears: 4, parts: [...post, hole(22, 7, 10, 8, 22), box(42, 7, 10, 20, 8, 22), box(62, 1, 4, 52, 20, 34)], say: 'For doors, tables and chairs. The shoulders hide the edge.', rule: 'Tenon a third of the thickness, and as deep as two thirds of the post.' },
  { name: 'Bridle', use: 'frame', hand: 2, power: 2, bears: 4, parts: [box(0, 0, -42, 22, 22, 60), box(0, 0, 18, 22, 7, 30), box(0, 15, 18, 22, 7, 30), box(40, 7, 18, 22, 8, 30), box(62, 0, 18, 48, 22, 30)], say: 'An open mortise at a corner, made with a saw.', rule: 'Three equal thirds: cheek, tongue, cheek.' },
  { name: 'Corner halving', use: 'frame', hand: 1, power: 1, bears: 2, parts: [box(-34, 0, 0, 60, 26, 20), box(26, 0, 0, 26, 26, 10), box(26, 0, 34, 26, 26, 10), box(26, 26, 24, 26, 44, 20)], say: 'Each timber gives up half its thickness.', rule: 'Half from each.' },
  { name: 'Mitred', use: 'frame', hand: 2, power: 1, bears: 1, parts: [{ p: [[-40, 0], [40, 0], [14, 26], [-40, 26]], z: 0, h: 16 }, { p: [[58, 8], [58, 80], [32, 80], [32, 34]], z: 0, h: 16 }], say: 'Shows no end grain, holds little. For picture frames and mouldings.', rule: 'Halve the angle of the corner. Add a spline or a key for strength.' },
  { name: 'Through dovetail', use: 'box', hand: 4, power: 3, bears: 4, parts: [box(0, 0, -56, 12, 66, 56), ...pins(0, 0, 12, 66, 3), ...tails(0, 34, 12, 66, 3), box(12, 0, 34, 62, 66, 12)], say: 'Cannot be pulled apart along the tails: for drawers.', rule: 'Slope 1 in 6 for softwood, 1 in 8 for hardwood.' },
  { name: 'Housing', use: 'shelf', hand: 2, power: 1, bears: 3, parts: [box(0, 0, -40, 14, 70, 104), hole(14, 0, 8, 70, 11), box(38, 0, 8, 62, 70, 11)], say: 'A groove for a shelf to stand in. Carries weight, but glue alone will not hold it in.', rule: 'A third of the way into the upright, never past half.' },
  { name: 'Tongue and groove', use: 'panel', hand: 2, power: 1, bears: 2, parts: [box(-44, 0, 0, 54, 78, 16), hole(10, 0, 5, 78, 6), box(30, 0, 5, 9, 78, 6), box(39, 0, 0, 54, 78, 16)], say: 'For floors and backs. Left dry, so that each board may swell.', rule: 'Tongue a third as thick as the board. Glue nothing across a floor.' },
]
const USES = [['all', 'Every joint'], ['frame', 'For frames'], ['box', 'For boxes'], ['shelf', 'For shelves'], ['panel', 'For wide boards']]

function Plate({ joint, w, h }) {
  const flat = joint.parts.flatMap(q => q.hole ?? q.p.flatMap(([x, y]) => [[x, y, q.z], [x, y, q.z + q.h]])).map(([x, y, z]) => [(x - y) * .866, (x + y) * .5 - z])
  const xs = flat.map(p => p[0]), ys = flat.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0, H = Math.max(...ys) - y0, k = Math.min((w - 20) / W, (h - 16) / H)
  const at = (x, y, z) => [(w - W * k) / 2 + ((x - y) * .866 - x0) * k, (h - H * k) / 2 + ((x + y) * .5 - z - y0) * k]
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], line = (a, b) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`
  const hatch = (f, gap) => { const m = Math.min(26, Math.floor(Math.hypot(f[3][0] - f[0][0], f[3][1] - f[0][1]) / gap)); return Array.from({ length: Math.max(0, m - 1) }, (_, i) => line(mix(f[0], f[3], (i + 1) / m), mix(f[1], f[2], (i + 1) / m))).join('') }
  return (
    <Draw w={w} h={h} label={`${joint.name} joint`}>
      {joint.parts.map((q, i) => {
        if (q.hole) return <Poly key={i} closed points={q.hole.map(p => at(...p))} fill="text" />
        const { p, z, h: t } = q, sides = p.map((a, j) => [a, p[(j + 1) % p.length]]).filter(([a, b]) => (b[1] - a[1]) - (b[0] - a[0]) > .01).map(([a, b]) => ({ f: [at(...a, z + t), at(...b, z + t), at(...b, z), at(...a, z)], dark: Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) }))
        return <Fragment key={i}>
          {sides.map(({ f, dark }, j) => <Fragment key={j}><Poly closed points={f} fill={dark ? '#e3d5b4' : '#f0e5ca'} stroke="text" strokeW={1.2} /><Path d={dark ? hatch(f, 4.5) : hatch(f, 11)} stroke="text" strokeW={dark ? .8 : .45} /></Fragment>)}
          <Poly closed points={p.map(c => at(...c, z + t))} fill="#fbf5e5" stroke="text" strokeW={1.2} />
        </Fragment> })}
    </Draw>
  )
}
const Marks = ({ n }) => <Row w="hug" gap={3}>{[1, 2, 3, 4].map(i => <Col key={i} w={9} h={9} bg={i <= n ? 'text' : undefined} border="text" borderW={1} />)}</Row>

export default function JointCatalogue() {
  const [use, setUse] = useSaved('use', 'all'), [by, setBy] = useSaved('by', 'hand'), [on, setOn] = useSaved('joint', 'Mortise and tenon'), n = screen.narrow
  const shown = JOINTS.filter(j => use === 'all' || j.use === use).sort((a, b) => a[by] - b[by]), it = shown.find(j => j.name === on) ?? shown[0], no = JOINTS.indexOf(it) + 1, side = n ? screen.width - 40 : 430, cell = n ? (screen.width - 40) / 2 : (screen.width - 96 - 430 - 48) / 3
  const plate = (
    <Col w={side} gap={12} align="center">
      <Row w="fill"><Text italic grow>Fig. {no}</Text><Text italic color="muted">{USES.find(u => u[0] === it.use)[1].toLowerCase()}</Text></Row>
      <Plate joint={it} w={side} h={n ? 230 : 300} />
      <Text font="didone" size={34} weight={700} align="center" leading={1.1}>{it.name}</Text>
      <Text size={17} leading={1.5} align="center">{it.say}</Text>
      <Text italic color="accent" size={17} align="center" leading={1.4}>{it.rule}</Text>
      <Row gap={22} w="hug" pad={[0, 6]}>{[['Strength', it.bears], ['Labour, by hand', it.hand], ['By machine', it.power]].map(([a, v]) => <Col key={a} w="hug" align="center" gap={6}><Marks n={v} /><Text size="sm" color="muted">{a}</Text></Col>)}</Row>
    </Col>)
  return (
    <Col w="fill" minH={screen.height} pad={n ? [20, 22] : [48, 32]} gap={n ? 16 : 20}>
      <Col w="fill" align="center" gap={6} pad={[0, 0, 12, 0]} border="text" borders="b" borderW={3}>
        <Text upper track={3} size="sm">For joiners, cabinet-makers and amateurs</Text>
        <Text font="didone" weight={900} size={n ? 38 : 58} leading={1.02} align="center">Catalogue of Joints</Text>
      </Col>
      <Row w="fill" wrap gap={18} justify={n ? 'start' : 'center'}>
        {USES.map(([id, l]) => <Text key={id} size={17} italic={use === id} underline={use === id} color={use === id ? 'accent' : 'text'} onPress={() => setUse(id)}>{l}</Text>)}
        <Text size={17} color="muted" onPress={() => setBy(by === 'hand' ? 'power' : 'hand')} label="Change the order">Easiest first, {by === 'hand' ? 'by hand' : 'by machine'}</Text>
      </Row>
      {n && plate}
      <Row w="fill" gap={48} align="start">
        {!n && plate}
        <Grid grow cols={n ? 2 : 3} gap={0} w="fill">
          {shown.map(j => <Col key={j.name} pad={[4, 10]} gap={2} align="center" bg={j === it ? 'raised' : undefined} border="line" borders="b" onPress={() => setOn(j.name)} label={j.name} hover={{ bg: 'surface' }}>
            <Plate joint={j} w={cell - 14} h={n ? 96 : 100} /><Text size={15} weight={j === it ? 600 : 400} lines={1}>{j.name}</Text></Col>)}
        </Grid>
      </Row>
    </Col>
  )
}
