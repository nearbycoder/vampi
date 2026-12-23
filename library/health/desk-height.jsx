export const page = { title: 'Desk height', icon: 'ruler', about: 'Sit, stand, and see how the day divides', style: {
  dark: false, colors: { bg: '#bfe3d0', surface: '#d6efe2', raised: '#a6d3bc', line: '#7fb59a', text: '#10231a', muted: '#3d6250', accent: '#f0592a', onAccent: '#1d0a03' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 99, card: 0 } } }

const M = 6e4, base = now()
export const samples = { './spells': [[151, 108, 'sit'], [108, 90, 'stand'], [90, 41, 'sit'], [41, 22, 'stand']].map(([a, b, how]) => ({ day: today(), from: base - a * M, to: base - b * M, how })), './days': [[1, 122], [2, 95], [3, 140], [4, 64], [5, 0], [6, 0]].map(([n, stand]) => ({ id: today(-n), stand })) }
const clock = ms => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
const long = x => { const m = Math.round(x); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60}` : `${m} min` }

function Desk({ w, h, up }) {
  const floor = h - 22, c = w * 0.5, top = floor - (up ? h * 0.52 : h * 0.33), wide = Math.min(430, w * 0.78), l = c - wide / 2
  return <>
    <Rect x={0} y={floor} w={w} h={22} fill="line" />
    {[0.14, 0.86].map(p => <Fragment key={p}><Rect x={l + wide * p - 13} y={floor - h * 0.24} w={26} h={h * 0.24} fill="text" /><Rect x={l + wide * p - 7} y={top + 10} w={14} h={floor - h * 0.2 - top - 10} fill="muted" motion="spring" /><Rect x={l + wide * p - 38} y={floor - 9} w={76} h={9} r={4} fill="text" /></Fragment>)}
    <Rect x={l} y={top} w={wide} h={14} r={3} fill="accent" motion="spring" />
    <Rect x={c - 70} y={top - 104} w={140} h={84} r={6} fill="text" motion="spring" /><Rect x={c - 62} y={top - 96} w={124} h={68} r={2} fill="surface" motion="spring" /><Rect x={c - 8} y={top - 20} w={16} h={16} fill="text" motion="spring" /><Rect x={c - 34} y={top - 5} w={68} h={5} fill="text" motion="spring" />
    <Path d={`M${l + 40} ${top}v-54l34 -34`} stroke="text" strokeW={5} motion="spring" /><Path d={`M${l + 60} ${top - 100}l28 24l10 -24a20 20 0 0 0 -22 -14z`} fill="#fff3b8" stroke="text" strokeW={3} motion="spring" />
    <Rect x={l + wide - 70} y={top - 22} w={18} h={22} r={3} fill="surface" motion="spring" /><Path d={`M${l + wide - 52} ${top - 17}h5a5 5 0 0 1 0 10h-5`} stroke="surface" strokeW={3} motion="spring" />
    <Path d={up ? `M${l - 20} ${floor - 110}v52M${l - 20} ${floor - 58}h-46M${l - 43} ${floor - 58}v46M${l - 64} ${floor - 4}l21 -10l21 10` : `M${c + 74} ${floor - 128}v66M${c + 74} ${floor - 62}h-56M${c + 46} ${floor - 62}v50M${c + 22} ${floor - 4}l24 -10l24 10`} stroke="text" strokeW={7} />
  </>
}

export default function DeskHeight() {
  const spells = useRecords('./spells'), days = useRecords('./days')
  const [how, setHow] = useSaved('how', 'sit')
  const [since, setSince] = useSaved('since', base - 22 * M)
  const [plan, setPlan] = useSaved('plan', { sit: 45, stand: 15 })
  const t = useNow(5000), run = Math.max(0, (t - since) / M), up = how === 'stand', narrow = screen.narrow
  const list = [...spells.where({ day: today() }), ...(how === 'away' ? [] : [{ id: 'now', from: since, to: t, how }])], sum = k => list.filter(s => s.how === k).reduce((a, s) => a + (s.to - s.from) / M, 0), stood = sum('stand'), sat = sum('sit')
  const change = next => {
    if (how !== 'away' && run >= 0.5) { spells.add({ day: today(), from: since, to: now(), how }); if (up) days.put(today(), { stand: Math.round(stood) }) }
    setHow(next); setSince(now())
  }
  const due = how !== 'away' && run >= plan[how], first = Math.min(...list.map(s => s.from), t - 60 * M), last = Math.max(t, first + 240 * M)
  const h = narrow ? 300 : Math.min(400, screen.height - 380), week = Array.from({ length: 6 }, (_, i) => days.get(today(i - 6))?.stand ?? 0)
  return (
    <Col w="fill" minH={screen.height} justify="between" pad={[narrow ? 20 : 40, 0, 0, 0]} gap={narrow ? 18 : 10}>
      <Row w="fill" pad={[narrow ? 16 : 56, 0]} align="start" gap={12}>
        <Col grow gap={6}>
          <Text font="title" size={narrow ? 42 : 76} leading={0.95} track={-1}>{how === 'away' ? 'Away' : up ? 'Standing' : 'Sitting'}</Text>
          <Text size={narrow ? 15 : 18} weight={500} color={due ? '#9c2a06' : 'text'}>{how === 'away' ? 'Not counted' : due ? `${Math.round(run)} minutes. Time to ${up ? 'sit' : 'stand'}` : `${Math.round(run)} of ${plan[how]} minutes`}</Text>
        </Col>
        {how !== 'away' && <Button kind="outline" onPress={() => change('away')}>Away</Button>}
      </Row>
      <Draw w="fill" h={h} onPress={() => change(up ? 'sit' : 'stand')} label={up ? 'Lower the desk' : 'Raise the desk'} cursor="pointer">{({ w }) => <Desk w={w} h={h} up={up} />}</Draw>
      <Col w="fill" bg="surface" pad={narrow ? [16, 20] : [56, 24]} gap={narrow ? 18 : 22}>
        <Row w="fill" gap={8} wrap>
          <Button size="lg" kind="primary" icon={up ? 'arrow-down' : 'arrow-up'} onPress={() => change(up ? 'sit' : 'stand')}>{up ? 'Sit down' : how === 'away' ? 'Back, standing' : 'Stand up'}</Button>
          {how === 'away' && <Button size="lg" onPress={() => change('sit')}>Back, sitting</Button>}
          <Col grow />
          {['sit', 'stand'].map(k => <Row key={k} gap={6}><Text size="sm" color="muted">{k === 'sit' ? 'Sit for' : 'Stand for'}</Text><Stepper value={plan[k]} step={5} min={5} max={90} onChange={v => setPlan({ ...plan, [k]: v })} /></Row>)}
        </Row>
        <Draw w="fill" h={64} label="Today">{({ w }) => { const x = v => (v - first) / (last - first) * w; return <>
          <Rect x={0} y={28} w={w} h={2} fill="line" />
          {list.map(s => <Rect key={s.id} x={x(s.from)} y={s.how === 'stand' ? 2 : 30} w={Math.max(2, x(s.to) - x(s.from) - 2)} h={s.how === 'stand' ? 26 : 12} fill={s.how === 'stand' ? 'accent' : 'text'} />)}
          <Label x={0} y={60} size={12} color="muted">{clock(first)}</Label><Label x={Math.max(80, Math.min(w, x(t)))} y={60} size={12} anchor="end" color="muted">{clock(t)}</Label></> }}</Draw>
        <Row w="fill" gap={narrow ? 18 : 48} align="end" wrap>
          <Col><Text size="sm" color="muted">Stood</Text><Text size={26} weight={700}>{long(stood)}</Text></Col><Col><Text size="sm" color="muted">Sat</Text><Text size={26} weight={700}>{long(sat)}</Text></Col><Col grow />
          <Row gap={6} align="end" h={50}>{[...week, stood].map((v, i) => <Col key={i} w={narrow ? 12 : 22} h={3 + Math.min(46, v / 3.4)} bg={i === 6 ? 'accent' : 'text'} />)}</Row>
        </Row>
      </Col>
    </Col>
  )
}
