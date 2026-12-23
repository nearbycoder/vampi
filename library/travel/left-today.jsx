export const page = { title: 'Left today', icon: 'wallet', about: 'What you may still spend before tonight', style: {
  dark: false, colors: { bg: '#fff4e6', surface: '#ffffff', raised: '#ffe0bd', line: '#f0b77a', text: '#1f1206', muted: '#7a5a3b', accent: '#ff7a1a', onAccent: '#1f1206', good: '#1e6b4a', bad: '#b3240e' },
  fonts: { body: 'grotesk', title: 'display' }, radius: { control: 14, card: 14 } } }
export const samples = { './spent': [{ sum: 118, what: 'Sleep', day: today(-4) }, { sum: 41, what: 'Food', day: today(-4) }, { sum: 96, what: 'Fun', day: today(-3) }, { sum: 38, what: 'Food', day: today(-3) }, { sum: 29, what: 'Food', day: today(-2) }, { sum: 64, what: 'Travel', day: today(-2) }, { sum: 35, what: 'Food', day: today(-1) }, { sum: 4.5, what: 'Food', day: today() }, { sum: 12, what: 'Travel', day: today() }, { sum: 18, what: 'Fun', day: today() }] }
const WHAT = { Food: 'utensils', Travel: 'bus', Sleep: 'bed', Fun: 'music', Other: 'bag' },
  fix = n => n.toLocaleString('en-US', { maximumFractionDigits: n % 1 && Math.abs(n) < 100 ? 2 : 0, minimumFractionDigits: n % 1 && Math.abs(n) < 100 ? 2 : 0 })

export default function LeftToday() {
  const spent = useRecords('./spent'), small = screen.narrow
  const [budget, setBudget] = useSaved('budget', 1400)
  const [from, setFrom] = useSaved('from', today(-4))
  const [length, setLength] = useSaved('length', 14)
  const [typed, setTyped] = useState('')
  const [plan, setPlan] = useState(false)
  const gone = Math.max(0, Math.round((Date.parse(today()) - Date.parse(from)) / 864e5)),
    days = Math.max(1, length - gone),
    before = spent.filter(s => s.day < today() && s.day >= from).reduce((a, s) => a + s.sum, 0), mine = spent.where({ day: today() }), used = mine.reduce((a, s) => a + s.sum, 0)
  // What is left of the whole, shared by the days that are left: a dear day makes the next ones smaller.
  const share = Math.max(0, (budget - before) / days), left = share - used,
    H = screen.height, full = Math.max(0, Math.min(1, share ? left / share : 0)),
    n = Number(typed) || 0, tomorrow = days > 1 ? Math.max(0, (budget - before - used - n) / (days - 1)) : 0
  const key = k => setTyped(t => k === 'back' ? t.slice(0, -1) : k === '.' ? (t.includes('.') ? t : (t || '0') + '.') : t.includes('.') && t.split('.')[1].length > 1 || t.length > 6 ? t : t + k)
  const pay = what => { if (n > 0) { setFrom(from); spent.add({ sum: n, what, day: today() }); setTyped('') } else app.notify('Type the sum first') }
  useKey('*', k => { if (!plan && /^[0-9.]$/.test(k)) key(k) })
  const past = Array.from({ length: Math.min(gone, small ? 6 : 10) }, (_, i) => { const d = today(i - Math.min(gone, small ? 6 : 10)); return { d, sum: spent.where({ day: d }).reduce((a, s) => a + s.sum, 0) } }),
    top = Math.max(share, ...past.map(p => p.sum), 1), Pad = (
    <Col w={small ? 'fill' : 360} gap={8}>
      <Row w="fill" h={64} pad={[18, 0]} bg="surface" radius={14}><Text size={34} weight={600} grow color={typed ? 'text' : 'muted'}>{typed || '0'}</Text>
        {n > 0 && <Text color="muted" size={13} align="end">{days > 1 ? `then ${fix(Math.round(tomorrow))} a day` : 'last day'}</Text>}</Row>
      <Grid cols={3} gap={8}>{['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'].map(k => <Stack key={k} w="fill" h={small ? 52 : 58} radius={14} bg="surface/70" align="center" justify="center" onPress={() => key(k)} label={k === 'back' ? 'Take back' : k} hover={{ bg: 'surface' }} press={{ bg: 'raised' }}>{k === 'back' ? <Icon name="arrow-left" size={22} /> : <Text size={24} weight={500}>{k}</Text>}</Stack>)}</Grid>
      <Row w="fill" gap={8}>{Object.entries(WHAT).map(([w, icon]) => <Col key={w} grow h={64} radius={14} bg={n > 0 ? 'text' : 'text/35'} align="center" justify="center" gap={3} onPress={() => pay(w)} label={`Spent on ${w}`} motion="smooth"><Icon name={icon} size={20} color="bg" />
        <Text size={12} color="bg">{w}</Text></Col>)}</Row>
    </Col>)
  return (
    <Stack w="fill" minH={H} bg="bg">
      <Col x={0} y={(small ? 470 : H) * (1 - full * .92)} w={screen.width} h={small ? 470 * full * .92 : H * full * .92} bg="accent" motion="spring" />
      <Row w="fill" minH={H} wrap={small} align={small ? 'start' : 'center'} pad={small ? [16, 20] : [56, 36]} gap={small ? 20 : 60}>
        <Col w={small ? screen.width - 32 : undefined} grow={!small} h={small ? 430 : H - 72} gap={0}>
          <Row w="fill"><Text size={small ? 19 : 24} weight={600} grow>{left < 0 ? 'Over for today by' : 'Left for today'}</Text>
            <Button kind="quiet" color="text" icon="sliders" onPress={() => setPlan(true)}>Day {Math.min(gone + 1, length)} of {length}</Button></Row>
          <Space />
          <Text font="title" size={Math.min(small ? 190 : 400, (small ? 700 : 1300) / Math.max(2, fix(Math.abs(left)).length))} leading={0.95} color={left < 0 ? 'bad' : 'text'}>{fix(Math.abs(left < 100 && left > -100 ? Math.round(left * 100) / 100 : Math.round(left)))}</Text>
          <Space />
          <Row w="fill" align="end" gap={small ? 6 : 10}>
            {past.map(p => <Col key={p.d} grow gap={4} align="center" label={`${p.d}: ${p.sum}`}><Text size={13}>{Math.round(p.sum)}</Text>
              <Col w="fill" h={Math.max(3, p.sum / top * 80)} bg={p.sum > share * 1.05 ? 'bad' : 'text'} radius={4} />
                <Text size={12}>{Number(p.d.slice(8))}</Text></Col>)}
            <Col grow={2} gap={2}><Text size={15} weight={600}>{fix(Math.round(budget - before - used))} for {days} {days === 1 ? 'day' : 'days'}</Text>
              <Text size={14}>{fix(Math.round(share))} was today’s share</Text></Col>
          </Row>
        </Col>
        <Col w={small ? screen.width - 32 : 360} gap={14}>{Pad}
          <Row wrap gap={6}>{mine.map(s => <Row key={s.id} h={36} pad={[12, 0]} gap={8} radius={18} bg="surface"><Icon name={WHAT[s.what] ?? 'bag'} size={15} />
            <Text weight={600}>{fix(s.sum)}</Text><Icon name="close" size={14} color="muted" label={`Remove ${s.sum}`} onPress={() => spent.remove(s.id)} /></Row>)}</Row></Col>
      </Row>
      {plan && <Dialog title="The whole trip" onClose={() => setPlan(false)} actions={<Button kind="primary" onPress={() => setPlan(false)}>Done</Button>}><Field label="Money for the whole trip" type="number" value={String(budget)} onChange={v => setBudget(Math.max(0, Number(v) || 0))} />
        <Row w="fill" gap={12} align="end"><Field grow label="First day" value={from} onChange={v => { if (/^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v))) setFrom(v) }} />
          <Field w={150} label="Days"><Stepper value={length} min={1} max={365} onChange={setLength} /></Field></Row></Dialog>}
    </Stack>
  )
}
