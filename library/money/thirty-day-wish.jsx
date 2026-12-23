export const page = { title: 'Thirty-Day Wish', icon: 'calendar', about: 'Wait a month before you buy, then decide', style: {
  dark: false, colors: { bg: '#cfc6ba', surface: '#fbf9f5', raised: '#bfb5a7', line: '#a89d8d', text: '#1f1b16', muted: '#5f574c', accent: '#1f1b16', onAccent: '#fbf9f5', tab: '#c2261c', ready: '#1f7a4d' },
  fonts: { body: 'sans', title: 'condensed' }, radius: { control: 6, card: 6 } } }
export const samples = { './wishes': [
  { name: 'Espresso machine', price: 649, day: today(-31), why: 'The old one leaks' }, { name: 'Linen jacket', price: 180, day: today(-19), why: 'For the wedding in May' }, { name: 'Mechanical keyboard', price: 145, day: today(-12) }, { name: 'Second monitor', price: 329, day: today(-23), why: 'Less turning my head' }, { name: 'Bread book', price: 38, day: today(-3) },
  { name: 'Drone', price: 780, day: today(-82), end: 'let go' }, { name: 'Walking boots', price: 165, day: today(-96), end: 'bought' }, { name: 'Smart lamp', price: 89, day: today(-59), end: 'let go' },
] }
const eur = n => '€' + Math.round(n).toLocaleString('en-US')

export default function ThirtyDayWish() {
  const wishes = useRecords('./wishes', { sort: 'day' })
  const [wage, setWage] = useSaved('wage', 21)
  const [wait, setWait] = useSaved('wait', 30)
  const [form, setForm] = useState({ name: '', price: '' })
  const narrow = screen.narrow, left = w => Math.max(0, wait - Math.round((Date.parse(today()) - Date.parse(w.day)) / 864e5)), open = wishes.filter(w => !w.end), past = wishes.filter(w => w.end), kept = past.filter(w => w.end === 'let go').reduce((a, w) => a + w.price, 0), ripe = open.filter(w => !left(w)).length
  const add = () => { const p = parseFloat(form.price); if (form.name.trim() && p > 0) { wishes.add({ name: form.name.trim(), price: p, day: today() }); setForm({ name: '', price: '' }) } }
  // A calendar block: the number torn down each day is what is still to wait.
  const Block = ({ w }) => {
    const d = left(w), H = narrow ? 214 : 330, sheets = Math.ceil(d / 5)
    return (
      <Col w="fill" gap={0}>
        <Stack w="fill" h={H + 14}>
          {Array.from({ length: sheets }, (_, i) => <Col key={i} x={0} y={(sheets - i) * 2.2} w="fill" h={H} radius={6} bg={i % 2 ? '#e3ddd3' : '#f1ede6'} border="line" />)}
          <Col x={0} y={0} w="fill" h={H} radius={6} bg="surface" clip border={d ? 'line' : 'ready'} borderW={d ? 1 : 3} gap={0}>
            <Row w="fill" h={narrow ? 32 : 40} bg={d ? 'tab' : 'ready'} justify="center" gap={narrow ? 46 : 80}>{[0, 1].map(i => <Col key={i} w={9} h={9} radius={5} bg="bg" />)}</Row>
            <Col grow w="fill" align="center" justify="center" gap={0}>
              {d ? <><Text font="title" size={narrow ? 84 : 150} weight={600} leading={0.95}>{d}</Text><Text color="muted" size="sm">{d === 1 ? 'day to wait' : 'days to wait'}</Text></>
                : <Col gap={8} pad={14} w="fill"><Text size={narrow ? 15 : 20} weight={600} align="center" w="fill">Still want it?</Text><Button kind="primary" wide onPress={() => wishes.put(w.id, { end: 'bought', on: today() })}>Buy it</Button><Button kind="outline" wide onPress={() => wishes.put(w.id, { end: 'let go', on: today() })}>Let it go</Button></Col>}
            </Col>
          </Col>
        </Stack>
        <Row w="fill" gap={6} pad={[0, 6, 0, 0]}><Text grow weight={600} size={narrow ? 14 : 16} lines={1}>{w.name}</Text><Icon name="minus" size={15} color="muted" label={d ? `Let ${w.name} go early` : `Remove ${w.name}`} onPress={() => d ? wishes.put(w.id, { end: 'let go', on: today() }) : wishes.remove(w.id)} /></Row>
        <Text color="muted" size="sm" lines={1}>{eur(w.price)}, or {Math.round(w.price / Math.max(1, wage))} hour{(Math.round(w.price / Math.max(1, wage))) === 1 ? '' : 's'} of work</Text>
        {!narrow && <Entry w="fill" size="sm" color="muted" label="Why" placeholder="Why do you want it?" value={w.why ?? ''} onChange={v => wishes.put(w.id, { why: v })} />}
      </Col>
    )
  }
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [56, 40]} gap={narrow ? 20 : 34}>
      <Row w="fill" align="end" gap={20}>
        <Text size={narrow ? 26 : 42} weight={600} leading={1.1} track={-1} grow>{ripe ? `${ripe} wish${ripe > 1 ? 'es have' : ' has'} waited long enough.` : open.length ? 'Nothing to decide today.' : 'You want for nothing.'}</Text>
        <Col align="end" gap={0}><Text color="muted" size="sm">Let go, not spent</Text><Text font="title" size={narrow ? 34 : 52} weight={600} leading={1}>{eur(kept)}</Text></Col>
      </Row>
      <Row w="fill" gap={8}><Input grow placeholder="What do you want?" value={form.name} onChange={v => setForm({ ...form, name: v })} onEnter={add} /><Input w={narrow ? 88 : 130} type="number" placeholder="Price" value={form.price} onChange={v => setForm({ ...form, price: v })} onEnter={add} /><Button kind="primary" size={narrow ? 'md' : 'lg'} icon={narrow ? 'plus' : undefined} label="Start waiting" onPress={add}>{narrow ? null : 'Start waiting'}</Button></Row>
      <Grid cols={narrow ? 2 : Math.max(4, Math.min(5, open.length))} gap={narrow ? [14, 22] : [26, 34]}>{open.map(w => <Block key={w.id} w={w} />)}</Grid>
      <Row w="fill" gap={narrow ? 14 : 28} wrap>
        {past.slice(-6).map(w => <Row key={w.id} gap={6} onPress={() => wishes.put(w.id, { end: null })} label={`Bring back ${w.name}`}><Icon name={w.end === 'bought' ? 'check' : 'leaf'} size={15} color={w.end === 'bought' ? 'text' : 'ready'} /><Text color="muted" strike={w.end !== 'bought'}>{w.name}</Text></Row>)}
        <Space /><Row gap={4}><Text color="muted">An hour earns €</Text><Entry w={50} type="number" label="Hourly pay" value={String(wage)} onChange={v => setWage(Math.max(0, parseFloat(v) || 0))} /></Row><Row gap={8}><Text color="muted">Wait</Text><Stepper value={wait} min={1} max={90} step={1} onChange={setWait} /></Row>
      </Row>
    </Col>
  )
}
