export const page = { title: 'Meter dials', icon: 'gear', about: 'Turn the digits, see what a day costs', style: {
  dark: false, colors: { bg: '#d8dad6', surface: '#eceeea', raised: '#f7f8f5', line: '#b4b8b0', text: '#1d211f', muted: '#565d58', accent: '#1d211f', onAccent: '#f7f8f5', bad: '#c0281c', good: '#2f6b46' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 4, card: 6 } } }
const SETS = { Electricity: { unit: 'kWh', price: 0.29, len: 6, c: '#1f5f96' }, Gas: { unit: 'm³', price: 1.12, len: 6, c: '#c98a12' }, Water: { unit: 'm³', price: 3.4, len: 6, c: '#2f8a86' } }
const rows = (kind, list) => list.map(([d, value]) => ({ kind, date: today(d), value }))
export const samples = { './readings': [
  ...rows('Electricity', [[-181, 41873], [-151, 42121], [-120, 42360], [-90, 42632], [-59, 42941], [-29, 43302], [-6, 43585]]),
  ...rows('Gas', [[-151, 8120], [-120, 8131], [-90, 8159], [-59, 8231], [-29, 8362], [-6, 8478]]), ...rows('Water', [[-151, 902], [-90, 921], [-59, 931], [-29, 940], [-6, 946]])] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), say = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`
const days = (a, b) => Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 864e5)), money = n => '€' + n.toFixed(2)

// One drum of the counter. The top half turns it up, the lower half down.
function Drum({ digit, red, w, onTurn }) {
  const h = w * 1.5, n = k => (digit + k + 10) % 10
  return (
    <Draw w={w} h={h} radius={3} cursor="pointer" label={`Digit ${digit}`} onPress={e => onTurn(e.y < e.h / 2 ? 1 : 9)}>
      <Rect x={0} y={0} w={w} h={h} fill={red ? { from: '#7e1810', via: '#c93324', to: '#7e1810' } : { from: '#070808', via: '#2b302d', to: '#070808' }} />
      <Label x={w / 2} y={h * -0.02} anchor="center" base="middle" size={w * 0.62} weight={500} color="#ffffff66">{n(1)}</Label>
      <Label x={w / 2} y={h * 0.5} anchor="center" base="middle" size={w * 0.84} weight={500} color="#ffffff">{digit}</Label>
      <Label x={w / 2} y={h * 1.02} anchor="center" base="middle" size={w * 0.62} weight={500} color="#ffffff66">{n(-1)}</Label>
    </Draw>
  )
}

const Flow = screen.narrow ? Col : Row
export default function MeterDials() {
  const readings = useRecords('./readings', { sort: 'date' })
  const [kind, setKind] = useState('Electricity')
  const [draft, setDraft] = useState({})
  const [prices, setPrices] = useSaved('prices', {})
  const set = SETS[kind], price = prices[kind] ?? set.price, mine = readings.filter(r => r.kind === kind), last = mine.at(-1)
  const value = draft[kind] ?? last?.value ?? 0, digits = String(value).padStart(set.len, '0').slice(-set.len).split('').map(Number)
  const turn = i => by => { const d = [...digits]; d[i] = (d[i] + by) % 10; setDraft({ ...draft, [kind]: +d.join('') }) }
  const steps = mine.slice(1).map((r, i) => ({ ...r, used: r.value - mine[i].value, each: (r.value - mine[i].value) / days(mine[i].date, r.date) }))
  const today0 = last?.date === today(), same = value === last?.value, before = today0 || same ? mine.at(-2) : last, until = same ? last.date : today(), used = before ? value - before.value : 0, each = before ? used / days(before.date, until) : 0
  const usual = steps.length ? steps.reduce((a, s) => a + s.each, 0) / steps.length : 0, back = before && used < 0, top = Math.max(0.001, ...steps.map(s => s.each))
  const save = () => { if (back) return; if (today0) readings.put(last.id, { value }); else readings.add({ kind, date: today(), value }); setDraft({ ...draft, [kind]: undefined }) }
  const wide = screen.narrow ? (screen.width - 32 - 40 - 25) / 6 : 70
  const face = (
    <Col w={screen.narrow ? 'fill' : 600} gap={0} bg="raised" radius={screen.narrow ? 14 : 22} border="line" borderW={2} shadow={{ y: 16, blur: 36, color: '#1d211f2e' }}>
      <Row w="fill" pad={[screen.narrow ? 18 : 40, 20]} border="line" borders="b"><Text size="xl" weight={600} grow>{kind}</Text><Text color="muted">{last ? `Last read ${say(last.date)}` : 'Never read'}</Text></Row>
      <Col w="fill" align="center" gap={screen.narrow ? 24 : 34} pad={screen.narrow ? [18, 28] : [40, 44]}>
        <Row gap={5} pad={screen.narrow ? 0 : 10} bg={screen.narrow ? undefined : 'text'} radius={6}>
          {digits.map((d, i) => <Drum key={i} digit={d} red={i === digits.length - 1 && kind !== 'Electricity'} w={wide} onTurn={turn(i)} />)}
          {!screen.narrow && <Text color="onAccent" w={44} align="center">{set.unit}</Text>}
        </Row>
        <Row w="fill" align="end" gap={16}>
          <Col grow gap={2}><Text color="muted" size="sm">{before ? `From ${say(before.date)} to ${say(until)}` : 'First reading'}</Text><Text size={screen.narrow ? 30 : 40} weight={600} leading={1.1} color={back ? 'bad' : 'text'}>{back ? 'Runs backwards' : `${used} ${set.unit}`}</Text></Col>
          <Draw w={92} h={92} label="Dial">
            <Circle cx={46} cy={46} r={44} fill="surface" stroke="line" strokeW={1.5} />
            {Array.from({ length: 10 }, (_, i) => { const a = i * 0.628 - 1.571; return <Label key={i} x={46 + Math.cos(a) * 34} y={46 + Math.sin(a) * 34} anchor="center" base="middle" size={11} color="muted">{i}</Label> })}
            <Line x1={46} y1={46} x2={46 + Math.cos(digits.at(-1) * 0.628 - 1.571) * 25} y2={46 + Math.sin(digits.at(-1) * 0.628 - 1.571) * 25} stroke={set.c} strokeW={3} /><Circle cx={46} cy={46} r={4} fill={set.c} />
          </Draw>
        </Row>
        <Button wide size="lg" kind="primary" off={back || same} onPress={save}>{today0 ? 'Correct today’s reading' : 'Write down this reading'}</Button>
      </Col>
      <Row w="fill" pad={[screen.narrow ? 18 : 40, 14]} bg="surface" radius={[0, 0, 20, 20]}><Text size="sm" color="muted">Tap above the middle of a digit to turn it up, below to turn it down.</Text></Row>
    </Col>
  )
  return (
    <Flow w="fill" minH={screen.height} align="center" justify={screen.narrow ? 'start' : 'center'} gap={screen.narrow ? 28 : 64} pad={screen.narrow ? [16, 18] : 48}>
      {face}
      <Col w={screen.narrow ? 'fill' : 380} gap={26}>
        <Choice wide value={kind} options={Object.keys(SETS)} onChange={setKind} />
        <Col gap={2}><Row gap={10} align="end"><Text size={54} weight={600} leading={1} track={-2}>{money(each * price)}</Text><Text size="lg">a day</Text></Row>
          <Text color="muted">{!usual ? 'Two readings make the first sum.' : each > usual * 1.1 ? `${Math.round((each / usual - 1) * 100)}% above your usual ${usual.toFixed(1)} ${set.unit}` : each < usual * 0.9 ? `${Math.round((1 - each / usual) * 100)}% below your usual ${usual.toFixed(1)} ${set.unit}` : `About your usual ${usual.toFixed(1)} ${set.unit}`}</Text></Col>
        <Col w="fill" gap={0}>
          {[...steps].reverse().slice(0, 6).map(s => (
            <Row key={s.id} w="fill" h={40} gap={12} border="line" borders="b">
              <Text w={56}>{say(s.date)}</Text><Col grow><Col w={`${Math.max(2, Math.min(100, s.each / top * 100))}%`} h={8} radius={2} bg={set.c} motion="smooth" /></Col>
              <Text align="end" w={78}>{s.used} {set.unit}</Text><Button size="sm" kind="quiet" icon="trash" label={`Remove ${say(s.date)}`} onPress={() => readings.remove(s.id)} />
            </Row>
          ))}
          {!steps.length && <Text color="muted">No readings to compare yet.</Text>}
        </Col>
        <Row w="fill"><Text grow color="muted">Price of one {set.unit}, {money(price)}</Text><Stepper value={price} min={0.01} step={0.01} onChange={v => setPrices({ ...prices, [kind]: +v.toFixed(2) })} /></Row>
      </Col>
    </Flow>
  )
}
