export const page = { title: 'Drawing Register', icon: 'ruler', about: 'Which revision of every sheet went out, and when', style: {
  dark: false, colors: { bg: '#fbfbf9', surface: '#fbfbf9', raised: '#eeeeea', line: '#1b1b1b', text: '#1b1b1b', muted: '#6c6c68', accent: '#d5301f', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo', mono: 'mono' }, sizes: { sm: 12, md: 13 }, weights: { title: 400 }, radius: { control: 0, card: 0 } } }
export const samples = {
  './issues': [{ id: 'i1', date: today(-96), why: 'Planning' }, { id: 'i2', date: today(-61), why: 'Planning' }, { id: 'i3', date: today(-34), why: 'Tender' }, { id: 'i4', date: today(-9), why: 'Construction' }],
  './sheets': [
    { no: 'A-001', name: 'Location plan', scale: '1:1250', revs: { i1: 'P1', i4: 'C1' } }, { no: 'A-010', name: 'Ground floor', scale: '1:50', revs: { i1: 'P1', i2: 'P2', i3: 'T1', i4: 'C1' } },
    { no: 'A-011', name: 'First floor', scale: '1:50', revs: { i1: 'P1', i2: 'P2', i3: 'T1', i4: 'C1' } }, { no: 'A-012', name: 'Roof', scale: '1:50', revs: { i2: 'P1', i3: 'T1' } },
    { no: 'A-020', name: 'Street elevation', scale: '1:100', revs: { i1: 'P1', i2: 'P2', i3: 'T1', i4: 'C1' } }, { no: 'A-021', name: 'Garden elevation', scale: '1:100', revs: { i1: 'P1', i3: 'T1' } },
    { no: 'A-030', name: 'Section through stair', scale: '1:20', revs: { i3: 'T1', i4: 'C1' } }, { no: 'A-040', name: 'Door schedule', scale: 'none', revs: { i3: 'T1' } },
    { no: 'A-051', name: 'Window head and sill', scale: '1:5', revs: { i4: 'C1' } }, { no: 'A-052', name: 'Eaves', scale: '1:5', revs: {} } ],
}
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), LETTER = { Planning: 'P', Tender: 'T', Construction: 'C' }

export default function DrawingRegister() {
  const issues = useRecords('./issues').by('date'), sheets = useRecords('./sheets').by('no'), small = screen.narrow
  const [why, setWhy] = useSaved('why', 'Construction'), [adding, setAdding] = useState(false)
  const [no, setNo] = useState(''), [name, setName] = useState(''), [scale, setScale] = useState('1:50')
  const [at, setAt] = useState(null)
  const cols = small ? issues.slice(-3) : issues.slice(-8), last = cols.at(-1), on = issues.get(at) ?? last
  const latest = s => issues.findLast(i => s.revs[i.id])
  const mark = (s, i) => {
    const revs = { ...s.revs }
    if (revs[i.id]) delete revs[i.id]
    else { const l = LETTER[i.why]; revs[i.id] = l + (Object.values(revs).filter(r => r[0] === l).length + 1) }
    sheets.put(s.id, { revs })
  }
  const add = () => { if (!no.trim() || !name.trim()) return; sheets.add({ no: no.trim().toUpperCase(), name: name.trim(), scale, revs: {} }); setNo(''); setName(''); setAdding(false) }
  const cw = small ? 46 : 74, sent = on ? sheets.filter(s => s.revs[on.id]).length : 0
  const Cell = ({ s, i }) => {
    const r = s.revs[i.id], now = r && latest(s)?.id === i.id
    return (
      <Stack w={cw} h="fill" border="line" borders="l" align="center" justify="center" onPress={() => mark(s, i)} hover={{ bg: 'raised' }} label={`${s.no} in the issue of ${i.date}`}>
        {now && <Draw x={(cw - 30) / 2} y={(small ? 48 : 38) / 2 - 15} w={30} h={30}><Circle cx={15} cy={15} r={14} stroke="accent" strokeW={1.4} /></Draw>}
        <Text mono size={12} weight={now ? 600 : 400} color={now ? 'accent' : 'text'}>{r ?? ''}</Text>
      </Stack>
    )
  }
  return (
    <Col w="fill" align="center" pad={small ? 12 : 36}>
      <Col w="fill" maxW={1180} border="line" borderW={2} minH={screen.height - (small ? 24 : 72)}>
        <Row w="fill" h={small ? 66 : 78} border="line" align="stretch">
          <Text mono size={11} color="muted" w={small ? 54 : 74}> </Text>
          <Row grow align="end" pad={[0, 0, 10, 0]}><Text size={small ? 20 : 26} track={-0.4}>Sheet</Text></Row>
          {!small && <Row w={80} align="end" pad={[0, 0, 10, 0]}><Text color="muted">Scale</Text></Row>}
          {cols.map(i => (
            <Col key={i.id} w={cw} h="fill" align="center" justify="end" gap={1} pad={[0, 10]} border="line" borders="l" bg={on?.id === i.id ? 'text' : undefined} onPress={() => setAt(i.id)} label={`Issue of ${i.date}`}>
              <Text mono size={17} weight={600} color={on?.id === i.id ? 'bg' : 'text'} leading={1.1}>{i.date.slice(8)}</Text>
              <Text mono size={11} color={on?.id === i.id ? 'bg' : 'muted'}>{MON[+i.date.slice(5, 7) - 1]}</Text>
            </Col>
          ))}
        </Row>
        {sheets.length > 120 && <Text color="muted">The first 120 of {sheets.length}</Text>}{sheets.slice(0, 120).map(s => (
          <Row key={s.id} w="fill" h={small ? 48 : 38} border="line" borders="t" align="center">
            <Text mono size={12} w={small ? 54 : 74} align="center">{s.no}</Text>
            <Text grow lines={1} size={14}>{s.name}</Text>
            {!small && <Text w={80} mono size={12} color="muted">{s.scale}</Text>}
            {cols.map(i => <Cell key={i.id} s={s} i={i} />)}
          </Row>
        ))}
        <Row w="fill" h={small ? 48 : 38} border="line" borders="tb" pad={[small ? 10 : 18, 0]} onPress={() => setAdding(true)} hover={{ bg: 'raised' }}><Text color="muted">Add a sheet</Text></Row>
        <Col grow w="fill" />
        <Row w="fill" justify="end">
          <Grid w={small ? 'fill' : 620} cols={small ? 2 : 3} border="line" borders={small ? 't' : 'tl'} borderW={2}>
            <Col pad={14} gap={2} h={104}><Text size={11} color="muted">Selected issue</Text><Text size={22}>{on ? `${sent} of ${sheets.length}` : 'None'}</Text><Text color="muted">{on ? `sheets, for ${on.why.toLowerCase()}` : 'Issue the set to begin'}</Text></Col>
            <Col pad={14} gap={2} h={104} border="line" borders="l"><Text size={11} color="muted">Never issued</Text><Text size={22} color={sheets.some(s => !latest(s)) ? 'accent' : 'text'}>{sheets.filter(s => !latest(s)).length}</Text><Text color="muted" lines={1}>{sheets.filter(s => !latest(s)).map(s => s.no).join(', ') || 'All are out'}</Text></Col>
            <Col pad={14} gap={8} h={small ? 122 : 104} border="line" borders={small ? 't' : 'l'}>
              <Select value={why} options={Object.keys(LETTER)} onChange={setWhy} w={small ? 150 : 170} label="Purpose" />
              <Button kind="primary" size="sm" onPress={() => { setAt(issues.add({ date: today(), why })) }}>New issue today</Button>
            </Col>
            {small && <Col border="line" borders="tl" />}
          </Grid>
        </Row>
      </Col>
      {adding && <Dialog title="Add a sheet" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={add}>Add to the register</Button>}>
        <Row w="fill" gap={12}><Field label="Number" w={110} value={no} onChange={setNo} placeholder="A-060" /><Field label="Title" grow value={name} onChange={setName} onEnter={add} placeholder="Kitchen joinery" /></Row>
        <Choice wide value={scale} options={['1:5', '1:20', '1:50', '1:100']} onChange={setScale} />
      </Dialog>}
    </Col>
  )
}
