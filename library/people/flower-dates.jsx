export const page = { title: 'Flower dates', icon: 'flower', about: 'A day blooms when everyone can come', style: {
  dark: false, colors: { bg: '#fbf3ee', surface: '#ffffff', raised: '#f3e3da', line: '#e3cdc1', text: '#3a2230', muted: '#7d5f6b', accent: '#3a2230', onAccent: '#fbf3ee', bad: '#b5342f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 22, card: 20 }, sizes: { md: 15, sm: 14 } } }
const PETALS = ['#e4577b', '#f08c3a', '#e9b820', '#4f9d69', '#3f86c4', '#7a5bc2', '#c2509f', '#2ba3a0']
export const samples = { './people': [['Asha', '0 2 3 9 10 11 16 17 18 24'], ['Bruno', '1 2 4 9 11 16 17 23 24 25'], ['Ceren', '2 3 8 9 10 11 15 17 24'], ['Dimitri', '2 5 9 11 12 17 18 19 24 26'], ['Esi', '3 4 9 10 11 17 24 25'], ['Farid', '1 2 9 10 11 12 16 18 24']].map(([name, l]) => ({ name, days: l.split(' ').map(n => today(Number(n) + 2)) })) }
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONTHS = 'January February March April May June July August September October November December'.split(' ')
const nice = d => `${LONG[new Date(d).getUTCDay()]}, ${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`

function Flower({ who, all, s, picked }) {
  const c = s / 2, n = Math.max(1, all.length), bloom = who.length === all.length && n > 1, len = s * (bloom ? .43 : .36), wide = Math.min(.5, 2.5 / n) * len
  return (
    <Draw w={s} h={s}>
      {all.map((p, i) => { const a = (i / n * 360 - 90) * Math.PI / 180, on = who.includes(p), x = Math.cos(a), y = Math.sin(a), at = (l, k) => `${(c + x * l - y * k).toFixed(1)} ${(c + y * l + x * k).toFixed(1)}`, d = `M${at(s * .05, 0)}C${at(len * .35, wide)} ${at(len * 1.05, wide)} ${at(len, 0)}C${at(len * 1.05, -wide)} ${at(len * .35, -wide)} ${at(s * .05, 0)}Z`
        return on ? <Path key={p.id} d={d} fill={PETALS[p.ink]} opacity={picked && picked !== p ? 0.25 : 0.92} /> : <Circle key={p.id} cx={c + x * len * .5} cy={c + y * len * .5} r={1.5} fill="line" /> })}
      <Circle cx={c} cy={c} r={s * .075} fill={bloom ? 'text' : who.length ? 'surface' : 'line'} />
    </Draw>)
}

export default function Dates() {
  const raw = useRecords('./people'), people = raw.map((p, i) => ({ ...p, ink: i % 8 })), small = screen.narrow
  const [me, setMe] = useState(null)
  const [name, setName] = useState('')
  const [plan, setPlan] = useSaved('plan', 'Long lunch at the lake')
  const [chosen, setChosen] = useSaved('chosen', '')
  const p = people.find(x => x.id === me), first = (new Date(today()).getUTCDay() + 6) % 7, weeks = 5, days = Array.from({ length: weeks * 7 }, (_, i) => today(i - first))
  const free = d => people.filter(x => x.days.includes(d)), ranked = days.filter(d => d >= today() && free(d).length).sort((a, b) => free(b).length - free(a).length || (a > b ? 1 : -1)), best = ranked[0], most = best ? free(best).length : 0
  const s = small ? Math.floor((screen.width - 24) / 7) : Math.min(106, Math.floor((screen.height - 130) / weeks) - 22, Math.floor((screen.width - 420) / 7))
  const press = d => { if (d < today()) return; if (p) raw.put(p.id, { days: p.days.includes(d) ? p.days.filter(x => x !== d) : [...p.days, d] }); else setChosen(chosen === d ? '' : d) }
  const add = () => { if (!name.trim() || people.length > 11) return; setMe(raw.add({ name: name.trim(), days: [] })); setName('') }
  const show = chosen && chosen >= today() ? chosen : best, missing = people.filter(x => !x.days.includes(show))
  const field = (
    <Col gap={small ? 6 : 10} w={s * 7}>
      <Row gap={0}>{DAYS.map(d => <Text key={d} w={s} align="center" size={small ? 12 : 14} color="muted">{d}</Text>)}</Row>
      {Array.from({ length: weeks }, (_, w) => <Row key={w} gap={0}>{days.slice(w * 7, w * 7 + 7).map(d => { const who = free(d), gone = d < today(), on = d === show; return (
        <Col key={d} w={s} align="center" gap={0} opacity={gone ? 0.35 : 1} radius={18} bg={on ? 'surface' : undefined} onPress={gone ? undefined : () => press(d)} label={`${nice(d)}, ${who.length} can come`} hover={gone ? undefined : { bg: 'raised' }}>
          <Flower who={who} all={people} s={small ? s : s - 6} picked={p} /><Text size={small ? 12 : 14} weight={on ? 700 : 400} color={on ? 'text' : 'muted'}>{Number(d.slice(8)) === 1 ? `1 ${MONTHS[Number(d.slice(5, 7)) - 1].slice(0, 3)}` : Number(d.slice(8))}</Text><Col h={small ? 3 : 4} /></Col>) })}</Row>)}
    </Col>)
  const words = (
    <Col w={small ? 'fill' : 330} gap={small ? 18 : 26}>
      <Entry w="fill" value={plan} onChange={setPlan} label="What is planned" size={17} color="muted" />
      <Col gap={6} w="fill"><Text size={small ? 32 : 44} weight={600} leading={1.05}>{show ? nice(show) : 'No day has a petal yet'}</Text>
        {show && <Text size={17}>{!missing.length ? 'Everyone can come.' : `${people.length - missing.length} can come, without ${missing.map(x => x.name).join(' and ')}.`}{show !== best && most > people.length - missing.length ? ` ${nice(best)} suits more of you.` : ''}</Text>}</Col>
      <Col w="fill" gap={8}><Text color="muted">{p ? `Press the days ${p.name} can come` : 'Press a name to fill in their days'}</Text>
        <Row wrap gap={8}>{people.map(x => <Row key={x.id} h={small ? 42 : 38} pad={[14, 0]} gap={8} radius="control" bg={p?.id === x.id ? PETALS[x.ink] : 'surface'} border={PETALS[x.ink]} borderW={1.5} onPress={() => setMe(me === x.id ? null : x.id)} label={x.name}><Col w={10} h={10} radius={5} bg={p?.id === x.id ? 'surface' : PETALS[x.ink]} /><Text weight={600} color="text">{x.name}</Text></Row>)}</Row></Col>
      {p ? <Row gap={8} wrap><Button kind="primary" onPress={() => setMe(null)}>Done</Button><Button kind="outline" onPress={() => raw.put(p.id, { days: days.filter(d => d >= today() && [0, 6].includes(new Date(d).getUTCDay())) })}>All weekends</Button><Button kind="danger" onPress={() => { raw.remove(p.id); setMe(null) }}>Remove</Button></Row> : <Input placeholder="Ask someone else" icon="plus" value={name} onChange={setName} onEnter={add} />}
    </Col>)
  return small ? <Col gap={22} pad={[12, 20]}>{words}{field}</Col> : <Row w="fill" minH={screen.height} justify="center" gap={54} pad={30}>{field}{words}</Row>
}
