export const page = { title: 'Fed the cat', icon: 'paw', about: 'Has anybody fed the cat? One answer for the whole house', style: {
  colors: { bg: '#1f6f4e', surface: '#ffffff1f', raised: '#ffffff33', line: '#ffffff40', text: '#f3fbe9', muted: '#c4e0cd', accent: '#f3fbe9', onAccent: '#1f6f4e' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 999, card: 24 }, sizes: { sm: 15, md: 17 } } }
export const samples = { './meals': [[-6, 0, 'Jo'], [-6, 1, 'Sami'], [-5, 0, 'Jo'], [-5, 1, 'Jo'], [-4, 0, 'Sami'], [-4, 1, 'Lin'], [-3, 0, 'Jo'], [-3, 1, 'Sami'], [-2, 0, 'Lin'], [-1, 0, 'Jo'], [-1, 1, 'Sami'], [0, 0, 'Jo']].map(([d, meal, who]) => ({ on: today(d), meal, who, at: new Date(`${today(d)}T${meal ? '18:24' : '07:12'}:00`).getTime() })) }
const DAYS = 'Sun Mon Tue Wed Thu Fri Sat'.split(' '), clock = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
const NO = { bg: '#f26b3a', surface: '#2a0f0420', raised: '#2a0f0430', line: '#2a0f0440', text: '#2a0f04', muted: '#5a2410', accent: '#2a0f04', onAccent: '#ffd9c4' }

// The cat sits up when it is hungry and lies curled when it is full.
function Cat({ full, w }) {
  return (
    <Draw w={w} h={w * 0.72} view={[200, 144]}>
      {full ? <><Path d="M20 132C10 84 60 62 108 66C160 68 192 96 184 126Q182 138 168 138H40Q24 140 20 132Z" fill="text" /><Path d="M30 100L28 70L48 82Q58 78 70 82L88 70L88 102Q88 124 60 124Q32 124 30 100Z" fill="text" stroke="bg" strokeW={3} /><Path d="M42 102q6 5 12 0M66 102q6 5 12 0M57 110h6l-3 3Z" stroke="bg" strokeW={2.5} /><Path d="M182 122Q150 140 100 132Q84 128 92 122Q140 128 170 108" fill="text" stroke="bg" strokeW={3} /></>
        : <><Path d="M66 140Q58 88 84 74H116Q142 88 134 140Z" fill="text" /><Path d="M134 136Q172 140 170 104Q168 88 178 82" stroke="text" strokeW={11} /><Path d="M68 48L64 8L86 24Q100 20 114 24L136 8L132 48Q132 80 100 80Q68 80 68 48Z" fill="text" /><Circle cx={86} cy={48} r={7.5} fill="bg" /><Circle cx={114} cy={48} r={7.5} fill="bg" /><Circle cx={87} cy={49} r={3.5} fill="text" /><Circle cx={113} cy={49} r={3.5} fill="text" /><Path d="M97 59h6l-3 4ZM92 70q8 -7 16 0" stroke="bg" strokeW={2.5} /><Path d="M88 140V112M112 140V112" stroke="bg" strokeW={2.5} /></>}
    </Draw>
  )
}

export default function FedTheCat() {
  const meals = useRecords('./meals')
  const [people, setPeople] = useSaved('people', ['Jo', 'Sami', 'Lin'])
  const [cat, setCat] = useSaved('cat', { name: 'Pepper', grams: 60, tin: 400 })
  const [set, setSet] = useState(false)
  const [name, setName] = useState('')
  const t = useNow(30000), hour = new Date(t).getHours(), meal = hour < 14 ? 0 : 1, word = ['breakfast', 'dinner'], day = today()
  const get = (on, m) => meals.find(x => x.on === on && x.meal === m), done = get(day, meal), colors = done ? page.style.colors : NO
  const feed = who => { if (!done) meals.add({ on: day, meal, who, at: t }) }, latest = [...meals].sort((a, b) => b.at - a.at)[0], hours = latest ? Math.floor((t - latest.at) / 36e5) : null
  const week = Array.from({ length: 7 }, (_, i) => today(i - 6)), eaten = meals.length * cat.grams, tins = Math.ceil(cat.grams * 28 / cat.tin)
  const Flow = screen.narrow ? Col : Row
  return (
    <Styled with={{ colors }}>
      <Col w="fill" minH={screen.height} bg="bg" color="text" motion="smooth" pad={screen.narrow ? [20, 22] : [56, 44]} gap={screen.narrow ? 26 : 30}>
        <Row w="fill"><Text grow size={20} weight={600}>{cat.name}, {word[meal]}</Text><Button kind="outline" icon="sliders" label="People and portions" onPress={() => setSet(true)} /></Row>
        <Flow w="fill" grow={1} gap={24} align={screen.narrow ? 'start' : 'center'}>
          <Col grow={!screen.narrow} gap={screen.narrow ? 14 : 20}>
            <Text font="black" size={screen.narrow ? 76 : 168} leading={0.9} track={screen.narrow ? -3 : -7}>{done ? 'Fed.' : 'Not yet.'}</Text>
            <Text size={screen.narrow ? 19 : 26} maxW={560} leading={1.3}>{done ? `${done.who} gave ${cat.grams} g at ${clock(done.at)}. ${meal ? 'Nothing more until morning.' : 'Dinner is next.'}` : hours === null ? 'No meal on record.' : `Last meal ${hours} ${hours === 1 ? 'hour' : 'hours'} ago, from ${latest.who}. Who is doing it?`}</Text>
            <Row wrap gap={10}>{done ? <Button size="lg" icon="undo" onPress={() => meals.remove(done.id)}>That was a mistake</Button> : people.map(p => <Button key={p} size="lg" h={56} pad={[28, 0]} kind="primary" onPress={() => feed(p)}>{p} fed</Button>)}</Row>
          </Col>
          <Cat full={!!done} w={screen.narrow ? 300 : 400} />
        </Flow>
        <Row w="fill" gap={0} border="text" borders="t" borderW={2} pad={[14, 0, 0, 0]} align="start">
          {week.map(d => (
            <Col key={d} grow gap={6}>
              <Text weight={d === day ? 700 : 400}>{DAYS[new Date(d).getUTCDay()]}</Text>
              {[0, 1].map(m => { const x = get(d, m), later = d === day && m >= meal; return <Text key={m} size={screen.narrow ? 14 : 17} lines={1} color={x ? 'text' : 'muted'}>{x ? x.who : later ? m > meal ? 'later' : 'now' : 'missed'}</Text> })}
            </Col>
          ))}
        </Row>
      </Col>
      {set && (
        <Dialog title="People and portions" onClose={() => setSet(false)}>
          <Styled with={{ colors: { ...colors, surface: done ? '#2b7d5b' : '#e55d2c' } }}>
            <Field label="Whose bowl" value={cat.name} onChange={v => setCat({ ...cat, name: v })} />
            <Row w="fill"><Text grow>Grams a meal</Text><Stepper value={cat.grams} min={10} max={400} step={5} onChange={grams => setCat({ ...cat, grams })} /></Row>
            <Text size="sm">Two weeks need {tins} tins of {cat.tin} g. {(eaten / 1000).toFixed(1)} kg eaten so far.</Text>
            <Row wrap gap={8}>{people.map(p => <Button key={p} iconEnd="close" label={`Remove ${p}`} onPress={() => setPeople(people.filter(x => x !== p))}>{p}</Button>)}</Row>
            <Input placeholder="Add somebody" value={name} onChange={setName} onEnter={() => { if (name.trim() && !people.includes(name.trim())) setPeople([...people, name.trim()]); setName('') }} />
          </Styled>
        </Dialog>
      )}
    </Styled>
  )
}
