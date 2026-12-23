export const page = { title: 'Queen calendar', icon: 'crown', about: 'From grafted larva to laying queen, day by day', style: {
  dark: false, colors: { bg: '#fdf6e3', surface: '#fffcf3', raised: '#f6e5b8', line: '#e0c885', text: '#2b1d05', muted: '#7a6330', accent: '#e08a00', onAccent: '#2b1300', bad: '#b4340f' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 8, card: 12 } } }
// Counted from the day of grafting. A queen takes 16 days from the egg, and the larva is grafted on the fourth.
const PLAN = [[-4, 'Shut the breeder queen on an empty comb', 'so that every larva is one age'], [-1, 'Make the starter hive queenless', 'crowded, well fed, with much pollen'], [0, 'Graft', 'larvae under a day old, no larger than the egg was'], [1, 'Count the cells they took', 'wax drawn, larva in jelly'], [5, 'Cells are capped', 'now do not knock or tilt them until day 10'], [10, 'Move ripe cells to the mating hives', 'the last safe day; keep them warm and upright'], [12, 'Queens come out', 'look for a neat round lid'], [18, 'Mating flights', 'warm still afternoons. Leave the hives shut'], [26, 'Look for eggs', 'one to a cell, at the bottom'], [35, 'Capped worker brood', 'flat lids: she is good. Mark her']]
const MARK = [['blue', '#2a62c9'], ['white', '#ffffff'], ['yellow', '#f4d11f'], ['red', '#cf2a27'], ['green', '#2e8f4a']]
export const samples = { './rounds': [{ name: 'Line 14, first round', day: today(-9), graft: 24, took: 17, out: 0, mated: 0 }, { name: 'Line 6', day: today(-31), graft: 20, took: 14, out: 12, mated: 9 }, { name: 'Carniolan, from Vera', day: today(3), graft: 30, took: 0, out: 0, mated: 0 }] }
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5),
  plus = (d, k) => new Date(Date.parse(d + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10),
  say = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

export default function QueenCalendar() {
  const n = screen.narrow, rounds = useRecords('./rounds'),
    [on, setOn] = useSaved('round', 's1'),
    [pick, setPick] = useState(null),
    r = rounds.get(on) ?? rounds[0]
  const add = () => { setOn(rounds.add({ name: 'New round', day: today(4), graft: 20, took: 0, out: 0, mated: 0 })); setPick(null) }
  if (!r) return <Col w="fill" minH={screen.height} justify="center"><Empty icon="crown" title="No rounds yet" action={<Button kind="primary" onPress={add}>Plan a round</Button>}>Give the day you will graft, and every other day follows from it.</Empty></Col>
  const now_ = days(r.day, today()), next = PLAN.find(p => p[0] >= now_),
    sel = pick ?? Math.max(-4, Math.min(35, now_)),
    job = [...PLAN].reverse().find(p => p[0] <= sel) ?? PLAN[0], exact = PLAN.find(p => p[0] === sel)
  const cols = n ? 6 : 8, W = n ? screen.width - 24 : Math.min(620, screen.width * .52),
    a = W / (cols + .5) / Math.sqrt(3), wx = a * Math.sqrt(3),
    rows = Math.ceil(40 / cols), H = a * (1.5 * rows + .5) + 4
  const spot = i => { const q = Math.floor(i / cols), c = i % cols; return [wx * (c + .5 + (q % 2 ? .5 : 0)), a * (1 + 1.5 * q) + 2] },
    hex = (x, y, s) => Array.from({ length: 6 }, (_, i) => [x + s * Math.sin(i * Math.PI / 3), y - s * Math.cos(i * Math.PI / 3)])
  const year = Number(plus(r.day, 26).slice(0, 4)), [colour, dye] = MARK[year % 5]
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="center" justify="center" gap={n ? 18 : 56} pad={n ? [12, 16] : [36, 30]}>
      <Draw w={W} h={H} label="Forty days as comb. Tap a day" cursor="pointer" onPress={e => { const i = Array.from({ length: 40 }, (_, i) => i).sort((p, q) => Math.hypot(spot(p)[0] - e.x, spot(p)[1] - e.y) - Math.hypot(spot(q)[0] - e.x, spot(q)[1] - e.y))[0]; setPick(i - 4) }}>
        {Array.from({ length: 40 }, (_, i) => { const d = i - 4, [x, y] = spot(i), job = PLAN.some(p => p[0] === d), past = d < now_, is = d === now_
          return <Fragment key={i}><Poly closed points={hex(x, y, a * .94)} fill={is ? 'text' : job ? (past ? '#e9b64a' : '#f3a61c') : past ? '#f3d68d' : d > 4 && d < 12 ? '#f7e3ac' : '#fbeec9'} stroke={d === sel ? 'text' : undefined} strokeW={3.5} />
            {job && <Circle cx={x} cy={y} r={a * .56} stroke={is ? '#f3a61c' : '#2b1d05'} strokeW={1.6} opacity={.55} />}
            <Label x={x} y={y + 1} anchor="center" base="middle" size={n ? 16 : 22} weight={job || is ? 700 : 400} color={is ? '#fdf6e3' : 'text'}>{d}</Label></Fragment> })}
      </Draw>
      <Col w={n ? 'fill' : 420} minW={280} gap={n ? 16 : 22}>
        <Col gap={6}><Text color="muted">{sel === now_ ? 'Today' : say(plus(r.day, sel))}, day {sel}</Text>
          <Text size={n ? 34 : 44} weight={700} leading={1.05} track={-1}>{exact ? exact[1] : job[0] === 5 && sel < 10 ? 'Leave the cells alone' : 'Nothing to do'}</Text>
          <Text size={17} color="muted" leading={1.45}>{exact ? exact[2] : `Last: ${job[1].toLowerCase()}.${next && sel >= now_ ? ` Next on ${say(plus(r.day, PLAN.find(p => p[0] > sel)?.[0] ?? 35))}.` : ''}`}</Text></Col>
        <Col gap={0}>{rounds.map(q => { const k = days(q.day, today()), up = PLAN.find(p => p[0] >= k); return <Row key={q.id} w="fill" minH={50} gap={12} border="line" borders="t" onPress={() => { setOn(q.id); setPick(null) }} label={`Open ${q.name}`}><Col w={6} h={30} radius={3} bg={q.id === r.id ? 'accent' : 'raised'} />
          <Col grow gap={0}><Text weight={600}>{q.name}</Text>
          <Text size="sm" color="muted">{up ? `${up[1]}, ${up[0] === k ? 'today' : up[0] - k === 1 ? 'tomorrow' : `in ${up[0] - k} days`}` : 'All done'}</Text></Col>
          <Text weight={600}>{k > 35 ? '' : `day ${k}`}</Text></Row> })}</Col>
        <Col gap={12} pad={18} bg="surface" radius="card" border="line">
          <Row w="fill" gap={10}><Entry grow label="Name of the round" value={r.name} onChange={name => rounds.put(r.id, { name })} weight={600} size={17} />
            <Icon name="trash" size={16} color="muted" label="Remove this round" onPress={() => rounds.remove(r.id)} /></Row>
          <Row w="fill"><Text grow>Graft on</Text>
            <Entry type="date" label="Graft on" w={140} value={r.day} onChange={day => /^\d{4}-\d\d-\d\d$/.test(day) && !isNaN(Date.parse(day)) && rounds.put(r.id, { day })} /></Row>
          {[['Grafted', 'graft', 90], ['Taken', 'took', r.graft], ['Came out', 'out', r.took], ['Laying', 'mated', r.out]].map(([l, k, max]) => <Row key={k} w="fill" gap={10}><Text w={78}>{l}</Text>
            <Draw grow h={10}>{({ w }) => <><Rect x={0} y={0} w={w} h={10} r={5} fill="raised" />
              <Rect x={0} y={0} w={w * r[k] / Math.max(1, r.graft)} h={10} r={5} fill="accent" /></>}</Draw>
            <Stepper value={r[k]} max={max} onChange={v => rounds.put(r.id, { [k]: v })} /></Row>)}
        </Col>
        <Row w="fill" gap={12}><Col w={24} h={24} radius={12} bg={dye} border="text" />
          <Text grow leading={1.4}>Queens of {year} are marked {colour}. {r.mated > 0 ? `${Math.round(r.mated / r.graft * 100)} laying for every 100 grafted.` : 'Expect about half of what you graft.'}</Text>
          <Button icon="plus" onPress={add}>Round</Button></Row>
      </Col>
    </Row>
  )
}
