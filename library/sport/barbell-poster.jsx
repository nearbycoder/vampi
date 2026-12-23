export const page = { title: 'Heavy', icon: 'dumbbell', about: 'Log a lift, see what you are good for', style: {
  colors: { bg: '#d3230f', surface: '#b81b09', raised: '#a21505', line: '#f2705c', text: '#fff3e6', muted: '#ffc9b8', accent: '#fff3e6', onAccent: '#a21505' },
  fonts: { body: 'condensed', title: 'display' }, sizes: { xs: 14, sm: 16, md: 18, lg: 22 }, radius: { control: 0, card: 0 } } }
const day = d => new Date(Date.UTC(2026, 11, 23) - d * 864e5).toISOString().slice(0, 10)
export const samples = { './sets': [
  ['Squat', 120, 5, 41], ['Squat', 125, 5, 34], ['Squat', 130, 4, 27], ['Squat', 135, 3, 20], ['Squat', 137.5, 3, 13], ['Squat', 142.5, 2, 6], ['Bench', 80, 5, 39], ['Bench', 82.5, 5, 30], ['Bench', 85, 4, 18], ['Bench', 90, 2, 4],
  ['Deadlift', 150, 5, 40], ['Deadlift', 160, 3, 25], ['Deadlift', 165, 4, 11], ['Deadlift', 175, 2, 2], ['Press', 50, 5, 37], ['Press', 52.5, 5, 22], ['Press', 55, 4, 8],
].map(([lift, kg, reps, ago]) => ({ lift, kg, reps, day: day(ago) })) }
const LIFTS = ['Squat', 'Bench', 'Deadlift', 'Press']
const max = s => (s.reps === 1 ? s.kg : s.kg * (1 + s.reps / 30))
const nice = kg => String(Math.round(kg / 2.5) * 2.5)

function Climb({ sets, h }) {
  const small = screen.narrow
  return (
    <Draw w="fill" h={h}>{({ w }) => {
      const v = sets.map(max), top = Math.max(...v, 1), low = Math.min(...v, top) * 0.86, each = w / Math.max(small ? 5 : 6, v.length)
      return v.map((x, i) => { const high = Math.max(26, (x - low) / (top - low) * (h - 34)); return <Fragment key={i}>
        <Rect x={i * each} y={h - high} w={each - 5} h={high} fill={x === top ? 'accent' : 'raised'} />
        <Label x={i * each + 8} y={h - 9} size={16} weight={600} color={x === top ? 'raised' : 'text'}>{`${sets[i].kg} × ${sets[i].reps}`}</Label>
      </Fragment> })
    }}</Draw>
  )
}

export default function Heavy() {
  const sets = useRecords('./sets', { sort: 'day' })
  const [lift, setLift] = useSaved('lift', 'Squat')
  const [kg, setKg] = useState(140)
  const [reps, setReps] = useState(3)
  const mine = sets.where({ lift }), best = mine.reduce((a, s) => (max(s) > (a ? max(a) : 0) ? s : a), null), one = best ? max(best) : 0, small = screen.narrow, Lead = small ? Col : Row
  const now1 = max({ kg, reps }), record = now1 > one
  const dial = (label, value, step, low, set) => (
    <Col grow gap={6}>
      <Text color="muted">{label}</Text>
      <Row w="fill" h={64} border="line" borderW={2}>
        <Stack w={52} h="fill" align="center" justify="center" onPress={() => set(Math.max(low, value - step))} label={`Less ${label}`}><Icon name="minus" /></Stack>
        <Text grow align="center" font="title" size={34}>{value}</Text>
        <Stack w={52} h="fill" align="center" justify="center" onPress={() => set(value + step)} label={`More ${label}`}><Icon name="plus" /></Stack>
      </Row>
    </Col>
  )
  const table = [100, 95, 90, 85, 80, 70, 60].map(p => [p, nice(one * p / 100)])
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 18] : [48, 32]} gap={small ? 20 : 26}>
      <Row w="fill" gap={small ? 14 : 34} align="end" wrap={small}>
        {LIFTS.map(l => <Text key={l} font="title" upper size={small ? 26 : 44} leading={1.1} color={l === lift ? 'text' : '#ffb3a1'} onPress={() => { setLift(l); const last = sets.where({ lift: l }).at(-1); if (last) { setKg(last.kg); setReps(last.reps) } }}>{l}</Text>)}
      </Row>
      <Lead w="fill" align={small ? 'start' : 'end'} gap={small ? 2 : 16}>
        <Text font="title" size={small ? 158 : 330} leading={0.98} track={-2}>{nice(one)}</Text>
        <Col gap={0} pad={[0, 0, small ? 0 : 40, 0]}><Text size={small ? 24 : 40} weight={600} leading={1}>kg</Text><Text color="muted" size={small ? 16 : 20} maxW={small ? 330 : 200}>{best ? `for one, going by ${best.kg} × ${best.reps}` : 'Log a set to begin'}</Text></Col>
      </Lead>
      {mine.length ? <Climb sets={mine.slice(small ? -5 : -10)} h={small ? 110 : 120} /> : <Text color="muted">No sets of this lift yet.</Text>}
      <Grid cols={small ? 1 : ['fill', 'fill']} gap={small ? 22 : 56}>
        <Row w="fill" gap={12} align="end">
          {dial('Weight', kg, 2.5, 0, setKg)}{!small && dial('Reps', reps, 1, 1, setReps)}
          {!small && <Button kind="primary" h={64} onPress={() => sets.add({ lift, kg, reps, day: today() })}>{record ? 'Log a record' : 'Log set'}</Button>}
        </Row>
        {small && <Row w="fill" gap={12} align="end">{dial('Reps', reps, 1, 1, setReps)}<Button grow kind="primary" h={64} onPress={() => sets.add({ lift, kg, reps, day: today() })}>{record ? 'Log a record' : 'Log set'}</Button></Row>}
        <Col gap={8}>
          <Row w="fill" justify="between">{table.map(([p, v]) => <Col key={p} gap={0}><Text size="sm" color="muted">{p}%</Text><Text size={small ? 20 : 26} weight={600}>{v}</Text></Col>)}</Row>
          {best && <Button kind="quiet" color="text" icon="undo" onPress={() => sets.remove(mine.at(-1).id)}>{`Remove the last set, ${mine.at(-1).kg} × ${mine.at(-1).reps}`}</Button>}
        </Col>
      </Grid>
    </Col>
  )
}
