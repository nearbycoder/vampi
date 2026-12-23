export const page = { title: 'Family columns', icon: 'home', about: 'The kitchen wall planner: a day to a row, a person to a column', style: {
  dark: false, colors: { bg: '#fffaf0', surface: '#ffffff', raised: '#f6eddb', line: '#eaddc4', text: '#3a2c24', muted: '#7d6a5b', accent: '#e0533d', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 13, md: 15, lg: 19, xl: 28 }, radius: { control: 14, card: 14 } } }
const T = Date.parse(today()), DAY = 864e5, iso = t => new Date(t).toISOString().slice(0, 10), dow = t => (new Date(t).getUTCDay() + 6) % 7, W0 = T - dow(T) * DAY, d = k => iso(W0 + k * DAY)
export const samples = { './people': [{ id: 'mum', name: 'Mum', ink: 0, order: 1 }, { id: 'dad', name: 'Dad', ink: 1, order: 2 }, { id: 'ada', name: 'Ada', ink: 2, order: 3 }, { id: 'nils', name: 'Nils', ink: 3, order: 4 }],
  './notes': [{ day: d(0), who: 'mum', words: 'Late at work' }, { day: d(0), who: 'ada', words: '16:00 Choir' }, { day: d(1), who: 'dad', words: 'Boiler man, 9 to 12' }, { day: d(1), who: 'nils', words: '17:00 Football' }, { day: d(2), who: 'mum', words: '18:30 Yoga' }, { day: d(2), who: 'dad', words: 'Collect the goose' }, { day: d(2), who: 'nils', words: 'Dentist 15:20' }, { day: d(3), who: 'all', words: 'Grandma arrives, 14:10 train' }, { day: d(3), who: 'dad', words: 'Finish at noon' }, { day: d(4), who: 'all', words: 'Lunch at one' }, { day: d(5), who: 'ada', words: 'Sleepover at Jo’s' }, { day: d(5), who: 'nils', words: 'Skating' }, { day: d(6), who: 'mum', words: 'Run, 10 km' }, { day: d(7), who: 'dad', words: 'Leeds' }, { day: d(8), who: 'ada', words: 'Cello, new strings' }] }

const INKS = [['#f7c9bd', '#5c1c10'], ['#bfdcf0', '#0f3550'], ['#fbe08a', '#4a3500'], ['#c5e3b4', '#1d3f12'], ['#ddcdf0', '#36205a'], ['#f6c9de', '#541235']], ALL = ['#3a2c24', '#fffaf0'], MONTHS = 'January February March April May June July August September October November December'.split(' '), WEEK = 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' ')

export default function FamilyColumns() {
  const n = screen.narrow, people = useRecords('./people', { sort: 'order' }), notes = useRecords('./notes'), t = today()
  const [step, setStep] = useState(0)
  const [cell, setCell] = useState(null)
  const [words, setWords] = useState('')
  const [who, setWho] = useState(null)
  const [name, setName] = useState('')
  const mon = Date.parse(t) - dow(Date.parse(t)) * DAY + step * 7 * DAY, days = WEEK.map((_, i) => iso(mon + i * DAY)), of = (day, id) => notes.where({ day, who: id }).sort((a, b) => a.words < b.words ? -1 : 1)
  const start = (day, id) => { setCell(`${day} ${id}`); setWords('') }, keep = (day, id) => { if (words.trim()) { notes.add({ day, who: id, words: words.trim() }); setWords('') } else setCell(null) }
  const title = days[0].slice(0, 7) === days[6].slice(0, 7) ? `${+days[0].slice(8)} to ${+days[6].slice(8)} ${MONTHS[+days[6].slice(5, 7) - 1]}` : `${+days[0].slice(8)} ${MONTHS[+days[0].slice(5, 7) - 1].slice(0, 3)} to ${+days[6].slice(8)} ${MONTHS[+days[6].slice(5, 7) - 1].slice(0, 3)}`
  const lw = n ? 0 : 118, W = screen.width - (n ? 24 : 72), cw = (W - lw) / Math.max(1, people.length), rh = Math.max(74, (screen.height - 186) / 7)
  const slip = (x, ink) => <Row key={x.id} w="fill" bg={ink[0]} radius={9} pad={[9, 5]} gap={6} enter="pop"><Text grow size={14} weight={600} leading={1.25} color={ink[1]}>{x.words}</Text><Icon name="close" size={13} color={ink[1]} label={`Remove ${x.words}`} onPress={() => notes.remove(x.id)} /></Row>
  const field = (day, id, label) => <Input w="fill" h={36} focus label={label} placeholder="17:00 Football" value={words} onChange={setWords} onEnter={() => keep(day, id)} end={<Icon name="check" size={16} color="accent" label="Keep" onPress={() => keep(day, id)} />} />
  const box = (day, p) => { const list = of(day, p.id), here = cell === `${day} ${p.id}`; return <Col key={p.id} w={cw} minH={rh} pad={[5, 6]} gap={4} border="line" borders="l" onPress={here ? undefined : () => start(day, p.id)} label={here ? undefined : `Write for ${p.name}, ${day}`} hover={here ? undefined : { bg: '#f6eddb88' }}>{list.map(x => slip(x, INKS[p.ink % 6]))}{here && field(day, p.id, `For ${p.name}`)}</Col> }
  const band = day => { const list = of(day, 'all'), here = cell === `${day} all`; return (list.length > 0 || here) && <Col w="fill" gap={4} pad={n ? 0 : [5, 6, 0, 5]}>{list.map(x => slip(x, ALL))}{here && field(day, 'all', 'For everyone')}</Col> }
  const row = (day, i) => { const now = day === t, past = day < t; return (
    <Row key={day} w="fill" minH={rh} gap={0} align="stretch" border="line" borders="t" bg={now ? '#fff0d6' : i > 4 ? '#fdf4e2' : undefined}>
      <Col w={lw} pad={[10, 8]} gap={0} onPress={() => start(day, 'all')} label={`Write for everyone, ${day}`}><Text size={32} weight={700} leading={1} color={now ? 'accent' : past ? 'muted' : 'text'}>{+day.slice(8)}</Text><Text size="sm" weight={600} color={now ? 'accent' : 'muted'}>{now ? 'Today' : WEEK[i]}</Text></Col>
      <Col grow gap={0}>{band(day)}<Row w="fill" gap={0} align="stretch">{people.map(p => box(day, p))}</Row></Col>
    </Row>) }
  // On a phone a day is a block, and only those with something to do are named.
  const block = (day, i) => { const now = day === t; return (
    <Row key={day} w="fill" gap={12} align="start" pad={[12, 10]} bg={now ? '#fff0d6' : undefined} border="line" borders="t">
      <Col w={48} gap={0}><Text size={29} weight={700} leading={1} color={now ? 'accent' : 'text'}>{+day.slice(8)}</Text><Text size="sm" weight={600} color={now ? 'accent' : 'muted'}>{WEEK[i].slice(0, 3)}</Text></Col>
      <Col grow gap={5}>{band(day)}{people.map(p => { const list = of(day, p.id), here = cell === `${day} ${p.id}`; return (list.length > 0 || here) && <Row key={p.id} w="fill" gap={8} align="start"><Text w={42} size="sm" weight={700} lines={1} color="muted">{p.name}</Text><Col grow gap={4}>{list.map(x => slip(x, INKS[p.ink % 6]))}{here && field(day, p.id, `For ${p.name}`)}</Col></Row> })}
        <Row gap={6} wrap>{[...people, { id: 'all', name: 'Everyone', ink: 0 }].map(p => <Row key={p.id} h={28} pad={[10, 0]} radius={14} bg={p.id === 'all' ? 'raised' : INKS[p.ink % 6][0]} opacity={0.75} onPress={() => start(day, p.id)} label={`Write for ${p.name}, ${day}`}><Text size="xs" weight={700} color={p.id === 'all' ? 'text' : INKS[p.ink % 6][1]}>{p.id === 'all' ? 'All' : p.name}</Text></Row>)}</Row></Col>
    </Row>) }
  const p1 = people.get(who), add = () => { if (name.trim() && people.length < 6) { people.add({ name: name.trim(), ink: [0, 1, 2, 3, 4, 5].find(i => !people.some(p => p.ink === i)) ?? 0, order: Math.max(0, ...people.map(p => p.order)) + 1 }); setName(''); setWho(null) } }
  return (
    <Col w="fill" minH={screen.height} pad={n ? [12, 16] : [36, 24]} gap={0}>
      <Row w="fill" gap={8} pad={[0, 0, n ? 12 : 14, 0]}><Text grow size={n ? 26 : 34} weight={700} leading={1.15}>{title}</Text>{step !== 0 && <Button size="sm" onPress={() => setStep(0)}>This week</Button>}<Button icon="arrow-left" label="Week before" onPress={() => setStep(step - 1)} /><Button icon="arrow-right" label="Next week" onPress={() => setStep(step + 1)} />{people.length < 6 && <Button icon="plus" label="Another person" onPress={() => setWho('new')} />}</Row>
      {!n && <Row w="fill" gap={0} pad={[0, 0, 10, lw]}>{people.map(p => <Row key={p.id} w={cw} pad={[5, 0]} onPress={() => { setWho(p.id); setName(p.name) }} label={`Change ${p.name}`}><Row w="fill" h={42} bg={INKS[p.ink % 6][0]} radius={14} justify="center"><Text size="lg" weight={700} color={INKS[p.ink % 6][1]}>{p.name}</Text></Row></Row>)}</Row>}
      {people.length ? days.map(n ? block : row) : <Empty icon="home" title="Nobody lives here yet">Add the first person with the plus.</Empty>}
      {who && <Dialog title={p1 ? p1.name : 'Another person'} onClose={() => { setWho(null); setName('') }} actions={<>{p1 && <Button kind="danger" onPress={() => { people.remove(p1.id); setWho(null); setName('') }}>Remove</Button>}<Button kind="primary" off={!name.trim()} onPress={() => { if (p1) { people.put(p1.id, { name: name.trim() }); setWho(null); setName('') } else add() }}>Keep</Button></>}><Input w="fill" focus label="Name" placeholder="Name" value={name} onChange={setName} />{p1 && <Row gap={8}>{INKS.map((k, i) => <Col key={i} w={36} h={36} radius={18} bg={k[0]} border={k[1]} borderW={p1.ink === i ? 3 : 0} onPress={() => people.put(p1.id, { ink: i })} label={`Colour ${i + 1}`} />)}</Row>}</Dialog>}
    </Col>
  )
}
