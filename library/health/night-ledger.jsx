export const page = { title: 'Nights', icon: 'moon', about: 'When you went to bed and got up', style: {
  dark: true, colors: { bg: '#120b04', surface: '#1d1307', raised: '#2b1c0a', line: '#4a3216', text: '#ffcf8a', muted: '#b98a4e', accent: '#ff9d2e', onAccent: '#1a0f03', good: '#ffcf8a' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, title: 32, hero: 64 }, radius: { control: 3, card: 3 } } }

// Minutes after six in the evening.
const N = [[285, 760, 1], [300, 745, 0], [260, 750, 2], [340, 800, 1], [390, 885, 0], [310, 735, 3], [290, 755, 1], [275, 770, 0], [320, 740, 2], [350, 790, 1], [405, 900, 1], [300, 750, 0], [280, 765, 1]]
export const samples = { './nights': N.map(([bed, up, woke], i) => ({ id: today(-i - 1), bed, up, woke })) }
const SPAN = 18 * 60, DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const clock = m => { const t = (m + 1080) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` }
const long = m => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`
const nameOf = d => DAYS[new Date(d + 'T12:00:00Z').getUTCDay()] + ' ' + +d.slice(8)

function Bar({ night, h, onChange, big }) {
  const [end, setEnd] = useState('bed')
  const drag = e => {
    const m = Math.round(e.x / e.w * SPAN / 5) * 5
    let which = end
    if (e.phase === 'start' || !e.phase) { which = Math.abs(m - night.bed) < Math.abs(m - night.up) ? 'bed' : 'up'; setEnd(which) }
    onChange(which === 'bed' ? { bed: Math.max(0, Math.min(m, night.up - 30)) } : { up: Math.min(SPAN, Math.max(m, night.bed + 30)) })
  }
  return (
    <Draw w="fill" h={h} onDrag={onChange ? drag : undefined} onPress={onChange ? drag : undefined} label={onChange ? 'Bed and wake time' : undefined} cursor={onChange ? 'pointer' : undefined}>
      {({ w }) => {
        const x = m => m / SPAN * w, len = night.up - night.bed
        return <>
          {[0, 3, 6, 9, 12, 15].map(i => <Line key={i} x1={x(i * 60)} x2={x(i * 60)} y1={0} y2={h} stroke="line" strokeW={i === 6 ? 1.5 : 0.8} />)}
          <Rect x={x(night.bed)} y={big ? 14 : 5} w={x(len)} h={h - (big ? 28 : 10)} r={2} fill={big ? { from: '#ff7a1a', to: '#ffc46b', angle: 90 } : 'accent/70'} motion="smooth" />
          {Array.from({ length: night.woke }, (_, i) => <Rect key={'w' + i} x={x(night.bed + len * (i + 1) / (night.woke + 1)) - 2} y={big ? 14 : 5} w={4} h={h - (big ? 28 : 10)} fill="bg" />)}
          {big && [night.bed, night.up].map((m, i) => <Rect key={'k' + i} x={x(m) - 4} y={4} w={8} h={h - 8} r={4} fill="text" />)}
        </>
      }}
    </Draw>
  )
}

export default function Nights() {
  const nights = useRecords('./nights')
  const day = today(), last = nights.get(day), night = { bed: 300, up: 780, woke: 0, ...last }
  const list = nights.by('-id').filter(n => n.id !== day), week = nights.by('-id').slice(0, 7)
  const mean = week.length ? Math.round(week.reduce((a, n) => a + n.up - n.bed, 0) / week.length) : 0
  const spread = week.length ? Math.max(...week.map(n => n.bed)) - Math.min(...week.map(n => n.bed)) : 0
  const put = f => nights.put(day, { ...night, ...f })
  const Flow = screen.narrow ? Col : Row
  const side = screen.narrow ? 46 : 110
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [14, 24] : [56, 40]} gap={screen.narrow ? 22 : 30} align="center">
      <Col w="fill" maxW={1100} gap={screen.narrow ? 20 : 28}>
        <Flow w="fill" align="end" gap={screen.narrow ? 12 : 24}>
          <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined}>
            <Text color="muted" upper track={2} size="sm">Last night</Text>
            <Text size={screen.narrow ? 84 : 132} weight={300} leading={0.95} color="text">{long(night.up - night.bed)}</Text>
          </Col>
          <Col gap={8} w={screen.narrow ? 'fill' : 260}>
            <Row w="fill" justify="between" border="line" borders="b" pad={[0, 0, 6, 0]}><Text color="muted">Average of a week</Text><Text weight={600}>{long(mean)}</Text></Row>
            <Row w="fill" justify="between" border="line" borders="b" pad={[0, 0, 6, 0]}><Text color="muted">Bedtime varied by</Text><Text weight={600}>{long(spread)}</Text></Row>
          </Col>
        </Flow>
        <Col w="fill" gap={6}>
          <Bar night={night} h={screen.narrow ? 84 : 100} onChange={put} big />
          <Row w="fill" justify="between"><Text size="sm" color="muted">18:00</Text><Text size="sm" color="muted">Midnight</Text><Text size="sm" color="muted">06:00</Text><Text size="sm" color="muted">Noon</Text></Row>
          <Row w="fill" gap={20} pad={[10, 0, 0, 0]} wrap>
            <Text size="xl">{clock(night.bed)} <Text color="muted">to</Text> {clock(night.up)}</Text>
            <Row gap={10} grow justify={screen.narrow ? 'start' : 'end'}>
              <Text color="muted">Awake in between</Text>
              <Stepper value={night.woke} max={8} onChange={woke => put({ woke })} />
            </Row>
            {last && <Button kind="quiet" icon="undo" onPress={() => nights.remove(day)}>Not yet</Button>}
          </Row>
          {!last && <Text size="sm" color="muted">Drag either end of the bar. It is kept as soon as you move it.</Text>}
        </Col>
        <Col w="fill" gap={0} border="line" borders="t">
          {list.slice(0, 13).map(n => (
            <Row key={n.id} w="fill" gap={12} border="line" borders="b">
              <Text w={side - 12} size="sm" color="muted" lines={1}>{nameOf(n.id)}</Text>
              <Col grow><Bar night={n} h={30} /></Col>
              <Text w={screen.narrow ? 50 : 70} align="right" weight={500}>{long(n.up - n.bed)}</Text>
            </Row>
          ))}
          {!list.length && <Empty icon="moon" title="No earlier nights">They line up here, one under the other.</Empty>}
        </Col>
      </Col>
    </Col>
  )
}
