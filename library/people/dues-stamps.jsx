export const page = { title: 'Dues stamps', icon: 'receipt', about: 'A club’s subscription book, stamped month by month', style: {
  dark: false, colors: { bg: '#d8e4d0', surface: '#eef4e8', raised: '#c8d8bf', line: '#8fae8b', text: '#1f3527', muted: '#4c6552', accent: '#4a2f8f', onAccent: '#ffffff', bad: '#b02a30' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 0, card: 0 }, sizes: { md: 15, sm: 14, xs: 12 } } }
const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const samples = { './members': [['Aroha Tamihana', 1, '111111111111'], ['Bogdan Petrescu', 1, '111111111000'], ['Celia Prado', 1, '111111111110'], ['Duc Hoang', 6, '000001111111'], ['Eleni Vassou', 1, '111111100000'], ['Frieda Lund', 1, '111111111111'], ['Gideon Mwangi', 1, '110111111111'], ['Hugo Brandt', 3, '001111111111'], ['Ines Duarte', 9, '000000001110'], ['Jamal Haddad', 1, '111111111101']].map(([name, since, paid]) => ({ name, since, paid, fee: name === 'Duc Hoang' ? 6 : 12 })) }

function Stamp({ s, seed }) { // each one lands a little differently, some with less ink
  const x = (seed * 7 % 5) - 2, y = (seed * 11 % 5) - 2, ink = seed % 4 === 1 ? 'bad' : 'accent', c = s / 2
  return <Draw w={s} h={s}><Circle cx={c + x} cy={c + y} r={s * .38} stroke={ink} strokeW={1.8} opacity={0.55 + seed % 3 * .18} /><Circle cx={c + x} cy={c + y} r={s * .29} stroke={ink} strokeW={0.8} opacity={0.6} /><Label x={c + x} y={c + y} anchor="center" base="middle" size={Math.max(11, s * .24)} weight={700} color={ink} opacity={0.65 + seed % 3 * .15}>PAID</Label></Draw>
}

export default function Dues() {
  const members = useRecords('./members', { sort: 'name' }), small = screen.narrow
  const [club, setClub] = useSaved('club', 'The Rowing Shed')
  const [upTo, setUpTo] = useSaved('upTo', Number(today().slice(5, 7)))
  const [on, setOn] = useState(null)
  const [name, setName] = useState('')
  const [late, setLate] = useState(false)
  const owes = m => { let n = 0; for (let i = m.since - 1; i < upTo; i++) if (m.paid[i] !== '1') n++; return n }, got = m => [...m.paid].filter(c => c === '1').length * m.fee
  const flip = (m, i) => members.put(m.id, { paid: [...m.paid].map((c, k) => (k === i ? (c === '1' ? '0' : '1') : c)).join('') })
  const settle = m => members.put(m.id, { paid: [...m.paid].map((c, k) => (k >= m.since - 1 && k < upTo ? '1' : c)).join('') })
  const add = () => { if (name.trim()) members.add({ name: name.trim(), since: upTo, fee: 12, paid: '000000000000' }); setName('') }
  const debt = members.reduce((a, m) => a + owes(m) * m.fee, 0), take = members.reduce((a, m) => a + got(m), 0), shown = late ? members.filter(owes) : members, m = members.get(on)
  const s = small ? Math.floor((screen.width - 40) / 6) : Math.min(58, Math.floor((screen.width - 80 - 250 - 90) / 12))
  const cell = (q, i) => { const paid = q.paid[i] === '1', out = i < q.since - 1; return (
    <Stack key={i} w={s} h={small ? 50 : 50} align="center" justify="center" border="line" borders="l" bg={!paid && !out && i < upTo ? 'bad/10' : undefined} onPress={out ? undefined : () => flip(q, i)} label={`${q.name}, ${M[i]}, ${paid ? 'paid' : out ? 'not a member yet' : 'open'}`} hover={out ? undefined : { bg: 'raised' }}>
      {paid ? <Stamp s={50} seed={q.name.length * 3 + i * 5 + (q.name.charCodeAt(1) || 0)} /> : out ? <Draw w={s} h={50}><Line x1={8} x2={s - 8} y1={25} y2={25} stroke="line" strokeW={1.5} /></Draw> : null}
    </Stack>) }
  const head = (
    <Row w="fill" gap={small ? 14 : 40} wrap={small} align="end">
      <Col grow gap={2} minW={small ? 340 : 0}><Text color="muted">Subscriptions {today().slice(0, 4)}</Text><Entry w="fill" value={club} onChange={setClub} label="Name of the club" size={small ? 27 : 38} weight={700} h={small ? 38 : 50} /></Col>
      <Col gap={0}><Text size={small ? 26 : 34} weight={700} leading={1.1}>{take}</Text><Text color="muted">in the box</Text></Col>
      <Col gap={0} onPress={() => setLate(!late)} label="Show only who owes"><Text size={small ? 26 : 34} weight={700} leading={1.1} color={debt ? 'bad' : 'text'}>{debt}</Text><Text color="muted" underline>{late ? 'show everyone' : `owed by ${members.filter(owes).length}`}</Text></Col>
      <Row gap={8}><Text>Due to</Text><Select w={92} value={upTo} options={M.map((label, i) => ({ value: i + 1, label }))} onChange={setUpTo} /></Row>
    </Row>)
  const foot = <Row w="fill" gap={8} pad={[small ? 0 : 14, 12]}><Input w={small ? undefined : 250} grow={small} icon="plus" placeholder="New member" value={name} onChange={setName} onEnter={add} /></Row>
  return (
    <Col w="fill" minH={screen.height} align="center" gap={24} pad={small ? [16, 20] : [40, 34]}>
      {head}
      {small ? shown.map(q => <Col key={q.id} w="fill" bg="surface" border="line" gap={0}><Row w="fill" pad={[12, 10]} onPress={() => setOn(q.id)} label={`Open ${q.name}`}><Text grow size={17} weight={700}>{q.name}</Text><Text color={owes(q) ? 'bad' : 'muted'}>{owes(q) ? `owes ${owes(q) * q.fee}` : 'square'}</Text></Row>
          {[0, 6].map(k => <Row key={k} gap={0} border="line" borders="t">{[0, 1, 2, 3, 4, 5].map(i => cell(q, k + i))}</Row>)}</Col>)
        : <Col w="hug" bg="surface" border="line" borderW={2} gap={0}>
          <Row gap={0} h={36} border="line" borders="b" borderW={2}><Text w={250} color="muted">   Member</Text>{M.map((t, i) => <Row key={t} w={s} h={34} justify="center" border="line" borders="l" bg={i + 1 === upTo ? 'raised' : undefined} onPress={() => setUpTo(i + 1)} label={`Due up to ${t}`}><Text weight={i + 1 === upTo ? 700 : 400} color={i < upTo ? 'text' : 'muted'}>{t}</Text></Row>)}<Row w={88} h={34} justify="center" border="line" borders="l"><Text color="muted">Owes</Text></Row></Row>
          {shown.length > 120 && <Text color="muted">The first 120 of {shown.length}</Text>}{shown.slice(0, 120).map(q => <Row key={q.id} gap={0} border="line" borders="b"><Row w={250} h={50} pad={[14, 0]} gap={8} onPress={() => setOn(q.id)} label={`Open ${q.name}`} hover={{ bg: 'raised' }}><Text grow lines={1} weight={700}>{q.name}</Text>{q.fee !== 12 && <Text size="sm" color="muted">at {q.fee}</Text>}</Row>{M.map((_, i) => cell(q, i))}<Row w={88} h={50} justify="center" border="line" borders="l" onPress={owes(q) ? () => settle(q) : undefined} tip="Stamp all that is due" label={owes(q) ? `Stamp all that ${q.name} owes` : 'Nothing owed'}><Text weight={700} color={owes(q) ? 'bad' : 'muted'}>{owes(q) ? owes(q) * q.fee : '–'}</Text></Row></Row>)}
          {foot}</Col>}
      {small && foot}
      {!shown.length && <Text>{late ? 'Nobody owes a thing.' : 'The book is empty.'}</Text>}
      {m && <Dialog title={m.name} onClose={() => setOn(null)} actions={<><Button kind="danger" onPress={() => { members.remove(m.id); setOn(null) }}>Strike out</Button><Button kind="primary" off={!owes(m)} onPress={() => settle(m)}>{owes(m) ? `Stamp ${owes(m)} months, ${owes(m) * m.fee}` : 'Nothing owed'}</Button></>}>
        <Field label="Name" value={m.name} onChange={v => members.put(m.id, { name: v })} /><Row w="fill" gap={24}><Field w={150} label="Each month"><Stepper value={m.fee} min={0} max={500} onChange={fee => members.put(m.id, { fee })} /></Field><Field w={130} label="Member since"><Select w={120} value={m.since} options={M.map((label, i) => ({ value: i + 1, label }))} onChange={since => members.put(m.id, { since })} /></Field></Row></Dialog>}
    </Col>)
}
