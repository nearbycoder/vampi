export const page = { title: 'Wedding suite', icon: 'mail', about: 'The invitation, the replies and the menu, on their own cards', style: {
  dark: false, colors: { bg: '#aab5a0', surface: '#fbf8f0', raised: '#efe9da', line: '#cfc5ae', text: '#2f382c', muted: '#676c5c', accent: '#7e2a33', onAccent: '#fdf3ee', bad: '#a2322f', good: '#44683f' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 2, card: 2 }, sizes: { sm: 14, md: 15 } } }
export const samples = {
  './guests': [['Adaeze and Femi Okonjo', 2, 'yes', [1, 1, 0]], ['Grandmother Ilona', 1, 'yes', [0, 1, 0]], ['The Lindqvists', 4, 'yes', [2, 0, 2]], ['Ravi Menon', 1, '', [0, 0, 0]], ['Beatriz and Hugo', 2, 'yes', [0, 2, 0]], ['Uncle Kemal', 1, 'no', [0, 0, 0]], ['Saoirse Daly', 1, 'yes', [0, 0, 1]], ['Mei and Jun Tanaka', 2, '', [0, 0, 0]], ['Professor Adjei', 1, '', [0, 0, 0]]].map(([name, seats, reply, dishes]) => ({ name, seats, reply, dishes })),
  './hours': [['14:00', 'Vows under the walnut tree'], ['15:00', 'Cider and pears'], ['17:30', 'Supper in the barn'], ['20:00', 'First dance'], ['23:30', 'The last bus leaves']].map(([at, what]) => ({ at, what })) }
const DISHES = ['Trout with brown butter', 'Lamb, slowly', 'Squash and hazelnuts']
const words = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })

function Sprig({ w, flip }) { // a stem with leaves on both sides, fading out at the tip
  const leaf = (x, y, s, up) => `M${x} ${y}q${s * .5} ${up * s * .75} ${s * 1.25} ${up * s * .5}q${-s * .4} ${-up * s * .55} ${-s * 1.25} ${-up * s * .5}Z`
  const at = i => [8 + i * 17, 24 + Math.sin(i / 2.2) * 5]
  return <Draw w={w} h={w * .24} view={[200, 48]}><Path d={'M' + Array.from({ length: 11 }, (_, i) => at(i).join(' ')).join('L')} stroke="good" strokeW={1.1} />{Array.from({ length: 10 }, (_, i) => { const [x, y] = at(i), s = 15 - i * .7; return <Path key={i} d={leaf(x, y, s, (i % 2 ? 1 : -1) * (flip ? -1 : 1))} fill={i % 3 ? 'good' : 'good/60'} /> })}</Draw>
}
const Sheet2 = ({ children, w, pad = 26, ...rest }) => <Col w={w ?? 'fill'} bg="surface" pad={6} shadow={{ y: 10, blur: 24, color: '#2f382c40' }} {...rest}><Col w="fill" border="line" pad={pad} gap={14}>{children}</Col></Col>
const Head = ({ children, end }) => <Row w="fill"><Text font="title" italic size={26} grow leading={1.1}>{children}</Text>{end}</Row>

export default function Suite() {
  const guests = useRecords('./guests'), hours = useRecords('./hours', { sort: 'at' }), small = screen.narrow
  const [one, setOne] = useSaved('one', 'Imogen')
  const [two, setTwo] = useSaved('two', 'Tomasz')
  const [day, setDay] = useSaved('day', today(164))
  const [place, setPlace] = useSaved('place', 'Harrow Farm, by the river')
  const [open, setOpen] = useState(null)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [hour, setHour] = useState('')
  const g = guests.get(open) ?? guests.find(x => !x.reply) ?? guests[0], real = !isNaN(Date.parse(day)), days = real ? Math.round((Date.parse(day) - Date.parse(today())) / 864e5) : 0
  const coming = guests.filter(x => x.reply === 'yes'), seats = coming.reduce((a, x) => a + x.seats, 0), quiet = guests.filter(x => !x.reply).length
  const dish = i => coming.reduce((a, x) => a + (x.dishes[i] ?? 0), 0), chosen = g ? g.dishes.reduce((a, b) => a + b, 0) : 0
  const choose = (i, d) => { const dishes = g.dishes.map((n, k) => (k === i ? Math.max(0, n + d) : n)); if (dishes.reduce((a, b) => a + b, 0) <= g.seats) guests.put(g.id, { dishes, reply: 'yes' }) }
  const addGuest = () => { if (!name.trim()) return; const n = name.match(/\s(\d+)$/); setOpen(guests.add({ name: name.replace(/\s\d+$/, '').trim(), seats: n ? Math.max(1, Math.min(9, Number(n[1]))) : / and /.test(name) ? 2 : 1, reply: '', dishes: [0, 0, 0] })); setName('') }
  const addHour = () => { const m = hour.match(/^(\d{1,2}):(\d\d)\s+(.+)/); if (!m) { app.notify('Write the time first, as 18:30 Speeches'); return } hours.add({ at: m[1].padStart(2, '0') + ':' + m[2], what: m[3] }); setHour('') }
  const invitation = (
    <Sheet2 w={small ? 'fill' : 360} pad={[34, 26]}>
      <Col w="fill" align="center" gap={16}>
        <Sprig w={210} />
        <Text italic color="muted">Together with their families</Text>
        <Col w="fill" align="center" gap={2}>
          {editing ? <><Input value={one} onChange={setOne} label="First name" /><Col h={8} /><Input value={two} onChange={setTwo} label="Second name" /></> : <><Text font="title" size={54} leading={1} align="center">{one || '–'}</Text><Text font="title" italic size={26} color="accent">and</Text><Text font="title" size={54} leading={1} align="center">{two || '–'}</Text></>}
        </Col>
        {editing ? <Col w="fill" gap={8}><Input value={day} onChange={setDay} label="Day" placeholder="2027-06-05" /><Input value={place} onChange={setPlace} label="Place" /></Col> : <Col align="center" gap={2}><Text size={17} align="center">{real ? words(day) : 'On a day to be named'}</Text><Text size={17} align="center" color="muted">{place}</Text></Col>}
        <Sprig w={210} flip />
        <Stack w={86} h={86} radius={43} bg="accent" align="center" justify="center" onPress={() => setEditing(!editing)} label={editing ? 'Seal the invitation' : 'Break the seal to change it'} shadow={{ y: 3, blur: 6, color: '#2f382c66' }}>
          <Draw x={0} y={0} w={86} h={86}><Circle cx={43} cy={43} r={33} stroke="onAccent" strokeW={1} opacity={0.6} /></Draw><Text font="title" italic size={26} color="onAccent">{editing ? 'Done' : `${one[0] ?? ''}${two[0] ?? ''}`}</Text></Stack>
        <Text size={14} color="muted">{days > 0 ? `${days} days from today` : days === 0 ? 'Today' : 'Married'}</Text>
      </Col>
    </Sheet2>)
  const reply = g && (
    <Sheet2>
      <Head end={<Button kind="quiet" size="sm" icon="trash" label={`Remove ${g.name}`} onPress={() => { guests.remove(g.id); setOpen(null) }} />}>{g.name}</Head>
      <Row gap={8} wrap>{[['yes', 'Accepts with joy'], ['no', 'Declines with regret'], ['', 'No word yet']].map(([v, t]) => <Row key={t} h={small ? 42 : 34} pad={[12, 0]} border={g.reply === v ? 'accent' : 'line'} bg={g.reply === v ? 'accent' : undefined} onPress={() => guests.put(g.id, { reply: v, ...(v !== 'yes' && { dishes: [0, 0, 0] }) })}><Text italic color={g.reply === v ? 'onAccent' : 'text'}>{t}</Text></Row>)}</Row>
      <Col w="fill" gap={0}>
        <Row w="fill" minH={42}><Text grow>Places kept</Text><Stepper value={g.seats} min={Math.max(1, chosen)} max={9} onChange={seats => guests.put(g.id, { seats })} /></Row>
        {DISHES.map((d, i) => <Row key={d} w="fill" minH={42} border="line" borders="t"><Text grow>{d}</Text><Stepper value={g.dishes[i]} max={g.dishes[i] + g.seats - chosen} onChange={v => choose(i, v - g.dishes[i])} /></Row>)}
      </Col>
    </Sheet2>)
  const list = (
    <Sheet2>
      <Head end={<Text color="muted">{quiet ? `${quiet} to hear from` : 'All have answered'}</Text>}>{seats} are coming</Head>
      <Col w="fill" gap={0}>{guests.map(x => <Row key={x.id} w="fill" minH={small ? 42 : 31} gap={10} border="line" borders="b" onPress={() => setOpen(x.id)} hover={{ bg: 'raised' }} label={x.name}>
        <Text grow lines={1} weight={g === x ? 600 : 400} color={x.reply === 'no' ? 'muted' : 'text'} strike={x.reply === 'no'}>{x.name}</Text><Text color="muted">{x.reply === 'yes' ? x.seats : x.reply === 'no' ? 'no' : '?'}</Text></Row>)}</Col>
      <Input placeholder="Add a guest: The Rossis 4" value={name} onChange={setName} onEnter={addGuest} />
    </Sheet2>)
  const menu = (
    <Sheet2 pad={[18, 22]}><Head end={<Text italic color="muted">{seats - dish(0) - dish(1) - dish(2) > 0 ? `${seats - dish(0) - dish(1) - dish(2)} still to choose` : 'All chosen'}</Text>}>Supper</Head>
      <Row w="fill" gap={12} align="start">{DISHES.map((d, i) => <Col key={d} grow align="center" gap={2}><Text font="title" size={34} color="accent" leading={1.1}>{dish(i)}</Text><Text size="sm" align="center" leading={1.3}>{d}</Text></Col>)}</Row></Sheet2>)
  const order = (
    <Sheet2><Head>The day</Head>{hours.map(h => <Row key={h.id} w="fill" gap={14} align="start"><Text w={46} color="accent" weight={600}>{h.at}</Text><Text grow>{h.what}</Text><Icon name="close" size={14} color="muted" label={`Remove ${h.what}`} onPress={() => hours.remove(h.id)} /></Row>)}
      <Input placeholder="18:30 Speeches" value={hour} onChange={setHour} onEnter={addHour} /></Sheet2>)
  return small ? <Col gap={18} pad={[20, 16]}>{invitation}{list}{reply}{menu}{order}</Col>
    : <Row w="fill" minH={screen.height} justify="center" align="center" gap={24} pad={[28, 28]}>{invitation}<Col grow maxW={380} gap={22}>{list}{menu}</Col><Col grow maxW={400} gap={22}>{reply}{order}</Col></Row>
}
