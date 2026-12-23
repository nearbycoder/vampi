export const page = { title: 'Ladder lean', icon: 'alert',
  about: 'One out for every four up', style: {
  dark: false, colors: { bg: '#e9532b', surface: '#fbeed3', raised: '#d4451f', line: '#1d1a17',
    text: '#1d1a17', muted: '#4a1b0b', accent: '#1d1a17', onAccent: '#fbeed3' },
  fonts: { body: 'grotesk', title: 'black' },
  radius: { control: 0, card: 0 }, line: 2 } }
const CHECKS = ['Feet on hard, level ground', 'No cracks, bends or paint on the rungs', 'Tied at the top, or somebody at the foot', 'Nothing electric within reach', 'Three points of contact, all the way']

export default function LadderLean() {
  const n = screen.narrow, [L, setL] = useSaved('length', 5),
    [foot, setFoot] = useSaved('foot', 2),
    [ticks, setTicks] = useSaved('ticks', []),
    [day, setDay] = useSaved('day', '')
  const f = Math.min(foot, L * .95), top = Math.sqrt(L * L - f * f),
    a = Math.atan2(top, f) * 180 / Math.PI,
    right = L / Math.sqrt(17),
    done = day === today() ? ticks : []
  const state = a < 70 ? 'slide' : a > 80 ? 'fall' : 'good',
    big = { slide: 'It will slide', fall: 'It will tip', good: 'Safe to climb' }[state],
    less = Math.abs(f - right)
  const W = n ? screen.width : Math.round(screen.width * .56), H = n ? 430 : screen.height,
    u = (H - (n ? 70 : 110)) / 8,
    x0 = W - (n ? 60 : 110),
    y0 = H - (n ? 34 : 56), X = v => x0 - v * u, Y = v => y0 - v * u, R = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]
  const drag = e => setFoot(Math.max(.3, Math.min(L * .9, Math.round((x0 - e.x) / u * 20) / 20)))
  const climb = L * .5, cx = X(f - R[0] * climb), cy = Y(R[1] * climb), m = u / 100
  const tick = i => { setDay(today()); setTicks(done.includes(i) ? done.filter(x => x !== i) : [...done, i]) }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch">
      <Draw w={W} h={H} label="The ladder. Drag its foot" cursor="grab" onDrag={drag} onPress={drag} bg={state === 'good' ? '#f3b63a' : '#e9532b'}>
        <Rect x={x0} y={0} w={W - x0} h={H} fill="text" />
          <Rect x={0} y={y0} w={W} h={H - y0} fill="text" />
        <Poly closed points={[[X(L * .2425), y0], [X(L * .342), y0], [X(0), Y(L * .94)], [X(0), Y(L * .985)], [X(L * .1736), y0]]} fill="surface" opacity={.4} />
        {[-.5, .5].map(s => <Line key={s} x1={X(f) + s * 34 * m * R[1]} y1={y0 + s * 34 * m * R[0]} x2={X(0) + s * 34 * m * R[1] - 8 * m} y2={Y(top) + s * 34 * m * R[0]} stroke="surface" strokeW={9 * m} />)}
        {Array.from({ length: Math.floor(L / .28) - 1 }, (_, i) => { const d = (i + 1) * .28, x = X(f - R[0] * d) - 4 * m, y = Y(R[1] * d); return <Line key={i} x1={x - 17 * m * R[1]} y1={y - 17 * m * R[0]} x2={x + 17 * m * R[1]} y2={y + 17 * m * R[0]} stroke="surface" strokeW={5 * m} /> })}
        <Circle cx={cx - 34 * m} cy={cy - 122 * m} r={13 * m} fill="text" />
        <Path d={`M${cx - 36 * m} ${cy - 98 * m}L${cx - 40 * m} ${cy - 42 * m}`} stroke="text" strokeW={27 * m} />
          <Path d={`M${cx - 40 * m} ${cy - 40 * m}L${cx - 14 * m} ${cy - 22 * m}L${cx - 20 * m} ${cy + 14 * m}M${cx - 42 * m} ${cy - 40 * m}L${cx - 34 * m} ${cy + 6 * m}L${cx - 46 * m} ${cy + 42 * m}`} stroke="text" strokeW={14 * m} />
          <Path d={`M${cx - 32 * m} ${cy - 100 * m}L${cx + 2 * m} ${cy - 84 * m}L${cx + 22 * m} ${cy - 118 * m}`} stroke="text" strokeW={10 * m} />
        <Path d={`M${X(right)} ${y0 + 3}v${n ? 10 : 16}`} stroke="surface" strokeW={5} />
          <Label x={X(right)} y={H - (n ? 5 : 12)} anchor="center" size={n ? 14 : 18} weight={700} color="surface">{`${right.toFixed(2)} m`}</Label>
        <Circle cx={X(f)} cy={y0} r={n ? 13 : 16} fill="text" stroke="surface" strokeW={4} />
        <Label x={X(f) - 26} y={y0 - 14} anchor="end" size={n ? 24 : 40} weight={700}>{`${a.toFixed(0)}°`}</Label>
      </Draw>
      <Col grow minW={n ? screen.width : 0} bg="surface" pad={n ? [18, 24] : [40, 44]} gap={n ? 18 : 24} justify="between">
        <Col gap={12}><Text font="black" size={n ? 46 : 74} leading={.95} track={-2} color={state === 'good' ? 'text' : '#c23a14'}>{big}</Text>
          <Text size={n ? 17 : 21} leading={1.35}>{state === 'good' ? `It leans at ${a.toFixed(0)}°. Best is 75°: one step out for every four up.` : `Move the foot ${less.toFixed(2)} m ${f > right ? 'towards' : 'away from'} the wall. One step out for every four up.`}</Text>
          {less > .04 && <Button kind="primary" size="lg" onPress={() => setFoot(Math.round(right * 100) / 100)}>Set it right</Button>}</Col>
        <Row w="fill" gap={n ? 18 : 28} align="end">{[[`${top.toFixed(1)} m`, 'where it touches'], [`${Math.max(0, top - 1).toFixed(1)} m`, 'highest roof to step on to']].map(([p, q]) => <Col key={q} gap={2} grow><Text size={n ? 28 : 36} weight={700} leading={1}>{p}</Text>
          <Text size={15}>{q}</Text></Col>)}</Row>
        <Row w="fill" gap={14}><Text weight={700}>Ladder</Text>
          <Slider label="Length of the ladder" value={L} min={2.5} max={7.5} step={.25} onChange={setL} />
          <Text weight={700} w={56} align="end">{L.toFixed(2)} m</Text></Row>
        <Col gap={0}>{CHECKS.map((c, i) => <Row key={c} w="fill" minH={44} gap={12} border="text" borders="t" borderW={2} onPress={() => tick(i)} label={c}><Stack w={22} h={22} bg={done.includes(i) ? 'text' : undefined} border="text" borderW={2} align="center" justify="center">{done.includes(i) && <Icon name="check" size={15} color="surface" stroke={3} />}</Stack>
          <Text size={n ? 15 : 17} weight={500} grow>{c}</Text></Row>)}</Col>
        <Text size={14} color="muted">{done.length === CHECKS.length ? 'Checked today. ' : 'Tick all five before each day of work. '}A rule of thumb; the maker’s label and your site rules come first.</Text>
      </Col>
    </Row>
  )
}
