export const page = { title: 'Spiral walk', icon: 'walk', about: 'A long walk wound up on one page', style: {
  dark: false, colors: { bg: '#dfe6d2', surface: '#f2f5ea', raised: '#cbd6b8', line: '#a9b893', text: '#22301f', muted: '#56664f', accent: '#b8482a', onAccent: '#fff6ee', bad: '#9c2a18' },
  fonts: { body: 'grotesk', title: 'serif' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 22, card: 18 } } }
export const samples = {
  './stages': [['Pont Aral', 0], ['Rosenau', 63], ['The high plain', 118], ['Estella Mill', 176], ['Santa Mora', 241], ['Carrow Bridge', 305], ['Halfway cross', 390], ['Old Leonor', 452], ['Vell Pass', 521], ['Orsola', 588], ['Green valleys', 655], ['Last hill', 742], ['The cape', 780]].map(([name, km]) => ({ name, km })),
  './walks': [24, 21, 27, 0, 19, 25, 28, 22, 26, 0, 23, 27, 24, 29, 25].map((km, i) => ({ day: today(i - 15), km })) }

export default function Spiral() {
  const stages = useRecords('./stages', { sort: 'km' }),
    walks = useRecords('./walks', { sort: 'day' }), small = screen.narrow
  const [km, setKm] = useState('')
  const [name, setName] = useState('')
  const [far, setFar] = useState('')
  const [open, setOpen] = useState(false)
  const total = Math.max(1, stages.at(-1)?.km ?? 1), done = walks.reduce((a, w) => a + w.km, 0),
    at = Math.min(total, done), next = stages.find(s => s.km > done),
    last = stages.findLast(s => s.km <= done), week = walks.slice(-7), pace = week.reduce((a, w) => a + w.km, 0) / Math.max(1, week.length), rest = total - at, days = pace > 0 ? Math.ceil(rest / pace) : null
  const D = small ? screen.width - 16 : Math.min(screen.height - 40, screen.width - 520), c = D / 2, R = c - 20,
    r0 = small ? 34 : 58, turns = small ? 3.6 : 4.1, end = turns * Math.PI * 2, k = (R - r0) / end, thick = k * Math.PI * 2 * .42
  // The path winds inward; every kilometre has the same length along it.
  const long = R * end - k * end * end / 2, turn = f => (R - Math.sqrt(Math.max(0, R * R - 2 * k * long * f))) / k,
    spot = f => { const t = turn(f), r = R - k * t, a = t - Math.PI / 2; return [c + Math.cos(a) * r, c + Math.sin(a) * r] }
  const way = (from, to) => Array.from({ length: 2 + Math.ceil((to - from) * 260) }, (_, i, all) => spot(from + (to - from) * i / (1 + Math.ceil((to - from) * 260)))).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
  const add = () => { const n = Number(String(km).replace(',', '.')); if (!(n >= 0) || km === '' || n > 120) { app.notify('Write the kilometres of one day'); return } const old = walks.find(w => w.day === today()); if (old) walks.put(old.id, { km: +(old.km + n).toFixed(1) }); else walks.add({ day: today(), km: n }); setKm('') }
  const stop = () => { const n = Number(far); if (!name.trim() || !(n > 0 && n < 30000)) { app.notify('A place needs a name and its kilometre'); return } stages.add({ name: name.trim(), km: n }); setName(''); setFar('') }
  const me = spot(at / total), when = days === null ? null : new Date(Date.parse(today(days))),
    date = when && `${when.getUTCDate()} ${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[when.getUTCMonth()]}`
  const head = <Col gap={4}><Text font="title" size={small ? 76 : 104} weight={500} leading={0.92} track={-4}>{Math.round(at)}</Text>
    <Text size={18}>of {total} km walked</Text></Col>
  const ahead = <Col gap={2} w={small ? 'fill' : 230}><Text color="muted">{next ? `Next, in ${+(next.km - done).toFixed(1)} km` : 'Arrived'}</Text>
    <Text font="title" size={small ? 30 : 36} leading={1.1}>{next?.name ?? stages.at(-1)?.name ?? 'No stages yet'}</Text>
      {rest > 0 && date && <Text color="muted">{pace.toFixed(1)} km a day lately, so the end around {date}</Text>}</Col>
  const enter = <Col gap={10} w={small ? 'fill' : 230}><Text weight={600}>Walked today</Text>
    <Row w="fill" gap={8}><Input grow size="lg" type="number" placeholder="km" label="Kilometres today" value={km} onChange={setKm} onEnter={add} />
    <Button size="lg" kind="primary" onPress={add}>Add</Button></Row>
      <Button kind="quiet" icon="undo" off={!walks.length} onPress={() => walks.remove(walks.at(-1).id)}>Take back the last day</Button></Col>
  const top = Math.max(1, ...walks.slice(-14).map(w => w.km)),
    past = <Col gap={8} w={small ? 'fill' : 230}><Row align="end" gap={5} h={74}>{walks.slice(-14).map(w => <Col key={w.id} w={small ? 18 : 11} h={Math.max(3, w.km / top * 74)} radius={3} bg={w.km ? 'text' : 'line'} tip={`${w.day}: ${w.km} km`} />)}</Row>
    <Text color="muted">The last {Math.min(14, walks.length)} day{Math.min(14, walks.length) === 1 ? '' : 's'}, longest {top} km</Text>
      <Button icon="flag" onPress={() => setOpen(true)}>Stages</Button></Col>
  const wheel = <Draw w={D} h={D} label={`${Math.round(at)} of ${total} kilometres along the spiral`}>
    <Path d={way(0, 1)} stroke="raised" strokeW={thick} cap="round" />
      {at > 0 && <Path d={way(0, at / total)} stroke="accent" strokeW={thick} cap="round" />}
    {stages.map((s, i) => { const [x, y] = spot(s.km / total), hit = s.km <= done; return <Fragment key={s.id}><Circle cx={x} cy={y} r={small ? 8 : 11.5} fill={hit ? 'onAccent' : 'surface'} stroke={hit ? 'accent' : 'muted'} strokeW={1.5} />
      <Label x={x} y={y + (small ? 4 : 4.5)} anchor="center" size={small ? 11 : 13} weight={700} color="text">{i + 1}</Label></Fragment> })}
    <Circle cx={me[0]} cy={me[1]} r={thick * .74} fill="text" /><Circle cx={me[0]} cy={me[1]} r={thick * .26} fill="bg" />
  </Draw>
  return (
    <Stack w="fill" minH={screen.height}>
      {small ? <Col w="fill" pad={[8, 20]} gap={20}><Col pad={[12, 0]}>{head}</Col>
        {wheel}<Col w="fill" pad={[12, 0]} gap={26}>{ahead}{enter}{past}</Col></Col>
        : <Row w="fill" minH={screen.height} pad={[36, 32]} align="stretch" justify="between"><Col justify="between">{head}{enter}</Col>
          <Col justify="center">{wheel}</Col><Col justify="between">{ahead}{past}</Col></Row>}
      {open && <Dialog title="Stages" onClose={() => setOpen(false)}><Scroll h={Math.min(340, screen.height - 320)} gap={0}>{stages.map((s, i) => <Row key={s.id} w="fill" h={40} gap={12} border="line" borders="t"><Text w={24} color="muted">{i + 1}</Text>
        <Text grow lines={1} weight={s === last ? 700 : 400}>{s.name}</Text><Text color="muted">{s.km} km</Text>
        <Icon name="close" size={15} color="muted" label={`Remove ${s.name}`} onPress={() => stages.remove(s.id)} /></Row>)}</Scroll>
          <Row w="fill" gap={8}><Input grow placeholder="Place" value={name} onChange={setName} />
          <Input w={90} type="number" placeholder="at km" value={far} onChange={setFar} onEnter={stop} />
            <Button kind="primary" icon="plus" label="Add stage" onPress={stop} /></Row></Dialog>}
    </Stack>
  )
}
