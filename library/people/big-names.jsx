export const page = { title: 'Big names', icon: 'phone', about: 'A board of people to call, in letters large enough for tired eyes', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#ececec', line: '#111111', text: '#000000', muted: '#333333', accent: '#0a5c2b', onAccent: '#ffffff', bad: '#a40d0d' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 14, card: 18 }, line: 2, sizes: { sm: 18, md: 20, lg: 26 } } }
export const samples = { './people': [['Ludmila', 'your daughter', '0161 555 0190', 'heart', '#7a1140'], ['Marcus', 'your grandson', '0161 555 0134', 'bike', '#0b4a8f'], ['Mrs Adeyemi', 'next door', '0161 555 0102', 'home', '#0a5c2b'], ['Dr Farouk', 'the doctor', '0161 555 0166', 'stethoscope', '#6b3a00'], ['Taxi', 'the usual one', '0161 555 0111', 'car', '#1d1d1d'], ['Pavle', 'Thursday lunch', '0161 555 0178', 'cup', '#4b2a86']].map(([name, who, phone, icon, tone], at) => ({ name, who, phone, icon, tone, at })) }
const ICONS = ['heart', 'home', 'bike', 'stethoscope', 'car', 'cup', 'phone', 'paw', 'scissors', 'book'], TONES = ['#7a1140', '#0b4a8f', '#0a5c2b', '#6b3a00', '#1d1d1d', '#4b2a86', '#005a63', '#8a2a00']
const D = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), M = 'January February March April May June July August September October November December'.split(' ')
const part = h => (h < 5 ? 'at night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening')

export default function Names() {
  const people = useRecords('./people', { sort: 'at' }), small = screen.narrow
  const [home, setHome] = useSaved('home', { name: 'Vera Kolář', street: '14 Lime Street, second floor', note: 'The key is with Mrs Adeyemi, next door. Allergic to penicillin.' })
  const [call, setCall] = useState(null)
  const [help, setHelp] = useState(false)
  const [setup, setSetup] = useState(false)
  const [edit, setEdit] = useState(null)
  const t = new Date(useNow(15000)), p = people.get(call), e = people.get(edit), dial = x => app.link('tel:' + x.phone.replace(/[^\d+]/g, ''))
  const pad = small ? 14 : 36, cols = small ? 2 : 3, W = screen.width - pad * 2, gap = small ? 10 : 16, w = Math.floor((W - gap * (cols - 1)) / cols), rows = Math.max(1, Math.ceil(people.length / cols)), h = Math.max(small ? 150 : 180, Math.min(small ? 190 : 270, (screen.height - (small ? 270 : 380) - gap * rows) / rows))
  const time = `${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`
  const wide = (words, bg, press, icon) => <Row w="fill" minH={small ? 84 : 110} gap={18} justify="center" radius={18} bg={bg} border={bg === '#ffffff' ? 'line' : bg} borderW={3} onPress={press} label={words} pad={[16, 8]}><Icon name={icon} size={small ? 34 : 46} color={bg === '#ffffff' ? '#000000' : '#ffffff'} stroke={2.4} /><Text size={small ? 28 : 42} weight={700} leading={1.1} color={bg === '#ffffff' ? '#000000' : '#ffffff'}>{words}</Text></Row>
  if (p) return (
    <Col w="fill" minH={screen.height} pad={pad} gap={small ? 14 : 20}>
      <Col w="fill" grow radius={18} bg={p.tone} justify="center" align="center" gap={small ? 10 : 14} pad={16}><Icon name={p.icon} size={small ? 84 : 110} color="#ffffff" stroke={1.8} /><Text size={small ? 50 : 92} weight={800} color="#ffffff" align="center" leading={1.08}>{p.name}</Text><Text size={small ? 24 : 32} color="#ffffff" align="center">{p.who}</Text><Text size={small ? 28 : 40} weight={600} color="#ffffff" align="center">{p.phone || 'No number yet'}</Text></Col>
      {p.phone && wide('Call now', '#0a5c2b', () => { dial(p); people.put(p.id, { last: today() }) }, 'phone-call')}{wide('Go back', '#ffffff', () => setCall(null), 'arrow-left')}
    </Col>)
  if (help) return (
    <Col w="fill" minH={screen.height} pad={pad} gap={small ? 14 : 20}>
      <Col w="fill" grow gap={small ? 12 : 16} justify="center"><Text size={small ? 26 : 34} weight={600}>Read this aloud:</Text><Text size={small ? 38 : 64} weight={800} leading={1.12}>My name is {home.name || 'not written here yet'}. I am at {home.street || 'home'}.</Text>{home.note && <Text size={small ? 24 : 32} leading={1.3}>{home.note}</Text>}</Col>
      {wide('Call 112', '#a40d0d', () => app.link('tel:112'), 'phone-call')}{people[0]?.phone && wide(`Call ${people[0].name}`, people[0].tone, () => dial(people[0]), people[0].icon)}{wide('Go back', '#ffffff', () => setHelp(false), 'arrow-left')}
    </Col>)
  return (
    <Col w="fill" minH={screen.height} pad={pad} gap={small ? 14 : 20}>
      <Row w="fill" gap={12} align="end"><Col grow gap={0}><Text size={small ? 29 : 46} weight={800} leading={1.15}>{D[t.getDay()]}{t.getHours() < 5 ? ',' : ''} {part(t.getHours())}</Text><Text size={small ? 20 : 26}>{t.getDate()} {M[t.getMonth()]}</Text></Col><Text size={small ? 46 : 76} weight={800} leading={1}>{time}</Text></Row>
      <Grid cols={Array.from({ length: cols }, () => w)} gap={gap}>
        {people.map(x => <Col key={x.id} w={w} h={h} radius={18} bg={x.tone} pad={small ? 14 : 22} gap={0} onPress={() => (setup ? setEdit(x.id) : setCall(x.id))} label={`${setup ? 'Change' : 'Call'} ${x.name}`} hover={{ opacity: .92 }}><Icon name={setup ? 'edit' : x.icon} size={small ? 38 : 54} color="#ffffff" stroke={2.2} /><Space /><Text size={Math.min(small ? 30 : 46, (w - (small ? 28 : 44)) * 1.58 / Math.max(5, x.name.length))} weight={800} color="#ffffff" leading={1.15} lines={1}>{x.name}</Text><Text size={small ? 18 : 23} color="#ffffff" lines={1}>{x.who}</Text></Col>)}
      </Grid>
      {!people.length && <Text size={small ? 28 : 40} weight={700}>Nobody is on the board yet.</Text>}
      <Space />
      {setup ? <Col w="fill" gap={12} pad={small ? 14 : 20} border="line" radius="card"><Text weight={700}>Setting up. Press a name to change it.</Text>
        <Input w="fill" h={52} value={home.name} placeholder="Name" onChange={name => setHome({ ...home, name })} /><Input w="fill" h={52} value={home.street} placeholder="Address, floor and door" onChange={street => setHome({ ...home, street })} /><Input w="fill" lines={2} value={home.note} placeholder="What a helper should know" onChange={note => setHome({ ...home, note })} />
        <Row gap={10} wrap><Button h={52} kind="outline" icon="plus" onPress={() => setEdit(people.add({ name: 'New', who: '', phone: '', icon: 'phone', tone: TONES[people.length % 8], at: (people.at(-1)?.at ?? 0) + 1 }))}>Add a person</Button><Button h={52} kind="primary" onPress={() => setSetup(false)}>Done</Button></Row></Col>
        : <>{wide('I need help', '#a40d0d', () => setHelp(true), 'alert')}<Row w="fill" justify="center"><Button kind="quiet" h={48} onPress={() => setSetup(true)}>Set up this board</Button></Row></>}
      {e && <Dialog title={e.name || 'Somebody'} w={520} onClose={() => setEdit(null)} actions={<><Button kind="danger" h={48} onPress={() => { people.remove(e.id); setEdit(null) }}>Remove</Button><Button kind="primary" h={48} onPress={() => setEdit(null)}>Done</Button></>}>
        <Col w="fill" gap={12}>{[['name', 'Name'], ['who', 'Who that is'], ['phone', 'Telephone']].map(([k, l]) => <Input key={k} w="fill" h={52} placeholder={l} value={e[k]} onChange={v => people.put(e.id, { [k]: v })} />)}
          <Row gap={8} wrap>{ICONS.map(i => <Stack key={i} w={50} h={50} radius={10} bg={e.icon === i ? '#111111' : 'raised'} align="center" justify="center" onPress={() => people.put(e.id, { icon: i })} label={i}><Icon name={i} size={28} color={e.icon === i ? '#ffffff' : '#111111'} /></Stack>)}</Row><Row gap={8} wrap>{TONES.map(c => <Stack key={c} w={50} h={50} radius={10} bg={c} align="center" justify="center" onPress={() => people.put(e.id, { tone: c })} label={`Colour ${c}`}>{e.tone === c && <Icon name="check" size={28} color="#ffffff" stroke={3} />}</Stack>)}</Row></Col></Dialog>}
    </Col>)
}
