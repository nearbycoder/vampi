export const page = { title: 'Meeting Cost', icon: 'coins', about: 'The price of this meeting, counting up', style: {
  dark: false, colors: { bg: '#ff5c8a', surface: '#ff7ea2', raised: '#ff7ea2', line: '#1a0a10', text: '#1a0a10', muted: '#5b1a30', accent: '#1a0a10', onAccent: '#ffd9e4' },
  fonts: { body: 'geo', title: 'condensed' }, radius: { control: 30, card: 0 }, line: 2, control: { h: 44, touch: 48, pad: 20 } } }
export const samples = { './meetings': [{ name: 'Monday planning', cost: 412.5, secs: 3900, heads: 7, day: today(-2) }, { name: 'The logo again', cost: 268.2, secs: 2580, heads: 6, day: today(-5) }, { name: 'Budget, second round', cost: 655.8, secs: 5400, heads: 8, day: today(-7) }] }
const ROLES = [['Assistant', 32], ['Specialist', 58], ['Lead', 84], ['Director', 130]], two = n => String(n).padStart(2, '0'), clock = s => `${Math.floor(s / 3600) ? Math.floor(s / 3600) + ':' : ''}${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`
const money = n => { const [a, b] = n.toFixed(2).split('.'); return [a.replace(/\B(?=(\d{3})+$)/g, ','), b] }

export default function MeetingCost() {
  const meetings = useRecords('./meetings').by('-day'), small = screen.narrow
  const [heads, setHeads] = useSaved('heads', [1, 3, 1, 1]), [run, setRun] = useSaved('run', null), [name, setName] = useState(''), t = useNow(run?.on ? 200 : 60000)
  // `was` is what earlier stretches cost, so people may come and go while it runs.
  const rate = heads.reduce((n, h, i) => n + h * ROLES[i][1], 0) / 3600, here = heads.reduce((a, b) => a + b, 0), part = run?.on ? (t - run.on) / 1000 : 0, secs = Math.max(0, (run?.secs ?? 0) + part), cost = Math.max(0, (run?.was ?? 0) + part * rate), half = rate * 1800, [whole, cents] = money(run ? cost : half)
  const settle = f => setRun({ was: cost, secs, on: run?.on ? t : null, ...f })
  const people = (i, d) => { const l = [...heads]; l[i] = Math.max(0, Math.min(30, l[i] + d)); if (run) settle({}); setHeads(l) }
  const end = () => { if (secs >= 1) meetings.add({ name: name.trim() || 'Unnamed meeting', cost, secs: Math.round(secs), heads: here, day: today() }); setRun(null); setName('') }
  const size = small ? Math.min(150, 520 / Math.max(3, whole.length)) : Math.min(430, (screen.width - 200) / Math.max(3, whole.length) * 2), month = meetings.filter(m => m.day.slice(0, 7) === today().slice(0, 7)), sum = month.reduce((n, m) => n + m.cost, 0)
  return (
    <Col w="fill" minH={screen.height} pad={small ? [18, 20] : [52, 34]} gap={small ? 20 : 14}>
      <Row w="fill" gap={12}><Entry grow size={small ? 20 : 26} weight={600} placeholder="What is this meeting about?" label="Name" value={name} onChange={setName} onEnter={() => setName(name.trim())} /><Text size={small ? 20 : 26} weight={600}>{clock(Math.floor(secs))}</Text></Row>
      <Row w="fill" align="start" gap={small ? 4 : 12} grow={!small} justify="start">
        <Text font="condensed" size={size} weight={700} leading={0.86} track={-size * 0.03}>{whole}</Text>
        <Text font="condensed" size={size * 0.34} weight={600} leading={1}>{cents}</Text>
      </Row>
      <Row w="fill" gap={10} wrap>
        {run?.on ? <Button kind="primary" size="lg" icon="pause" onPress={() => settle({ on: null })}>Pause</Button> : <Button kind="primary" size="lg" icon="play" off={!here} onPress={() => setRun({ was: cost, secs, on: now() })}>{run ? 'Go on' : 'Start the meeting'}</Button>}
        {run && <Button kind="outline" size="lg" onPress={end}>It is over</Button>}
        <Text size={17} weight={500}>{here ? `${Math.round(rate * 60 * 100) / 100} a minute. ${run ? `Half an hour more: ${Math.round(half)}` : 'Above is what half an hour will cost'}.` : 'Nobody is in the room yet.'}</Text>
      </Row>
      <Grid w="fill" cols={small ? 1 : 4} gap={small ? 0 : 24}>
        {ROLES.map(([r, p], i) => (
          <Row key={r} w="fill" h={small ? 60 : 84} border="line" borders="t" borderW={3} gap={6}>
            <Col grow gap={0}><Text size={18} weight={600}>{r}</Text><Text size={14} color="muted">{p} an hour</Text></Col>
            <Icon name="minus" size={20} label={`One ${r} leaves`} onPress={() => people(i, -1)} /><Text w={44} align="center" font="condensed" size={36} weight={700} leading={1}>{heads[i]}</Text><Icon name="plus" size={20} label={`One ${r} joins`} onPress={() => people(i, 1)} />
          </Row>
        ))}
      </Grid>
      <Row w="fill" border="line" borders="t" borderW={3} pad={[0, 12, 0, 0]} align="start" gap={small ? 12 : 24} wrap={small}>
        <Text size={17} weight={600} w={small ? screen.width - 36 : 250}>{month.length ? `${Math.round(sum)} this month in ${month.length} ${month.length > 1 ? 'meetings' : 'meeting'}` : 'No meetings this month'}</Text>
        {meetings.slice(0, 3).map(m => <Row key={m.id} grow w={small ? screen.width - 36 : undefined} minW={small ? screen.width - 36 : undefined} gap={8} align="start"><Col grow><Text size={16} weight={500} lines={1}>{m.name}</Text><Text size={14} color="muted">{Math.round(m.cost)}, {Math.max(1, Math.round(m.secs / 60))} min, {m.heads} people</Text></Col><Icon name="close" size={15} color="muted" label={`Remove ${m.name}`} onPress={() => meetings.remove(m.id)} /></Row>)}
      </Row>
    </Col>
  )
}
