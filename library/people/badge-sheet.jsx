export const page = { title: 'Badge sheet', icon: 'tag', about: 'Name badges, eight to a page, sorted out before the doors open', style: {
  dark: false, colors: { bg: '#c9ccd1', surface: '#ffffff', raised: '#e9ebee', line: '#aeb3ba', text: '#121417', muted: '#565c65', accent: '#121417', onAccent: '#ffffff', bad: '#b3261e' },
  fonts: { body: 'sans', title: 'black' }, radius: { control: 8, card: 10 }, sizes: { md: 15, sm: 14 } } }
const ROLES = { Guest: '#1746d1', Speaker: '#e3342f', Helper: '#0f8a5f', Press: '#121417' }
export const samples = { './people': [['Ngozi Adichukwu', 'Ibadan Bakers', 'Speaker', 'she'], ['Per Halvorsen', 'The Boat Trust', 'Guest', ''], ['Sunniva', 'Front desk', 'Helper', 'she'], ['Aleksandr Volkov', 'River Watch', 'Guest', 'he'], ['Mina Farrokhzad', 'Evening Post', 'Press', ''], ['Taavi Kask', 'Repair Café', 'Speaker', 'they'], ['Consuelo Reyes-Montalván', 'City Library', 'Guest', 'she'], ['Dev', 'Tea and coats', 'Helper', 'he'], ['Hinemoa Parata', 'Seed Library', 'Guest', ''], ['Wolfgang Abt', 'Old Brewery', 'Guest', 'he']].map(([name, from, role, say], i) => ({ name, from, role, say, here: i % 4 === 1, at: i })) }
const LOOKS = ['Band', 'Block', 'Line']

function Badge1({ p, w, look, on, onPress }) {
  const ink = ROLES[p.role] ?? '#121417', [first, ...more] = p.name.split(' '), full = look === 'Block', s = Math.min(w * .19, w * .84 / Math.max(3, first.length) * 1.38), col = full ? '#ffffff' : '#121417', pad = Math.round(w * .07)
  return (
    <Stack w={w} h={Math.round(w * .62)} onPress={onPress} label={`${p.name}, ${p.role}${p.here ? ', here' : ''}`}><Col w="fill" h="fill" bg={full ? ink : '#ffffff'} border={on ? 'text' : 'line'} borderW={on ? 3 : 1} gap={0} clip>
      {look === 'Band' && <Row w="fill" h={Math.round(w * .13)} bg={ink} pad={[pad, 0]}><Text grow weight={700} color="#ffffff" size={Math.max(12, w * .048)}>{p.role}</Text>{p.say && <Text color="#ffffff" weight={600} size={Math.max(12, w * .048)}>{p.say}</Text>}</Row>}
      <Col w="fill" grow justify={look === 'Line' ? 'start' : 'center'} pad={[pad, look === 'Line' ? pad : 4]} gap={0}>
        <Text font="title" size={s} leading={1} track={-s * .025} color={col} lines={1}>{first}</Text>{more.length > 0 && <Text size={Math.max(13, w * .068)} weight={600} color={col} leading={1.25} lines={1}>{more.join(' ')}</Text>}
        {look === 'Line' && <Col w="fill" h={Math.max(4, w * .02)} bg={ink} />}
        <Text size={Math.max(12, w * .052)} color={full ? '#ffffff' : 'muted'} lines={1}>{p.from}</Text>
        {look !== 'Band' && <Text size={Math.max(12, w * .046)} weight={700} color={full ? '#ffffff' : ink}>{p.role}{p.say ? `, ${p.say}` : ''}</Text>}
      </Col>
      </Col>{p.here && <Stack x={w - 36} y={Math.round(w * .62) - 36} w={26} h={26} radius={13} bg={full ? '#ffffff' : ink} align="center" justify="center"><Icon name="check" size={16} color={full ? ink : '#ffffff'} stroke={3} /></Stack>}
    </Stack>)
}

export default function Badges() {
  const people = useRecords('./people', { sort: 'at' }), small = screen.narrow
  const [look, setLook] = useSaved('look', 'Band')
  const [leaf, setLeaf] = useState(0)
  const [on, setOn] = useState('s1')
  const [bulk, setBulk] = useState('')
  const pages = Math.max(1, Math.ceil(people.length / 8)), at = Math.min(leaf, pages - 1), page1 = people.slice(at * 8, at * 8 + 8), p = people.get(on), here = people.filter(x => x.here).length
  // A sheet of A4 is 210 by 297. The badges stand on it two by four, as they are cut.
  const W = small ? screen.width - 24 : Math.min(560, (screen.height - 50) / 1.3), bw = Math.floor((W - (small ? 26 : 44)) / 2)
  const set = (k, v) => people.put(p.id, { [k]: v }), twins = people.filter((x, i) => people.some((y, j) => j !== i && y.name.split(' ')[0] === x.name.split(' ')[0]))
  const add = () => { const l = bulk.split(/[\n;]/).map(x => x.trim()).filter(Boolean); l.forEach((x, i) => { const [name, from = '', role = 'Guest'] = x.split(',').map(y => y.trim()); people.add({ name, from, role: ROLES[role] ? role : 'Guest', say: '', here: false, at: (people.at(-1)?.at ?? 0) + i + 1 }) }); setBulk(''); if (l.length) setLeaf(Math.floor((people.length + l.length - 1) / 8)) }
  const sheet = (
    <Col w={W} minH={small ? undefined : Math.round(bw * .62) * 4 + 56} bg="surface" pad={small ? 10 : 18} gap={small ? 6 : 6} shadow={{ y: 10, blur: 30, color: '#1214173a' }}>
      {[0, 1, 2, 3].map(r => <Row key={r} gap={small ? 6 : 6}>{page1.slice(r * 2, r * 2 + 2).map(x => <Badge1 key={x.id} p={x} w={bw} look={look} on={x.id === on} onPress={() => setOn(x.id)} />)}</Row>)}
      {!page1.length && <Text color="muted">An empty sheet. Add the first name.</Text>}
    </Col>)
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 22 : 64} pad={small ? [12, 18] : 24}>
      {sheet}
      <Col w={small ? 'fill' : 360} gap={22}>
        <Col gap={0}><Text font="title" size={small ? 34 : 46} leading={1} track={-1}>{people.length} badges</Text><Text color="muted">{pages} {pages === 1 ? 'sheet' : 'sheets'}, {here} picked up{twins.length ? `. Two are called ${twins[0].name.split(' ')[0]}` : ''}</Text></Col>
        <Row w="fill" gap={10}><Choice options={LOOKS} value={look} onChange={setLook} /><Space /><Button icon="chevron-left" label="Sheet before" off={!at} onPress={() => setLeaf(at - 1)} /><Text>{at + 1}</Text><Button icon="chevron-right" label="Next sheet" off={at >= pages - 1} onPress={() => setLeaf(at + 1)} /></Row>
        {p && <Col w="fill" gap={12} pad={18} bg="raised" radius="card">
          <Input value={p.name} onChange={v => set('name', v)} label="Name" /><Row w="fill" gap={8}><Input grow value={p.from} onChange={v => set('from', v)} label="From" placeholder="From" /><Input w={96} value={p.say} onChange={v => set('say', v)} label="Pronoun" placeholder="Pronoun" /></Row>
          <Row gap={6} wrap>{Object.entries(ROLES).map(([r, c]) => <Row key={r} h={small ? 42 : 34} pad={[12, 0]} radius="control" bg={p.role === r ? c : 'surface'} onPress={() => set('role', r)} label={r}><Text weight={600} color={p.role === r ? '#ffffff' : 'text'}>{r}</Text></Row>)}</Row>
          <Row w="fill" gap={8}><Button grow size="lg" kind={p.here ? 'outline' : 'primary'} onPress={() => set('here', !p.here)}>{p.here ? 'Badge came back' : 'Hand it over'}</Button><Button size="lg" kind="danger" icon="trash" label={`Remove ${p.name}`} onPress={() => people.remove(p.id)} /></Row></Col>}
        <Col w="fill" gap={8}><Input lines={3} placeholder={'Name, from where, role\nOne to a line'} value={bulk} onChange={setBulk} /><Button wide icon="plus" off={!bulk.trim()} onPress={add}>Print these too</Button></Col>
        <Row gap={14} wrap>{Object.entries(ROLES).map(([r, c]) => <Row key={r} gap={6}><Col w={10} h={10} radius={5} bg={c} /><Text size="sm">{people.filter(x => x.role === r).length} {r.toLowerCase()}</Text></Row>)}</Row>
      </Col>
    </Row>)
}
