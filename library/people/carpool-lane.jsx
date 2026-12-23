export const page = { title: 'Carpool lane', icon: 'car', about: 'Who rides with whom, seen from above', style: {
  dark: true, colors: { bg: '#3a3e43', surface: '#2e3135', raised: '#4b5056', line: '#686e76', text: '#f7f6f2', muted: '#bfc4c8', accent: '#ffd43b', onAccent: '#1d1f21', bad: '#ff9d85' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 10, card: 14 }, sizes: { md: 15, sm: 14 } } }
const PAINT = ['#e4572e', '#3f8efc', '#f2f0ea', '#58b368', '#b07be0']
export const samples = {
  './cars': [['Halima', 4, 'Mill side', 9], ['Stefan', 3, 'Harbour', 4], ['Rosa', 4, 'North road', 6]].map(([driver, seats, area, trips], i) => ({ id: 'c' + i, driver, seats, area, trips, ink: i })),
  './riders': [['Ade', 'Mill side', 'c0'], ['Birk', 'Mill side', 'c0'], ['Chiara', 'Harbour', 'c1'], ['Deniz', 'Harbour', ''], ['Eun-ji', 'North road', 'c2'], ['Felipe', 'North road', ''], ['Grace', 'Mill side', ''], ['Hamid', 'Harbour', 'c1']].map(([name, area, car]) => ({ name, area, car })) }
const AREAS = ['Mill side', 'Harbour', 'North road', 'Old town']

export default function Lane() {
  const cars = useRecords('./cars'), riders = useRecords('./riders'), small = screen.narrow
  const [trip, setTrip] = useSaved('trip', 'Saturday, away match at Whitcombe, 8:15')
  const [hand, setHand] = useState(null)
  const [draft, setDraft] = useState(null)
  const [name, setName] = useState('')
  const [area, setArea] = useState(AREAS[0])
  const inCar = c => riders.filter(r => r.car === c.id), wait = riders.filter(r => !cars.get(r.car)), room = cars.reduce((a, c) => a + c.seats - inCar(c).length, 0), held = riders.get(hand)
  const drop = c => { if (held && held.car !== c.id && inCar(c).length < c.seats) { riders.put(held.id, { car: c.id }); setHand(null) } }
  const fill = () => { const free = Object.fromEntries(cars.map(c => [c.id, c.seats - inCar(c).length])); for (const r of [...wait].sort((a, b) => cars.filter(c => c.area === b.area).length - cars.filter(c => c.area === a.area).length)) { const c = cars.filter(x => free[x.id] > 0).sort((a, b) => (b.area === r.area) - (a.area === r.area) || free[b.id] - free[a.id])[0]; if (c) { riders.put(r.id, { car: c.id }); free[c.id]-- } } }
  const gone = () => { for (const c of cars) if (inCar(c).length) cars.put(c.id, { trips: c.trips + 1 }); for (const r of riders) riders.put(r.id, { car: '' }); app.notify('The turns are counted and the seats are empty again') }
  const add = () => { if (name.trim()) riders.add({ name: name.trim(), area, car: '' }); setName('') }
  const save = () => { if (!draft.driver.trim()) { app.notify('Who drives?'); return } const { id, ...f } = draft; id ? cars.put(id, f) : cars.add(f); setDraft(null) }
  const L = small ? screen.width - 32 : 420, T = small ? 168 : 178, turn = [...cars].sort((a, b) => a.trips - b.trips)[0]
  // A car lies with its nose to the right: the driver in front, the rest beside and behind.
  const spots = n => [[.6, .29], [.6, .71], ...(n > 3 ? [[.4, .24], [.4, .5], [.4, .76]] : [[.4, .29], [.4, .71]]), [.22, .29], [.22, .71]].slice(0, n + 1)
  const Car = c => { const paint = PAINT[c.ink % 5], who = inCar(c), S = small ? 38 : 40, over = who.filter(r => r.area !== c.area); return (
    <Col key={c.id} gap={8} w={L}>
      <Row w="fill" gap={10}><Text size={19} weight={600}>{c.driver}</Text><Text grow color="muted" lines={1}>{c.area}{over.length ? `, by way of ${[...new Set(over.map(r => r.area))].join(' and ')}` : ''}</Text><Button kind="quiet" size="sm" icon="edit" label={`Change the car of ${c.driver}`} onPress={() => setDraft(c)} /></Row>
      <Stack w={L} h={T} onPress={() => drop(c)} label={`Car of ${c.driver}, ${c.seats - who.length} seat${(c.seats - who.length) === 1 ? '' : 's'} free`}>
        <Draw x={0} y={0} w={L} h={T} view={[420, 178]}>
          <Rect x={12} y={18} w={396} h={152} r={46} fill="#000000" opacity={0.25} />{[[70, 4], [300, 4], [70, 160], [300, 160]].map(([x, y]) => <Rect key={x + ' ' + y} x={x} y={y} w={58} h={14} r={5} fill="#17191b" />)}
          <Path d="M46 10H330Q404 14 410 60V118Q404 164 330 168H46Q12 164 10 124V54Q12 14 46 10Z" fill={paint} /><Path d="M302 30Q332 50 332 89T302 148Q318 120 318 89T302 30Z" fill="#1c2226" /><Path d="M300 28Q352 42 354 89T300 150L276 134V44Z" fill="#1c2226" /><Path d="M40 40L62 48V130L40 138Q32 89 40 40Z" fill="#1c2226" />
          <Rect x={58} y={20} w={240} h={138} r={22} fill="#1c2226" opacity={0.86} /><Path d="M396 34Q404 42 405 56L392 52ZM396 144Q404 136 405 122L392 126Z" fill="#fff6c8" />
        </Draw>
        {spots(c.seats).map(([x, y], i) => { const r = i ? who[i - 1] : null, mine = i === 0; return (
          <Stack key={i} x={x * L - S / 2} y={y * T - S / 2} w={S} h={S} radius={14} align="center" justify="center" bg={mine ? paint : r ? (r.id === hand ? 'accent' : '#f7f6f2') : '#ffffff1c'} border={mine ? '#ffffff' : r ? '#f7f6f2' : held ? 'accent' : '#ffffff44'} borderW={mine ? 2 : 1.5} onPress={() => (r ? setHand(r.id === hand ? null : r.id) : mine ? setDraft(c) : drop(c))} label={mine ? `${c.driver} drives` : r ? r.name : 'Free seat'} motion="smooth">
            {(mine || r) && <Text size={13} weight={700} color="#1d1f21">{(mine ? c.driver : r.name).slice(0, 3)}</Text>}</Stack>) })}
      </Stack></Col>) }
  const side = (
    <Col w={small ? 'fill' : 330} gap={20}>
      <Col gap={6}><Text size={small ? 30 : 36} weight={600} leading={1.06}>{!riders.length ? 'Nobody needs a lift' : wait.length > room ? `${wait.length - room} too many for these cars` : wait.length ? `${wait.length} at the kerb, ${room} seat${room === 1 ? '' : 's'}` : 'Everyone has a seat'}</Text><Entry w="fill" value={trip} onChange={setTrip} label="The trip" color="muted" /></Col>
      <Row wrap gap={8}>{wait.map(r => <Row key={r.id} h={44} pad={[14, 0]} gap={8} radius={22} bg={r.id === hand ? 'accent' : 'raised'} onPress={() => setHand(r.id === hand ? null : r.id)} label={`${r.name}, ${r.area}`}><Text weight={600} color={r.id === hand ? 'onAccent' : 'text'}>{r.name}</Text><Text size="sm" color={r.id === hand ? 'onAccent' : 'muted'}>{r.area}</Text></Row>)}</Row>
      {held && <Row gap={8} wrap><Text grow minW={150}>Press a free seat for {held.name}.</Text>{cars.get(held.car) && <Button onPress={() => { riders.put(held.id, { car: '' }); setHand(null) }}>Get out</Button>}<Button kind="danger" icon="trash" label={`Remove ${held.name}`} onPress={() => { riders.remove(held.id); setHand(null) }} /></Row>}
      <Row gap={8} w="fill">{wait.length ? <Button grow size="lg" kind="primary" off={!room} onPress={fill}>Fill by where they live</Button> : <Button grow size="lg" kind="primary" off={!riders.length} icon="flag" onPress={gone}>We are back, count it</Button>}</Row>
      <Row w="fill" gap={8}><Input grow placeholder="Someone needs a lift" value={name} onChange={setName} onEnter={add} /><Select w={124} value={area} options={AREAS} onChange={setArea} /></Row>
      <Col w="fill" gap={6}>{[...cars].sort((a, b) => b.trips - a.trips).map(c => <Row key={c.id} w="fill" gap={10}><Text w={66} lines={1}>{c.driver}</Text><Draw grow h={12}>{({ w }) => Array.from({ length: Math.min(30, c.trips) }, (_, i) => <Rect key={i} x={i * Math.min(16, w / Math.max(1, c.trips))} y={0} w={Math.min(12, w / Math.max(1, c.trips) - 2)} h={12} r={2} fill={PAINT[c.ink % 5]} />)}</Draw><Text w={22} align="end" color="muted">{c.trips}</Text></Row>)}{turn && cars.length > 1 && <Text color="muted">{turn.driver} has driven least and could go next time.</Text>}</Col>
      <Button kind="outline" icon="plus" onPress={() => setDraft({ driver: '', seats: 4, area: AREAS[0], trips: 0, ink: cars.length % 5 })}>Another car</Button>
    </Col>)
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 26 : 70} pad={small ? [16, 22] : 36}>
      {small && side}
      <Col gap={small ? 20 : 22} w={L}>{cars.map((c, i) => <Fragment key={c.id}>{i > 0 && <Draw w={L} h={5}><Line x1={4} x2={L} y1={2.5} y2={2.5} stroke="#f7f6f2" strokeW={4} dash={[34, 26]} cap="butt" opacity={0.65} /></Draw>}{Car(c)}</Fragment>)}</Col>
      {!small && side}
      {draft && <Dialog title={draft.id ? `Car of ${draft.driver}` : 'Another car'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { cars.remove(draft.id); setDraft(null) }}>Not driving</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Driver" value={draft.driver} onChange={driver => setDraft({ ...draft, driver })} focus /><Row w="fill" gap={20} align="end"><Field w={130} label="Free seats"><Stepper value={draft.seats} min={1} max={6} onChange={seats => setDraft({ ...draft, seats })} /></Field><Field grow label="Starts from"><Select w="fill" value={draft.area} options={AREAS} onChange={v => setDraft({ ...draft, area: v })} /></Field></Row></Dialog>}
    </Row>)
}
