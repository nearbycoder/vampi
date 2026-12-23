export const page = { title: 'Sixteen weeks', icon: 'run', about: 'A marathon plan drawn as one hill', style: {
  dark: false, colors: { bg: '#fffdf7', surface: '#ffffff', raised: '#f3eedf', line: '#dcd4bd', text: '#23201a', muted: '#716a58', accent: '#ff4f1f', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { md: 15 }, radius: { control: 6, card: 6 } } }
const LONG = [16, 18, 20, 16, 22, 24, 26, 20, 28, 30, 32, 22, 34, 24, 18, 42.2], EASY = [28, 30, 32, 26, 34, 36, 38, 30, 40, 42, 44, 32, 42, 32, 22, 12]
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const planOf = (long, easy, w) => { const q = Math.round(easy * 0.28), t = Math.round(easy * 0.24), last = w === 15; return [
  [0, 'Rest'], last ? [6, 'Easy, last loosener'] : [q, w % 2 ? `Hills, ${4 + Math.floor(w / 3)} × 90 s` : `Intervals, ${4 + Math.floor(w / 4)} × 1 km`], [last ? 0 : easy - q - t - 4, last ? 'Rest' : 'Easy'], last ? [4, 'Easy with strides'] : [t, 'Marathon pace'], [0, 'Rest'], [last ? 2 : 4, 'Shake out'], [long, last ? 'The marathon' : 'Long, slow run']] }
const add = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const nice = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })

export default function Weeks() {
  const [start, setStart] = useSaved('start', today(-42 - (new Date(today()).getUTCDay() + 6) % 7))
  const [done, setDone] = useSaved('done', Object.fromEntries([1, 2, 3, 5, 6, 8, 9, 10, 12, 13, 15, 17, 19, 20, 22, 23, 24, 26, 27, 29, 30, 31, 33, 34, 36, 37, 38, 40, 41, 43].map(d => [d, true])))
  const gone = Math.floor((Date.parse(today()) - Date.parse(start)) / 864e5), now1 = Math.max(0, Math.min(15, Math.floor(gone / 7)))
  const [open, setOpen] = useState(null)
  const w = open ?? now1, small = screen.narrow, plans = LONG.map((l, i) => planOf(l, EASY[i], i)), week = plans[w]
  const km = p => p.reduce((a, d) => a + d[0], 0), ran = i => plans[i].reduce((a, d, k) => a + (done[i * 7 + k] ? d[0] : 0), 0), all = plans.reduce((a, p) => a + km(p), 0), sofar = plans.reduce((a, _, i) => a + ran(i), 0), race = add(start, 111), left = 111 - gone
  useKey('left', () => setOpen(Math.max(0, w - 1))); useKey('right', () => setOpen(Math.min(15, w + 1)))
  const Pair = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 20] : [56, 40]} gap={small ? 22 : 28} justify="between">
      <Pair w="fill" gap={small ? 10 : 24} align={small ? 'start' : 'end'}>
        <Col grow={!small} gap={2}><Text size={small ? 54 : 84} weight={700} leading={0.95} track={-2}>{left > 0 ? `${left} days` : left === 0 ? 'Today' : 'Run'}</Text><Text color="muted" size="lg">{`to the marathon on ${nice(race)}`}</Text></Col>
        <Row gap={8}><Text color="muted">Move it</Text><Button size="sm" icon="chevron-left" label="A week earlier" onPress={() => setStart(add(start, -7))} /><Button size="sm" icon="chevron-right" label="A week later" onPress={() => setStart(add(start, 7))} /></Row>
      </Pair>
      <Draw w="fill" h={small ? 190 : 280} label="Kilometres by week" cursor="pointer" onPress={e => setOpen(Math.max(0, Math.min(15, Math.floor(e.x / e.w * 16))))}>{({ w: W, h }) => {
        const each = W / 16, top = 80, y = v => h - 26 - v / top * (h - 60)
        return plans.map((p, i) => { const x = i * each, k = km(p), r = ran(i), l = p[6][0], bw = each - (small ? 3 : 8); return <Fragment key={i}>
          <Rect x={x} y={y(k)} w={bw} h={y(0) - y(k)} fill={i === w ? '#ffd7c9' : 'raised'} />
          <Rect x={x} y={y(l)} w={bw} h={y(0) - y(l)} fill={i === w ? '#ffc1ad' : '#e8e0c9'} />
          {r > 0 && <Rect x={x} y={y(r)} w={bw} h={y(0) - y(r)} fill="accent" opacity={i === w ? 1 : 0.8} motion="smooth" />}
          {(!small || i === w || i === 12) && <Label x={x + bw / 2} y={y(k) - 8} anchor="center" size={small ? 12 : 14} weight={i === w ? 700 : 400} color={i === w ? 'text' : 'muted'}>{Math.round(k)}</Label>}
          <Label x={x + bw / 2} y={h - 6} anchor="center" size={small ? 11 : 13} weight={i === w ? 700 : 400} color={i === w ? 'text' : 'muted'}>{i + 1}</Label>
          {i === now1 && <Rect x={x} y={h - 23} w={bw} h={3} fill="text" />}
        </Fragment> })
      }}</Draw>
      <Pair w="fill" gap={small ? 10 : 24} align={small ? 'start' : 'end'}>
        <Text size={small ? 26 : 32} weight={700} grow={!small}>{`Week ${w + 1}`}<Text weight={400} color="muted" size={small ? 17 : 20}>{`   ${nice(add(start, w * 7))} to ${nice(add(start, w * 7 + 6))}`}</Text></Text>
        <Text color="muted">{`${Math.round(ran(w))} of ${Math.round(km(week))} km this week, ${Math.round(sofar)} of ${Math.round(all)} km in all`}</Text>
      </Pair>
      <Grid cols={small ? 1 : 7} gap={small ? 0 : 10}>
        {week.map(([dist, what], d) => { const id = w * 7 + d, on = !!done[id], here = id === gone, press = () => { const n = { ...done }; if (on) delete n[id]; else n[id] = true; setDone(n) }
          const tick = dist > 0 && <Stack w={26} h={26} radius={13} bg={on ? 'accent' : undefined} border={on ? 'accent' : 'line'} borderW={2} align="center" justify="center" motion="smooth">{on && <Icon name="check" size={15} color="#ffffff" />}</Stack>
          const say = { onPress: dist ? press : undefined, label: dist ? `${DAYS[d]}, ${what}` : undefined }
          return small
            ? <Row key={d} w="fill" minH={54} gap={12} border="line" borders="t" {...say}><Text w={38} weight={here ? 700 : 400} color={here ? 'accent' : 'muted'}>{DAYS[d]}</Text><Text w={54} size={22} weight={700} color={dist ? 'text' : 'muted'}>{dist || '–'}</Text><Text grow color={dist ? 'text' : 'muted'}>{what}</Text>{tick}</Row>
            : <Col key={d} h={150} gap={6} pad={[0, here ? 9 : 12]} border={here ? 'accent' : 'line'} borderW={here ? 4 : 1} borders="t" {...say}><Row w="fill"><Text grow color={here ? 'accent' : 'muted'} weight={here ? 700 : 400}>{DAYS[d]}</Text>{tick}</Row><Text size={34} weight={700} leading={1} color={dist ? 'text' : 'muted'}>{dist || '–'}</Text><Text size="sm" color="muted">{what}</Text></Col>
        })}
      </Grid>
    </Col>
  )
}
