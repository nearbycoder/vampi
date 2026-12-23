export const page = { title: 'Pocket Circles', icon: 'baby', about: 'A child shares out each week: spend, save, give', style: {
  dark: false, colors: { bg: '#ff7a66', surface: '#ff9080', raised: '#ffab9e', line: '#d9543f', text: '#1b1f4b', muted: '#5a2430', accent: '#1b1f4b', onAccent: '#fff4e6', cream: '#fff4e6', sun: '#ffd23f', navy: '#1b1f4b' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 999, card: 24 } } }
export const samples = { './log': [
  { jar: 'save', n: 3, day: '2026-11-29' }, { jar: 'spend', n: 2, day: '2026-11-29' }, { jar: 'give', n: 1, day: '2026-11-29' }, { jar: 'save', n: 4, day: '2026-12-06' }, { jar: 'spend', n: 2, day: '2026-12-06' }, { jar: 'spend', n: -3, day: '2026-12-09', why: 'Stickers' }, { jar: 'save', n: 3, day: '2026-12-13' }, { jar: 'give', n: 1, day: '2026-12-13' }, { jar: 'spend', n: 2, day: '2026-12-13' },
] }
const JARS = { spend: { name: 'Spend', bg: 'sun', ink: 'navy' }, save: { name: 'Save', bg: 'navy', ink: 'cream' }, give: { name: 'Give', bg: 'cream', ink: 'navy' } }

export default function PocketCircles() {
  const log = useRecords('./log', { sort: 'day' })
  const [kid, setKid] = useSaved('kid', 'Milo')
  const [week, setWeek] = useSaved('week', 6)
  const [hand, setHand] = useSaved('hand', 6)
  const [goal, setGoal] = useSaved('goal', 'Skateboard')
  const [cost, setCost] = useSaved('cost', 35)
  const [open, setOpen] = useState(null)
  const [why, setWhy] = useState('')
  const narrow = screen.narrow, sum = j => log.reduce((a, l) => a + (l.jar === j ? l.n : 0), 0), W = narrow ? 358 : Math.min(1080, screen.width - 100), H = narrow ? 440 : 480
  const put = j => { if (hand > 0) { log.add({ jar: j, n: 1, day: today() }); setHand(hand - 1) } else setOpen(open === j ? null : j) }
  const take = n => { if (sum(open) >= n) { log.add({ jar: open, n: -n, day: today(), why: why.trim() }); setWhy('') } }
  const size = j => Math.max(narrow ? 104 : 170, Math.min(narrow ? 214 : 400, (narrow ? 52 : 92) * Math.sqrt(Math.max(1, sum(j)))))
  const spots = narrow ? { save: [W - size('save'), 40], spend: [0, 170], give: [W / 2 - size('give') / 2 + 34, H - size('give')] } : { spend: [40, H - size('spend') - 40], save: [W / 2 - size('save') / 2, H / 2 - size('save') / 2], give: [W - size('give') - 60, 60] }
  const missing = Math.max(0, cost - sum('save')), last = log.filter(l => l.n < 0).slice(-3).reverse()
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? 16 : [50, 36]} gap={narrow ? 10 : 18}>
      <Row w="fill" align="end" gap={12}>
        <Col grow gap={0}><Row gap={0}><Entry w={narrow ? 130 : 220} label="Name" size={narrow ? 34 : 56} weight={900} value={kid} onChange={setKid} /></Row><Text size={narrow ? 15 : 19} weight={700}>{hand > 0 ? `${hand} ${hand === 1 ? 'coin' : 'coins'} to share out. Tap a circle.` : 'All shared out. Tap a circle to take from it.'}</Text></Col>
        <Button kind="primary" size="lg" icon="plus" onPress={() => setHand(hand + week)}>{narrow ? `Week, ${week}` : `This week's ${week}`}</Button>
      </Row>
      <Row gap={narrow ? 5 : 8} minH={narrow ? 36 : 48} wrap>
        {Array.from({ length: Math.min(hand, 24) }, (_, i) => <Stack key={i} w={narrow ? 34 : 46} h={narrow ? 34 : 46} radius={23} bg="cream" border="navy" borderW={3} align="center" justify="center" enter="pop"><Text weight={900} size={narrow ? 14 : 18}>1</Text></Stack>)}
      </Row>
      <Stack w={W} h={H}>
        {Object.entries(JARS).map(([j, q]) => { const s = size(j), [x, y] = spots[j]; return (
          <Stack key={j} x={x} y={y} w={s} h={s} radius={s / 2} bg={q.bg} color={q.ink} align="center" justify="center" onPress={() => put(j)} label={`${q.name}, ${sum(j)}`} motion="spring" border={open === j ? 'cream' : undefined} borderW={6}>
            <Col w="hug" align="center" gap={0}><Text size={narrow ? 15 : 20} weight={800}>{q.name}</Text><Text size={Math.round(s * 0.36)} weight={900} leading={1}>{sum(j)}</Text>{j === 'save' && s > 150 && <Text size={narrow ? 12 : 15} weight={700} align="center">{missing ? `${missing} more for the` : 'enough for the'}{'\n'}{goal.toLowerCase()}</Text>}</Col>
          </Stack>) })}
      </Stack>
      {open && !hand ? (
        <Row w="fill" gap={8} wrap><Input grow={!narrow} w={narrow ? 'fill' : undefined} placeholder={`What was it for? (${JARS[open].name})`} value={why} onChange={setWhy} />{[1, 2, 5].map(n => <Button key={n} size="lg" kind="primary" off={sum(open) < n} onPress={() => take(n)}>Take {n}</Button>)}<Button size="lg" kind="quiet" onPress={() => setOpen(null)}>Close</Button></Row>
      ) : (
        <Row w="fill" gap={narrow ? 14 : 34} align="end" wrap={narrow}>
          <Col gap={0}><Text weight={800} size={13}>Saving for</Text><Entry w={narrow ? 130 : 190} label="Saving for" size={narrow ? 18 : 22} weight={800} value={goal} onChange={setGoal} /></Col>
          <Col gap={0}><Text weight={800} size={13}>It costs</Text><Entry w={60} type="number" label="It costs" size={narrow ? 18 : 22} weight={800} value={String(cost)} onChange={v => setCost(Math.max(0, parseInt(v) || 0))} /></Col>
          <Col gap={2}><Text weight={800} size={13}>A week</Text><Stepper value={week} min={1} max={20} onChange={setWeek} /></Col>
          {!narrow && <Space />}{!narrow && last.map(l => <Text key={l.id} weight={700}>{l.why || 'Taken'} {l.n}</Text>)}
        </Row>
      )}
    </Col>
  )
}
