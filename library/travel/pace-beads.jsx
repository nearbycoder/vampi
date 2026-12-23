export const page = { title: 'Pace beads', icon: 'walk', about: 'Count kilometres on a cord, without a phone signal', style: {
  dark: false, colors: { bg: '#c9b88f', surface: '#dccda8', raised: '#b9a678', line: '#94814f', text: '#24261a', muted: '#544d30', accent: '#24261a', onAccent: '#efe4c4', good: '#3f5a2a', bad: '#8f2716' },
  fonts: { body: 'type', title: 'condensed' }, sizes: { sm: 14, md: 16 }, radius: { control: 4, card: 4 } } }
export const samples = { './legs': [{ to: 'Gate to the old mill', m: 2300, start: '08:10' }, { to: 'Mill to the ford', m: 1700, start: '08:52' }] }
const SLOPE = [{ value: 1, label: 'Flat' }, { value: 1.12, label: 'Rough' },
  { value: 1.3, label: 'Steep' }, { value: 1.5, label: 'Snow' }]

export default function Beads() {
  const legs = useRecords('./legs'), small = screen.narrow
  const [m, setM] = useSaved('metres', 700)
  const [pace, setPace] = useSaved('pace', 64)
  const [ground, setGround] = useSaved('ground', 1)
  const [began, setBegan] = useSaved('began', '')
  const [name, setName] = useState('')
  const low = Math.floor(m / 100) % 10, high = Math.floor(m / 1000) % 5,
    steps = Math.round(pace * ground), all = legs.reduce((a, l) => a + l.m, 0) + m
  const time = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
  const step = d => { if (!m && d > 0) setBegan(time(now())); setM(Math.max(0, m + d)) }
  useKey('space', () => step(100)); useKey('down', () => step(100)); useKey('up', () => step(-100))
  const H = small ? 640 : Math.max(660, screen.height - 40), W = small ? 170 : 240,
    cx = W / 2, R = small ? 21 : 25, gap = R * 1.56, mid = H * .355
  // Beads that are counted lie against the knot below them; the others wait against the one above.
  const top = i => i < 4 - high ? 52 + i * gap : mid - 24 - (3 - i) * gap - R * .3,
    bottom = i => i < 9 - low ? mid + 46 + i * gap : H - 62 - (8 - i) * gap
  const bead = (key, y, on, ink) => <Fragment key={key}><Path d={`M${cx - R} ${y}Q${cx - R} ${y - R * .72} ${cx} ${y - R * .72}T${cx + R} ${y}Q${cx + R} ${y + R * .72} ${cx} ${y + R * .72}T${cx - R} ${y}Z`} fill={ink} stroke="#15160e" strokeW={2} motion="spring" />
    <Path d={`M${cx - R * .6} ${y - R * .3}Q${cx - R * .2} ${y - R * .52} ${cx + R * .3} ${y - R * .46}`} stroke="#ffffff" strokeW={2.5} opacity={on ? 0.5 : 0.25} motion="spring" /></Fragment>
  const keep = () => { if (!m) return; legs.add({ to: name.trim() || `Leg ${legs.length + 1}`, m, start: began || time(now()) }); setM(0); setName(''); setBegan('') }
  const Left = (
    <Col grow={!small} w={small ? screen.width - 170 : undefined} gap={small ? 14 : 22} align={small ? 'start' : 'end'} pad={small ? [18, 0, 0, 20] : 0}>
      <Text font="title" size={small ? 104 : 230} weight={600} leading={0.84} track={-3}>{(m / 1000).toFixed(1)}</Text>
        <Text size={small ? 17 : 22} weight={700}>kilometres this leg</Text>
      <Text color="muted" size={16} align={small ? undefined : 'end'} maxW={300}>{steps} double steps, then pull one bead. {began ? `Began at ${began}.` : 'The first bead starts the leg.'}</Text>
      <Row w="hug" gap={8}><Button kind="primary" size="lg" h={small ? 60 : 64} onPress={() => step(100)}>Pull a bead</Button>
        <Button size="lg" h={small ? 60 : 64} kind="outline" icon="undo" off={!m} label="Push one back" onPress={() => step(-100)} /></Row>
      {!small && <Text color="muted" size="sm">or press the space bar</Text>}
    </Col>)
  return (
    <Row w="fill" minH={screen.height} wrap={small} align={small ? 'start' : 'center'} justify="center" gap={small ? 0 : 50} pad={small ? 0 : [56, 20]}>
      {Left}
      <Draw w={W} h={H} onPress={() => step(100)} label={`Cord with ${low} of 9 and ${high} of 4 beads pulled`} cursor="pointer">
        <Path d={`M${cx} 34C${cx - 34} 2 ${cx + 34} 2 ${cx} 34`} stroke="#3b4a2b" strokeW={6} />
          <Line x1={cx} x2={cx} y1={30} y2={H - 22} stroke="#3b4a2b" strokeW={7} />
            <Line x1={cx} x2={cx} y1={30} y2={H - 22} stroke="#6d7f4e" strokeW={2} dash={[3, 7]} />
        {[36, mid + 10, H - 30].map(y => <Path key={y} d={`M${cx - 13} ${y - 9}q13 -9 26 0q8 9 0 18q-13 9 -26 0q-8 -9 0 -18ZM${cx - 12} ${y + 5}L${cx + 12} ${y - 7}`} fill="#3b4a2b" stroke="#24301a" strokeW={2} />)}
        {[0, 1, 2, 3].map(i => bead('a' + i, top(i), i >= 4 - high, '#a63a22'))}{Array.from({ length: 9 }, (_, i) => bead('b' + i, bottom(i), i >= 9 - low, '#2f3324'))}
        <Path d={`M${cx - 7} ${H - 22}l-6 20M${cx} ${H - 22}v22M${cx + 7} ${H - 22}l6 20`} stroke="#3b4a2b" strokeW={4} />
      </Draw>
      <Col grow={!small} w={small ? screen.width : undefined} maxW={small ? undefined : 380} gap={20} pad={small ? 20 : 0}>
        <Col gap={0}><Row w="fill" minH={40}><Text weight={700} grow>Today</Text>
          <Text weight={700}>{(all / 1000).toFixed(1)} km</Text></Row>
          {legs.map(l => <Row key={l.id} w="fill" minH={42} gap={10} border="line" borders="t"><Text color="muted" w={52}>{l.start}</Text><Text grow lines={1}>{l.to}</Text>
            <Text>{(l.m / 1000).toFixed(1)}</Text><Icon name="close" size={14} color="muted" label={`Remove ${l.to}`} onPress={() => legs.remove(l.id)} /></Row>)}
          <Row w="fill" gap={8} pad={[0, 10]}><Input grow placeholder="This leg went to…" value={name} onChange={setName} onEnter={keep} />
            <Button h={small ? 44 : 36} off={!m} onPress={keep}>Keep</Button></Row></Col>
        <Row w="fill"><Text grow>Double steps for 100 m, flat</Text>
          <Stepper value={pace} min={40} max={95} onChange={setPace} /></Row>
        <Choice wide options={SLOPE} value={ground} onChange={setGround} />
      </Col>
    </Row>
  )
}
