export const page = { title: 'Interview Scores', icon: 'pen', about: 'One sheet per candidate, marked by everyone in the room', style: {
  dark: false, colors: { bg: '#d8d3c4', surface: '#fbf9f1', raised: '#efeadb', line: '#5d584a', text: '#26231b', muted: '#6e6858', accent: '#c4161c', onAccent: '#fbf9f1' },
  fonts: { body: 'type', title: 'type' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 0, card: 0 } } }
const ASK = [['Explains their own work', 3], ['Finds the real problem', 3], ['Knows the craft', 2], ['Listens and changes course', 2], ['Would lift the others', 1]], WHO = ['Birgit', 'Samir', 'Joan']
export const samples = { './sheets': [
  { id: 'c1', name: 'Freya Lindqvist', job: 'Shop manager', marks: { '0-0': 5, '0-1': 4, '0-2': 4, '1-0': 4, '1-1': 4, '1-2': 5, '2-0': 3, '2-1': 4, '2-2': 3, '3-0': 5, '3-1': 2, '3-2': 4, '4-0': 5, '4-1': 4, '4-2': 4 }, note: 'Asked what we are worst at, and had an answer for it.' },
  { id: 'c2', name: 'Tomasz Zieliński', job: 'Shop manager', marks: { '0-0': 3, '0-1': 4, '0-2': 3, '1-0': 3, '1-1': 3, '1-2': 4, '2-0': 5, '2-1': 5, '2-2': 4, '3-0': 3, '3-1': 3, '3-2': 3 }, note: 'Knows stock better than any of us.' }, { id: 'c3', name: 'Omar Haddad', job: 'Shop manager', marks: {}, note: '' } ] }

// Out of 100, from the marks that are there.
const score = s => { let sum = 0, of = 0; ASK.forEach(([, w], r) => WHO.forEach((_, c) => { const m = s.marks[`${r}-${c}`]; if (m) { sum += m * w; of += 5 * w } })); return of ? Math.round(sum / of * 100) : null }

export default function InterviewScores() {
  const sheets = useRecords('./sheets'), small = screen.narrow
  const [at, setAt] = useSaved('at', 'c1'), [name, setName] = useState('')
  const s = sheets.get(at) ?? sheets[0], order = [...sheets].sort((a, b) => (score(b) ?? -1) - (score(a) ?? -1)), cw = small ? 58 : 104, n = s && score(s)
  const Both = small ? Col : Row
  const mark = (r, c) => { const k = `${r}-${c}`, marks = { ...s.marks }, now0 = marks[k] ?? 0; if (now0 === 5) delete marks[k]; else marks[k] = now0 + 1; sheets.put(s.id, { marks }) }
  const add = () => { if (name.trim() && !sheets.some(s => s.name === name.trim())) setAt(sheets.add({ name: name.trim(), job: s?.job ?? 'Role', marks: {}, note: '' })); setName('') }
  const spread = r => { const m = WHO.map((_, c) => s.marks[`${r}-${c}`]).filter(Boolean); return m.length > 1 ? Math.max(...m) - Math.min(...m) : 0 }
  const apart = s ? ASK.filter((_, r) => spread(r) >= 2).map(a => a[0].toLowerCase()) : []
  return (
    <Both w="fill" minH={screen.height} justify={small ? 'start' : 'center'} align="start" gap={small ? 20 : 48} pad={small ? [12, 16] : [36, 44]}>
      {s ? (
        <Col w={small ? 'fill' : 760} bg="surface" pad={small ? [18, 22] : [52, 46]} gap={small ? 20 : 28} shadow={{ y: 6, blur: 18, color: '#3a342244' }}>
          <Row w="fill" align="start" gap={10}>
            <Col grow gap={8}>
              <Row w="fill" gap={8} border="line" borders="b"><Text color="muted">Name</Text><Entry grow label="Name" size={small ? 18 : 21} weight={700} value={s.name} onChange={name => sheets.put(s.id, { name })} /></Row>
              <Row w="fill" gap={8} border="line" borders="b"><Text color="muted">Post</Text><Entry grow label="Post" size={small ? 16 : 18} value={s.job} onChange={job => sheets.put(s.id, { job })} /></Row>
            </Col>
            <Stack w={small ? 92 : 132} h={small ? 80 : 104} align="center" justify="center">
              <Draw x={0} y={0} w={small ? 92 : 132} h={small ? 80 : 104} view={[132, 104]}><Path d="M22 62C12 30 48 8 84 12C122 17 128 58 104 80C78 102 28 96 18 66C12 44 36 18 70 14" stroke="accent" strokeW={3} /></Draw>
              <Text font="hand" size={small ? 38 : 52} weight={700} color="accent">{n ?? '?'}</Text>
            </Stack>
          </Row>
          <Col w="fill" gap={0} border="line" borderW={1.5}>
            <Row w="fill" h={40} border="line" borders="b" borderW={1.5} align="stretch"><Row grow pad={[12, 0]}><Text weight={700}>{small ? 'Asked' : 'What we ask ourselves'}</Text></Row>{WHO.map(w => <Row key={w} w={cw} justify="center" border="line" borders="l"><Text size={small ? 13 : 16}>{w}</Text></Row>)}</Row>
            {ASK.map(([q, w], r) => (
              <Row key={q} w="fill" h={small ? 64 : 54} border="line" borders={r ? 't' : ''} borderW={r ? 1 : 0} align="stretch">
                <Col grow justify="center" pad={[12, 0]}><Text size={small ? 14 : 16} leading={1.2}>{q}</Text>{!small && <Text size={13} color="muted">{w === 1 ? 'counts once' : w === 2 ? 'counts twice' : 'counts three times'}</Text>}</Col>
                {WHO.map((_, c) => { const m = s.marks[`${r}-${c}`]; return <Stack key={c} w={cw} h="fill" border="line" borders="l" align="center" justify="center" bg={spread(r) >= 2 ? '#c4161c14' : undefined} hover={{ bg: 'raised' }} onPress={() => mark(r, c)} label={`${q}, ${WHO[c]}`}><Text font="hand" size={34} weight={700} color="#1f3f8f">{m ?? ''}</Text></Stack> })}
              </Row>
            ))}
          </Col>
          <Text size={15} color={apart.length ? 'accent' : 'muted'}>{apart.length ? `You see it differently: ${apart.join('; ')}. Talk about that first.` : n === null ? 'Press a box to mark it, 1 to 5. Press again to go up.' : 'The marks agree within one point.'}</Text>
          <Entry w="fill" lines={3} font="hand" size={24} color="#1f3f8f" label="Remarks" placeholder="Remarks" value={s.note} onChange={note => sheets.put(s.id, { note })} />
        </Col>
      ) : <Text size={20}>No sheets. Write a name to begin one.</Text>}
      <Col w={small ? 'fill' : 260} gap={0} pad={small ? [6, 0] : [0, 10]}>
        {order.map((o, i) => (
          <Row key={o.id} w="fill" minH={46} gap={10} border="muted" borders="b" onPress={() => setAt(o.id)} label={o.name}>
            <Text grow lines={1} weight={o.id === s?.id ? 700 : 400}>{`${i + 1}. ${o.name}`}</Text><Text font="hand" size={26} weight={700} color="accent">{score(o) ?? ''}</Text>
          </Row>
        ))}
        <Row w="fill" h={50}><Entry grow placeholder="New sheet for" value={name} onChange={setName} onEnter={add} /></Row>
        {s && <Row pad={[0, 10]}><Button kind="outline" size="sm" onPress={() => sheets.remove(s.id)}>Remove this sheet</Button></Row>}
      </Col>
    </Both>
  )
}
