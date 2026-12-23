export const page = { title: 'Rounds', icon: 'bell', about: 'Boxing rounds with a warning and a rest', style: {
  colors: { bg: '#0f0f12', surface: '#18181d', raised: '#24242b', line: '#3a3a44', text: '#ffffff', muted: '#a5a5b2', accent: '#ffffff', onAccent: '#0f0f12' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 999, card: 0 }, control: { h: 38, touch: 46, pad: 18 } } }
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const KINDS = { Amateur: { rounds: 3, work: 180, rest: 60 }, Professional: { rounds: 12, work: 180, rest: 60 }, 'Heavy bag': { rounds: 6, work: 120, rest: 30 } }
// Where we are, so many seconds after the first bell.
const placeOf = (t, { rounds, work, rest }) => {
  const each = work + rest, i = Math.min(rounds - 1, Math.floor(t / each)), into = t - i * each
  if (i === rounds - 1 && into >= work) return { over: true, round: rounds, left: 0, part: 1 }
  return into < work ? { round: i + 1, left: work - into, part: into / work, work: true } : { round: i + 1, left: each - into, part: (into - work) / rest }
}

export default function Rounds() {
  const [plan, setPlan] = useSaved('plan', KINDS.Professional)
  const [run, setRun] = useState({ gone: 0, since: null })
  const [done, setDone] = useSaved('sessions', [])
  useNow(run.since ? 200 : 60000)
  const t = (run.gone + (run.since ? now() - run.since : 0)) / 1000, at = placeOf(t, plan), small = screen.narrow, left = Math.ceil(at.left), on = !!run.since && !at.over
  const warn = at.work && left <= 10, tone = at.over ? '#24242b' : !at.work ? '#1f6feb' : warn ? '#f2a900' : '#d81e2c', ink = warn ? '#1b1300' : '#ffffff'
  const go = () => (on ? setRun({ gone: t * 1000, since: null }) : setRun({ gone: at.over ? 0 : t * 1000, since: now() }))
  const jump = n => setRun({ gone: Math.max(0, Math.min(plan.rounds - 1, n)) * (plan.work + plan.rest) * 1000, since: run.since ? now() : null })
  useKey('space', go); useKey('right', () => jump(at.round)); useKey('left', () => jump(at.round - 2))
  useEffect(() => { if (at.over) { setDone([{ day: today(), rounds: plan.rounds, work: plan.work }, ...done].slice(0, 30)); setRun(r => ({ ...r, since: null })) } }, [at.over])
  const set = (k, v) => { setPlan({ ...plan, [k]: v }); setRun({ gone: 0, since: null }) }
  const total = plan.rounds * plan.work + (plan.rounds - 1) * plan.rest, week = done.filter(d => d.day >= today(-7)).reduce((a, d) => a + d.rounds, 0)
  return (
    <Col w="fill" minH={screen.height}>
      <Stack w="fill" grow minH={small ? 500 : 470} bg="surface" clip onPress={go} label={on ? 'Pause' : 'Start'}>
        <Draw x={0} y={0} w={screen.width} h={small ? 560 : 640}>{({ w, h }) => <Rect x={0} y={0} w={w * (at.over ? 1 : 1 - at.part)} h={h} fill={tone} />}</Draw>
        <Col w="fill" h="fill" justify="between" pad={small ? 20 : [44, 32]}>
          <Row w="fill" align="start">
            <Col grow gap={0}><Text font="title" size={small ? 30 : 46} leading={1}>{at.over ? 'Finished' : `Round ${at.round}`}</Text><Text size={small ? 16 : 20}>{at.over ? `${plan.rounds} rounds done` : at.work ? (warn ? 'Last ten seconds' : `of ${plan.rounds}`) : 'Rest'}</Text></Col>
            <Icon name={on ? 'pause' : 'play'} size={small ? 30 : 44} />
          </Row>
          <Text font="title" size={small ? 128 : 360} leading={0.9} track={small ? -4 : -14}>{mmss(left)}</Text>
        </Col>
      </Stack>
      <Row w="fill" gap={3} pad={[0, 3]}>{Array.from({ length: plan.rounds }, (_, i) => <Stack key={i} grow h={small ? 34 : 40} bg={i + 1 < at.round || at.over ? '#d81e2c' : i + 1 === at.round ? 'line' : 'raised'} align="center" justify="center" onPress={() => jump(i)} label={`Round ${i + 1}`}><Text size="sm" weight={600}>{i + 1}</Text></Stack>)}</Row>
      <Col w="fill" gap={18} pad={small ? 20 : [44, 24]}>
        <Row w="fill" gap={small ? 14 : 40} wrap>
          {[['Rounds', 'rounds', plan.rounds, 1, 1, 15], ['Work', 'work', mmss(plan.work), 30, 30, 600], ['Rest', 'rest', mmss(plan.rest), 10, 10, 180]].map(([label, k, show, step, low, high]) => (
            <Row key={k} w={small ? '100%' : 'hug'} gap={12}>
              <Text color="muted" w={small ? 90 : undefined}>{label}</Text>
              <Button size="sm" icon="minus" label={`Less ${label}`} onPress={() => set(k, Math.max(low, plan[k] - step))} />
              <Text weight={600} size="xl" minW={48} align="center">{show}</Text>
              <Button size="sm" icon="plus" label={`More ${label}`} onPress={() => set(k, Math.min(high, plan[k] + step))} />
            </Row>
          ))}
        </Row>
        <Row w="fill" gap={8} wrap>
          {Object.entries(KINDS).map(([name, k]) => <Button key={name} size="sm" kind={JSON.stringify(k) === JSON.stringify(plan) ? 'primary' : 'outline'} onPress={() => { setPlan(k); setRun({ gone: 0, since: null }) }}>{name}</Button>)}
          <Text color="muted" size="sm">{`${mmss(total)} in all. ${week ? `${week} rounds this week.` : 'No rounds yet this week.'}`}</Text>
        </Row>
      </Col>
    </Col>
  )
}
