export const page = { title: 'Release Timetable', icon: 'train', about: 'Releases as trains, stages as stations', style: {
  dark: false, colors: { bg: '#ffd21f', surface: '#ffffff', raised: '#ffe57a', line: '#12183f', text: '#12183f', muted: '#4c4d3c', accent: '#12183f', onAccent: '#ffd21f', bad: '#c8102e' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 21 }, radius: { control: 0, card: 0 }, line: 2 } }
const STOPS = ['Code freeze', 'Build', 'Test', 'Staging', 'Sign-off', 'Live'], RUN = [0, 40, 130, 190, 235, 270]
export const samples = { './trains': [
  { name: 'Web 8.4', team: 'Checkout', leaves: 555, passed: 2, late: 0 }, { name: 'Android 5.12', team: 'Mobile', leaves: 600, passed: 0, late: 15 },
  { name: 'iOS 5.12', team: 'Mobile', leaves: 630, passed: 0, late: 0 }, { name: 'Search 2.0', team: 'Data', leaves: 690, passed: 0, late: 0 }, { name: 'Billing 3.9', team: 'Finance', leaves: 780, passed: 0, late: 40 },
] }
const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`

export default function ReleaseTimetable() {
  const trains = useRecords('./trains').by('leaves'), small = screen.narrow
  const [at, setAt] = useState(null), [adding, setAdding] = useState(false), [name, setName] = useState(''), [team, setTeam] = useState(''), [leaves, setLeaves] = useState(840)
  const t = trains.get(at) ?? trains.find(t => t.passed < 6) ?? trains[0]
  const add = () => { if (!name.trim()) return; setAt(trains.add({ name: name.trim(), team: team.trim() || 'Any', leaves, passed: 0, late: 0 })); setName(''); setTeam(''); setAdding(false) }
  const Num = ({ children, size, late }) => <Text size={size} weight={700} leading={1} color={late ? 'bad' : 'text'}>{children}</Text>
  const row = small ? 62 : 88
  return (
    <Col w="fill" minH={screen.height} pad={small ? [14, 16] : [44, 34]} gap={small ? 18 : 26}>
      <Row w="fill" align="end" gap={16}>
        <Text size={small ? 46 : 84} weight={700} leading={0.86} grow track={-1}>Departures</Text>
        <Button kind="primary" icon="plus" size="lg" onPress={() => setAdding(true)}>{small ? 'Add' : 'Add a release'}</Button>
      </Row>
      <Grid cols={small ? 1 : ['fill', 380]} gap={small ? 24 : 44} align="start">
        <Col gap={0}>
          <Row w="fill" pad={[0, 0, 6, 0]} gap={14} border="line" borders="b" borderW={4}>
            <Text w={small ? 62 : 84}>Freeze</Text><Text grow>Release</Text>{!small && <Text w={120}>Next stop</Text>}<Text w={small ? 62 : 90} align="right">Live</Text>
          </Row>
          {trains.map(r => (
            <Row key={r.id} w="fill" h={row} gap={14} border="line" borders="b" borderW={1} bg={t?.id === r.id ? 'surface' : undefined} onPress={() => setAt(r.id)} label={r.name}>
              <Col w={small ? 62 : 84} pad={[small ? 4 : 8, 0]}><Num size={small ? 24 : 32}>{hm(r.leaves)}</Num></Col>
              <Col grow gap={2}><Text size={small ? 22 : 30} weight={600} leading={1} lines={1}>{r.name}</Text><Text size={15} color="muted" leading={1}>{r.team}</Text></Col>
              {!small && <Text w={120} size={18}>{r.passed > 5 ? 'Arrived' : STOPS[r.passed]}</Text>}
              <Col w={small ? 62 : 90} align="end" gap={2} pad={[0, 0, 0, 0]}><Num size={small ? 22 : 26} late={r.late > 0}>{hm(r.leaves + RUN[5] + r.late)}</Num>{r.late > 0 && <Text size={15} weight={600} color="bad" leading={1}>{r.late} late</Text>}</Col>
            </Row>
          ))}
          {trains.length === 0 && <Text size={24}>No releases today.</Text>}
        </Col>
        {t && (
          <Col bg="surface" pad={small ? [16, 18] : [24, 24]} gap={16}>
            <Row w="fill" align="start"><Col grow gap={2}><Text size={34} weight={700} leading={1}>{t.name}</Text><Text color="muted">{t.late ? `Running ${t.late} minutes late` : 'On time'}</Text></Col>
              <Menu items={[{ label: 'Send it back to the start', icon: 'undo', onPress: () => trains.put(t.id, { passed: 0, late: 0 }) }, { label: 'Cancel this release', icon: 'trash', danger: true, onPress: () => trains.remove(t.id) }]} /></Row>
            <Stack w="fill">
              <Draw x={0} y={0} w={66} h={6 * 46}>
                <Line x1={56} y1={20} x2={56} y2={5 * 46 + 20} stroke="line" strokeW={7} cap="butt" />
                {STOPS.map((_, i) => <Circle key={i} cx={56} cy={i * 46 + 20} r={i === 5 || i === 0 ? 9 : 7} fill={i < t.passed ? 'line' : 'surface'} stroke="line" strokeW={3} motion="smooth" />)}
              </Draw>
              <Col w="fill" gap={0}>
                {STOPS.map((s, i) => {
                  const done = i < t.passed, late = !done && t.late > 0
                  return (
                    <Row key={s} w="fill" h={46} gap={34} align="start" pad={[0, 9, 0, 0]} onPress={() => trains.put(t.id, { passed: i < t.passed ? i : i + 1 })} label={`${s} ${done ? 'passed' : 'not passed'}`}>
                      <Text w={42} size={19} weight={600} strike={late} color={done || late ? 'muted' : 'text'}>{hm(t.leaves + RUN[i])}</Text>
                      <Text grow size={21} weight={i === t.passed ? 700 : 500} color={done ? 'muted' : 'text'} leading={1.2}>{s}</Text>
                      {late && <Text size={19} weight={700} color="bad">{hm(t.leaves + RUN[i] + t.late)}</Text>}
                    </Row>
                  )
                })}
              </Col>
            </Stack>
            <Row gap={8} w="fill"><Button grow kind="outline" off={!t.late} onPress={() => trains.put(t.id, { late: Math.max(0, t.late - 5) })}>5 min back</Button><Button grow kind="outline" onPress={() => trains.put(t.id, { late: t.late + 5 })}>5 min late</Button></Row>
          </Col>
        )}
      </Grid>
      {adding && <Dialog title="Add a release" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={add}>Put it on the board</Button>}>
        <Row w="fill" gap={12}><Field grow label="Release" placeholder="Web 8.5" value={name} onChange={setName} onEnter={add} /><Field w={130} label="Team" placeholder="Checkout" value={team} onChange={setTeam} /></Row>
        <Row w="fill"><Text grow>Code freeze at <Text weight={700}>{hm(leaves)}</Text>, live at <Text weight={700}>{hm(leaves + RUN[5])}</Text></Text></Row>
        <Slider label="Code freeze" value={leaves} min={360} max={1140} step={15} onChange={setLeaves} />
      </Dialog>}
    </Col>
  )
}
