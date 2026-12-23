export const page = { title: 'Premortem Page', icon: 'newspaper', about: 'Write the news of your failure first, then prevent it', style: {
  dark: false, colors: { bg: '#e4e2dc', surface: '#efede7', raised: '#d6d3cb', line: '#1c1b19', text: '#1c1b19', muted: '#5f5c55', accent: '#1c1b19', onAccent: '#efede7', bad: '#9c1c1c' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 0, card: 0 } } }
export const samples = {
  './paper': [{ id: 'one', project: 'the summer festival', day: today(190) }],
  './causes': [
    { name: 'The rain plan was one tent', told: 'It fell for eleven hours. Two stages closed by noon and nobody knew who could decide.', votes: 6, stop: 'Rent the hall until 1 June, Petra decides', who: 'Petra' }, { name: 'Tickets sold twice', told: 'Two shops drew on the same numbers. At the gate, four hundred people held a valid seat that was taken.', votes: 5, stop: '' },
    { name: 'Neighbours had not been asked', told: 'The permit was withdrawn at ten in the evening.', votes: 3, stop: 'Visit the street in March', who: 'Omar' }, { name: 'The band list came too late', told: 'Posters went up in May without names.', votes: 2, stop: '' }, { name: 'Water ran out', told: 'Six taps for five thousand.', votes: 1, stop: '' } ],
}
const MONTHS = 'January February March April May June July August September October November December'.split(' ')

export default function PremortemPage() {
  const p = useRecord('./paper', 'one') ?? { project: 'our project', day: today(90) }, paper = useRecords('./paper'), causes = useRecords('./causes').by('-votes'), small = screen.narrow
  const [sel, setSel] = useState(null), [name, setName] = useState(''), [edit, setEdit] = useState(false)
  const [first, ...rest] = causes, one = causes.get(sel), safe = causes.filter(c => c.stop?.trim()).length, d = new Date(Date.parse(p.day)), W = Math.min(1180, screen.width - (small ? 24 : 80))
  const add = () => { if (name.trim() && !causes.some(c => c.name === name.trim())) setSel(causes.add({ name: name.trim(), told: '', votes: 1, stop: '' })); setName('') }
  const Story = ({ c, big }) => (
    <Col w="fill" gap={big ? 14 : 8} onPress={() => setSel(c.id)} label={c.name}>
      <Text font="didone" size={big ? (small ? 38 : 66) : small ? 25 : 27} weight={big ? 700 : 600} leading={1.03} track={big ? -1.2 : -0.2}>{c.name}</Text>
      <Text size={big ? (small ? 17 : 20) : 16} leading={1.45} color={c.told ? 'text' : 'muted'}>{c.told || 'Press to write what happened.'}</Text>
      <Text size={14} italic color={c.stop?.trim() ? 'muted' : 'bad'}>{c.votes} {c.votes === 1 ? 'person fears' : 'people fear'} this. {c.stop?.trim() ? `Prevented by: ${c.stop}` : 'Nothing prevents it yet'}</Text>
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [12, 18] : [40, 28]} gap={small ? 18 : 22}>
      <Col w={W} gap={small ? 8 : 10}>
        <Row w="fill" gap={12} border="line" borders="b" pad={[0, 0, 8, 0]}><Text size={14} grow>{d.getUTCDate()} {MONTHS[d.getUTCMonth()]} {d.getUTCFullYear()}</Text><Text size={14}>{safe} of {causes.length} prevented</Text><Text size={14} underline onPress={() => setEdit(true)}>Change</Text></Row>
        <Text font="didone" align="center" w="fill" size={small ? 27 : 46} weight={400} leading={1.1}>Why {p.project} failed</Text>
        <Col w="fill" h={5} border="line" borders="tb" borderW={1.5} />
      </Col>
      {first ? (
        <Grid w={W} cols={small ? 1 : ['fill', 1, 330]} gap={small ? 22 : 30} align={small ? 'start' : 'stretch'}>
          <Col gap={small ? 22 : 30}>
            <Story c={first} big />
            <Grid w="fill" cols={small ? 1 : 2} gap={small ? 22 : 30} border="line" borders="t" pad={[0, small ? 18 : 22, 0, 0]}>{rest.slice(0, small ? 9 : 2).map(c => <Story key={c.id} c={c} />)}</Grid>
          </Col>
          {!small && <Col w={1} h="fill" bg="line" />}
          <Col gap={18}>
            {!small && rest.slice(2).map((c, i) => <Col key={c.id} w="fill" border="line" borders={i ? 't' : 'b'} borderW={i ? 1 : 0} pad={i ? [0, 16, 0, 0] : 0}><Story c={c} /></Col>)}
            <Col w="fill" bg="raised" pad={16} gap={10}><Text size={16} weight={600}>It is that morning, and it went wrong. What else happened?</Text><Entry w="fill" size={17} placeholder="A headline" value={name} onChange={setName} onEnter={add} /><Button kind="primary" onPress={add}>Print it</Button></Col>
          </Col>
        </Grid>
      ) : <Col w={W} gap={14} align="center" pad={[0, 60]}><Text font="didone" size={32} align="center">Nothing has gone wrong yet</Text><Input placeholder="The first headline" value={name} onChange={setName} onEnter={add} /></Col>}
      {one && <Dialog w={520} title="The story" onClose={() => setSel(null)} actions={<><Button kind="danger" onPress={() => { causes.remove(one.id); setSel(null) }}>Take it out</Button><Button kind="primary" onPress={() => setSel(null)}>Done</Button></>}>
        <Entry w="fill" font="didone" size={26} weight={600} label="Headline" value={one.name} onChange={name => causes.put(one.id, { name })} /><Entry w="fill" lines={3} size={17} placeholder="What happened" label="Story" value={one.told} onChange={told => causes.put(one.id, { told })} />
        <Field label="What we do now so it never happens" value={one.stop ?? ''} onChange={stop => causes.put(one.id, { stop })} /><Row w="fill" gap={10}><Text grow>People who fear this</Text><Stepper value={one.votes} min={1} max={99} onChange={votes => causes.put(one.id, { votes })} /></Row>
      </Dialog>}
      {edit && <Dialog title="The paper" onClose={() => setEdit(false)}><Field label="What failed" value={p.project} onChange={project => paper.put('one', { ...p, project })} /><Row w="fill" gap={8}><Text grow>Printed on {d.getUTCDate()} {MONTHS[d.getUTCMonth()]}</Text>{[-7, 7].map(n => <Button key={n} size="sm" onPress={() => paper.put('one', { ...p, day: new Date(Date.parse(p.day) + n * 864e5).toISOString().slice(0, 10) })}>{n < 0 ? 'Week earlier' : 'Week later'}</Button>)}</Row></Dialog>}
    </Col>
  )
}
