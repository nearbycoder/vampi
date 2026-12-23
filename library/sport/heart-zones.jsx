export const page = { title: 'Heart zones', icon: 'heart-pulse', about: 'Five zones from your own numbers', style: {
  colors: { bg: '#160a12', surface: '#241019', raised: '#331724', line: '#54283b', text: '#ffeef2', muted: '#c79aab', accent: '#ff4d6d', onAccent: '#2b0410' },
  fonts: { body: 'sans', title: 'geo' }, radius: { control: 10, card: 0 } } }
export const samples = { './week': [{ day: '2026-12-17', mins: [6, 38, 4, 0, 0] }, { day: '2026-12-18', mins: [8, 12, 9, 14, 5] }, { day: '2026-12-20', mins: [10, 74, 6, 0, 0] }, { day: '2026-12-22', mins: [5, 30, 16, 3, 0] }] }
const ZONES = [['Recovery', 'You could sing', '#5b7fa8'], ['Endurance', 'You can talk all day', '#3f9c8c'], ['Tempo', 'Short sentences', '#d9a441'], ['Threshold', 'A few words', '#e8703a'], ['All out', 'No words at all', '#ff3355']]
const FROM = [0.5, 0.6, 0.7, 0.8, 0.9, 1]

export default function HeartZones() {
  const [age, setAge] = useSaved('age', 38)
  const [rest, setRest] = useSaved('rest', 54)
  const [top, setTop] = useSaved('max', null)
  const [now1, setNow] = useState(146)
  const week = useRecords('./week', { sort: 'day' })
  const small = screen.narrow, max = top ?? Math.round(208 - 0.7 * age), bpm = p => Math.round(rest + (max - rest) * p), limits = FROM.map(bpm)
  const zone = Math.max(0, limits.slice(0, 5).findLastIndex(l => now1 >= l)), low = limits[0] - 8, high = max, H = small ? 470 : screen.height
  const recent = week.filter(d => d.day >= today(-6)), mins = ZONES.map((_, i) => recent.reduce((a, d) => a + d.mins[i], 0)), all = mins.reduce((a, b) => a + b, 0), easy = all ? Math.round((mins[0] + mins[1]) / all * 100) : 0
  const add = n => { const d = week.get('d' + today()), m = [...(d?.mins ?? [0, 0, 0, 0, 0])]; m[zone] = Math.max(0, m[zone] + n); week.put('d' + today(), { day: today(), mins: m }) }
  const bar = (
    <Draw w="fill" h={H} label="Heart rate" cursor="ns-resize" onPress={e => setNow(Math.round(high - e.y / e.h * (high - low)))} onDrag={e => setNow(Math.round(high - Math.max(0, Math.min(1, e.y / e.h)) * (high - low)))}>{({ w, h }) => {
      const y = b => (high - b) / (high - low) * h, py = Math.max(20, Math.min(h - 20, y(now1)))
      return <>
        {ZONES.map(([name, talk, c], i) => { const a = y(limits[i + 1]), b = i ? y(limits[i]) : h, on = i === zone; return <Fragment key={name}>
          <Rect x={0} y={a} w={w} h={b - a + 1} fill={c} opacity={on ? 1 : 0.3} motion="smooth" />
          <Label x={small ? 16 : 32} y={a + (b - a) / 2 - 9} base="middle" font="title" size={small ? 22 : 34} weight={600} color={on ? '#160a12' : 'text'}>{name}</Label>
          <Label x={small ? 16 : 32} y={a + (b - a) / 2 + (small ? 13 : 20)} base="middle" size={small ? 13 : 15} color={on ? '#160a12' : 'text'}>{talk}</Label>
          <Label x={w - (small ? 16 : 32)} y={a + (b - a) / 2} anchor="end" base="middle" font="title" size={small ? 18 : 24} weight={500} color={on ? '#160a12' : 'text'}>{`${limits[i]} to ${limits[i + 1] - (i < 4 ? 1 : 0)}`}</Label>
        </Fragment> })}
        <Path d={`M${w * 0.4} ${py}h${w * 0.08}l6 -5l7 9l9 -34l10 52l8 -28l7 6h${w * 0.08}`} stroke="#ffffff" strokeW={2.5} />
      </>
    }}</Draw>
  )
  const step = (label, value, set, about) => <Row w="fill" h={52} gap={10} border="line" borders="t"><Col grow gap={0}><Text>{label}</Text>{about && <Text size="sm" color="muted">{about}</Text>}</Col><Button size="sm" kind="outline" icon="minus" label={`Less ${label}`} onPress={() => set(value - 1)} /><Text w={40} align="center" size="lg" weight={600}>{value}</Text><Button size="sm" kind="outline" icon="plus" label={`More ${label}`} onPress={() => set(value + 1)} /></Row>
  const side = (
    <Col w={small ? 'fill' : 440} pad={small ? 18 : [44, 40]} gap={small ? 20 : 28} justify="between" h={small ? undefined : H}>
      <Col gap={0}><Row align="baseline" gap={10}><Text font="title" size={small ? 100 : 160} weight={600} leading={0.95} track={-5}>{now1}</Text><Text color="muted">a minute</Text></Row><Text size="xl" weight={600} color={ZONES[zone][2]}>{`Zone ${zone + 1}, ${ZONES[zone][0].toLowerCase()}`}</Text></Col>
      <Col gap={12}>
        <Row w="fill"><Text grow weight={600}>Last seven days</Text><Text color="muted">{all ? `${easy}% easy, ${all} min` : 'Nothing yet'}</Text></Row>
        <Row w="fill" h={34} gap={2}>{mins.map((m, i) => m > 0 && <Col key={i} grow={m} h="fill" bg={ZONES[i][2]} />)}{!all && <Col grow h="fill" bg="raised" />}</Row>
        <Text size="sm" color="muted">{!all ? 'Add minutes to the zone you were in.' : easy >= 78 ? 'Mostly easy, a little hard. A good balance.' : 'More of it should be easy: aim for eighty in a hundred.'}</Text>
        <Row w="fill" gap={8}><Button grow kind="primary" onPress={() => add(10)}>{`10 min in zone ${zone + 1}`}</Button><Button icon="undo" label="Ten minutes less" onPress={() => add(-10)} /></Row>
      </Col>
      <Col gap={0}>{step('Age', age, v => setAge(Math.max(8, Math.min(99, v))))}{step('Resting', rest, v => setRest(Math.max(30, Math.min(100, v))))}{step('Highest', max, v => setTop(Math.max(120, Math.min(230, v))), top ? 'Measured by you' : 'Worked out from your age')}</Col>
    </Col>
  )
  return small ? <Col gap={0}>{side}{bar}</Col> : <Row w="fill" align="start" gap={0}>{side}<Col grow>{bar}</Col></Row>
}
