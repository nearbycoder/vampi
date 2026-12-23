export const page = { title: 'Bike fit', icon: 'bike', about: 'Move the saddle, see the knee', style: {
  dark: false, colors: { bg: '#e7ecef', surface: '#f7f9fa', raised: '#d5dde2', line: '#a9b7c0', text: '#122029', muted: '#516470', accent: '#0f766e', onAccent: '#ffffff', warn: '#b45309' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { sm: 13, md: 14 }, radius: { control: 6, card: 8 } } }
const FITS = { Endurance: { saddle: 735, back: 60, stem: 90, drop: 20 }, Race: { saddle: 745, back: 50, stem: 110, drop: 80 } }
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI
// Where two bones of length a and b meet between p and q. `side` picks which way it bends.
const joint = (p, q, a, b, side) => { const d = Math.min(a + b - 0.5, Math.hypot(q[0] - p[0], q[1] - p[1])), t = Math.atan2(q[1] - p[1], q[0] - p[0]), k = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))); return [p[0] + a * Math.cos(t + side * k), p[1] + a * Math.sin(t + side * k)] }
const angle = (a, b, c) => deg(Math.acos(Math.max(-1, Math.min(1, ((a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1])) / (Math.hypot(a[0] - b[0], a[1] - b[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]))))))

// Everything in millimetres from the bottom bracket, x forward and y up.
const pose = (f, body) => {
  const seat = [-f.back - f.saddle * Math.cos(rad(74)) * 0.72, f.saddle * 0.965], leg = body.inseam, arm = body.height * 0.335, back = body.height * 0.295
  const hip = [seat[0] + 25, seat[1] + 55], hands = [395 + f.stem * 0.96, 560 + 60 - f.drop + f.stem * 0.1], foot = [-38, -170 * 0.98], ankle = [foot[0] - 105, foot[1] + 95]
  const knee = joint(hip, ankle, leg * 0.53, leg * 0.515, 1), shoulder = joint(hip, hands, back * 1.02, arm * 0.96, 1), elbow = joint(shoulder, hands, arm * 0.5, arm * 0.52, -1)
  return { seat, hip, hands, foot, ankle, knee, shoulder, elbow, bend: 180 - angle(hip, knee, ankle), lean: deg(Math.atan2(shoulder[1] - hip[1], shoulder[0] - hip[0])), reach: angle(hip, shoulder, hands) }
}

export default function BikeFit() {
  const [fit, setFit] = useSaved('fit', FITS.Endurance)
  const [body, setBody] = useSaved('body', { height: 1780, inseam: 830 })
  const [kept, setKept] = useSaved('kept', [])
  const [held, setHeld] = useState(null)
  const small = screen.narrow, p = pose(fit, body), W = small ? screen.width : screen.width - 380, H = small ? 400 : screen.height, k = Math.min(W / 1750, H / 2080), ox = W * 0.47, oy = H - (small ? 24 : 50) - 335 * k
  const X = v => ox + v * k, Y = v => oy - v * k, P = ([x, y]) => [X(x), Y(y)], set = (key, v) => { const [, , a, b] = PARTS.find(q => q[0] === key); setFit({ ...fit, [key]: Math.round(Math.max(a, Math.min(b, v))) }) }
  const PARTS = [['saddle', 'Saddle height', 640, 840], ['back', 'Saddle back', 20, 100], ['stem', 'Stem', 60, 140], ['drop', 'Bar drop', 0, 130]]
  const line = (pts, w, c) => <Poly points={pts.map(P)} stroke={c} strokeW={w} />
  const kneeOk = p.bend >= 25 && p.bend <= 35, leanOk = p.lean >= 32 && p.lean <= 50, reachOk = p.reach >= 72 && p.reach <= 95
  const drag = e => { if (e.phase === 'start') return setHeld(Math.hypot(e.x - X(p.seat[0]), e.y - Y(p.seat[1])) < 60 ? 'seat' : Math.hypot(e.x - X(p.hands[0]), e.y - Y(p.hands[1])) < 60 ? 'bar' : null)
    if (held === 'seat') setFit({ ...fit, saddle: Math.round(Math.max(640, Math.min(840, (oy - e.y) / k / 0.965))) }); if (held === 'bar') setFit({ ...fit, stem: Math.round(Math.max(60, Math.min(140, ((e.x - ox) / k - 395) / 0.96))), drop: Math.round(Math.max(0, Math.min(130, 620 - (oy - e.y) / k))) }); if (e.phase === 'end') setHeld(null) }
  const wheels = [[-405, 70], [590, 70]], head = [370, 560], low = [405, 455], seatTop = [-160, 520]
  const drawing = (
    <Draw w={W} h={H} onDrag={drag} label="Bike and rider. Drag the saddle or the bars" cursor="grab">
      <Line x1={0} x2={W} y1={Y(-270)} y2={Y(-270)} stroke="line" strokeW={1.5} />
      {wheels.map(([x, y]) => <Fragment key={x}><Circle cx={X(x)} cy={Y(y)} r={336 * k} stroke="text" strokeW={22 * k} /><Circle cx={X(x)} cy={Y(y)} r={312 * k} stroke="line" strokeW={3} /><Circle cx={X(x)} cy={Y(y)} r={14 * k} fill="text" /></Fragment>)}
      {line([[0, 0], seatTop, head, low, [0, 0]], 30 * k, 'accent')}{line([seatTop, wheels[0], [0, 0]], 18 * k, 'accent')}{line([low, wheels[1]], 24 * k, 'accent')}
      {line([seatTop, [p.seat[0] + 20, p.seat[1] - 24]], 20 * k, 'text')}{line([[p.seat[0] - 95, p.seat[1] + 8], [p.seat[0] + 30, p.seat[1]], [p.seat[0] + 165, p.seat[1] - 6]], 28 * k, 'text')}
      {line([head, [head[0] - 6, p.hands[1] - 10], [p.hands[0] - 45, p.hands[1] - 5], [p.hands[0] + 25, p.hands[1] - 5], [p.hands[0] + 40, p.hands[1] - 90], [p.hands[0] - 30, p.hands[1] - 125]], 18 * k, 'text')}
      <Circle cx={X(0)} cy={Y(0)} r={82 * k} stroke="text" strokeW={8 * k} />{line([[0, 0], p.foot], 20 * k, 'text')}
      {line([p.ankle, [p.foot[0] + 65, p.foot[1] + 22]], 46 * k, '#e08a5b')}{line([p.hip, p.knee, p.ankle], 62 * k, '#e08a5b')}{line([p.hip, p.shoulder], 84 * k, '#e08a5b')}{line([p.shoulder, p.elbow, p.hands], 42 * k, '#e08a5b')}
      <Circle cx={X(p.shoulder[0] + 105)} cy={Y(p.shoulder[1] + 175)} r={98 * k} fill="#e08a5b" />
      {[p.hip, p.knee, p.shoulder, p.elbow].map((q, i) => <Circle key={i} cx={P(q)[0]} cy={P(q)[1]} r={13 * k} fill="#ffffff" />)}
      <Label x={X(p.knee[0] + 90)} y={Y(p.knee[1])} base="middle" size={small ? 17 : 24} weight={700} color={kneeOk ? 'accent' : 'warn'}>{`${Math.round(p.bend)}°`}</Label>
      <Label x={X(p.hip[0] - 90)} y={Y(p.hip[1] + 100)} anchor="end" size={small ? 17 : 24} weight={700} color={leanOk ? 'accent' : 'warn'}>{`${Math.round(p.lean)}°`}</Label>
    </Draw>
  )
  const verdict = (label, v, ok, good, bad) => <Row w="fill" gap={12} align="start" border="line" borders="t" pad={[0, 10]}><Text size={28} weight={700} w={64} leading={1.1} color={ok ? 'accent' : 'warn'}>{`${Math.round(v)}°`}</Text><Col grow gap={0}><Text weight={600}>{label}</Text><Text size="sm" color="muted">{ok ? good : bad}</Text></Col></Row>
  const panel = (
    <Col w={small ? 'fill' : 380} minH={small ? undefined : H} pad={small ? 18 : [30, 34]} gap={small ? 18 : 22} bg="surface" justify="between">
      <Col gap={0}>
        {verdict('Knee, foot at the bottom', p.bend, kneeOk, 'Between 25 and 35. Good for hours.', p.bend < 25 ? 'Too straight. Lower the saddle.' : 'Too bent. Raise the saddle.')}
        {verdict('Back', p.lean, leanOk, p.lean < 42 ? 'Low and quick.' : 'Upright enough for a long day.', p.lean < 32 ? 'Very low. Raise the bars.' : 'Very upright. Longer stem or more drop.')}
        {verdict('Arm to body', p.reach, reachOk, 'An easy reach.', p.reach < 72 ? 'Cramped. A longer stem.' : 'Stretched. A shorter stem.')}
      </Col>
      <Col gap={10}>{PARTS.map(([key, label, a, b]) => <Col key={key} gap={2}><Row w="fill"><Text grow>{label}</Text><Text weight={700}>{fit[key]} mm</Text></Row><Slider value={fit[key]} min={a} max={b} onChange={v => set(key, v)} label={label} /></Col>)}</Col>
      <Col gap={8}>
        {[['Height', 'height', 1500, 2050], ['Inside leg', 'inseam', 680, 980]].map(([l, key, a, b]) => <Row key={key} w="fill" gap={8}><Text grow>{l}</Text><Button size="sm" icon="minus" label={`Less ${l}`} onPress={() => setBody({ ...body, [key]: Math.max(a, body[key] - 10) })} /><Text w={62} align="center" weight={600}>{body[key] / 10} cm</Text><Button size="sm" icon="plus" label={`More ${l}`} onPress={() => setBody({ ...body, [key]: Math.min(b, body[key] + 10) })} /></Row>)}
      </Col>
      <Row w="fill" gap={6} wrap><Button kind="primary" size="sm" off={kept.length > 4} onPress={() => setKept([...kept, { ...fit, name: `Fit ${kept.length + 1}` }])}>Keep this</Button>{Object.entries(FITS).map(([n, f]) => <Button key={n} size="sm" onPress={() => setFit(f)}>{n}</Button>)}{kept.map(({ name, ...f }, i) => <Button key={i} size="sm" kind="outline" onPress={() => setFit(f)}>{name}</Button>)}{kept.length > 0 && <Button size="sm" kind="quiet" icon="trash" label="Remove the last kept fit" onPress={() => setKept(kept.slice(0, -1))} />}</Row>
    </Col>
  )
  return small ? <Col gap={0}>{drawing}{panel}</Col> : <Row w="fill" align="start" gap={0}>{drawing}{panel}</Row>
}
