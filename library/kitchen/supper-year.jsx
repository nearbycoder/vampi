export const page = { title: 'A year of suppers', icon: 'calendar', about: 'What was cooked, night by night' }
const KINDS = { Pasta: '#f2c14e', Rice: '#e8e2d0', Soup: '#e8743b', Roast: '#b0503a', Fish: '#6fb7e0', Greens: '#7fbf6a', Curry: '#d99a1c', Out: '#7c7590' }, NAMES = Object.keys(KINDS)
const DISH = { Pasta: ['Tomato spaghetti', 'Pesto trofie', 'Lasagne'], Rice: ['Fried rice', 'Mushroom risotto', 'Chicken and rice'], Soup: ['Minestrone', 'Lentil soup', 'Ramen'], Roast: ['Roast chicken', 'Pork and apples'], Fish: ['Baked hake', 'Fish tacos'], Greens: ['Big salad', 'Greens on toast'], Curry: ['Chickpea curry', 'Dal'], Out: ['Pizza place', 'At Anna’s'] }
// A believable year: soups come with the cold, salads go with it, Fridays are often out.
export const samples = { './nights': Array.from({ length: 356 }, (_, i) => { const d = today(-1 - i), m = +d.slice(5, 7), w = new Date(d + 'T12:00:00Z').getUTCDay(), r = (i * 7919 + 13) % 101; if (r > 90) return null
  const kind = w === 5 && r % 2 ? 'Out' : w === 0 && r % 3 ? 'Roast' : (m > 4 && m < 10 ? ['Greens', 'Pasta', 'Fish', 'Greens', 'Rice', 'Curry'] : ['Soup', 'Pasta', 'Curry', 'Soup', 'Rice', 'Fish'])[r % 6], l = DISH[kind]; return { id: d, kind, dish: l[(i + r) % l.length] } }).filter(Boolean) }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], wd = d => (new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7
const ago = d => Math.round((new Date(today()) - new Date(d)) / 864e5), weeks = n => n < 14 ? `${n} day${n === 1 ? '' : 's'}` : `${Math.round(n / 7)} weeks`

export default function Year() {
  const nights = useRecords('./nights'), small = screen.narrow
  const [at, setAt] = useState(today())
  const [only, setOnly] = useState(null)
  const cols = small ? 23 : 52, W = small ? screen.width - 32 : Math.min(1120, screen.width - 80), cell = W / cols, H = cell * 7 + 26, end = 6 - wd(today()), by = useMemo(() => new Map(nights.map(n => [n.id, n])), [nights.length, nights.map(n => n.kind).join('')])
  const day = (c, r) => today(end - (cols - 1 - c) * 7 - (6 - r)), n = by.get(at), home = nights.filter(x => x.kind !== 'Out'), put = f => nights.put(at, { kind: 'Pasta', dish: '', ...n, ...f })
  let streak = 0; while (by.get(today(-streak - (by.get(today()) ? 0 : 1)))?.kind && by.get(today(-streak - (by.get(today()) ? 0 : 1))).kind !== 'Out') streak++
  const last = {}; home.forEach(x => { if (x.dish && (!last[x.dish] || x.id > last[x.dish])) last[x.dish] = x.id }); const miss = Object.entries(last).sort((a, b) => a[1] < b[1] ? -1 : 1).slice(0, 4)
  const total = k => nights.filter(x => x.kind === k).length, top = Math.max(1, ...NAMES.map(total)), pick = e => { const d = day(Math.max(0, Math.min(cols - 1, Math.floor(e.x / cell))), Math.max(0, Math.min(6, Math.floor((e.y - 26) / cell)))); if (d <= today()) setAt(d) }
  const step = d => { const t = today(-ago(at) + d); if (t <= today()) setAt(t) }; useKey('left', () => step(-1)); useKey('right', () => step(1))
  const Flow = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={small ? [16, 20] : [40, 32]} gap={small ? 22 : 40}>
      <Flow w="fill" maxW={W} align={small ? 'start' : 'end'} gap={small ? 4 : 24}><Text size={small ? 34 : 56} weight={600} leading={1.02} track={-2} grow={!small}>{home.length} suppers at home</Text><Text color="muted" size={16}>{streak > 1 ? `${streak} nights running` : 'Cook tonight and start a run'}</Text></Flow>
      <Draw w={W} h={H} onPress={pick} onDrag={pick} cursor="pointer" label="A dot for every night">
        {Array.from({ length: cols }, (_, c) => { const d = day(c, 0), m = d.slice(5, 7); return (c === 0 || day(c - 1, 0).slice(5, 7) !== m) && c < cols - 1 && day(c + 2, 0).slice(5, 7) === m && <Label key={'m' + c} x={c * cell + 1} y={13} size={12} color="muted">{MONTHS[+m - 1]}</Label> })}
        {Array.from({ length: cols * 7 }, (_, i) => { const c = Math.floor(i / 7), r = i % 7, d = day(c, r), x = by.get(d), late = d > today(), cx = (c + 0.5) * cell, cy = 26 + (r + 0.5) * cell; return late ? null : <Fragment key={d}><Circle cx={cx} cy={cy} r={x ? cell * 0.4 : cell * 0.12} fill={x ? KINDS[x.kind] : 'line'} opacity={only && x?.kind !== only ? 0.13 : 1} />{d === at && <Circle cx={cx} cy={cy} r={cell * 0.5} stroke="text" strokeW={2} />}</Fragment> })}
      </Draw>
      <Grid cols={small ? 1 : [380, 'fill', 280]} gap={small ? 26 : 56} w="fill" maxW={W}>
        <Col gap={12}>
          <Row w="fill" gap={6}><Text size={20} weight={600} grow>{at === today() ? 'Tonight' : `${DAYS[wd(at)]}, ${+at.slice(8)} ${MONTHS[+at.slice(5, 7) - 1]}`}</Text><Button kind="quiet" size="sm" icon="chevron-left" label="The night before" onPress={() => step(-1)} /><Button kind="quiet" size="sm" icon="chevron-right" label="The night after" off={at >= today()} onPress={() => step(1)} /></Row>
          <Input placeholder="What was it?" value={n?.dish ?? ''} onChange={dish => put({ dish })} end={n && <Icon name="trash" size={15} color="muted" label="Clear this night" onPress={() => nights.remove(at)} />} />
          <Row w="fill" gap={6} wrap>{NAMES.map(k => <Row key={k} h={small ? 40 : 32} gap={7} pad={[10, 0]} radius="pill" bg={n?.kind === k ? 'raised' : undefined} border={n?.kind === k ? 'muted' : 'line'} onPress={() => put({ kind: k })}><Col w={10} h={10} radius={5} bg={KINDS[k]}><Text> </Text></Col><Text size="sm">{k === 'Out' ? 'Ate out' : k}</Text></Row>)}</Row>
        </Col>
        <Col gap={0}>{[...NAMES].sort((a, b) => total(b) - total(a)).map(k => <Row key={k} w="fill" h={27} gap={12} opacity={only && only !== k ? 0.45 : 1} onPress={() => setOnly(only === k ? null : k)} label={`Only ${k}`}><Text size="sm" w={58}>{k === 'Out' ? 'Ate out' : k}</Text><Col grow><Progress value={total(k) / top} color={KINDS[k]} h={8} /></Col><Text size="sm" color="muted" w={26} align="end">{total(k)}</Text></Row>)}</Col>
        <Col gap={0}><Text weight={600}>Not for a while</Text><Space h={6} />{miss.map(([d, on]) => <Row key={d} w="fill" h={36} onPress={() => { setAt(today()); nights.put(today(), { dish: d, kind: by.get(on).kind }) }} label={`${d} tonight`} border="line" borders="b"><Text grow lines={1}>{d}</Text><Text size="sm" color="muted">{weeks(ago(on))}</Text></Row>)}{!miss.length && <Text color="muted">Write down a few suppers first.</Text>}</Col>
      </Grid>
    </Col>
  )
}
