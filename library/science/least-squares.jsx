export const page = { title: 'Least squares', icon: 'trending-up', about: 'Lay a line by hand, then see the best one', style: {
  dark: false, colors: { bg: '#ffd4d9', surface: '#ffe4e7', raised: '#ffbfc7', line: '#f09aa6', text: '#3a0a1e', muted: '#80435a', accent: '#d3123f', onAccent: '#fff3f4' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 17, xl: 22, title: 32, hero: 80 }, radius: { control: 999, card: 0 } } }
export const samples = { './points': [[1.1, 2.6], [2, 2.2], [2.7, 4.1], [3.6, 3.4], [4.5, 5.6], [5.2, 4.6], [6.1, 6.9], [7, 5.8], [8.1, 7.9], [9, 7.1]].map(([x, y]) => ({ x, y })) }

function fit(p) {
  const n = p.length, mx = p.reduce((s, q) => s + q.x, 0) / n, my = p.reduce((s, q) => s + q.y, 0) / n
  const xx = p.reduce((s, q) => s + (q.x - mx) ** 2, 0), xy = p.reduce((s, q) => s + (q.x - mx) * (q.y - my), 0), yy = p.reduce((s, q) => s + (q.y - my) ** 2, 0)
  return n < 2 || !xx ? null : { m: xy / xx, c: my - xy / xx * mx, r2: yy ? xy * xy / xx / yy : 1, mx, my }
}
const miss = (p, l) => p.reduce((s, q) => s + (q.y - l.m * q.x - l.c) ** 2, 0)
const cut = v => Math.max(0, Math.min(10, Math.round(v * 20) / 20))

export default function LeastSquares() {
  const points = useRecords('./points')
  const [hand, setHand] = useSaved('hand', { left: 3.4, right: 6.2 })
  const [show, setShow] = useSaved('show', false)
  const [picked, setPicked] = useState(null)
  const grip = useRef(null)
  const n = screen.narrow, best = fit(points), mine = { m: (hand.right - hand.left) / 10, c: hand.left }, line = show && best ? best : mine
  const mineSum = miss(points, mine), bestSum = best ? miss(points, best) : 0, over = (mineSum + 0.001) / (bestSum + 0.001)
  const spot = e => ({ x: e.x / e.w * 10, y: 10 - e.y / e.h * 10 })
  const drag = e => {
    const at = spot(e)
    if (e.phase === 'start') {
      const near = points.map(p => [p.id, Math.hypot(p.x - at.x, p.y - at.y)]).sort((a, b) => a[1] - b[1])[0]
      grip.current = near && near[1] < 0.5 ? near[0] : at.x < 5 ? '<' : '>'
      if (near && near[1] < 0.5) setPicked(near[0])
    }
    if (grip.current === '<') setHand({ ...hand, left: cut(at.y) })
    else if (grip.current === '>') setHand({ ...hand, right: cut(at.y) })
    else if (grip.current && points.get(grip.current)) points.put(grip.current, { x: cut(at.x), y: cut(at.y) })
  }
  const press = e => { const at = spot(e), near = points.find(p => Math.hypot(p.x - at.x, p.y - at.y) < 0.4); if (near) setPicked(near.id === picked ? null : near.id); else if (points.length < 40) setPicked(points.add({ x: cut(at.x), y: cut(at.y) })) }
  const plot = ({ w, h }) => {
    const X = x => x / 10 * w, Y = y => h - y / 10 * h
    return (
      <>
        <Path d={Array.from({ length: 11 }, (_, i) => `M${X(i)} 0V${h}M0 ${Y(i)}H${w}`).join('')} stroke="line" strokeW={0.8} opacity={0.7} />
        {points.map(p => { const e = p.y - line.m * p.x - line.c, side = Math.abs(e) / 10 * h, left = p.x > 5; return <Rect key={p.id} x={left ? X(p.x) - side : X(p.x)} y={Y(Math.max(p.y, p.y - e))} w={side} h={side} fill="accent" opacity={0.24} /> })}
        <Path d={points.map(p => `M${X(p.x)} ${Y(p.y)}V${Y(line.m * p.x + line.c)}`).join('') || 'M0 0'} stroke="accent" strokeW={1.6} />
        <Line x1={0} y1={Y(mine.c)} x2={w} y2={Y(mine.c + mine.m * 10)} stroke="text" strokeW={show ? 1.4 : 3} dash={show ? [3, 6] : undefined} />
        {show && best && <Line x1={0} y1={Y(best.c)} x2={w} y2={Y(best.c + best.m * 10)} stroke="accent" strokeW={3.4} />}
        {[[0, mine.c], [w, mine.c + mine.m * 10]].map(([x, y]) => <Circle key={x} cx={x ? w - 13 : 13} cy={Y(y)} r={11} fill="bg" stroke="text" strokeW={3} />)}
        {points.map(p => <Circle key={p.id} cx={X(p.x)} cy={Y(p.y)} r={p.id === picked ? 10 : 7} fill="text" stroke="bg" strokeW={2} />)}
      </>
    )
  }
  const sel = picked && points.get(picked), sign = v => v < 0 ? '−' : '+'
  return (
    <Row w="fill" minH={screen.height} gap={n ? 22 : 52} pad={n ? 16 : [44, 40]} align="stretch" wrap={n}>
      <Col w={n ? '100%' : 720} border="text" borders="lb" borderW={3}><Draw w="fill" h={n ? 358 : 720} label="Drag points or the ends of the line; press to add a point" cursor="crosshair" onDrag={drag} onPress={press}>{plot}</Draw></Col>
      <Col grow={!n} w={n ? '100%' : undefined} gap={n ? 18 : 28} justify="between">
        <Col w="fill" gap={8}>
          <Text size={n ? 'lg' : 'xl'}>Your squares add up to</Text>
          <Text size={n ? 76 : 112} weight={700} leading={0.86} track={-4}>{mineSum.toFixed(1)}</Text>
          <Text size={n ? 'lg' : 'xl'} color="accent">{!best ? 'Two points are needed for a line.' : over < 1.02 ? 'Nobody can do much better.' : show ? `The best line gives ${bestSum.toFixed(1)}.` : over < 1.15 ? 'Very close to the best.' : `The best line has ${Math.round((1 - 1 / over) * 100)} % less.`}</Text>
        </Col>
        <Col w="fill" gap={12} pad={[0, 16]} border="text" borders="tb">
          <Row w="fill"><Text grow color="muted">Your line</Text><Text weight={600}>y = {mine.m.toFixed(2)}x {sign(mine.c)} {Math.abs(mine.c).toFixed(2)}</Text></Row>
          <Row w="fill"><Text grow color="muted">Best line</Text><Text weight={600} color="accent">{show && best ? `y = ${best.m.toFixed(2)}x ${sign(best.c)} ${Math.abs(best.c).toFixed(2)}` : 'hidden'}</Text></Row>
          <Row w="fill"><Text grow color="muted">Explained by x</Text><Text weight={600}>{best ? `${Math.round(best.r2 * 100)} %` : 'none'}</Text></Row>
        </Col>
        <Col w="fill" gap={12}>
          <Row gap={8} wrap><Button size="lg" kind="primary" onPress={() => setShow(!show)}>{show ? 'Hide the best line' : 'Show the best line'}</Button>
            {sel && <Button size="lg" kind="outline" icon="trash" onPress={() => { points.remove(picked); setPicked(null) }}>Point</Button>}</Row>
          <Text color="muted">{sel ? `This point is at ${sel.x.toFixed(2)}, ${sel.y.toFixed(2)}.` : 'Press an empty place to add a point. Drag a ring to tilt your line.'}</Text>
        </Col>
      </Col>
    </Row>
  )
}
