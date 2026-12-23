export const page = { title: 'Tip Fan', icon: 'utensils', about: 'Swing the fan to the tip, and share the bill', style: {
  dark: false, colors: { bg: '#ff8a00', surface: '#ffa033', raised: '#ffb765', line: '#d66f00', text: '#1a0e00', muted: '#5a3300', accent: '#1a0e00', onAccent: '#ff8a00', cream: '#fff3e0' },
  fonts: { body: 'geo', title: 'display' }, radius: { control: 999, card: 0 } } }
export const samples = { './meals': [{ place: 'Bar Lupo', day: '2026-12-18', bill: 74.5, tip: 18, heads: 2 }, { place: 'Noodle House', day: '2026-12-11', bill: 41, tip: 15, heads: 3 }] }
const MAX = 30, fmt = n => '$' + n.toFixed(2)

export default function TipFan() {
  const meals = useRecords('./meals', { sort: '-day' })
  const [bill, setBill] = useSaved('bill', '86.40')
  const [tip, setTip] = useSaved('tip', 18)
  const [heads, setHeads] = useSaved('heads', 3)
  const [even, setEven] = useSaved('even', false)
  const [place, setPlace] = useState('')
  const narrow = screen.narrow, n = Math.max(0, parseFloat(bill) || 0), raw = n * (1 + tip / 100), each = even ? Math.ceil(raw / heads - 1e-9) : raw / heads, total = even ? each * heads : raw, real = n ? (total / n - 1) * 100 : 0
  const w = narrow ? screen.width : Math.min(680, screen.width - 480), R = w / 2 - (narrow ? 34 : 48), cx = w / 2, cy = R + (narrow ? 44 : 64), from = -176, to = -4
  const swing = e => { const a = Math.atan2(e.y - cy, e.x - cx) * 180 / Math.PI, k = (Math.max(from, Math.min(to, a > 90 ? -180 : a)) - from) / (to - from); setTip(Math.round(k * MAX)) }
  const rad = a => a * Math.PI / 180, slat = (i, r0, r1) => { const s = (to - from) / MAX, a = from + i * s, b = a + s - 0.7, p = (r, q) => `${(cx + Math.cos(rad(q)) * r).toFixed(1)} ${(cy + Math.sin(rad(q)) * r).toFixed(1)}`; return `M${p(r0, a)}L${p(r1, a)}L${p(r1 + 7, (a + b) / 2)}L${p(r1, b)}L${p(r0, b)}Z` }
  const save = () => { if (n > 0) { meals.add({ place: place.trim() || 'Somewhere', day: today(), bill: n, tip: Math.round(real), heads }); setPlace('') } }
  const fan = (
    <Stack w={w} h={cy + 14} align="center">
      <Draw w={w} h={cy + 14} x={0} y={0} label={`Tip ${tip} percent`} onDrag={swing} onPress={swing} cursor="pointer">
        {Array.from({ length: MAX }, (_, i) => <Path key={i} d={slat(i, R * 0.54, i === tip - 1 ? R + 14 : R - (i % 2) * 5)} fill={i < tip ? (i % 2 ? 'text' : '#33200a') : 'surface'} motion="smooth" />)}
        {[0, 5, 10, 15, 20, 25, 30].map(v => { const a = rad(from + v / MAX * (to - from)); return <Label key={v} x={cx + Math.cos(a) * (R + (narrow ? 20 : 32))} y={cy + Math.sin(a) * (R + (narrow ? 20 : 32))} anchor="center" base="middle" size={narrow ? 14 : 18} weight={600} color="text">{v}</Label> })}
      </Draw>
      <Col w="hug" align="center" gap={0} x={cx - 110} y={cy - (narrow ? 78 : 136)}>
        <Text w={220} align="center" font="title" size={narrow ? 74 : 132} leading={1.05}>{tip}<Text size={narrow ? 30 : 50}>%</Text></Text>
      </Col>
    </Stack>
  )
  const sums = (
    <Col w={narrow ? 'fill' : 360} gap={narrow ? 12 : 22}>
      <Row w="fill" align="end" gap={14}>
        <Col grow gap={0} border="text" borders="b" borderW={3}><Text weight={500}>The bill</Text><Row w="fill" gap={2}><Text font="title" size={narrow ? 36 : 54}>$</Text><Entry grow type="number" label="The bill" font="title" size={narrow ? 36 : 54} value={bill} onChange={setBill} /></Row></Col>
        <Col gap={8} align="center"><Text weight={500}>People</Text><Stepper value={heads} min={1} max={20} onChange={setHeads} /></Col>
      </Row>
      <Row w="fill" align="end"><Col grow gap={0}><Text weight={500}>Each pays</Text><Text font="title" size={narrow ? 76 : 128} leading={1} lines={1}>{fmt(each)}</Text></Col></Row>
      <Text size={narrow ? 15 : 17}>{fmt(total)} in all, {fmt(total - n)} of it tip.{even && n > 0 ? ` Rounded up, that is ${real.toFixed(1)}%.` : ''}</Text>
      <Row gap={8} w="fill"><Button kind={even ? 'primary' : 'outline'} size="lg" onPress={() => setEven(!even)}>{even ? 'Whole dollars' : 'Round up'}</Button>
        <Row grow h={44} pad={[16, 0]} radius={999} bg="surface" gap={6}><Entry grow label="Place" placeholder="Where was it?" value={place} onChange={setPlace} onEnter={save} /><Icon name="save" label="Keep this meal" onPress={save} /></Row></Row>
      <Col gap={0}>{meals.slice(0, 3).map(m => <Row key={m.id} w="fill" minH={36} border="line" borders="t" gap={8}><Text grow lines={1} weight={500}>{m.place}</Text><Text color="muted">{m.tip}% of {fmt(m.bill)}</Text><Icon name="minus" size={14} color="muted" label={`Forget ${m.place}`} onPress={() => meals.remove(m.id)} /></Row>)}</Col>
    </Col>
  )
  return narrow ? <Col w="fill" minH={screen.height} gap={10}>{fan}<Col pad={[0, 20, 20, 20]}>{sums}</Col></Col>
    : <Row w="fill" minH={screen.height} justify="center" align="center" gap={50} pad={[30, 30]}>{fan}{sums}</Row>
}
