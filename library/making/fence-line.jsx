export const page = { title: 'Fence line', icon: 'flag', about: 'Pace out a paddock: posts, wire and hectares', style: {
  dark: false, colors: { bg: '#fbfaf5', surface: '#ffffff', raised: '#ecebe0', line: '#d3d1bf', text: '#1d2420', muted: '#646b60', accent: '#e4572e', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 4, card: 6 } } }
const STOCK = { Sheep: [4, 3, 'ewes', 10], Cattle: [2, 4, 'cows', 2], Horses: [3, 2.5, 'horses', 1.5], Deer: [8, 3.5, 'hinds', 9] }
const START = [[30, 44], [118, 26], [186, 58], [172, 112], [96, 126], [38, 98]]
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

export default function FenceLine() {
  const n = screen.narrow, [pts, setPts] = useSaved('corners', START),
    [stock, setStock] = useSaved('stock', 'Sheep'),
    [gates, setGates] = useSaved('gates', { 2: 3.6 }), [on, setOn] = useState(null), [grab, setGrab] = useState(null),
    [price, setPrice] = useSaved('prices', { post: 4.2, strainer: 24, wire: 62 })
  const W = screen.width, H = n ? 470 : screen.height,
    u = n ? W / 215 : Math.min((W - 330) / 215, H / 142),
    [strands, every, word, dense] = STOCK[stock] ?? STOCK.Sheep, X = v => v * u, Y = v => v * u + (n ? 0 : (H - 142 * u) / 2 - 20)
  const sides = pts.map((p, i) => [p, pts[(i + 1) % pts.length], len(p, pts[(i + 1) % pts.length])]),
    round = sides.reduce((s, e) => s + e[2], 0),
    area = Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0)) / 2,
    opening = Object.entries(gates).reduce((s, [i, g]) => s + (Number(i) < pts.length ? g : 0), 0)
  // A strainer at every corner, two at each gate, and one more in any side over 150 m.
  const strain = pts.length + Object.keys(gates).filter(i => Number(i) < pts.length).length * 2 + sides.reduce((s, e) => s + Math.floor(e[2] / 150), 0),
    posts = sides.reduce((s, [, , l], i) => s + Math.max(0, Math.ceil((l - (gates[i] ?? 0)) / every) - 1), 0), wire = (round - opening) * strands * 1.05,
    rolls = Math.ceil(wire / 200), cost = posts * price.post + strain * price.strainer + rolls * price.wire
  const at = e => [e.x / u, (e.y - (n ? 0 : (H - 142 * u) / 2 - 20)) / u]
  const move = e => { const p = at(e)
    if (e.phase === 'start') { const near = pts.findIndex(q => len(q, p) * u < 26); if (near >= 0) { setGrab(near); setOn({ corner: near }); return } const mid = sides.findIndex(([a, b]) => len([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], p) * u < 20); if (mid >= 0 && pts.length < 16) { setPts(pts.toSpliced(mid + 1, 0, p.map(Math.round))); setGates(Object.fromEntries(Object.entries(gates).map(([k, g]) => [Number(k) > mid ? Number(k) + 1 : k, g]))); setGrab(mid + 1); setOn({ corner: mid + 1 }) } }
    else if (grab !== null && pts[grab]) { setPts(pts.with(grab, [Math.max(4, Math.min(211, Math.round(p[0]))), Math.max(4, Math.min(138, Math.round(p[1])))])); if (e.phase === 'end') setGrab(null) } }
  const tap = e => { const p = at(e), c = pts.findIndex(q => len(q, p) * u < 26); if (c >= 0) { setOn({ corner: c }); return } const s = sides.findIndex(([a, b, l]) => { const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (l * l || 1))); return len(p, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]) * u < 16 }); setOn(s >= 0 ? { side: s } : null) }
  const dots = sides.map(([a, b, l]) => { const k = Math.max(1, Math.ceil(l / every)); return Array.from({ length: k - 1 }, (_, i) => `M${X(a[0] + (b[0] - a[0]) * (i + 1) / k)} ${Y(a[1] + (b[1] - a[1]) * (i + 1) / k)}h.1`).join('') }).join('')
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length,
    cy = pts.reduce((s, p) => s + p[1], 0) / pts.length
  const Price = ({ k, l, v, w }) => <Row w="fill" h={42} gap={8} border="line" borders="b"><Text w={46} weight={700} size={18}>{v}</Text><Text grow>{l}</Text><Text color="muted">€</Text><Entry label={`Price of ${l}`} w={46} align="end" value={String(price[k])} onChange={x => setPrice({ ...price, [k]: /^\d*\.?\d*$/.test(x) ? x : price[k] })} /></Row>
  return (
    <Col w="fill" minH={screen.height}>
      <Stack w="fill" h={H}>
        <Draw x={0} y={0} w={W} h={H} label="The paddock. Drag a corner, or the middle of a side to add one" cursor="grab" onDrag={move} onPress={tap}>
          <Path d={[0, 1, 2, 3, 4, 5, 6].map(i => `M0 ${H * (.02 + i * .17)}C${W * .2} ${H * (i * .17 - .1)} ${W * .34} ${H * (.13 + i * .16)} ${W * .55} ${H * (.05 + i * .15)}S${W * .86} ${H * (i * .19 - .08)} ${W} ${H * (.1 + i * .16)}`).join('')} stroke="#c9dcbc" strokeW={1.6} />
          <Poly closed points={pts.map(p => [X(p[0]), Y(p[1])])} fill="#b6d694/45" stroke="text" strokeW={2} />
          <Path d={dots} stroke="text" strokeW={6} />
          {sides.map(([a, b, l], i) => { const mx = X((a[0] + b[0]) / 2), my = Y((a[1] + b[1]) / 2), g = gates[i], dx = (b[0] - a[0]) / (l || 1), dy = (b[1] - a[1]) / (l || 1), s = (dy * ((a[0] + b[0]) / 2 - cx) - dx * ((a[1] + b[1]) / 2 - cy)) > 0 ? 1 : -1, G = Math.max(16, (g ?? 0) * u)
            return <Fragment key={i}>{on?.side === i && <Line x1={X(a[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(b[1])} stroke="accent" strokeW={5} />}
              {g && <><Line x1={mx - dx * G / 2} y1={my - dy * G / 2} x2={mx + dx * G / 2} y2={my + dy * G / 2} stroke="bg" strokeW={9} cap="butt" /><Line x1={mx - dx * G / 2} y1={my - dy * G / 2} x2={mx - dx * G / 2 - s * dy * G + dx * G * .3} y2={my - dy * G / 2 + s * dx * G + dy * G * .3} stroke="accent" strokeW={4} /></>}
              {!g && <Circle cx={mx} cy={my} r={7} fill="bg" stroke="text" strokeW={1.5} />}<Label x={mx + s * dy * (n ? 20 : 30)} y={my - s * dx * (n ? 17 : 24)} anchor="center" base="middle" size={n ? 12 : 15} weight={600}>{Math.round(l)}</Label></Fragment> })}
          {pts.map((p, i) => <Rect key={i} x={X(p[0]) - 8} y={Y(p[1]) - 8} w={16} h={16} fill={on?.corner === i ? 'accent' : 'text'} />)}
          <Label x={X(cx)} y={Y(cy) + 4} anchor="center" size={n ? 34 : 64} weight={700}>{`${(area / 1e4).toFixed(2)} ha`}</Label><Label x={X(cx)} y={Y(cy) + (n ? 24 : 36)} anchor="center" size={n ? 13 : 17} color="muted">{`${Math.round(round)} m round, room for ${Math.max(1, Math.floor(area / 1e4 * dense))} ${word}`}</Label>
          <Path d={`M${n ? 16 : 40} ${H - 20}v6h${50 * u}v-6`} stroke="text" strokeW={1.5} /><Label x={(n ? 16 : 40) + 50 * u + 8} y={H - 13} size={13}>50 m</Label>
        </Draw>
        {on && <Row x={n ? 12 : 40} y={n ? 12 : 32} w="hug" h={48} pad={[8, 0]} gap={8} bg="text" radius={6} color="bg"><Text weight={600}>{on.corner !== undefined ? `Corner ${on.corner + 1}` : `Side of ${Math.round(sides[on.side]?.[2] ?? 0)} m`}</Text>
          {on.corner !== undefined ? <Button size="sm" off={pts.length < 4} onPress={() => { setPts(pts.toSpliced(on.corner, 1)); setGates(Object.fromEntries(Object.entries(gates).filter(([k]) => Number(k) !== on.corner).map(([k, g]) => [Number(k) > on.corner ? Number(k) - 1 : k, g]))); setOn(null) }}>Take it out</Button> : <Button size="sm" onPress={() => { const g = { ...gates }; g[on.side] ? delete g[on.side] : (g[on.side] = 3.6); setGates(g) }}>{gates[on.side] ? 'No gate' : 'Put a gate'}</Button>}</Row>}
        {!n && <Col x={W - 316} y={32} w={284} gap={18}><Bill /></Col>}
      </Stack>
      {n && <Col w="fill" pad={[16, 18]} gap={18}><Bill /></Col>}
    </Col>
  )
  function Bill() { return <>
    <Text size={n ? 44 : 54} weight={700} leading={1} track={-2}>€{Math.round(cost).toLocaleString('en-GB')}</Text>
    <Grid cols={2} gap={6}>{Object.keys(STOCK).map(k => <Row key={k} h={40} justify="center" radius={4} bg={k === stock ? 'text' : 'raised'} onPress={() => setStock(k)} label={k}><Text weight={600} color={k === stock ? 'bg' : 'text'}>{k}</Text></Row>)}</Grid>
    <Col gap={0}><Price k="post" l={`posts, every ${every} m`} v={posts} /><Price k="strainer" l="strainers" v={strain} /><Price k="wire" l="rolls of 200 m" v={rolls} /></Col>
    <Text size="sm" color="muted" leading={1.5}>{strands} strands, {Math.round(wire)} m of wire with a twentieth over. {opening ? 'Drag a corner to move it, a ring to add one; tap a side for a gate.' : 'Tap a side to put a gate in it.'} Stocking is a rule of thumb for good summer grass.</Text></> }
}
