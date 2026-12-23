export const page = { title: 'School bags', icon: 'school', about: 'What goes in the bag tomorrow', style: {
  dark: false, colors: { bg: '#fdfdfb', surface: '#ffffff', raised: '#e9eef8', line: '#b9c8e6', text: '#1c2f6e', muted: '#4f619c', accent: '#1c2f6e', onAccent: '#ffffff', bad: '#c02f3a' },
  fonts: { body: 'hand', title: 'hand' }, radius: { control: 2, card: 2 }, sizes: { sm: 19, md: 23, lg: 28 } } }
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], CELL = 26
const thing = (who, what, days) => ({ who, what, days })
export const samples = { './things': [thing('Runa', 'Swimming things', [1]), thing('Runa', 'Library book', [3]), thing('Runa', 'Lunch box', [0, 1, 2, 3, 4]), thing('Runa', 'Recorder', [2]), thing('Runa', 'Gym shoes', [0, 4]), thing('Runa', 'Maths book', [0, 1, 3]), thing('Elias', 'Lunch box', [0, 1, 2, 3, 4]), thing('Elias', 'Calculator', [1, 3]), thing('Elias', 'Football boots', [2]), thing('Elias', 'Chemistry folder', [0, 3]), thing('Elias', 'Bus card', [0, 1, 2, 3, 4]), thing('Elias', 'German reader', [1, 4])] }

export default function SchoolBags() {
  const things = useRecords('./things')
  const [packed, setPacked] = useSaved('packed', {})
  const [name, setName] = useState('')
  const t = useNow(60000), hour = new Date(t).getHours()
  // After two in the afternoon, tomorrow's bag is the one that counts. At the weekend it is Monday's.
  let next = hour >= 14 ? 1 : 0
  const wd = n => (new Date(today(n) + 'T12:00:00Z').getUTCDay() + 6) % 7
  while (wd(next) > 4) next++
  const [day, setDay] = useState(wd(next))
  const kids = [...new Set(things.map(x => x.who))]
  const [who, setWho] = useState('Runa')
  const kid = kids.includes(who) ? who : kids[0] ?? who, date = today((day - wd(0) + 7) % 7 || (hour >= 14 ? 7 : 0)), list = things.filter(x => x.who === kid && x.days.includes(day)), rest = things.filter(x => x.who === kid && !x.days.includes(day))
  const key = x => `${date} ${x.id}`, isIn = x => !!packed[key(x)], left = list.filter(x => !isIn(x)).length
  const flip = x => setPacked({ ...Object.fromEntries(Object.entries(packed).filter(([k]) => k.slice(0, 10) >= today())), [key(x)]: !isIn(x) })
  const on = (x, d) => things.put(x.id, { days: x.days.includes(d) ? x.days.filter(o => o !== d) : [...x.days, d] })
  const add = () => { if (name.trim()) things.add(thing(kid, name.trim(), [day])); setName('') }
  const W = screen.width, H = Math.max(screen.height, 170 + (list.length + rest.length + 5) * CELL * 2), edge = screen.narrow ? CELL * 1.5 : CELL * 4
  return (
    <Stack w="fill" minH={H}>
      <Draw x={0} y={0} w={W} h={H}>
        <Path d={Array.from({ length: Math.ceil(W / CELL) }, (_, i) => `M${i * CELL} 0V${H}`).join('') + Array.from({ length: Math.ceil(H / CELL) }, (_, i) => `M0 ${i * CELL}H${W}`).join('')} stroke="#d5dff3" strokeW={1} />
        <Line x1={edge} x2={edge} y1={0} y2={H} stroke="#e0646c" strokeW={2} />
      </Draw>
      <Col w="fill" gap={0} pad={[CELL, screen.narrow ? 14 : CELL * 3, CELL * 2, edge + (screen.narrow ? 12 : CELL)]}>
        <Row w="fill" h={screen.narrow ? 'hug' : CELL * 4} gap={screen.narrow ? 6 : 30} wrap={screen.narrow}>
          {kids.map(k => <Text key={k} size={screen.narrow ? 38 : 60} weight={700} leading={1.1} color={k === kid ? 'text' : '#7f90c0'} onPress={() => setWho(k)}>{k}</Text>)}
          <Space />
          <Text size={screen.narrow ? 24 : 34} weight={700} color={left ? 'bad' : '#24703f'}>{!list.length ? 'Nothing needed' : left ? `${left} still to pack` : 'All packed'}</Text>
        </Row>
        <Row w="fill" h={CELL * 2} gap={screen.narrow ? 12 : 30}>{DAYS.map((d, i) => <Text key={d} size={screen.narrow ? 23 : 27} weight={i === day ? 700 : 400} underline={i === day} color={i === day ? 'text' : 'muted'} onPress={() => setDay(i)} label={d}>{screen.narrow ? d.slice(0, 3) : d}</Text>)}</Row>
        <Row w="fill" h={CELL * 2} gap={10}><Input grow placeholder={`Something else on ${DAYS[day]}`} value={name} onChange={setName} onEnter={add} /><Button kind="primary" onPress={add}>Write</Button></Row>
        <Space h={CELL} />
        {list.map((x, i) => { const y = isIn(x)
          return (
            <Row key={x.id} w="fill" h={CELL * 2} gap={14} onPress={() => flip(x)} label={x.what}>
              <Draw w={CELL * 1.6} h={CELL * 1.6} view={[40, 40]}><Path d="M7 8L33 6L34 33L6 34Z" stroke="text" strokeW={2.2} />{y && <Path d={i % 2 ? 'M11 20Q16 24 18 31Q24 14 38 3' : 'M10 18Q15 23 17 30Q25 12 37 5'} stroke="#c02f3a" strokeW={4.5} />}</Draw>
              <Stack><Text size={screen.narrow ? 29 : 36} leading={1.1} color={y ? 'muted' : 'text'} strike={y}>{x.what}</Text></Stack>
            </Row>
          )
        })}
        <Space h={CELL} />
        {[...list, ...rest].map(x => (
          <Row key={x.id} w="fill" h={CELL * 1.5} gap={0}>
            <Text grow lines={1} size={screen.narrow ? 21 : 25}>{x.what}</Text>
            {DAYS.map((d, i) => <Stack key={d} w={CELL * 1.25} h={CELL * 1.25} bg={x.days.includes(i) ? '#ffe37a' : undefined} align="center" justify="center" onPress={() => on(x, i)} label={`${x.what} on ${d}`}><Text size={20} weight={x.days.includes(i) ? 700 : 400} color={x.days.includes(i) ? 'text' : '#7f90c0'}>{d[0]}</Text></Stack>)}
            <Button size="sm" kind="quiet" icon="trash" label={`Remove ${x.what}`} onPress={() => things.remove(x.id)} />
          </Row>
        ))}
        {!things.length && <Text>No bags yet. Write the first thing above.</Text>}
        <Row w="fill" h={CELL * 2} gap={10}>{kids.length < 6 && <Text color="muted" onPress={() => { const n = `Child ${kids.length + 1}`; things.add(thing(n, 'Lunch box', [0, 1, 2, 3, 4])); setWho(n) }}>Another child</Text>}{kids.length > 0 && <Entry key={kid} w={150} value={kid} label="Name of the child" onChange={v => { if (v.trim() && !kids.includes(v)) { things.filter(x => x.who === kid).forEach(x => things.put(x.id, { who: v })); setWho(v) } }} />}</Row>
      </Col>
    </Stack>
  )
}
