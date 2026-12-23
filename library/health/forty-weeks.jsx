export const page = { title: 'Forty weeks', icon: 'sprout', about: 'A stalk for every week until the date', style: {
  dark: false, colors: { bg: '#dce4cf', surface: '#eef2e4', raised: '#c9d5b7', line: '#a5b78e', text: '#22351f', muted: '#566b4d', accent: '#b8542f', onAccent: '#fdf6ec' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 99, card: 12 } } }

const MON = 'January February March April May June July August September October November December'.split(' ')
const nice = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`, day = d => new Date(d + 'T12:00:00Z').getTime(), shift = (d, n) => new Date(day(d) + n * 864e5).toISOString().slice(0, 10)
export const samples = {
  './weeks': [{ id: '7', note: 'Told Mum on the phone' }, { id: '12', note: 'First picture on the fridge' }, { id: '16', note: 'Coffee smells right again' }, { id: '19', note: 'A flutter, or lunch' }, { id: '22', note: 'Painted half the small room' }],
  './visits': [{ week: 12, what: 'First scan' }, { week: 20, what: 'Second scan' }, { week: 25, what: 'Midwife, blood test' }, { week: 30, what: 'Third scan' }, { week: 32, what: 'Course begins, Thursdays' }, { week: 36, what: 'See the birth ward' }],
}

export default function FortyWeeks() {
  const weeks = useRecords('./weeks'), visits = useRecords('./visits').by('week')
  const [due, setDue] = useSaved('due', today(123))
  const [open, setOpen] = useState(null)
  const [what, setWhat] = useState('')
  const [setup, setSetup] = useState(false)
  const left = Math.round((day(due) - day(today())) / 864e5), gone = 280 - left, week = Math.max(1, Math.min(40, Math.floor(gone / 7) + 1)), at = open ?? week, note = weeks.get(String(at))?.note ?? ''
  const narrow = screen.narrow, W = screen.width, H = narrow ? 330 : Math.min(400, screen.height - 440), first = shift(due, -280 + (at - 1) * 7), mine = visits.filter(v => v.week === at), next = visits.find(v => v.week >= week)
  const gap = (W - (narrow ? 20 : 90)) / 40, x = i => (narrow ? 10 : 45) + (i - 0.5) * gap, tall = i => 26 + (H - 96) * Math.pow(i / 40, 1.15), sway = i => Math.sin(i * 2.1) * gap * 0.45
  const stalk = i => {
    const X = x(i), h = tall(i), top = H - 34 - h, s = sway(i), done = i <= week, ink = i === at ? 'accent' : done ? 'text' : 'line', leaves = Math.min(5, 1 + Math.floor(i / 8)), L = Math.min(narrow ? 7 : 15, 5 + i * 0.3)
    return <Fragment key={i}>
      <Path d={`M${X} ${H - 34}Q${X + s} ${H - 34 - h * 0.5} ${X} ${top}`} stroke={ink} strokeW={i === at ? 2.6 : 1.4} />
      {done && Array.from({ length: leaves }, (_, k) => { const y = H - 34 - h * (0.35 + k * 0.6 / leaves), side = (k + i) % 2 ? 1 : -1; return <Path key={k} d={`M${X + s * 0.4} ${y}q${side * L * 0.4} ${-L * 0.9} ${side * L} ${-L * 0.9}q${-side * L * 0.1} ${L * 0.8} ${-side * L} ${L * 0.9}Z`} fill={ink} /> })}
      <Circle cx={X} cy={top} r={i === 40 ? 7 : visits.some(v => v.week === i) ? 5 : 2.4} fill={visits.some(v => v.week === i) || i === 40 ? 'accent' : ink} />
      {(i % (narrow ? 10 : 5) === 0 || i === at) && <Label x={X} y={H - 12} anchor="center" size={narrow ? 12 : 14} weight={i === at ? 700 : 400} color={i === at ? 'accent' : 'muted'}>{i}</Label>}
    </Fragment>
  }
  const pick = e => setOpen(Math.max(1, Math.min(40, Math.round((e.x - (narrow ? 10 : 45)) / gap + 0.5)))), Flow = narrow ? Col : Row, side = narrow ? 16 : 56
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={narrow ? 18 : 10}>
      <Row w="fill" align="start" gap={16} pad={[side, narrow ? 20 : 36]}>
        <Col grow gap={0}><Text italic color="muted" size="lg">Week</Text><Text font="title" size={narrow ? 92 : 150} leading={1.18} weight={600}>{week}</Text></Col>
        <Col align="end" gap={2}><Text font="title" size={narrow ? 22 : 34} weight={600}>{nice(due)}</Text><Text color="muted">{left > 0 ? `${left} ${left === 1 ? 'day' : 'days'} to go` : left === 0 ? 'today' : `${-left} ${left === -1 ? 'day' : 'days'} past`}</Text>
          <Button size="sm" kind="quiet" icon="edit" onPress={() => setSetup(true)}>Change date</Button>
        </Col>
      </Row>
      <Draw w={W} h={H} onPress={pick} onDrag={pick} label="Weeks" cursor="pointer">
        <Rect x={0} y={H - 34} w={W} h={34} fill="raised" />{Array.from({ length: 40 }, (_, i) => stalk(i + 1))}
      </Draw>
      <Flow w="fill" gap={narrow ? 18 : 60} pad={[side, narrow ? 16 : 28]} bg="surface" align="start">
        <Col w={narrow ? 'fill' : 260} gap={2}>
          <Text font="title" size={26} weight={600}>Week {at}</Text>
          <Text color="muted">{nice(first)} to {nice(shift(first, 6))}</Text>
          {at !== week && <Button size="sm" kind="quiet" onPress={() => setOpen(null)}>Back to this week</Button>}
        </Col>
        <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={8}>
          <Row w="fill" border="text" borders="b" minH={44}><Entry grow size={18} label="A line to remember this week" placeholder={at > week ? 'Something to look forward to' : 'A line to remember this week'} value={note} onChange={v => (v ? weeks.put(String(at), { note: v }) : weeks.remove(String(at)))} /></Row>
          <Row w="fill" gap={8}><Entry grow label="An appointment this week" placeholder="An appointment this week" value={what} onChange={setWhat} onEnter={() => { if (what.trim()) visits.add({ week: at, what: what.trim() }); setWhat('') }} /><Button kind="outline" icon="plus" onPress={() => { if (what.trim()) visits.add({ week: at, what: what.trim() }); setWhat('') }}>Add</Button></Row>
          {mine.map(v => <Row key={v.id} w="fill" gap={10} minH={38}><Col w={9} h={9} radius={5} bg="accent" /><Text grow>{v.what}</Text><Button size="sm" kind="quiet" icon="trash" label={`Remove ${v.what}`} onPress={() => visits.remove(v.id)} /></Row>)}
        </Col>
        {next && <Col w={narrow ? 'fill' : 230} gap={2} onPress={() => setOpen(next.week)} label={`Next, ${next.what}`}><Text color="muted" size="sm">{next.week === week ? 'This week' : `In ${next.week - week} ${next.week - week === 1 ? 'week' : 'weeks'}`}</Text><Text size="lg" color="accent">{next.what}</Text></Col>}
      </Flow>
      {setup && <Dialog title="The date" onClose={() => setSetup(false)} actions={<Button kind="primary" onPress={() => setSetup(false)}>Done</Button>}>
        <Text font="title" size={34} align="center" w="fill">{nice(due)}</Text>
        <Row w="fill" justify="center" gap={6}>{[[-7, 'A week back'], [-1, 'A day back'], [1, 'A day on'], [7, 'A week on']].map(([n, t]) => <Button key={n} label={t} onPress={() => { const d = shift(due, n), l = (day(d) - day(today())) / 864e5; if (l > -15 && l < 281) setDue(d) }}>{n > 0 ? `+${n}` : `−${-n}`}</Button>)}</Row>
      </Dialog>}
    </Col>
  )
}
