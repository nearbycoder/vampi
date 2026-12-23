export const page = { title: 'Portrait book', icon: 'user', about: 'An address book you know by the faces', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eef1f4', line: '#ccd3da', text: '#1b2530', muted: '#5a6773', accent: '#c8102e', onAccent: '#ffffff', bad: '#c8102e' },
  fonts: { body: 'sans', title: 'mono' }, radius: { control: 3, card: 3 } } }
const P = (name, phone, street, town, born, how, face) => ({ name, phone, street, town, born, how, face })
export const samples = { './people': [
  P('Amara Nwosu', '0161 555 0143', '4 Quay Street', 'Port Avel', '03-12', 'Met on the night ferry', [3, 3, 0, 0, 0]), P('Birgit Sandvik', '0161 555 0119', 'Fjellveien 9', 'Halvorsund', '07-30', 'Old flatmate', [0, 1, 1, 1, 0]), P('Chidi Eze', '0161 555 0177', '22 Mill Rise', 'Whitcombe', '11-02', 'Runs the book table', [4, 0, 0, 1, 1]),
  P('Dorota Zielińska', '0161 555 0108', 'Lipowa 3', 'Rosenau', '01-18', 'Taught me Polish', [0, 4, 5, 0, 0]), P('Emre Aydın', '0161 555 0192', '8 Orchard Way', 'Whitcombe', '12-29', 'Neighbour, has our key', [2, 0, 0, 0, 1]), P('Fatima Rahmani', '0161 555 0155', '51 Tanner Row', 'Port Avel', '05-09', 'Choir, second soprano', [2, 5, 3, 0, 0]),
  P('Giulio Ferrante', '0161 555 0136', 'Via del Pozzo 12', 'Santa Mora', '08-21', 'Cousin on my mother’s side', [1, 6, 1, 1, 1]), P('Hana Kobayashi', '0161 555 0124', '17 Bell Court', 'Lindqvist', '02-14', 'Makes the ceramics', [1, 1, 0, 0, 0]), P('Iñaki Etxeberria', '0161 555 0161', '2 Chapel Lane', 'Whitcombe', '10-05', 'Plays the box on Fridays', [1, 0, 3, 0, 1]),
  P('Josephine Baptiste', '0161 555 0187', '39 Harbour Hill', 'Port Avel', '06-17', 'Godmother', [4, 4, 5, 1, 0]), P('Leilani Kahale', '0161 555 0149', '70 Shore Road', 'Kestrel Bay', '09-08', 'Surfing, three summers', [2, 2, 4, 0, 0])] }
const SKIN = ['#f3d3bd', '#e8b990', '#cf9468', '#99633f', '#6a412b'], HAIR = ['#1d1a1a', '#5b3a26', '#a4582c', '#2b2f3a', '#d9b45f', '#b9b9bd'], SHIRT = ['#33506e', '#8f3d3d', '#50694b', '#3b3b44', '#b98a3a', '#6d5587', '#2d7474']
const MONTHS = 'January February March April May June July August September October November December'.split(' ')
const birthday = b => { const [m, d] = b.split('-').map(Number); return m && d ? `${d} ${MONTHS[(m - 1) % 12]}` : 'Not known' }
const wait = b => { const y = Number(today().slice(0, 4)), n = k => Math.round((Date.parse(`${k}-${b}`) - Date.parse(today())) / 864e5); return n(y) >= 0 ? n(y) : n(y + 1) }

// face: skin, cut of hair (0 to 6), colour of hair, glasses, beard.
function Photo({ p, w }) {
  const [skin, cut, hue, specs, beard] = p.face, s = SKIN[skin % 5], h = cut === 5 ? SHIRT[(p.name.length + 3) % 7] : HAIR[hue % 6]
  return (
    <Draw w={w} h={w * 1.28} view={[100, 128]} bg={['#dfe7ee', '#e9e6df', '#dce9e4'][p.name.length % 3]} label={p.name}>
      {cut === 1 && <Path d="M25 52Q24 18 50 18T75 52V88Q64 96 50 94T25 88Z" fill={h} />}
      {cut === 2 && <Path d="M22 56Q20 17 50 17T78 56Q84 78 78 106H22Q16 78 22 56Z" fill={h} />}
      {cut === 4 && <Circle cx={50} cy={16} r={11} fill={h} />}
      {cut === 5 && <Path d="M24 56Q22 16 50 16T76 56Q80 84 88 112H12Q20 84 24 56Z" fill={h} />}
      <Path d="M4 130Q6 103 34 98Q50 108 66 98Q94 103 96 130Z" fill={SHIRT[p.name.length % 7]} />
      <Path d="M40 78H60V97Q50 109 40 97Z" fill={s} /><Path d="M40 84Q50 93 60 84V88Q50 98 40 88Z" fill="#000000" opacity={0.12} />
      {cut !== 5 && cut !== 1 && cut !== 2 && <><Circle cx={26.5} cy={57} r={5} fill={s} /><Circle cx={73.5} cy={57} r={5} fill={s} /></>}
      <Path d="M27 50Q27 24 50 24T73 50Q73 86 50 88T27 50Z" fill={s} />
      {beard ? <Path d="M28 60Q30 88 50 91T72 60Q69 72 60 72Q50 67 40 72Q31 72 28 60Z" fill={h} /> : null}
      {cut === 0 && <Path d="M26 50Q22 18 50 17T74 50Q70 36 60 35Q42 37 33 34Q28 38 26 50Z" fill={h} />}
      {cut === 1 && <Path d="M27 54Q24 20 50 20T73 54Q71 40 66 40H34Q28 42 27 54Z" fill={h} />}
      {cut === 2 && <Path d="M27 56Q26 22 50 21T73 56Q70 38 50 28Q32 38 27 56Z" fill={h} />}
      {cut === 3 && [[30, 34], [40, 25], [52, 22], [63, 26], [71, 36], [26, 45], [74, 47], [47, 31], [59, 33], [36, 35]].map(([x, y]) => <Circle key={x} cx={x} cy={y} r={8.5} fill={h} />)}
      {cut === 4 && <Path d="M27 50Q25 20 50 20T73 50Q68 32 50 31T27 50Z" fill={h} />}
      {cut === 5 && <Path d="M27 54Q26 24 50 24T73 54Q68 35 50 35T27 54Z" fill={h} />}
      {[41, 59].map(x => <Fragment key={x}><Circle cx={x} cy={56} r={2.3} fill="#201a18" /><Path d={`M${x - 5} 49Q${x} 46.5 ${x + 5} 49`} stroke={cut === 5 ? '#2b2220' : h} strokeW={1.7} />{specs ? <Circle cx={x} cy={56} r={7.4} stroke="#2a2a2e" strokeW={1.5} /> : null}</Fragment>)}
      <Path d="M50 57L48.5 65.5H51.5" stroke="#000000" strokeW={1.1} opacity={0.35} /><Path d="M43.5 75Q50 79 56.5 75" stroke={beard ? '#f2ded2' : '#7b2f2c'} strokeW={1.9} />
    </Draw>)
}

export default function Book() {
  const people = useRecords('./people', { sort: 'name' }), small = screen.narrow
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState(null)
  const found = people.filter(p => Object.values(p).join(' ').toLowerCase().includes(q.toLowerCase())), p = people.get(open) ?? (small ? null : found[0])
  const next = people.length ? [...people].filter(x => /^\d\d-\d\d$/.test(x.born)).sort((a, b) => wait(a.born) - wait(b.born))[0] : null
  const cols = small ? 3 : 5, side = 380, w = small ? Math.floor((screen.width - 32 - 24) / 3) : Math.min(148, Math.floor((screen.width - side - 180) / 5))
  const save = () => { if (!draft.name.trim()) { app.notify('Whose photograph is it?'); return } const { id, ...f } = draft; setOpen(id ? (people.put(id, f), id) : people.add(f)); setDraft(null) }
  const roll = () => setDraft({ ...draft, face: [0, 1, 2, 3, 4].map(i => Math.floor(Math.random() * [5, 7, 6, 2, 2][i])) })
  const fact = (k, v, press) => <Col key={k} w="fill" gap={1} pad={[0, 10]} border="line" borders="t" onPress={press} hover={press && { bg: 'raised' }}><Text size={12} color="muted">{k}</Text><Text size={16}>{v || 'Not known'}</Text></Col>
  const card = p && <Col w={small ? 'fill' : side} gap={18} pad={small ? 0 : [40, 36]} bg={small ? undefined : 'raised'} minH={small ? undefined : screen.height}>
    <Row w="fill" gap={18} align="end"><Photo p={p} w={150} /><Col grow gap={6}><Button kind="quiet" icon="edit" label={`Change ${p.name}`} onPress={() => setDraft(p)}>Change</Button><Button kind="primary" icon="phone-call" onPress={() => app.link('tel:' + p.phone.replace(/\s/g, ''))}>Call</Button></Col></Row>
    <Text font="title" size={26} weight={700} leading={1.15} track={-0.5}>{p.name}</Text>
    <Col w="fill" gap={0}>{fact('Telephone', p.phone, () => { app.copy(p.phone); app.notify('Number copied') })}{fact('Address', [p.street, p.town].filter(Boolean).join(', '), () => { app.copy(`${p.name}\n${p.street}\n${p.town}`); app.notify('Address copied') })}{fact('Birthday', birthday(p.born) + (/^\d\d-\d\d$/.test(p.born) ? `, in ${wait(p.born)} days` : ''))}{fact('How we know each other', p.how)}</Col></Col>
  return (
    <Row w="fill" align="start" gap={0}>
      <Col grow pad={small ? 16 : [40, 44]} gap={small ? 18 : 26}>
        <Row w="fill" gap={10}><Input grow icon="search" placeholder="Find a face" value={q} onChange={setQ} /><Button kind="outline" h={small ? 44 : 36} icon="plus" label="Add a person" onPress={() => setDraft(P('', '', '', '', '', '', [1, 0, 0, 0, 0]))}>{small ? undefined : 'Add'}</Button></Row>
        {next && !q && <Text color="muted">Next birthday: <Text weight={600} color="text">{next.name}</Text>, {birthday(next.born)}</Text>}
        <Grid cols={Array.from({ length: cols }, () => w)} gap={[small ? 12 : 22, small ? 16 : 24]}>{found.length > 120 && <Text>120 of {found.length}</Text>}{found.slice(0, 120).map(x => <Col key={x.id} gap={6} onPress={() => setOpen(x.id)} label={x.name}>
          <Col bg="surface" border={x === p ? 'accent' : 'line'} borderW={x === p ? 3 : 1} pad={x === p ? 2 : 4}><Photo p={x} w={w - 10} /></Col><Text size={13} lines={1} weight={x === p ? 700 : 400}>{x.name.split(' ')[0]}</Text></Col>)}</Grid>
        {!found.length && <Empty icon="user" title={q ? `Nobody called ${q}` : 'No faces yet'}>Try a name or a town.</Empty>}
      </Col>
      {!small && card}
      {small && p && !draft && <Sheet title="" onClose={() => setOpen(null)}>{card}</Sheet>}
      {draft && <Dialog title={draft.id ? 'Change' : 'A new face'} w={520} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" icon="trash" onPress={() => { people.remove(draft.id); setOpen(null); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Row w="fill" gap={16} align="start"><Col gap={8} align="center"><Photo p={draft} w={96} /><Button size="sm" icon="shuffle" onPress={roll}>Another</Button></Col><Col grow gap={8}>{[['name', 'Name'], ['phone', 'Telephone'], ['street', 'Street'], ['town', 'Town'], ['born', 'Birthday, as 03-12'], ['how', 'How you know each other']].map(([k, l]) => <Input key={k} placeholder={l} value={draft[k]} onChange={v => setDraft({ ...draft, [k]: v })} />)}</Col></Row></Dialog>}
    </Row>)
}
