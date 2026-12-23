export const page = { title: 'Angle by eye', icon: 'compass', about: 'Open an angle without a protractor', style: {
  dark: false, colors: { bg: '#e8f4ff', surface: '#ffffff', raised: '#d3e8fb', line: '#a9c9e4',
  text: '#0b2239', muted: '#47627b', accent: '#0b2239',
  onAccent: '#e8f4ff', good: '#17694a', bad: '#c2410c' },
  fonts: { body: 'grotesk', title: 'grotesk' },
  radius: { control: 24, card: 16 }, sizes: { md: 16 } } }

const ASK = [135, 45, 60, 110, 20, 150, 75, 90, 165, 35, 120, 10, 80, 100, 55, 140]
export const samples = { './tries': [[90, 88], [30, 34], [120, 111], [45, 47], [160, 149], [70, 74], [15, 19], [105, 108], [135, 131]].map(([want, got], i) => ({ id: 't' + i, want, got, at: i })) }
const kind = a => a < 90 ? 'acute' : a === 90 ? 'a right angle' : a < 180 ? 'obtuse' : 'a straight line'
const HINT = a => a < 45 ? 'Half of a right angle is 45°.' : a < 90 ? 'A little less than the corner of a page.' : a === 90 ? 'The corner of a page.' : a <= 135 ? 'A right angle and up to half of another.' : 'Closer to a straight line than to a corner.'

export default function AngleByEye() {
  const tries = useRecords('./tries')
  const [i, setI] = useSaved('at', 0)
  const [arm, setArm] = useState(62)
  const [shown, setShown] = useState(false)
  const want = ASK[i % ASK.length], off = Math.abs(arm - want), narrow = screen.narrow
  const W = narrow ? screen.width - 24 : Math.min(980, screen.width - 100),
    R = Math.min(W / 2 - (narrow ? 22 : 40), screen.height - (narrow ? 430 : 330)), H = R + 64, cx = W / 2, cy = R + 30
  const at = (a, r) => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)],
    wedge = (a, r) => { const [x, y] = at(a, r); return `M${cx} ${cy}L${cx + r} ${cy}A${r} ${r} 0 0 0 ${x} ${y}Z` }
  const turn = e => { if (shown) return; const a = Math.atan2(cy - e.y, e.x - cx) * 180 / Math.PI; setArm(Math.round(a < -90 ? 180 : Math.max(1, a))) }
  const nudge = d => { if (!shown) setArm(Math.max(1, Math.min(180, arm + d))) }
  const check = () => { if (shown) { setShown(false); setI(i + 1); setArm(want > 90 ? 40 : 140); return } setShown(true); tries.add({ want, got: arm, at: now() }) }
  useKey('left', () => nudge(1)); useKey('right', () => nudge(-1)); useKey('enter', check)
  const log = [...tries].sort((a, b) => b.at - a.at), recent = log.slice(0, 10),
    mean = recent.length ? recent.reduce((s, t) => s + Math.abs(t.want - t.got), 0) / recent.length : 0
  const lean = recent.length ? recent.reduce((s, t) => s + (t.got - t.want), 0) / recent.length : 0
  const [hx, hy] = at(arm, R * 0.84), [wx, wy] = at(want, R),
    word = off === 0 ? 'Exactly right' : off <= 3 ? 'Very close' : off <= 8 ? 'Close' : arm > want ? 'Too wide' : 'Too narrow'
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={18} pad={narrow ? [12, 22] : [50, 36]}>
      <Row w={W} align="end" justify="between" gap={20} wrap>
        <Col gap={2}><Text color="muted">{shown ? `You opened ${arm}°, ${off === 0 ? 'not a degree off' : `${off}° off`}` : 'Drag the arm until it shows'}</Text>
          <Text size={narrow ? 60 : 92} weight={700} leading={1} track={-3}>{want}°</Text></Col>
        <Col w={narrow ? W : 330} gap={12} align={narrow ? 'start' : 'end'}><Text size={18} weight={600} color={shown ? (off <= 8 ? 'good' : 'bad') : 'text'}>{shown ? `${word}. ${want}° is ${kind(want)}.` : ''}</Text>
          <Row w="hug" gap={8}>{!shown && <Button icon="chevron-left" label="One degree wider" onPress={() => nudge(1)} />}{!shown && <Button icon="chevron-right" label="One degree narrower" onPress={() => nudge(-1)} />}<Button kind="primary" onPress={check}>{shown ? 'Next angle' : 'Measure it'}</Button></Row></Col>
      </Row>
      <Draw w={W} h={H} onDrag={turn} label="The angle, with an arm to drag" cursor="grab">
        <Path d={wedge(Math.min(179.9, arm), R * 0.84)} fill="#ff6b35" />
        {shown && <Path d={wedge(want, R)} stroke="#0b2239" strokeW={2} dash={[7, 6]} />}
        {shown && <Fragment>
          <Path d={`M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}`} stroke="#0b2239" strokeW={1.5} />
          {Array.from({ length: 37 }, (_, k) => k * 5).map(a => { const [x1, y1] = at(a, R), [x2, y2] = at(a, R - (a % 10 ? 7 : a % 30 ? 12 : 18)), [tx, ty] = at(a, R + 14); return <Fragment key={a}><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0b2239" strokeW={a % 30 ? 1 : 2} />{a % (narrow ? 30 : 10) === 0 && <Label x={tx} y={ty} anchor="center" base="middle" size={12} weight={a === want ? 700 : 400}>{a}</Label>}</Fragment> })}
          <Circle cx={wx} cy={wy} r={6} fill="#0b2239" /></Fragment>}
        <Line x1={cx} y1={cy} x2={cx + R * 0.92} y2={cy} stroke="#0b2239" strokeW={5} cap="round" />
          <Line x1={cx} y1={cy} x2={hx} y2={hy} stroke="#0b2239" strokeW={5} cap="round" />
        <Circle cx={cx} cy={cy} r={8} fill="#0b2239" />
        {!shown && <Circle cx={hx} cy={hy} r={17} fill="#ffffff" stroke="#0b2239" strokeW={4} />}
        {shown && R > 120 && <Label x={at(arm / 2, R * 0.45)[0]} y={at(arm / 2, R * 0.45)[1]} anchor="center" base="middle" size={arm < 25 ? 14 : 26} weight={700}>{arm + '°'}</Label>}
      </Draw>
      <Row w={W} gap={narrow ? 14 : 30} wrap align="center">
        <Col w={narrow ? W : 300} gap={4}><Text size={18} weight={600}>{recent.length ? `${mean.toFixed(1)}° off on average` : 'Nothing measured yet'}</Text>
          <Text size={14} color="muted">{shown ? HINT(want) : Math.abs(lean) < 1 || recent.length < 4 ? `The last ${recent.length || 'ten'} angles count.` : lean > 0 ? 'You tend to open them too wide.' : 'You tend to stop a little too soon.'}</Text></Col>
        <Draw w={narrow ? W : W - 460} h={54} label="How far off each of the last ten was"><Line x1={0} y1={27} x2={W} y2={27} stroke="line" strokeW={1.5} />{[...recent].reverse().map((t, k) => { const s = (narrow ? W : W - 460) / 10, d = Math.max(-24, Math.min(24, (t.got - t.want) * 2)); return <Rect key={t.id} x={k * s + s * 0.2} y={d > 0 ? 27 - d : 27} w={s * 0.6} h={Math.max(3, Math.abs(d))} r={2} fill={Math.abs(t.got - t.want) <= 3 ? '#0b2239' : '#ff6b35'} /> })}</Draw>
        {tries.length > 0 && <Button size="sm" onPress={() => tries.forEach(t => tries.remove(t.id))}>Clear</Button>}
      </Row>
    </Col>
  )
}
