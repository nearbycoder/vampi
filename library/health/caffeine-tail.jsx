export const page = { title: 'Caffeine tail', icon: 'coffee', about: 'What today\'s cups leave for the night', style: {
  dark: true, colors: { bg: '#1e120c', surface: '#2a1a12', raised: '#3a261b', line: '#543a2b', text: '#f6e7d3', muted: '#bb9c82', accent: '#e8c79a', onAccent: '#1e120c' },
  fonts: { body: 'sans', title: 'black' }, radius: { control: 99, card: 16 } } }

const DRINKS = [['Espresso', 65], ['Filter coffee', 110], ['Black tea', 45], ['Green tea', 30], ['Cola', 35], ['Mate', 80]]
export const samples = { './cups': [{ day: today(), at: 445, name: 'Filter coffee', mg: 110 }, { day: today(), at: 570, name: 'Espresso', mg: 65 }, { day: today(-1), at: 460, name: 'Filter coffee', mg: 110 }, { day: today(-1), at: 840, name: 'Filter coffee', mg: 110 }, { day: today(-1), at: 990, name: 'Black tea', mg: 45 }] }
const A = 360, Z = 1560 // from six in the morning to two at night
const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export default function CaffeineTail() {
  const cups = useRecords('./cups')
  const [half, setHalf] = useSaved('half', 5)
  const [bed, setBed] = useSaved('bed', 1380)
  const [back, setBack] = useState(0)
  const d = new Date(now()), minute = Math.max(A, d.getUTCHours() * 60 + d.getUTCMinutes())
  const [at, setAt] = useState(Math.round(minute / 5) * 5)
  const list = cups.where({ day: today(-back) }).by('at'), narrow = screen.narrow
  // Each cup rises over half an hour and then halves again and again.
  const level = t => list.reduce((a, c) => a + (t < c.at ? 0 : c.mg * Math.min(1, (t - c.at) / 30) * Math.pow(0.5, Math.max(0, t - c.at - 30) / (half * 60))), 0)
  const peak = Math.max(160, ...Array.from({ length: 81 }, (_, i) => level(A + i * 15))) * 1.12, H = narrow ? 330 : Math.min(430, screen.height - 340), sum = list.reduce((a, c) => a + c.mg, 0)
  const move = e => setAt(Math.round((A + Math.max(0, Math.min(1, e.x / e.w)) * (Z - A)) / 5) * 5)
  const night = Math.round(level(bed)), Flow = narrow ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={narrow ? 16 : 22} pad={[0, narrow ? 20 : 40]} justify="between">
      <Flow w="fill" align={narrow ? 'start' : 'end'} gap={narrow ? 12 : 40} pad={[narrow ? 16 : 56, 0]}>
        <Row gap={14} align="end" grow={!narrow}>
          <Text font="title" size={narrow ? 84 : 128} leading={0.85}>{night}</Text>
          <Col gap={2} pad={[0, 0, narrow ? 4 : 12, 0]}><Text weight={600} size="lg">mg still there at {clock(bed)}</Text><Text color="muted">{sum} mg {back ? (back === 1 ? 'yesterday' : `${back} days ago`) : 'today'}, in {list.length} {list.length === 1 ? 'cup' : 'cups'}</Text></Col>
        </Row>
        <Row w="hug" gap={6}><Button icon="chevron-left" label="Day before" onPress={() => setBack(back + 1)} /><Button icon="chevron-right" label="Day after" off={!back} onPress={() => setBack(back - 1)} /></Row>
      </Flow>
      <Draw w="fill" h={H} onPress={move} onDrag={move} label="Caffeine through the day" cursor="pointer">
        {({ w }) => {
          const x = t => (t - A) / (Z - A) * w, y = v => H - 34 - v / peak * (H - 70), n = 160
          const curve = (from, to) => Array.from({ length: n + 1 }, (_, i) => { const t = from + i / n * (to - from); return `L${x(t).toFixed(1)} ${y(level(t)).toFixed(1)}` }).join('')
          return <>
            <Rect x={x(bed)} y={0} w={w - x(bed)} h={H - 34} fill="#0c0705" />
            <Path d={`M0 ${H - 34}${curve(A, Z)}L${w} ${H - 34}Z`} fill={{ from: '#d8a566', to: '#5a3018', angle: 180 }} />
            <Path d={`M0 ${H - 34}${curve(A, Z)}`} stroke="text" strokeW={3} />
            <Rect x={0} y={H - 34} w={w} h={34} fill="#120a06" />
            {Array.from({ length: 6 }, (_, i) => 480 + i * 180).map(t => <Label key={t} x={x(t)} y={H - 12} anchor="center" size={12} color="muted">{clock(t)}</Label>)}
            {list.map(c => <Fragment key={c.id}><Line x1={x(c.at)} x2={x(c.at)} y1={y(level(c.at)) - 12} y2={H - 34} stroke="bg" strokeW={1.5} dash={[3, 4]} /><Circle cx={x(c.at)} cy={y(level(c.at)) - 12} r={5} fill="text" /></Fragment>)}
            <Label x={Math.min(w - 40, x(bed) + 10)} y={20} size={12} color="muted">Bed</Label>
            <Line x1={x(at)} x2={x(at)} y1={22} y2={H - 34} stroke="text" strokeW={1.5} />
            <Rect x={Math.max(2, Math.min(w - 122, x(at) - 60))} y={2} w={120} h={26} r={13} fill="text" />
            <Label x={Math.max(62, Math.min(w - 62, x(at)))} y={15} anchor="center" base="middle" size={13} weight={600} color="bg">{`${clock(at)} · ${Math.round(level(at))} mg`}</Label>
          </>
        }}
      </Draw>
      <Flow w="fill" gap={narrow ? 16 : 48} align="start" pad={[narrow ? 16 : 56, 0]}>
        <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={10}>
          <Text size="sm" color="muted">Drag the line to a time, then press what you had at {clock(at)}</Text>
          <Row w="fill" gap={8} wrap>{DRINKS.map(([n, mg]) => <Button key={n} onPress={() => cups.add({ day: today(-back), at, name: n, mg })}>{n} {mg}</Button>)}</Row>
          <Row w="fill" gap={6} wrap>{list.map(c => <Row key={c.id} h={36} gap={6} pad={[10, 0]} radius={18} border="line" onPress={() => cups.remove(c.id)} label={`Remove ${c.name} at ${clock(c.at)}`}><Text size="sm">{clock(c.at)} {c.name}</Text><Icon name="close" size={13} color="muted" /></Row>)}{!list.length && <Text color="muted">No cups this day.</Text>}</Row>
        </Col>
        <Col w={narrow ? 'fill' : 320} gap={6}>
          <Row w="fill"><Text grow color="muted">Halves every</Text><Text weight={600}>{half} h</Text></Row><Slider label="Hours to halve" min={2} max={9} step={0.5} value={half} onChange={setHalf} />
          <Row w="fill" pad={[8, 0, 0, 0]}><Text grow color="muted">In bed at</Text><Text weight={600}>{clock(bed)}</Text></Row><Slider label="Bedtime" min={1200} max={1530} step={15} value={bed} onChange={setBed} />
        </Col>
      </Flow>
    </Col>
  )
}
